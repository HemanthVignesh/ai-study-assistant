import multer from 'multer';
import path from 'path';
import fs from 'fs';
import pdf from 'pdf-parse';
import mammoth from 'mammoth';
import { extractTextFromImage, isImageFile } from './ocr.js';

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

export const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    const allowedTypes = /\.(pdf|docx|pptx|txt|jpg|jpeg|png|bmp|tiff|webp)$/i;
    if (allowedTypes.test(file.originalname)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF, DOCX, PPTX, TXT, and image files are allowed.'));
    }
  },
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  }
});

export async function extractTextFromFile(filePath: string, filename: string): Promise<string> {
  try {
    const extension = path.extname(filename).toLowerCase();
    
    if (await isImageFile(filename)) {
      const imageBuffer = fs.readFileSync(filePath);
      const ocrResult = await extractTextFromImage(imageBuffer);
      return ocrResult.text;
    }
    
    if (extension === '.pdf') {
      const dataBuffer = fs.readFileSync(filePath);
      const data = await pdf(dataBuffer);
      return data.text;
    }
    
    if (extension === '.docx') {
      const result = await mammoth.extractRawText({ path: filePath });
      return result.value;
    }
    
    if (extension === '.txt') {
      return fs.readFileSync(filePath, 'utf-8');
    }
    
    return "Text extraction for this file type is not yet implemented.";
    
  } catch (error) {
    throw new Error("Failed to extract text from file: " + (error as Error).message);
  }
}

export function deleteFile(filePath: string): void {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch (error) {
    console.error("Failed to delete file:", error);
  }
}
