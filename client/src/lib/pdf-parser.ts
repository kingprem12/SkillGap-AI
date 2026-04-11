import * as pdfParse from 'pdf-parse';

export async function extractTextFromPDF(file: File): Promise<string> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    
    // @ts-ignore - Handle different import resolution strategies
    const parser = pdfParse.default || pdfParse;
    const data = await parser(buffer);
    
    if (!data || !data.text) {
      throw new Error('Could not extract text. The PDF might be scanned or image-based.');
    }
    
    return data.text.trim();
  } catch (error: any) {
    console.error('PDF parsing error in lib:', error);
    throw new Error(error.message || 'Failed to read PDF file format.');
  }
}
