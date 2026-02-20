import html2pdf from 'html2pdf.js';

export const generatePDF = async (html: string, fileName: string) => {
  try {
    const opt = {
      margin: 0.5,
      filename: `${fileName.replace(/\s+/g, '_')}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
    };
    
    await html2pdf().set(opt).from(html).save();
    
    console.log('PDF downloaded successfully');
    return { filePath: 'Downloaded to browser' };
  } catch (error) {
    console.error('PDF generation error:', error);
    throw error;
  }
};
