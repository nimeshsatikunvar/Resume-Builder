import { Platform } from 'react-native';

let pdfModule: any = null;
let generatePDFFunc: any = null;

// Lazy load PDF module only when needed
const getPDFModule = () => {
  if (!pdfModule) {
    if (Platform.OS === 'web') {
      pdfModule = require('./pdfService.web');
    } else {
      pdfModule = require('./pdfService');
    }
    generatePDFFunc = pdfModule.generatePDF;
  }
  return generatePDFFunc;
};

export const generatePDF = async (html: string, fileName: string) => {
  const pdfGenerator = getPDFModule();
  return await pdfGenerator(html, fileName);
};
