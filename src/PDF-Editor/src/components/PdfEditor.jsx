import React, { useEffect, useRef, useState } from 'react';
import * as fabric from 'fabric';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist';
import { Type, Download, Trash2, Palette, ChevronLeft, ChevronRight, LayoutList } from 'lucide-react';

// Esta es la forma correcta de cargar el worker en Vite sin errores de CDN
import pdfWorker from 'pdfjs-dist/build/pdf.worker.mjs?url';
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

function PdfEditor() {
  const [file, setFile] = useState(null);
  const [pagesData, setPagesData] = useState([]); // Guardar miniaturas
  const [currentPage, setCurrentPage] = useState(1);
  const [numPages, setNumPages] = useState(0);
  const [textColor, setTextColor] = useState('#000000');
  
  const fabricCanvasRef = useRef(null);
  const canvasElementRef = useRef(null);

  // 1. Cargar el PDF y generar miniaturas
  // 1. Cargar el PDF y generar miniaturas
const handleFileLoad = async (e) => {
  const selectedFile = e.target.files[0];
  if (!selectedFile) return;
  setFile(selectedFile);

  const arrayBuffer = await selectedFile.arrayBuffer();
  
  // IMPORTANTE: Hacemos una copia para las miniaturas 
  // así el original queda intacto para el editor
  const bufferForThumbnails = arrayBuffer.slice(0);
  
  const loadingTask = pdfjsLib.getDocument({ data: bufferForThumbnails });
  const pdf = await loadingTask.promise;
  setNumPages(pdf.numPages);

  const thumbnails = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale: 0.2 });
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    canvas.height = viewport.height;
    canvas.width = viewport.width;
    await page.render({ canvasContext: context, viewport }).promise;
    thumbnails.push(canvas.toDataURL());
  }
  setPagesData(thumbnails);

  // Renderizar la página principal usando otra copia del buffer
  renderPageToCanvas(1, arrayBuffer.slice(0)); 
};

// 2. Renderizar página específica
const renderPageToCanvas = async (pageNum, dataBuffer = null) => {
  // Si no recibimos un buffer, intentamos sacar uno nuevo del archivo
  const buffer = dataBuffer || await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: buffer.slice(0) });
  const pdf = await loadingTask.promise;
  
  const page = await pdf.getPage(pageNum);
  const viewport = page.getViewport({ scale: 1.5 });

  if (fabricCanvasRef.current) {
    fabricCanvasRef.current.dispose();
  }

  // Crear el canvas de Fabric
  const fCanvas = new fabric.Canvas(canvasElementRef.current, {
    height: viewport.height,
    width: viewport.width,
  });

  const tempCanvas = document.createElement('canvas');
  const context = tempCanvas.getContext('2d');
  tempCanvas.height = viewport.height;
  tempCanvas.width = viewport.width;

  await page.render({ canvasContext: context, viewport }).promise;
  
  fabric.Image.fromURL(tempCanvas.toDataURL(), (img) => {
    fCanvas.setBackgroundImage(img, fCanvas.renderAll.bind(fCanvas));
  });

  fabricCanvasRef.current = fCanvas;
  setCurrentPage(pageNum);
};

  const addTextbox = () => {
    const text = new fabric.IText('Nuevo Texto', {
      left: 50, top: 50, fontFamily: 'Helvetica', fontSize: 24, fill: textColor,
    });
    fabricCanvasRef.current.add(text);
  };

  return (
    <div className="h-[85vh] flex flex-col bg-slate-100 rounded-xl overflow-hidden border border-slate-300">
      {!file ? (
        <div className="flex-1 flex items-center justify-center bg-white">
          <label className="cursor-pointer p-10 border-2 border-dashed border-slate-300 rounded-2xl hover:border-blue-500 transition-all text-center">
            <input type="file" accept=".pdf" onChange={handleFileLoad} className="hidden" />
            <LayoutList className="mx-auto w-12 h-12 text-slate-400 mb-2" />
            <p className="font-medium text-slate-600">Seleccionar PDF para anotar</p>
          </label>
        </div>
      ) : (
        <>
          {/* BARRA SUPERIOR DE HERRAMIENTAS */}
          <div className="bg-white border-b border-slate-200 p-3 flex items-center justify-between shadow-sm z-10">
            <div className="flex items-center gap-2">
              <button onClick={addTextbox} className="p-2 hover:bg-slate-100 rounded-lg flex items-center gap-2 text-sm font-semibold">
                <Type size={18} className="text-blue-600" /> Texto
              </button>
              <div className="h-6 w-[1px] bg-slate-200 mx-2" />
              <input type="color" value={textColor} onChange={(e) => setTextColor(e.target.value)} className="w-8 h-8 cursor-pointer rounded" />
            </div>
            
            <div className="flex items-center gap-4 bg-slate-50 px-4 py-1 rounded-full border border-slate-200">
              <button onClick={() => currentPage > 1 && renderPageToCanvas(currentPage - 1)} className="hover:text-blue-600"><ChevronLeft size={20}/></button>
              <span className="text-sm font-bold">{currentPage} / {numPages}</span>
              <button onClick={() => currentPage < numPages && renderPageToCanvas(currentPage + 1)} className="hover:text-blue-600"><ChevronRight size={20}/></button>
            </div>

            <button className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg font-bold text-sm flex items-center gap-2 transition-all">
              <Download size={18} /> Terminar
            </button>
          </div>

          <div className="flex-1 flex overflow-hidden">
            {/* BARRA LATERAL IZQUIERDA (MINIATURAS) */}
            <div className="w-48 bg-slate-50 border-r border-slate-200 overflow-y-auto p-4 space-y-4 shadow-inner">
              {pagesData.map((img, idx) => (
                <div 
                  key={idx} 
                  onClick={() => renderPageToCanvas(idx + 1)}
                  className={`cursor-pointer transition-all p-1 rounded-md ${currentPage === idx + 1 ? 'ring-2 ring-blue-500 shadow-md' : 'opacity-70 hover:opacity-100'}`}
                >
                  <img src={img} alt={`Página ${idx + 1}`} className="w-full bg-white border border-slate-300" />
                  <p className="text-[10px] text-center mt-1 font-bold text-slate-500">{idx + 1}</p>
                </div>
              ))}
            </div>

            {/* ÁREA CENTRAL DE EDICIÓN */}
            <div className="flex-1 overflow-auto bg-slate-200 p-10 flex justify-center items-start scrollbar-thin scrollbar-thumb-slate-400">
              <div className="bg-white shadow-2xl mb-10">
                <canvas ref={canvasElementRef} />
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default PdfEditor;