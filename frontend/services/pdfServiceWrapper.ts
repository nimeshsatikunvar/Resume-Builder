import { Platform } from 'react-native';

let pdfModule: any;

if (Platform.OS === 'web') {
  pdfModule = require('./pdfService.web');
} else {
  pdfModule = require('./pdfService');
}

export const generatePDF = pdfModule.generatePDF;
