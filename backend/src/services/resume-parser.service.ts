import fs from 'fs';
import pdfParse from 'pdf-parse';
import { AppError } from '../utils/errors';

export async function extractTextFromPdf(filePath: string): Promise<string> {
  if (!fs.existsSync(filePath)) {
    throw new AppError('Resume file not found on disk', 404);
  }

  const buffer = fs.readFileSync(filePath);
  const data = await pdfParse(buffer);
  const text = data.text?.trim() ?? '';

  if (!text) {
    throw new AppError(
      'Could not extract text from PDF. Ensure the file is not scanned/image-only.',
      422
    );
  }

  return text;
}

export async function parseResumePdf(filePath: string): Promise<string> {
  return extractTextFromPdf(filePath);
}
