import React, { useState } from 'react';
import { mergePDFs, rotatePDF } from '../utils/pdfEngine';
import download from 'downloadjs';

function ToolWrapper({ type, title }) {
  const [files, setFiles] = useState([]);

  const handleAction = async () => {
    let result;
    if (type === 'merge') result = await mergePDFs(files);
    if (type === 'rotate') result = await rotatePDF(files[0]);
    // ... agregar las demás condiciones
    
    download(result, `${type}_resultado.pdf`, "application/pdf");
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 rounded-2xl shadow-lg border border-slate-200">
      <h2 className="text-2xl font-bold mb-6">{title}</h2>
      <input 
        type="file" 
        multiple={type === 'merge'} 
        onChange={(e) => setFiles(Array.from(e.target.files))}
        className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-red-50 file:text-red-700 hover:file:bg-red-100 mb-6"
      />
      <button 
        onClick={handleAction}
        disabled={files.length === 0}
        className="w-full bg-slate-800 text-white py-3 rounded-xl font-bold hover:bg-black disabled:bg-slate-300 transition-colors"
      >
        Procesar y Descargar
      </button>
    </div>
  );
}

export default ToolWrapper;