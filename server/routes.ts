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

          // Always perform AI verification for document authenticity and validity
          const aiResult = await performAIVerification(customer, extractedText, fuzzyResults);
          let aiAnalysis = aiResult.analysis;
          let finalStatus = aiResult.decision;

          // Use AI decision unless fuzzy matching is very poor
          if (fuzzyResults.overallScore < 0.3) {
            finalStatus = "FAIL";
            aiAnalysis = `Low fuzzy match score (${Math.round(fuzzyResults.overallScore * 100)}%). ${aiAnalysis}`;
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

  // Send OTP
  app.post("/api/customers/:customerId/send-otp", async (req, res) => {
    try {
      const { customerId } = req.params;
      const { otpType } = req.body;
      
      // Generate 6-digit OTP
      const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
      
      // Save OTP to database
      await storage.createOtpVerification({
        customerId,
        otpType,
        otpCode,
        expiresAt,
      });
      
      // In a real application, you would send the OTP via email/SMS
      // For demo purposes, we'll just log it
      console.log(`OTP for customer ${customerId}: ${otpCode}`);
      
      res.json({ message: "OTP sent successfully" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Verify OTP
  app.post("/api/customers/:customerId/verify-otp", async (req, res) => {
    try {
      const { customerId } = req.params;
      const { otpCode } = req.body;
      
      const otpVerification = await storage.getOtpVerification(customerId, otpCode);
      
      if (!otpVerification) {
        return res.status(400).json({ message: "Invalid OTP code" });
      }
      
      if (new Date() > new Date(otpVerification.expiresAt)) {
        return res.status(400).json({ message: "OTP code has expired" });
      }
      
      if (otpVerification.isVerified) {
        return res.status(400).json({ message: "OTP code already used" });
      }
      
      // Mark OTP as verified
      await storage.updateOtpVerification(otpVerification.id, true);
      
      res.json({ message: "OTP verified successfully" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Download verification report
  app.get("/api/customers/:customerId/download-report", async (req, res) => {
    try {
      const { customerId } = req.params;
      
      const customer = await storage.getCustomer(customerId);
      if (!customer) {
        return res.status(404).json({ message: "Customer not found" });
      }
      
      const verifications = await storage.getVerificationsByCustomerId(customerId);
      const documents = await storage.getDocumentsByCustomerId(customerId);
      
      const report = {
        customer,
        verifications,
        documents: documents.map(doc => ({
          fileName: doc.fileName,
          fileType: doc.fileType,
          uploadedAt: doc.uploadedAt
        })),
        generatedAt: new Date().toISOString()
      };
      
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename="verification-report-${customer.firstName}-${customer.lastName}.json"`);
      res.json(report);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
