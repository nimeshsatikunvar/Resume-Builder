import { Alert, Platform } from 'react-native';

export const generatePDF = async (html: string, fileName: string): Promise<{ uri: string }> => {
  try {
    // For web, create a new window with print functionality
    const printWindow = window.open('', '_blank');
    
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>${fileName}</title>
          <style>
            @media print {
              body { margin: 0; padding: 20px; }
            }
          </style>
        </head>
        <body>
          ${html}
          <script>
            window.onload = function() {
              window.print();
              window.onafterprint = function() {
                window.close();
              };
            };
          </script>
        </body>
        </html>
      `);
      printWindow.document.close();
    } else {
      // Fallback: Create downloadable HTML
      const blob = new Blob([html], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${fileName}.html`;
      link.click();
      URL.revokeObjectURL(url);
      
      alert('PDF export opened in print dialog. Use "Save as PDF" option.');
    }

    return { uri: 'web-print' };
  } catch (error) {
    console.error('PDF generation error:', error);
    alert('Failed to generate PDF. Please try again.');
    throw error;
  }
};
