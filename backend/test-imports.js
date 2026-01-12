
try {
    console.log('Importing multer...');
    import multer from 'multer';
    console.log('Multer imported.');
} catch (e) {
    console.error('Multer failed:', e.message);
}

try {
    console.log('Importing pdf-parse...');
    import pdfParse from 'pdf-parse';
    console.log('pdf-parse imported.');
} catch (e) {
    console.error('pdf-parse failed:', e.message);
}

try {
    console.log('Importing tesseract.js...');
    import Tesseract from 'tesseract.js';
    console.log('Tesseract imported.');
} catch (e) {
    console.error('Tesseract failed:', e.message);
}

console.log('Done.');
