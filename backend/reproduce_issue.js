
import fs from 'fs';
import path from 'path';

const API_URL = 'http://localhost:5000/api/query';
const LOG_FILE = 'reproduce_output.txt';

// Create a dummy PDF file for testing
const dummyPdfPath = 'dummy.pdf';
fs.writeFileSync(dummyPdfPath, '%PDF-1.4\n%...\n'); // Minimal dummy PDF content

function log(msg) {
    fs.appendFileSync(LOG_FILE, msg + '\n');
    console.log(msg);
}

async function reproduce() {
    try {
        log(`Testing upload to ${API_URL}...`);

        const fileContent = fs.readFileSync(dummyPdfPath);
        const blob = new Blob([fileContent], { type: 'application/pdf' });

        const formData = new FormData();
        formData.append('file', blob, 'dummy.pdf');
        formData.append('message', 'Analyze this PDF');

        const response = await fetch(API_URL, {
            method: 'POST',
            body: formData
        });

        log(`Response Status: ${response.status}`);
        const text = await response.text();
        log(`Response Body: ${text}`);

    } catch (error) {
        log('Error during reproduction: ' + error.message);
        if (error.cause) log('Cause: ' + error.cause);
    } finally {
        if (fs.existsSync(dummyPdfPath)) {
            fs.unlinkSync(dummyPdfPath);
        }
    }
}

// Clear log file
if (fs.existsSync(LOG_FILE)) fs.unlinkSync(LOG_FILE);

reproduce();
