import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';
import { Alert, Platform } from 'react-native';

export const generatePDF = async (html: string, fileName: string): Promise<{ uri: string }> => {
  try {
    // Generate PDF using expo-print
    const { uri } = await Print.printToFileAsync({
      html,
      base64: false,
    });

    // Create proper filename
    const sanitizedFileName = fileName.replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_]/g, '');
    const newUri = `${FileSystem.documentDirectory}${sanitizedFileName}.pdf`;

    // Move file to documents directory with proper name
    await FileSystem.moveAsync({
      from: uri,
      to: newUri,
    });

    // Share the file
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(newUri, {
        mimeType: 'application/pdf',
        dialogTitle: `Share ${fileName}`,
        UTI: 'com.adobe.pdf',
      });
    } else {
      Alert.alert('Success', `PDF saved to: ${newUri}`);
    }

    return { uri: newUri };
  } catch (error) {
    console.error('PDF generation error:', error);
    Alert.alert('Error', 'Failed to generate PDF. Please try again.');
    throw error;
  }
};
