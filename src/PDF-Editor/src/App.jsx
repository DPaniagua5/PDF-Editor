import React, { useState } from 'react';
import { Layers, Scissors, Trash2, RotateCw, Hash, ArrowLeft, Edit3 } from 'lucide-react';
import ToolWrapper from './components/ToolWrapper';
import PdfEditor from './components/PdfEditor'; // Importamos el nuevo editor

function App() {
  const [activeTool, setActiveTool] = useState(null);

  // 1. Agregamos 'edit' a la lista de herramientas
  const tools = [
    { id: 'merge', name: 'Unir PDF', icon: <Layers />, desc: 'Combina varios archivos en uno solo.', color: 'bg-blue-500' },
    { id: 'edit', name: 'Editar PDF', icon: <Edit3 />, desc: 'Añade texto y firmas a tu documento.', color: 'bg-green-600' },
    { id: 'delete', name: 'Eliminar Hojas', icon: <Trash2 />, desc: 'Quita páginas innecesarias.', color: 'bg-red-500' },
    { id: 'rotate', name: 'Rotar PDF', icon: <RotateCw />, desc: 'Gira las páginas de tu archivo.', color: 'bg-orange-500' },
  ];

  // Función para volver al menú
  const goBack = () => setActiveTool(null);

  // Vista de Herramienta Activa
  if (activeTool) {
    const toolInfo = tools.find(t => t.id === activeTool);
    
    return (
      <div className="min-h-screen bg-slate-50 p-6">
        <div className="max-w-5xl mx-auto">
          <button 
            onClick={goBack}
            className="flex items-center gap-2 text-slate-600 hover:text-red-600 mb-8 transition-colors font-medium"
          >
            <ArrowLeft size={20} /> Volver al menú principal
          </button>

          {/* Renderizado Condicional: Si es 'edit' cargamos el Editor, si no, el Wrapper general */}
          {activeTool === 'edit' ? (
            <div className="bg-white p-8 rounded-2xl shadow-lg border border-slate-200">
               <h2 className="text-3xl font-bold mb-6 flex items-center gap-3">
                <Edit3 className="text-green-600" /> {toolInfo.name}
              </h2>
              <PdfEditor /> 
            </div>
          ) : (
            <ToolWrapper type={activeTool} title={toolInfo.name} icon={toolInfo.icon} />
          )}
        </div>
      </div>
    );
  }

  // Vista del Menú Principal
  return (
    <div className="min-h-screen bg-slate-50 p-8 font-sans text-slate-800">
      <header className="max-w-5xl mx-auto text-center mb-16">
        <h1 className="text-5xl font-extrabold mb-4 bg-gradient-to-r from-red-600 to-orange-500 bg-clip-text text-transparent">
          PDF Master Privado
        </h1>
        <p className="text-lg text-slate-500">
          Herramientas profesionales. 100% en tu navegador.
        </p>
      </header>

      <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tools.map((tool) => (
          <div 
            key={tool.id}
            onClick={() => setActiveTool(tool.id)}
            className="group bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer"
          >
            <div className={`${tool.color} w-12 h-12 rounded-lg flex items-center justify-center text-white mb-4 group-hover:scale-110 transition-transform`}>
              {tool.icon}
            </div>
            <h3 className="text-xl font-bold mb-2">{tool.name}</h3>
            <p className="text-slate-500 text-sm">{tool.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;