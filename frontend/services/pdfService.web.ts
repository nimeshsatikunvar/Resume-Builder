// Simple web PDF service - for MVP, we'll show a message
// In production, you could use jsPDF or similar

export const generatePDF = async (html: string, fileName: string) => {
  try {
    // For MVP on web, we'll just show an alert
    // You can add proper PDF generation later with jsPDF or another library
    alert('PDF export is currently available on mobile devices only. Please use the iOS or Android app to export PDFs.');
    
    console.log('PDF requested for web - feature not available in MVP');
    return { filePath: 'Web PDF not implemented in MVP' };
  } catch (error) {
    console.error('PDF generation error:', error);
    throw error;
  }
};
