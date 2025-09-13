import fs from 'fs';
import pdfParse from 'pdf-parse';

export async function fileHandler(filePath: string, mimeType: string): Promise<string> {
  try {
    if (mimeType === 'application/pdf') {
      const data = fs.readFileSync(filePath);
      const parsed = await pdfParse(data);
      return parsed.text || '';
    }
    if (mimeType === 'text/plain') {
      return fs.readFileSync(filePath, 'utf-8');
    }
    // fallback: return empty string for unsupported types
    return '';
  } catch (err) {
    console.error('fileHandler error:', err);
    return '';
  }
}
