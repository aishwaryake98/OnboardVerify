import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertCustomerSchema } from "@shared/schema";
import { uploadMiddleware } from "./middleware/upload";
import { extractTextFromDocument } from "./services/ocr";
import { performFuzzyMatching } from "./services/fuzzyMatch";
import { performAIVerification } from "./services/aiVerification";
import path from "path";
import fs from "fs";

export async function registerRoutes(app: Express): Promise<Server> {
  // Create customer
  app.post("/api/customers", async (req, res) => {
    try {
      const validatedData = insertCustomerSchema.parse(req.body);
      const customer = await storage.createCustomer(validatedData);
      res.json(customer);
    } catch (error: any) {
      res.status(400).json({ 
        message: "Validation failed", 
        errors: error.errors || error.message 
      });
    }
  });

  // Get customer
  app.get("/api/customers/:id", async (req, res) => {
    try {
      const customer = await storage.getCustomer(req.params.id);
      if (!customer) {
        return res.status(404).json({ message: "Customer not found" });
      }
      res.json(customer);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Upload documents
  app.post("/api/customers/:customerId/documents", uploadMiddleware, async (req, res) => {
    try {
      const { customerId } = req.params;
      const files = req.files as Express.Multer.File[];

      if (!files || files.length === 0) {
        return res.status(400).json({ message: "No files uploaded" });
      }

      // Verify customer exists
      const customer = await storage.getCustomer(customerId);
      if (!customer) {
        return res.status(404).json({ message: "Customer not found" });
      }

      const uploadedDocuments = [];

      for (const file of files) {
        // Save document record
        const document = await storage.createDocument({
          customerId,
          fileName: file.originalname,
          fileType: file.mimetype,
          fileSize: file.size,
          filePath: file.path,
        });

        uploadedDocuments.push(document);
      }

      res.json({ documents: uploadedDocuments });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Start verification process
  app.post("/api/customers/:customerId/verify", async (req, res) => {
    try {
      const { customerId } = req.params;
      
      // Get customer and documents
      const customer = await storage.getCustomer(customerId);
      if (!customer) {
        return res.status(404).json({ message: "Customer not found" });
      }

      const documents = await storage.getDocumentsByCustomerId(customerId);
      if (documents.length === 0) {
        return res.status(400).json({ message: "No documents found for verification" });
      }

      const verificationResults = [];
      const startTime = Date.now();

      for (const document of documents) {
        try {
          // Extract text using OCR
          const extractedText = await extractTextFromDocument(document.filePath);
          await storage.updateDocumentText(document.id, extractedText);

          // Perform fuzzy matching
          const fuzzyResults = performFuzzyMatching(customer, extractedText);

          let aiAnalysis = null;
          let finalStatus = fuzzyResults.overallStatus;

          // If fuzzy matching is unclear, use AI verification
          if (fuzzyResults.overallStatus === "REVIEW") {
            const aiResult = await performAIVerification(customer, extractedText, fuzzyResults);
            aiAnalysis = aiResult.analysis;
            finalStatus = aiResult.decision;
          }

          // Save verification result
          const verificationResult = await storage.createVerificationResult({
            customerId,
            documentId: document.id,
            overallStatus: finalStatus,
            overallScore: fuzzyResults.overallScore.toString(),
            fieldMatches: fuzzyResults.fieldMatches,
            aiAnalysis,
            processingTime: Date.now() - startTime,
          });

          verificationResults.push(verificationResult);
        } catch (error: any) {
          console.error(`Error processing document ${document.id}:`, error);
          // Create failed verification result
          const failedResult = await storage.createVerificationResult({
            customerId,
            documentId: document.id,
            overallStatus: "FAIL",
            overallScore: "0",
            fieldMatches: { error: "Processing failed" },
            aiAnalysis: `Processing failed: ${error.message}`,
            processingTime: Date.now() - startTime,
          });
          verificationResults.push(failedResult);
        }
      }

      res.json({ verificationResults });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get verification results
  app.get("/api/customers/:customerId/verifications", async (req, res) => {
    try {
      const verifications = await storage.getVerificationsByCustomerId(req.params.customerId);
      res.json(verifications);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get documents for customer
  app.get("/api/customers/:customerId/documents", async (req, res) => {
    try {
      const documents = await storage.getDocumentsByCustomerId(req.params.customerId);
      res.json(documents);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
