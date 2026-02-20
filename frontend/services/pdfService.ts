import RNHTMLtoPDF from 'react-native-html-to-pdf';
import { Alert } from 'react-native';

export const generatePDF = async (html: string, fileName: string) => {
  try {
    const options = {
      html,
      fileName: fileName.replace(/\s+/g, '_'),
      directory: 'Documents',
    };
    const file = await RNHTMLtoPDF.convert(options);
    Alert.alert('Success', `PDF saved to: ${file.filePath}`);
    return file;
  } catch (error) {
    console.error('PDF generation error:', error);
    Alert.alert('Error', 'Failed to generate PDF');
    throw error;
  }
};
