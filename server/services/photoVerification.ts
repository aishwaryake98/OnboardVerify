import OpenAI from "openai";
import { Customer, Document } from "@shared/schema";
import * as fs from "fs";
import * as path from "path";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY 
});

interface PhotoVerificationResult {
  decision: "PASS" | "FAIL" | "REVIEW";
  analysis: string;
  confidence: number;
  personMatch: boolean;
  documentMatch: boolean;
}

export async function verifyPhotoAgainstDocuments(
  customer: Customer,
  photoPath: string,
  documents: Document[]
): Promise<PhotoVerificationResult> {
  try {
    // Convert photo to base64
    const photoBuffer = fs.readFileSync(photoPath);
    const photoBase64 = photoBuffer.toString('base64');

    // Convert document images to base64 (for the first document as comparison)
    let documentBase64 = '';
    if (documents.length > 0) {
      const docPath = documents[0].filePath;
      if (fs.existsSync(docPath)) {
        const docBuffer = fs.readFileSync(docPath);
        documentBase64 = docBuffer.toString('base64');
      }
    }

    const prompt = `
You are an expert identity verification system. Compare the uploaded photo against the customer information and document image to verify identity authenticity.

CUSTOMER INFORMATION:
- Name: ${customer.firstName} ${customer.lastName}
- Date of Birth: ${customer.dateOfBirth}
- Mobile: ${customer.countryCode}${customer.mobile}
- Email: ${customer.email}

VERIFICATION TASKS:
1. PERSON VERIFICATION: Analyze if the person in the photo appears to match the identity document
2. DOCUMENT MATCHING: Compare facial features between the photo and document image
3. AUTHENTICITY CHECK: Verify the photo appears genuine (not photoshopped, screenshot, etc.)
4. AGE CONSISTENCY: Check if the person's apparent age aligns with the date of birth
5. QUALITY ASSESSMENT: Ensure photo quality is sufficient for verification

DECISION CRITERIA:
- PASS: Clear person match, authentic photo, consistent age
- FAIL: Clear mismatch, fake photo, or major inconsistencies  
- REVIEW: Unclear match, quality issues, or minor discrepancies requiring human review

Respond with JSON in this exact format:
{
  "decision": "PASS" | "FAIL" | "REVIEW",
  "analysis": "Detailed explanation of the verification results",
  "confidence": 0.0-1.0,
  "personMatch": true/false,
  "documentMatch": true/false
}
`;

    const messages: any[] = [
      {
        role: "system",
        content: "You are an expert identity verification system. Analyze photos and documents to verify identity authenticity."
      },
      {
        role: "user",
        content: [
          {
            type: "text",
            text: prompt
          },
          {
            type: "image_url",
            image_url: {
              url: `data:image/jpeg;base64,${photoBase64}`
            }
          }
        ]
      }
    ];

    // Add document image if available
    if (documentBase64) {
      messages[1].content.push({
        type: "image_url",
        image_url: {
          url: `data:image/jpeg;base64,${documentBase64}`
        }
      });
    }

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages,
      response_format: { type: "json_object" },
      max_tokens: 1000,
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');

    return {
      decision: result.decision || "REVIEW",
      analysis: result.analysis || "Analysis not available",
      confidence: Math.max(0, Math.min(1, result.confidence || 0.5)),
      personMatch: Boolean(result.personMatch),
      documentMatch: Boolean(result.documentMatch),
    };

  } catch (error) {
    console.error('Photo verification error:', error);
    return {
      decision: "REVIEW",
      analysis: `Failed to verify photo: ${error instanceof Error ? error.message : 'Unknown error'}`,
      confidence: 0,
      personMatch: false,
      documentMatch: false,
    };
  }
}