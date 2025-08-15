import OpenAI from "openai";
import { Customer } from "@shared/schema";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key" 
});

interface AIVerificationResult {
  decision: "PASS" | "FAIL" | "REVIEW";
  analysis: string;
  confidence: number;
}

export async function performAIVerification(
  customer: Customer, 
  extractedText: string, 
  fuzzyResults: any
): Promise<AIVerificationResult> {
  try {
    const prompt = `
You are an expert document verification system. Analyze the following customer information against extracted document text and fuzzy matching results to determine if this is a valid identity verification.

CUSTOMER INFORMATION:
- Name: ${customer.firstName} ${customer.lastName}
- Date of Birth: ${customer.dateOfBirth}
- Address: ${customer.address}
- Email: ${customer.email}
- Mobile: ${customer.countryCode}${customer.mobile}

EXTRACTED DOCUMENT TEXT:
${extractedText}

FUZZY MATCHING RESULTS:
- Overall Score: ${fuzzyResults.overallScore}
- Name Match: ${fuzzyResults.fieldMatches.name.status} (Score: ${fuzzyResults.fieldMatches.name.score})
- Date of Birth Match: ${fuzzyResults.fieldMatches.dateOfBirth.status} (Score: ${fuzzyResults.fieldMatches.dateOfBirth.score})
- Address Match: ${fuzzyResults.fieldMatches.address.status} (Score: ${fuzzyResults.fieldMatches.address.score})

Please analyze this information and provide your decision. Consider:
1. Are there reasonable explanations for any mismatches (e.g., different address formats, nicknames, OCR errors)?
2. Do the core identity elements (name, DOB) have strong matches?
3. Is there sufficient evidence to verify this person's identity?

Respond with JSON in this exact format:
{
  "decision": "PASS" | "FAIL" | "REVIEW",
  "analysis": "Detailed explanation of your reasoning",
  "confidence": 0.0-1.0
}
`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert document verification analyst. Provide thorough, unbiased analysis of identity verification cases."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.1, // Low temperature for consistent analysis
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    return {
      decision: result.decision || "REVIEW",
      analysis: result.analysis || "AI analysis failed to complete",
      confidence: Math.max(0, Math.min(1, result.confidence || 0.5))
    };
    
  } catch (error: any) {
    console.error("AI verification failed:", error);
    return {
      decision: "REVIEW",
      analysis: `AI verification failed: ${error.message}. Manual review required.`,
      confidence: 0
    };
  }
}
