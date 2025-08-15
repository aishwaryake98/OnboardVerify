import { Customer } from "@shared/schema";

interface FuzzyMatchResult {
  overallStatus: "PASS" | "FAIL" | "REVIEW";
  overallScore: number;
  fieldMatches: {
    name: { status: string; score: number; extracted?: string };
    dateOfBirth: { status: string; score: number; extracted?: string };
    address: { status: string; score: number; extracted?: string };
  };
}

export function performFuzzyMatching(customer: Customer, extractedText: string): FuzzyMatchResult {
  const cleanText = extractedText.toLowerCase().replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ');
  
  // Extract potential matches from the text
  const nameMatch = findBestNameMatch(customer, cleanText);
  const dobMatch = findBestDateMatch(customer, cleanText);
  const addressMatch = findBestAddressMatch(customer, cleanText);

  // Calculate overall score
  const scores = [nameMatch.score, dobMatch.score, addressMatch.score];
  const overallScore = scores.reduce((sum, score) => sum + score, 0) / scores.length;

  // Determine overall status
  let overallStatus: "PASS" | "FAIL" | "REVIEW";
  if (overallScore >= 0.85) {
    overallStatus = "PASS";
  } else if (overallScore >= 0.65) {
    overallStatus = "REVIEW";
  } else {
    overallStatus = "FAIL";
  }

  return {
    overallStatus,
    overallScore: Math.round(overallScore * 100) / 100,
    fieldMatches: {
      name: nameMatch,
      dateOfBirth: dobMatch,
      address: addressMatch,
    },
  };
}

function findBestNameMatch(customer: Customer, text: string): { status: string; score: number; extracted?: string } {
  const fullName = `${customer.firstName} ${customer.lastName}`.toLowerCase();
  const firstName = customer.firstName.toLowerCase();
  const lastName = customer.lastName.toLowerCase();

  // Look for various name patterns in the text
  const namePatterns = [
    fullName,
    `${lastName} ${firstName}`, // Last name first
    firstName,
    lastName,
  ];

  let bestScore = 0;
  let bestMatch = '';

  for (const pattern of namePatterns) {
    const words = text.split(' ');
    for (let i = 0; i < words.length; i++) {
      for (let j = i + 1; j <= Math.min(i + pattern.split(' ').length, words.length); j++) {
        const candidate = words.slice(i, j).join(' ');
        const score = calculateLevenshteinSimilarity(pattern, candidate);
        if (score > bestScore) {
          bestScore = score;
          bestMatch = candidate;
        }
      }
    }
  }

  let status = "FAIL";
  if (bestScore >= 0.8) status = "MATCH";
  else if (bestScore >= 0.6) status = "PARTIAL";

  return { status, score: bestScore, extracted: bestMatch };
}

function findBestDateMatch(customer: Customer, text: string): { status: string; score: number; extracted?: string } {
  // Customer DOB is in DD-MM-YYYY format, convert to Date object
  const [day, month, year] = customer.dateOfBirth.split('-').map(Number);
  const targetDate = new Date(year, month - 1, day); // month is 0-indexed
  const dateRegex = /\b(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{2,4})\b|\b(\d{4})[\/\-\.](\d{1,2})[\/\-\.](\d{1,2})\b/g;
  
  let bestScore = 0;
  let bestMatch = '';
  let match;

  while ((match = dateRegex.exec(text)) !== null) {
    const dateStr = match[0];
    try {
      // Try different date formats
      const parsedDate = parseFlexibleDate(dateStr);
      if (parsedDate) {
        const score = calculateDateSimilarity(targetDate, parsedDate);
        if (score > bestScore) {
          bestScore = score;
          bestMatch = dateStr;
        }
      }
    } catch (error) {
      // Ignore invalid dates
    }
  }

  let status = "FAIL";
  if (bestScore >= 0.95) status = "MATCH";
  else if (bestScore >= 0.7) status = "PARTIAL";

  return { status, score: bestScore, extracted: bestMatch };
}

function findBestAddressMatch(customer: Customer, text: string): { status: string; score: number; extracted?: string } {
  const addressParts = customer.address.toLowerCase().split(/[,\s]+/).filter(part => part.length > 2);
  
  let matchedParts = 0;
  const foundParts: string[] = [];

  for (const part of addressParts) {
    if (text.includes(part)) {
      matchedParts++;
      foundParts.push(part);
    }
  }

  const score = matchedParts / addressParts.length;
  
  let status = "FAIL";
  if (score >= 0.7) status = "MATCH";
  else if (score >= 0.4) status = "PARTIAL";

  return { 
    status, 
    score, 
    extracted: foundParts.length > 0 ? foundParts.join(', ') : undefined 
  };
}

function calculateLevenshteinSimilarity(str1: string, str2: string): number {
  const distance = levenshteinDistance(str1, str2);
  const maxLength = Math.max(str1.length, str2.length);
  return maxLength === 0 ? 1 : 1 - distance / maxLength;
}

function levenshteinDistance(str1: string, str2: string): number {
  const matrix = Array(str2.length + 1).fill(null).map(() => Array(str1.length + 1).fill(null));

  for (let i = 0; i <= str1.length; i++) matrix[0][i] = i;
  for (let j = 0; j <= str2.length; j++) matrix[j][0] = j;

  for (let j = 1; j <= str2.length; j++) {
    for (let i = 1; i <= str1.length; i++) {
      const indicator = str1[i - 1] === str2[j - 1] ? 0 : 1;
      matrix[j][i] = Math.min(
        matrix[j][i - 1] + 1, // deletion
        matrix[j - 1][i] + 1, // insertion
        matrix[j - 1][i - 1] + indicator // substitution
      );
    }
  }

  return matrix[str2.length][str1.length];
}

function parseFlexibleDate(dateStr: string): Date | null {
  // Try various date formats, prioritizing DD/MM/YYYY to match our customer format
  const formats = [
    /^(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{4})$/, // DD/MM/YYYY or MM/DD/YYYY
    /^(\d{4})[\/\-\.](\d{1,2})[\/\-\.](\d{1,2})$/, // YYYY/MM/DD
    /^(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{2})$/, // DD/MM/YY or MM/DD/YY
  ];

  for (const format of formats) {
    const match = dateStr.match(format);
    if (match) {
      const [, part1, part2, part3] = match;
      
      // Try different interpretations
      const dates = [
        new Date(parseInt(part3) < 50 ? 2000 + parseInt(part3) : 1900 + parseInt(part3), parseInt(part1) - 1, parseInt(part2)), // MM/DD/YY
        new Date(parseInt(part3) < 50 ? 2000 + parseInt(part3) : 1900 + parseInt(part3), parseInt(part2) - 1, parseInt(part1)), // DD/MM/YY
        new Date(parseInt(part1), parseInt(part2) - 1, parseInt(part3)), // YYYY/MM/DD
      ];

      for (const date of dates) {
        if (!isNaN(date.getTime())) {
          return date;
        }
      }
    }
  }

  return null;
}

function calculateDateSimilarity(date1: Date, date2: Date): number {
  const diffMs = Math.abs(date1.getTime() - date2.getTime());
  const diffDays = diffMs / (1000 * 60 * 60 * 24);
  
  // Exact match
  if (diffDays === 0) return 1;
  
  // Within a year (could be format confusion)
  if (diffDays <= 365) return 0.8;
  
  // Within 5 years (potential typo)
  if (diffDays <= 365 * 5) return 0.5;
  
  return 0;
}
