import encoding from 'k6/encoding';
import { readFileSync } from 'fs';

export function convertPDF(filepath){
    const pdfBuffer = readFileSync(filepath);
    const base64String = encoding.b64encode(pdfBuffer);
    return base64String;
}