import path from 'path';
import fs from 'fs';
import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';
import { env } from '../config/env';
import { AppError } from '../utils/errors';

export interface UploadConfig {
  subDir?: string;
  allowedMimeTypes: string[];
  maxFileSize?: number;
  fieldName?: string;
}

const PDF_MIME = 'application/pdf';

export const PDF_UPLOAD_CONFIG: UploadConfig = {
  allowedMimeTypes: [PDF_MIME],
  maxFileSize: env.MAX_FILE_SIZE,
  fieldName: 'resume',
};

function ensureDir(dir: string): void {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

export function getUploadDir(subDir?: string): string {
  const base = path.resolve(env.UPLOAD_DIR);
  const dir = subDir ? path.join(base, subDir) : base;
  ensureDir(dir);
  return dir;
}

export function createUploadMiddleware(config: UploadConfig) {
  const uploadDir = getUploadDir(config.subDir);
  const maxSize = config.maxFileSize ?? env.MAX_FILE_SIZE;

  const storage = multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadDir),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      cb(null, `${uuidv4()}${ext}`);
    },
  });

  const fileFilter: multer.Options['fileFilter'] = (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const isPdf = file.mimetype === PDF_MIME && ext === '.pdf';
    const mimeAllowed = config.allowedMimeTypes.includes(file.mimetype);

    if (mimeAllowed && (config.allowedMimeTypes.length !== 1 || isPdf)) {
      cb(null, true);
    } else {
      cb(new AppError('Only PDF files are allowed (max 5MB)', 400));
    }
  };

  return multer({
    storage,
    fileFilter,
    limits: { fileSize: maxSize },
  });
}

export function deleteFile(filePath: string): void {
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
}

export const pdfUpload = createUploadMiddleware(PDF_UPLOAD_CONFIG);
