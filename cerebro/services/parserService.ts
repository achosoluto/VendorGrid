import * as pdfjs from 'pdfjs-dist';
import ePub from 'epubjs';

// Set up PDF.js worker
// In a Vite environment, we can use a CDN or a local worker file.
// For simplicity and to ensure it works without complex config, we'll use a CDN.
pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;

export class ParserService {
  /**
   * Extracts text from a PDF file.
   */
  async parsePDF(file: File): Promise<string> {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const loadingTask = pdfjs.getDocument({ data: arrayBuffer });
      const pdf = await loadingTask.promise;
      let fullText = '';

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items
          .map((item: any) => item.str)
          .join(' ');
        fullText += pageText + '\n';
      }

      return fullText.trim();
    } catch (error) {
      console.error('Error parsing PDF:', error);
      return '';
    }
  }

  /**
   * Extracts text from an EPUB file.
   */
  async parseEPUB(file: File): Promise<string> {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const book = ePub(arrayBuffer);
      await book.ready;

      let fullText = '';
      
      // Get all sections/chapters
      const spine = await book.spine;
      
      // Iterate through the spine to get text content from each item
      // Note: This is a simplified extraction. EPUB content is HTML.
      for (const item of (spine as any).items) {
        const doc = await item.load(book.load.bind(book));
        if (typeof Document !== 'undefined' && doc instanceof Document) {
          fullText += doc.body.textContent + '\n';
        } else if (typeof doc === 'string') {
          // If it returns a string (HTML), we might need to parse it
          const parser = new DOMParser();
          const htmlDoc = parser.parseFromString(doc, 'text/html');
          fullText += htmlDoc.body.textContent + '\n';
        }
        item.unload();
      }

      return fullText.trim();
    } catch (error) {
      console.error('Error parsing EPUB:', error);
      return '';
    }
  }

  /**
   * Generic parse method that decides which parser to use based on file extension.
   */
  async parseFile(file: File): Promise<string> {
    const extension = file.name.split('.').pop()?.toLowerCase();

    switch (extension) {
      case 'pdf':
        return this.parsePDF(file);
      case 'epub':
        return this.parseEPUB(file);
      case 'md':
      case 'txt':
        return file.text();
      default:
        console.warn(`No parser available for extension: ${extension}`);
        return '';
    }
  }

  /**
   * Checks if a file type is supported by the parser service.
   */
  isSupported(fileName: string): boolean {
    const extension = fileName.split('.').pop()?.toLowerCase();
    return ['pdf', 'epub', 'md', 'txt'].includes(extension || '');
  }
}

export const parserService = new ParserService();
