import { createWorker } from 'tesseract.js';

export interface OCRResult {
  text: string;
  confidence: number;
}

export async function extractTextFromImage(imageBuffer: Buffer): Promise<OCRResult> {
  const worker = await createWorker();
  
  try {
    await worker.loadLanguage('eng');
    await worker.initialize('eng');
    
    const { data: { text, confidence } } = await worker.recognize(imageBuffer);
    
    await worker.terminate();
    
    return {
      text: text.trim(),
      confidence: confidence
    };
  } catch (error) {
    await worker.terminate();
    throw new Error("Failed to extract text from image: " + (error as Error).message);
  }
}

export async function isImageFile(filename: string): Promise<boolean> {
  const imageExtensions = ['.jpg', '.jpeg', '.png', '.bmp', '.tiff', '.webp'];
  return imageExtensions.some(ext => filename.toLowerCase().endsWith(ext));
}
