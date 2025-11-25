import React, { useState } from 'react';
import { Activity, ActivityType, ComplexityLevel } from '../types';
import { Ruler, Upload, FileImage, X, Save, FileText } from 'lucide-react';
import { Button } from './Button';

interface TechnicalDrawingManagementProps {
  activities: Activity[];
  onSave?: (activity: Activity) => void;
}

export const TechnicalDrawingManagement: React.FC<TechnicalDrawingManagementProps> = ({ activities, onSave }) => {
  // Filter only drawings
  const drawings = activities.filter(a => a.type === ActivityType.NEW_DRAWING);
  const [editingItem, setEditingItem] = useState<Activity | null>(null);

  // Helper to handle file upload simulation
  const handleFileUpload = (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent opening modal
    // In a real app, this would trigger a file input and upload to server
    alert(`Simulação: Abrindo seletor de arquivos para o ID ${id}`);
  };

  const handleRowClick = (item: Activity) => {
    setEditingItem(item);
  };

  const handleSaveChanges = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingItem && onSave) {
      onSave(editingItem);
      setEditingItem(null);
    }
  };

  const getComplexityBadge = (level?: ComplexityLevel) => {
    switch (level) {
      case 'Alta':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-700 border border-red-200">Alta</span>;
      case 'Média':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-yellow-100 text-yellow-700 border border-yellow-200">Média</span>;
      case 'Baixa':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-700 border border-green-200">Baixa</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-500">Não classificado</span>;
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col h-full relative">
      <div className="p-6 border-b border-slate-200 flex justify-between items-center bg-slate-50">
        <div>
           <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
             <Ruler size={20} className="text-indigo-600"/>
             Gestão de Desenhos Técnicos
           </h3>
           <p className="text-sm text-slate-500 mt-1">Controle de máquinas, complexidade e arquivos de projeto</p>
        </div>
      </div>
      
      <div className="overflow-auto flex-1">
        <table className="w-full text-left border-collapse min-w-[1000px]">
          <thead className="bg-slate-100 sticky top-0 z-10 shadow-sm">
            <tr>
              <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200">Nº Desenho</th>
              <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200">Máquina</th>
              <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200">Setor</th>
              <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200">Descrição / Info Coletada</th>
              <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200">Complexidade</th>
              <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200">Data Requisitada</th>
              <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200 text-right">Arquivo</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {drawings.length > 0 ? (
              drawings.map((item) => (
                <tr 
                  key={item.id} 
                  onClick={() => handleRowClick(item)}
                  className="hover:bg-slate-50 transition-colors group cursor-pointer"
                  title="Clique para editar detalhes do desenho"
                >
                  <td className="py-4 px-4 text-sm font-semibold text-indigo-700 bg-slate-50/50">
                    {item.drawingNumber || '-'}
                  </td>
                  <td className="py-4 px-4 text-sm font-medium text-slate-800">
                    {item.machine || '-'}
                  </td>
                  <td className="py-4 px-4 text-sm text-slate-600">
                    {item.sector || '-'}
                  </td>
                  <td className="py-4 px-4 text-sm text-slate-700">
                    {item.description}
                  </td>
                  <td className="py-4 px-4">
                    {getComplexityBadge(item.complexity)}
                  </td>
                  <td className="py-4 px-4 text-sm text-slate-600 font-mono">
                    {item.requestedDate ? new Date(item.requestedDate).toLocaleDateString('pt-BR') : '-'}
                  </td>
                  <td className="py-4 px-4 text-right">
                    {item.attachmentUrl ? (
                      <div className="flex justify-end gap-2">
                        <Button 
                          variant="secondary" 
                          className="h-8 text-xs px-3 gap-1 !bg-indigo-50 !text-indigo-700 !border-indigo-100 hover:!bg-indigo-100"
                          onClick={(e) => { e.stopPropagation(); }}
                        >
                          <FileImage size={14} />
                          Ver Desenho
                        </Button>
                      </div>
                    ) : (
                      <div className="flex justify-end">
                        <Button 
                          variant="ghost" 
                          className="h-8 text-xs px-3 gap-1 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50"
                          onClick={(e) => handleFileUpload(item.id, e)}
                        >
                          <Upload size={14} />
                          Anexar
                        </Button>
                      </div>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="py-12 text-center text-slate-400">
                  Nenhum desenho técnico registrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

       {/* Edit Details Modal */}
       {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
           <div className="bg-white rounded-2xl w-full max-w-2xl shadow-xl border border-slate-100 overflow-hidden animate-in fade-in zoom-in duration-200">
              <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-slate-50">
                 <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                   <Ruler size={20} className="text-indigo-600"/> 
                   Editar Desenho Técnico
                 </h2>
                 <button onClick={() => setEditingItem(null)} className="text-slate-400 hover:text-slate-600 transition-colors">
                   <X size={20} />
                 </button>
              </div>
              
              <form onSubmit={handleSaveChanges} className="p-6 space-y-6">
                 
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    
                    {/* ID & Complexity */}
                    <div>
                       <label className="block text-sm font-medium text-slate-700 mb-1">Nº do Desenho</label>
                       <input 
                          type="text"
                          value={editingItem.drawingNumber || ''}
                          onChange={(e) => setEditingItem({...editingItem, drawingNumber: e.target.value})}
                          placeholder="Ex: DES-2023-001"
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none text-slate-800 text-sm"
                       />
                    </div>
                     <div>
                       <label className="block text-sm font-medium text-slate-700 mb-1">Complexidade</label>
                       <select 
                          value={editingItem.complexity || 'Média'}
                          onChange={(e) => setEditingItem({...editingItem, complexity: e.target.value as ComplexityLevel})}
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none text-slate-800 text-sm"
                       >
                         <option value="Baixa">Baixa</option>
                         <option value="Média">Média</option>
                         <option value="Alta">Alta</option>
                       </select>
                    </div>

                    {/* Machine & Sector */}
                    <div>
                       <label className="block text-sm font-medium text-slate-700 mb-1">Máquina</label>
                       <input 
                          type="text"
                          value={editingItem.machine || ''}
                          onChange={(e) => setEditingItem({...editingItem, machine: e.target.value})}
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm"
                       />
                    </div>
                    <div>
                       <label className="block text-sm font-medium text-slate-700 mb-1">Setor</label>
                       <input 
                          type="text"
                          value={editingItem.sector || ''}
                          onChange={(e) => setEditingItem({...editingItem, sector: e.target.value})}
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm"
                       />
                    </div>

                    {/* Date */}
                    <div>
                       <label className="block text-sm font-medium text-slate-700 mb-1">Data Requisitada</label>
                       <input 
                          type="date"
                          value={editingItem.requestedDate || ''}
                          onChange={(e) => setEditingItem({...editingItem, requestedDate: e.target.value})}
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm"
                       />
                    </div>
                    <div>
                       <label className="block text-sm font-medium text-slate-700 mb-1">Data Início</label>
                       <input 
                          type="date"
                          value={editingItem.date}
                          onChange={(e) => setEditingItem({...editingItem, date: e.target.value})}
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm"
                       />
                    </div>

                    <div className="col-span-1 md:col-span-2">
                       <label className="block text-sm font-medium text-slate-700 mb-1">Descrição / Informações Coletadas</label>
                       <textarea 
                         rows={4}
                         value={editingItem.description}
                         onChange={(e) => setEditingItem({...editingItem, description: e.target.value})}
                         className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none text-slate-800 resize-none"
                       />
                    </div>
                 </div>
                 
                 <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                    <Button type="button" variant="ghost" onClick={() => setEditingItem(null)}>Cancelar</Button>
                    <Button type="submit" className="gap-2">
                      <Save size={16} /> Salvar Alterações
                    </Button>
                 </div>
              </form>
           </div>
        </div>
      )}
    </div>
  );
};