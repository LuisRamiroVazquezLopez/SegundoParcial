import PDFDocument from 'pdfkit';
import path from 'path';
import { company } from '../data/company.js';

export function generateCertificatePDF({ attempt, cert, user, date }) {
  const doc = new PDFDocument({ size: 'A4', margin: 50 });

  // ====== ENCABEZADO ======
  const headerHeight = 100;
  doc.rect(0, 0, doc.page.width, headerHeight).fill('#1f2937');

  // Nombre y eslogan (alineados a la izquierda)
  doc
    .fill('#ffffff')
    .fontSize(22)
    .text(company.name, 50, 30, { continued: false });

  doc
    .fontSize(12)
    .text(company.slogan, 50, 55);

  // Logo (alineado a la derecha pero más abajo, sin encimar el texto)
  try {
    doc.image(path.resolve(company.assets.logoPath), doc.page.width - 140, 25, { width: 90 });
  } catch {}

  // ====== CUERPO ======
  // Dejamos un margen generoso después del encabezado
  doc.moveDown(5);

  doc.fill('#000000').fontSize(26).text('CERTIFICADO DE COMPETENCIAS', { align: 'center' });

  doc.moveDown(1.5);
  doc.fontSize(14).text('Se certifica que', { align: 'center' });

  doc.moveDown(0.8);
  doc.fontSize(22).text(user.fullName, { align: 'center', underline: true });

  doc.moveDown(1);
  doc.fontSize(14).text('ha aprobado la certificación', { align: 'center' });

  doc.moveDown(0.8);
  doc.fontSize(18).text(cert.name, { align: 'center', bold: true });

  // ====== INFORMACIÓN INFERIOR ======
  doc.moveDown(2);
  doc.fontSize(12);
  doc.text(`Fecha: ${date.format('YYYY-MM-DD')}`, { align: 'center' });
  doc.moveDown(0.3);
  doc.text(`Ciudad: ${user.city || company.city}`, { align: 'center' });

  // ====== FIRMAS ======
  // Ubicamos las firmas bien abajo para que no choquen con el texto
  const yFirmas = doc.page.height - 220;

  // Firma del instructor
  try {
    doc.image(path.resolve(company.assets.instructorSignPath), 100, yFirmas, { width: 120 });
  } catch {}

  // Firma del director
  try {
    doc.image(path.resolve(company.assets.ceoSignPath), doc.page.width - 220, yFirmas, { width: 120 });
  } catch {}

  // Nombres y cargos
  const yTextoFirmas = yFirmas + 70;

  doc.fontSize(12);
  doc.text(company.instructorName, 80, yTextoFirmas, { width: 160, align: 'center' });
  doc.text(company.ceoName, doc.page.width - 240, yTextoFirmas, { width: 160, align: 'center' });

  doc.text('Instructor', 80, yTextoFirmas + 15, { width: 160, align: 'center' });
  doc.text('Director', doc.page.width - 240, yTextoFirmas + 15, { width: 160, align: 'center' });

  // ====== PIE DE PÁGINA ======
  doc.moveTo(50, doc.page.height - 80)
     .lineTo(doc.page.width - 50, doc.page.height - 80)
     .strokeColor('#d1d5db')
     .stroke();

  doc.fontSize(10)
     .fillColor('#6b7280')
     .text(company.website || 'www.ejemplo.com', 0, doc.page.height - 70, { align: 'center' });

  return doc;
}
