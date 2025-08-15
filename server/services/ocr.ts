import Tesseract from 'tesseract.js';
import * as fs from 'fs';
import * as path from 'path';
import pdf2pic from 'pdf2pic';

export async function extractTextFromDocument(filePath: string): Promise<string> {
  const fileExtension = path.extname(filePath).toLowerCase();
  
  try {
    if (fileExtension === '.pdf') {
      return await extractTextFromPDF(filePath);
    } else if (['.jpg', '.jpeg', '.png'].includes(fileExtension)) {
      return await extractTextFromImage(filePath);
    } else {
      throw new Error(`Unsupported file type: ${fileExtension}`);
    }
  } catch (error: any) {
    console.error(`OCR extraction failed for ${filePath}:`, error);
    throw new Error(`Failed to extract text from document: ${error.message}`);
  }
}

async function extractTextFromImage(imagePath: string): Promise<string> {
  const { data: { text } } = await Tesseract.recognize(imagePath, 'eng', {
    logger: m => console.log(m)
  });
  
  return text.trim();
}

async function extractTextFromPDF(pdfPath: string): Promise<string> {
  // Convert PDF to images first, then extract text
  const convert = pdf2pic.fromPath(pdfPath, {
    density: 300,
    saveFilename: "page",
    savePath: path.dirname(pdfPath),
    format: "png",
    width: 2000,
    height: 2000
  });

  const results = await convert.bulk(-1); // Convert all pages
  let allText = '';

  for (const result of results) {
    if (result.path) {
      try {
        const pageText = await extractTextFromImage(result.path);
        allText += pageText + '\n';
        
        // Clean up temporary image file
        fs.unlinkSync(result.path);
      } catch (error) {
        console.error(`Failed to extract text from PDF page: ${result.path}`, error);
      }
    }
  }

  return allText.trim();
}
