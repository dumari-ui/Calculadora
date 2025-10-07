import jsPDF from 'jspdf';
import 'jspdf-autotable';

export const generateQuotationPDF = async ({ clientData, measurements, results, date }) => {
  const doc = new jsPDF();
  
  // Colors
  const primaryBlue = [59, 130, 246]; // Blue
  const darkGray = [75, 85, 99];
  const lightGray = [156, 163, 175];
  
  // Helper function to add logo placeholder
  const addLogo = () => {
    // Logo placeholder - you can replace this with actual logo
    doc.setFillColor(59, 130, 246);
    doc.circle(25, 25, 8, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('D', 22, 28);
  };
  
  // Header
  addLogo();
  
  doc.setTextColor(darkGray[0], darkGray[1], darkGray[2]);
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.text('DUMARI', 45, 25);
  
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text('Materiales de Construcción', 45, 32);
  
  // Date and quotation number
  doc.setTextColor(lightGray[0], lightGray[1], lightGray[2]);
  doc.setFontSize(10);
  doc.text(`Fecha: ${date.toLocaleDateString('es-MX', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  })}`, 150, 20);
  doc.text(`Cotización #: COT-${date.getTime().toString().slice(-6)}`, 150, 28);
  
  // Title
  doc.setTextColor(primaryBlue[0], primaryBlue[1], primaryBlue[2]);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('COTIZACIÓN DE LOSA', 20, 50);
  
  // Client information
  doc.setTextColor(darkGray[0], darkGray[1], darkGray[2]);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('DATOS DEL CLIENTE:', 20, 65);
  
  doc.setFont('helvetica', 'normal');
  doc.text(`Cliente: ${clientData.name}`, 20, 75);
  doc.text(`Obra: ${clientData.project}`, 20, 83);
  
  // Project specifications
  doc.setFont('helvetica', 'bold');
  doc.text('ESPECIFICACIONES DEL PROYECTO:', 20, 100);
  
  doc.setFont('helvetica', 'normal');
  const longSideText = `${measurements.longSide} ${measurements.longSideUnit === 'meters' ? 'metros' : 'centímetros'}`;
  const shortSideText = `${measurements.shortSide} ${measurements.shortSideUnit === 'meters' ? 'metros' : 'centímetros'}`;
  
  doc.text(`Lado Largo: ${longSideText}`, 20, 110);
  doc.text(`Lado Corto: ${shortSideText}`, 20, 118);
  doc.text(`Área Total: ${results.area} m²`, 20, 126);
  
  if (results.discountPercentage > 0) {
    doc.text(`Descuento Aplicado: ${results.discountPercentage}%`, 20, 134);
  }
  
  // Materials table
  const tableData = [
    ['Semiviguetas', results.semiviguetas.quantity.toString(), 'piezas', `Longitud: ${results.semiviguetas.length}m c/u`],
    ['Bovedillas', results.bovedillas.quantity.toString(), 'piezas', '15x25x77 cm'],
    ['Malla', results.malla.area.toString(), 'm²', '6x6-10-10 + 10% traslape']
  ];
  
  doc.autoTable({
    head: [['Material', 'Cantidad', 'Unidad', 'Especificación']],
    body: tableData,
    startY: results.discountPercentage > 0 ? 145 : 137,
    theme: 'grid',
    headStyles: {
      fillColor: primaryBlue,
      textColor: [255, 255, 255],
      fontSize: 11,
      fontStyle: 'bold'
    },
    bodyStyles: {
      fontSize: 10,
      textColor: darkGray
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252]
    },
    margin: { left: 20, right: 20 }
  });
  
  // Price summary
  const finalY = doc.lastAutoTable.finalY + 15;
  
  // Price box
  doc.setDrawColor(primaryBlue[0], primaryBlue[1], primaryBlue[2]);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(20, finalY, 170, results.discountPercentage > 0 ? 35 : 25, 3, 3, 'FD');
  
  // Price details
  let priceY = finalY + 10;
  
  if (results.discountPercentage > 0) {
    doc.setTextColor(lightGray[0], lightGray[1], lightGray[2]);
    doc.setFontSize(10);
    doc.text(`Subtotal: $${results.subtotalPrice.toLocaleString()}`, 25, priceY);
    
    doc.setTextColor(220, 38, 38); // Red for discount
    doc.text(`Descuento ${results.discountPercentage}%: -$${results.discountAmount.toLocaleString()}`, 25, priceY + 8);
    priceY += 8;
  }
  
  doc.setTextColor(darkGray[0], darkGray[1], darkGray[2]);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(`TOTAL: $${results.totalPrice.toLocaleString()}`, 25, priceY + 10);
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Precio promedio: $${results.pricePerM2.toLocaleString()} por m²`, 120, priceY + 10);
  
  // Footer
  const pageHeight = doc.internal.pageSize.height;
  doc.setTextColor(lightGray[0], lightGray[1], lightGray[2]);
  doc.setFontSize(9);
  doc.text('Esta cotización tiene vigencia de 30 días.', 20, pageHeight - 30);
  doc.text('Para dudas o aclaraciones, contacte con Dumari.', 20, pageHeight - 22);
  
  // Company info footer
  doc.setTextColor(primaryBlue[0], primaryBlue[1], primaryBlue[2]);
  doc.setFont('helvetica', 'bold');
  doc.text('DUMARI - Materiales de Construcción', 20, pageHeight - 10);
  
  // Generate filename
  const filename = `Cotizacion_${clientData.name.replace(/\s+/g, '_')}_${date.toLocaleDateString('es-MX').replace(/\//g, '-')}.pdf`;
  
  // Save the PDF
  doc.save(filename);
};