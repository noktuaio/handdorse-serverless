import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { Request } from 'express';
import env from '@/config/env';
import logger from '@/utils/logger';

// Ensure upload directory exists
const uploadDir = path.resolve(env.UPLOAD_PATH);
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure storage
const storage = multer.diskStorage({
  destination: (req: Request, file: Express.Multer.File, cb) => {
    const animalDir = path.join(uploadDir, 'animals');
    if (!fs.existsSync(animalDir)) {
      fs.mkdirSync(animalDir, { recursive: true });
    }
    cb(null, animalDir);
  },
  filename: (req: Request, file: Express.Multer.File, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, `animal-${uniqueSuffix}${ext}`);
  },
});

// File filter
const fileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedMimes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    logger.warn(`File upload rejected: ${file.mimetype} not allowed`);
    cb(new Error('Only image files (JPEG, PNG, GIF, WebP) are allowed'));
  }
};

// Configure multer
export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: env.MAX_FILE_SIZE, // 2MB default
    files: 10, // Maximum 10 files
  },
});

// Middleware for single file upload
export const uploadSingle = (fieldName: string) => upload.single(fieldName);

// Middleware for multiple file upload
export const uploadMultiple = (fieldName: string, maxCount = 10) => 
  upload.array(fieldName, maxCount);

// Middleware for fields with different names
export const uploadFields = (fields: { name: string; maxCount?: number }[]) =>
  upload.fields(fields);
