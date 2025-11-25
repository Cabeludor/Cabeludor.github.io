import React, { useRef, useState } from 'react';
import { Activity, ActivityType, PurchaseStatus } from '../types';
import { AlertCircle, CheckCircle2, Clock, FileText, FileSpreadsheet, Upload, X, Save, Trash2 } from 'lucide-react';
import { Button } from './Button';
import * as XLSX from 'xlsx';

interface PurchaseTrackingTableProps {
  activities: Activity[];
  onImport?: (activities: Activity[]) => void;
  onSave?: (activity: Activity) => void;
}

export const PurchaseTrackingTable: React.FC<PurchaseTrackingTableProps> = ({ activities, onImport, onSave }) => {
  // Filter only purchase requests
  const purchases = activities.filter(a => a.type === ActivityType.PURCHASE_REQUEST);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importing, setImporting] = useState(false);
  
  // Edit Modal State
  const [editingItem, setEditingItem] = useState<Activity | null>(null);

  const handleImportClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const processRow = (row: any): Partial<Activity> | null => {
    // Normalizing keys to lowercase for flexible matching
    const normalizedRow: any = {};
    Object.keys(row).forEach(key => {
      normalizedRow[key.toLowerCase().trim()] = row[key];
    });

    // Helper to find value by possible headers
    const findValue = (possibleHeaders: string[]) => {
      for (const h of possibleHeaders) {
        if (normalizedRow[h] !== undefined) return normalizedRow[h];
      }
      return undefined;
    };

    // Extract Description (Mandatory)
    // Added more specific column names based on common spreadsheets
    const description = findValue(['descrição', 'descricao', 'item', 'material', 'produto', 'serviço']);
    if (!description) return null;

    // Extract Date (If not present, use today)
    let date = new Date().toISOString().split('T')[0];
    const rawDate = findValue(['data', 'data emissão', 'emissão', 'emissao', 'data solicitação', 'dt inicio', 'inicio']);
    if (rawDate) {
      // Handle Excel Serial Date
      if (typeof rawDate === 'number') {
        const d = new Date(Math.round((rawDate - 25569) * 86400 * 1000));
        date = d.toISOString().split('T')[0];
      } else if (typeof rawDate === 'string') {
        // Try to parse string date (assuming dd/mm/yyyy or yyyy-mm-dd)
        if (rawDate.includes('/')) {
            const parts = rawDate.split('/');
            if(parts.length === 3) date = `${parts[2]}-${parts[1]}-${parts[0]}`; // Convert to YYYY-MM-DD
        } else {
            const d = new Date(rawDate);
            if (!isNaN(d.getTime())) date = d.toISOString().split('T')[0];
        }
      }
    }

    // Extract Status
    let status: PurchaseStatus = 'Aberto';
    const rawStatus = findValue(['situação', 'situacao', 'status', 'estado', 'fase']);
    if (rawStatus) {
      const s = String(rawStatus).toLowerCase();
      if (s.includes('aprov')) status = 'Aprovado';
      else if (s.includes('conclu') || s.includes('final') || s.includes('entregue')) status = 'Concluído';
      else if (s.includes('cancel')) status = 'Cancelado';
      else if (s.includes('pedido') || s.includes('emitido') || s.includes('comprado')) status = 'Pedido Emitido';
    }

    // Extract Value
    let totalValue = 0;
    const rawValue = findValue(['valor', 'valor total', 'preço', 'total', 'valor estimado']);
    if (rawValue) {
        if (typeof rawValue === 'number') totalValue = rawValue;
        else if (typeof rawValue === 'string') {
            totalValue = parseFloat(rawValue.replace('R$', '').replace('.', '').replace(',', '.'));
        }
    }

    return {
      fluigId: String(findValue(['fluig', 'nº fluig', 'numero fluig', 'id fluig']) || ''),
      scId: String(findValue(['sc', 'nº sc', 'numero sc', 'solicitação', 'solicitacao']) || ''),
      pcId: String(findValue(['pc', 'nº pc', 'pedido', 'pedido de compra']) || ''),
      description: String(description),
      purpose: String(findValue(['finalidade', 'motivo', 'justificativa', 'aplicação']) || ''),
      manufacturer: String(findValue(['fabricante', 'fornecedor']) || ''),
      responsible: String(findValue(['responsável', 'responsavel', 'solicitante', 'requisitante']) || ''),
      date,
      status,
      totalValue,
      type: ActivityType.PURCHASE_REQUEST,
      createdAt: Date.now(),
      id: Math.random().toString(36).substr(2, 9)
    };
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImporting(true);
    const reader = new FileReader();
    
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        
        // Grab first sheet
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        
        // Convert to JSON
        const data = XLSX.utils.sheet_to_json(ws);
        
        const newActivities: Activity[] = [];
        
        data.forEach((row: any) => {
          const mapped = processRow(row);
          if (mapped) {
            newActivities.push(mapped as Activity);
          }
        });

        if (newActivities.length > 0 && onImport) {
          onImport(newActivities);
          alert(`${newActivities.length} registros importados com sucesso! O filtro de data foi limpo para exibir todos os itens.`);
        } else {
            alert("Nenhum registro válido encontrado. Verifique se a planilha possui colunas como 'Descrição', 'Data' ou 'Status'.");
        }

      } catch (error) {
        console.error("Erro ao ler Excel", error);
        alert("Erro ao processar o arquivo. Certifique-se que é um Excel válido.");
      } finally {
        setImporting(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    
    reader.readAsBinaryString(file);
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

  // Helper to format currency
  const formatCurrency = (value?: number) => {
    if (value === undefined) return '-';
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  // Helper to format date
  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('pt-BR');
  };

  // Logic to check delay
  const isOverdue = (forecastDate?: string, status?: string) => {
    if (!forecastDate) return false;
    if (status === 'Concluído' || status === 'Cancelado') return false;
    
    const forecast = new Date(forecastDate);
    const today = new Date();
    // Reset time for fair comparison
    today.setHours(0, 0, 0, 0);
    forecast.setHours(0, 0, 0, 0);

    return today > forecast;
  };

  const getStatusBadge = (status?: string, delayed?: boolean) => {
    if (delayed) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-700 border border-red-200">
          <AlertCircle size={12} />
          Atrasado
        </span>
      );
    }

    switch (status) {
      case 'Concluído':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">Concluído</span>;
      case 'Pedido Emitido':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700">Pedido Emitido</span>;
      case 'Aprovado':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-700">Aprovado</span>;
      case 'Cancelado':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600 line-through">Cancelado</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700">Aberto</span>;
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col h-full relative">
      <div className="p-6 border-b border-slate-200 flex justify-between items-center bg-slate-50">
        <div>
           <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
             <FileText size={20} className="text-indigo-600"/>
             Acompanhamento de Compras
           </h3>
           <p className="text-sm text-slate-500 mt-1">Rastreio detalhado de SCs e status de entrega</p>
        </div>
        <div className="flex gap-2 text-xs items-center">
          <div className="hidden sm:flex gap-2 mr-4">
             <div className="flex items-center gap-1 px-3 py-1 bg-red-50 text-red-700 rounded-md border border-red-100">
                <AlertCircle size={14} /> Atrasado
             </div>
             <div className="flex items-center gap-1 px-3 py-1 bg-green-50 text-green-700 rounded-md border border-green-100">
                <CheckCircle2 size={14} /> No Prazo
             </div>
          </div>
          
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            className="hidden" 
            accept=".xlsx, .xls, .csv"
          />
          <Button 
             variant="secondary" 
             onClick={handleImportClick} 
             isLoading={importing}
             className="!py-1.5 !px-3 gap-2 bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
          >
             <FileSpreadsheet size={16} /> Importar Excel
          </Button>
        </div>
      </div>
      
      <div className="overflow-auto flex-1">
        <table className="w-full text-left border-collapse min-w-[1200px]">
          <thead className="bg-slate-100 sticky top-0 z-10 shadow-sm">
            <tr>
              <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200">Nº FLUIG</th>
              <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200 min-w-[200px]">Descrição do Item</th>
              <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200">Finalidade</th>
              <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200">Situação</th>
              <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200">Pedido Compra</th>
              <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200">Emissão</th>
              <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200">Previsão</th>
              <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200">Fabricante</th>
              <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200">Responsável</th>
              <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200">Data Início</th>
              <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200">Nº SC</th>
              <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200 text-right">Valor Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {purchases.length > 0 ? (
              purchases.map((item) => {
                const delayed = isOverdue(item.deliveryForecastDate, item.status);
                
                return (
                  <tr 
                    key={item.id} 
                    onClick={() => handleRowClick(item)}
                    className={`hover:bg-slate-50 transition-colors group cursor-pointer ${delayed ? 'bg-red-50/30 hover:bg-red-50/60' : ''}`}
                    title="Clique para editar detalhes"
                  >
                    <td className="py-3 px-4 text-sm font-semibold text-slate-700 border-r border-transparent group-hover:border-slate-200">
                      {item.fluigId || '-'}
                    </td>
                    <td className="py-3 px-4 text-sm text-slate-700 font-medium">
                      {item.description}
                    </td>
                    <td className="py-3 px-4 text-sm text-slate-600">
                      {item.purpose || '-'}
                    </td>
                    <td className="py-3 px-4">
                      {getStatusBadge(item.status, delayed)}
                    </td>
                    <td className="py-3 px-4 text-sm text-slate-600 font-mono">
                      {item.pcId || '-'}
                    </td>
                    <td className="py-3 px-4 text-sm text-slate-600 whitespace-nowrap">
                      {formatDate(item.orderIssueDate)}
                    </td>
                    <td className={`py-3 px-4 text-sm font-medium whitespace-nowrap ${delayed ? 'text-red-600' : 'text-slate-600'}`}>
                      {formatDate(item.deliveryForecastDate)}
                    </td>
                    <td className="py-3 px-4 text-sm text-slate-600">
                      {item.manufacturer || '-'}
                    </td>
                    <td className="py-3 px-4 text-sm text-slate-600">
                      {item.responsible || '-'}
                    </td>
                    <td className="py-3 px-4 text-sm text-slate-600 whitespace-nowrap">
                      {formatDate(item.date)}
                    </td>
                    <td className="py-3 px-4 text-sm text-slate-600 font-mono">
                      {item.scId || '-'}
                    </td>
                    <td className="py-3 px-4 text-sm font-medium text-slate-800 text-right">
                      {formatCurrency(item.totalValue)}
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={12} className="py-12 text-center text-slate-400">
                  Nenhuma solicitação de compra registrada.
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
                   <FileText size={20} className="text-indigo-600"/> 
                   Editar Solicitação
                 </h2>
                 <button onClick={() => setEditingItem(null)} className="text-slate-400 hover:text-slate-600 transition-colors">
                   <X size={20} />
                 </button>
              </div>
              
              <form onSubmit={handleSaveChanges} className="p-6 space-y-6">
                 {/* Status Section (Highlighted) */}
                 <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100">
                    <label className="block text-sm font-bold text-indigo-800 mb-2">Situação (Status)</label>
                    <div className="flex flex-wrap gap-3">
                      {['Aberto', 'Aprovado', 'Pedido Emitido', 'Concluído', 'Cancelado'].map((statusOption) => (
                         <label key={statusOption} className="flex items-center cursor-pointer">
                            <input 
                              type="radio" 
                              name="status"
                              value={statusOption}
                              checked={editingItem.status === statusOption}
                              onChange={(e) => setEditingItem({...editingItem, status: e.target.value as PurchaseStatus})}
                              className="w-4 h-4 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                            />
                            <span className={`ml-2 text-sm font-medium px-2 py-1 rounded-md border ${
                               editingItem.status === statusOption 
                               ? 'bg-white border-indigo-200 text-indigo-700 shadow-sm' 
                               : 'border-transparent text-slate-600'
                            }`}>
                               {statusOption}
                            </span>
                         </label>
                      ))}
                    </div>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="col-span-2">
                       <label className="block text-sm font-medium text-slate-700 mb-1">Descrição do Item</label>
                       <textarea 
                         rows={2}
                         value={editingItem.description}
                         onChange={(e) => setEditingItem({...editingItem, description: e.target.value})}
                         className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none text-slate-800 resize-none"
                       />
                    </div>
                    
                    {/* IDs */}
                    <div className="grid grid-cols-3 gap-2 col-span-2">
                       <div>
                         <label className="block text-xs font-medium text-slate-500 mb-1">Nº Fluig</label>
                         <input 
                            type="text"
                            value={editingItem.fluigId || ''}
                            onChange={(e) => setEditingItem({...editingItem, fluigId: e.target.value})}
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                         />
                       </div>
                       <div>
                         <label className="block text-xs font-medium text-slate-500 mb-1">Nº SC</label>
                         <input 
                            type="text"
                            value={editingItem.scId || ''}
                            onChange={(e) => setEditingItem({...editingItem, scId: e.target.value})}
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                         />
                       </div>
                       <div>
                         <label className="block text-xs font-medium text-slate-500 mb-1">Nº PC</label>
                         <input 
                            type="text"
                            value={editingItem.pcId || ''}
                            onChange={(e) => setEditingItem({...editingItem, pcId: e.target.value})}
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                         />
                       </div>
                    </div>

                    {/* Dates */}
                    <div>
                       <label className="block text-sm font-medium text-slate-700 mb-1">Emissão Pedido</label>
                       <input 
                          type="date"
                          value={editingItem.orderIssueDate || ''}
                          onChange={(e) => setEditingItem({...editingItem, orderIssueDate: e.target.value})}
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm"
                       />
                    </div>
                    <div>
                       <label className="block text-sm font-medium text-slate-700 mb-1">Previsão Entrega</label>
                       <input 
                          type="date"
                          value={editingItem.deliveryForecastDate || ''}
                          onChange={(e) => setEditingItem({...editingItem, deliveryForecastDate: e.target.value})}
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm"
                       />
                    </div>

                    {/* Value & Purpose */}
                    <div>
                       <label className="block text-sm font-medium text-slate-700 mb-1">Valor Total (R$)</label>
                       <input 
                          type="number"
                          step="0.01"
                          value={editingItem.totalValue || ''}
                          onChange={(e) => setEditingItem({...editingItem, totalValue: parseFloat(e.target.value)})}
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm"
                       />
                    </div>
                    <div>
                       <label className="block text-sm font-medium text-slate-700 mb-1">Finalidade</label>
                       <input 
                          type="text"
                          value={editingItem.purpose || ''}
                          onChange={(e) => setEditingItem({...editingItem, purpose: e.target.value})}
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm"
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