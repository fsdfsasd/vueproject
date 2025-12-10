// Modified: New file for handling file parsing in a Web Worker
import * as pdfjsLib from 'pdfjs-dist';

// Configure PDF.js worker
// In a Vite environment, we typically point to the worker file in node_modules
// However, inside a worker, we might not have access to the same import.meta.url resolution for assets easily without build config.
// A common workaround for pdfjs-dist in Vite is to use the CDN or a public file.
// For now, we will try to rely on the build system or use a CDN fallback if local fails.
// Note: User prompt implies using pdfjs-dist.

// Setting workerSrc is crucial.
// Try to use the version from the imported library.
// pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;
// Since we are in a worker, we can't easily import the worker script as a module unless we use specific Vite query params.
// Let's try to set it to a CDN for reliability in this demo context, or rely on standard behavior.
// If we don't set it, it might try to load 'pdf.worker.js' from the root, which might fail.

self.onmessage = async (e) => {
  const { file, fileType } = e.data;
  
  try {
    let content = '';
    
    if (fileType === 'application/pdf') {
        // Set worker source dynamically if not set
        if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
             pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;
        }
        content = await parsePDF(file);
    } else if (fileType.startsWith('image/')) {
        content = await readAsDataURL(file);
    } else {
        // Default to text parsing for other allowed types (txt, md, json, csv, etc.)
        content = await parseText(file);
    }
    
    self.postMessage({ type: 'success', content });
  } catch (error) {
    self.postMessage({ type: 'error', error: error.message });
  }
};

async function parseText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = () => reject(new Error('File reading failed'));
    reader.readAsText(file);
  });
}

async function readAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = () => reject(new Error('Image reading failed'));
    reader.readAsDataURL(file);
  });
}

async function parsePDF(file) {
  const arrayBuffer = await file.arrayBuffer();
  
  try {
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;
    
    let fullText = '';
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items.map(item => item.str).join(' ');
      fullText += `[Page ${i}]\n${pageText}\n\n`;
    }
    
    return fullText;
  } catch (err) {
    throw new Error('PDF parsing failed: ' + err.message);
  }
}
