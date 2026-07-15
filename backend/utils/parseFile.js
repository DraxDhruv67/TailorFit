const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');

/**
 * Extracts plain text from an uploaded resume file buffer.
 * Supports PDF and DOCX. Throws a descriptive error for unsupported types.
 */
async function extractTextFromFile(buffer, mimeType, fileName) {
  const lowerName = (fileName || '').toLowerCase();

  if (mimeType === 'application/pdf' || lowerName.endsWith('.pdf')) {
    const result = await pdfParse(buffer);
    return cleanText(result.text);
  }

  if (
    mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    lowerName.endsWith('.docx')
  ) {
    const result = await mammoth.extractRawText({ buffer });
    return cleanText(result.value);
  }

  if (mimeType === 'text/plain' || lowerName.endsWith('.txt')) {
    return cleanText(buffer.toString('utf-8'));
  }

  throw new Error('Unsupported file type. Please upload a PDF, DOCX, or TXT file.');
}

function cleanText(text) {
  return text
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

module.exports = { extractTextFromFile };
