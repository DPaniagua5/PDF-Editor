import { PDFDocument, rgb } from 'pdf-lib';

// UNIR
export const mergePDFs = async (pdfFiles) => {
  const mergedPdf = await PDFDocument.create();
  for (const file of pdfFiles) {
    const pdf = await PDFDocument.load(await file.arrayBuffer());
    const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
    copiedPages.forEach(page => mergedPdf.addPage(page));
  }
  return await mergedPdf.save();
};

// ELIMINAR PÁGINAS (Ejemplo: eliminar la página 1)
export const removePages = async (pdfFile, pageIndexesToRemove) => {
  const pdf = await PDFDocument.load(await pdfFile.arrayBuffer());
  // Se eliminan de atrás hacia adelante para no arruinar los índices
  pageIndexesToRemove.sort((a, b) => b - a).forEach(index => {
    pdf.removePage(index);
  });
  return await pdf.save();
};

// ROTAR TODAS LAS PÁGINAS 90 GRADOS
export const rotatePDF = async (pdfFile) => {
  const pdf = await PDFDocument.load(await pdfFile.arrayBuffer());
  const pages = pdf.getPages();
  pages.forEach(page => {
    const currentRotation = page.getRotation().angle;
    page.setRotation({ angle: currentRotation + 90 });
  });
  return await pdf.save();
};