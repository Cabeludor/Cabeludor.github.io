import React, { useState, useEffect } from 'react';
import { X, Upload } from 'lucide-react';
import { Button } from './Button';
import { ActivityType, Activity, ComplexityLevel, ProductType } from '../types';
import { ACTIVITY_TYPES } from '../constants';

interface NewRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (activity: Activity) => void;
}

export const NewRequestModal: React.FC<NewRequestModalProps> = ({ isOpen, onClose, onSave }) => {
  const [type, setType] = useState<ActivityType>(ActivityType.STUDY);
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');
  
  // Specific fields for SC
  const [fluigId, setFluigId] = useState('');
  const [scId, setScId] = useState('');
  const [pcId, setPcId] = useState('');

  // Specific fields for Drawings
  const [drawingNumber, setDrawingNumber] = useState('');
  const [machine, setMachine] = useState('');
  const [sector, setSector] = useState('');
  const [complexity, setComplexity] = useState<ComplexityLevel>('Média');
  const [requestedDate, setRequestedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [hasFile, setHasFile] = useState(false);

  // Specific fields for Technical Comparison AND New Development
  const [productType, setProductType] = useState<ProductType>('Pote');
  const [sampleName, setSampleName] = useState('');
  const [weight, setWeight] = useState<number | ''>('');
  const [totalHeight, setTotalHeight] = useState<number | ''>('');
  const [sheetColor, setSheetColor] = useState('');
  const [cutDiameter, setCutDiameter] = useState<number | ''>('');
  
  // Pote specific
  const [collarHeight, setCollarHeight] = useState<number | ''>('');
  const [bottomDepth, setBottomDepth] = useState<number | ''>('');
  const [collarDiameter, setCollarDiameter] = useState<number | ''>('');
  const [bottomDiameter, setBottomDiameter] = useState<number | ''>('');
  const [baseDiameter, setBaseDiameter] = useState<number | ''>('');
  const [rimThickness, setRimThickness] = useState<number | ''>('');
  const [rimType, setRimType] = useState('');
  const [volume, setVolume] = useState<number | ''>('');

  // Tampa specific
  const [mirrorHeight, setMirrorHeight] = useState<number | ''>('');
  const [shoulderDiameter, setShoulderDiameter] = useState<number | ''>('');
  const [mirrorDiameter, setMirrorDiameter] = useState<number | ''>('');

  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
       // Optional: reset logic if needed on open
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 600));

    let newActivity: Activity = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      date,
      description,
      createdAt: Date.now()
    };

    if (type === ActivityType.PURCHASE_REQUEST) {
      newActivity = { ...newActivity, fluigId, scId, pcId };
    }

    if (type === ActivityType.NEW_DRAWING) {
      newActivity = { 
        ...newActivity, 
        drawingNumber,
        machine, 
        sector, 
        complexity, 
        requestedDate,
        attachmentUrl: hasFile ? 'simulated_url.pdf' : undefined 
      };
    }

    // Shared logic for Comparison and New Development
    if (type === ActivityType.TECHNICAL_COMPARISON || type === ActivityType.NEW_DEVELOPMENT) {
      newActivity = {
        ...newActivity,
        productType,
        sampleName,
        attachmentUrl: (type === ActivityType.NEW_DEVELOPMENT && hasFile) ? 'https://via.placeholder.com/150' : undefined,
        weight: Number(weight) || 0,
        totalHeight: Number(totalHeight) || 0,
        sheetColor,
        cutDiameter: Number(cutDiameter) || 0,
        ...(productType === 'Pote' ? {
          collarHeight: Number(collarHeight) || 0,
          bottomDepth: Number(bottomDepth) || 0,
          collarDiameter: Number(collarDiameter) || 0,
          bottomDiameter: Number(bottomDiameter) || 0,
          baseDiameter: Number(baseDiameter) || 0,
          rimThickness: Number(rimThickness) || 0,
          rimType,
          volume: Number(volume) || 0
        } : {
          mirrorHeight: Number(mirrorHeight) || 0,
          shoulderDiameter: Number(shoulderDiameter) || 0,
          mirrorDiameter: Number(mirrorDiameter) || 0
        })
      };
      
      // Initialize 10 empty stages for New Development
      if (type === ActivityType.NEW_DEVELOPMENT) {
        newActivity.developmentStages = {
          stage1_productDev: { startDate: date, status: 'Em Andamento' },
          stage2_clientApproval: {},
          stage3_toolDev: {},
          stage4_toolPurchase: {},
          stage5_toolValidation: {},
          stage6_sampleApproval: {},
          stage7_toolAdjustments: {},
          stage8_finalToolPurchase: {},
          stage9_pilotBatch: {},
          stage10_batchApproval: {}
        };
      }
    }

    onSave(newActivity);
    setIsSubmitting(false);
    
    // Reset form - simplified for brevity, in real app use a reducer or form lib
    setDescription('');
    setDrawingNumber('');
    setFluigId('');
    setScId('');
    setPcId('');
    setMachine('');
    setSector('');
    setHasFile(false);
    setSampleName('');
    onClose();
  };

  const isDimensionalType = type === ActivityType.TECHNICAL_COMPARISON || type === ActivityType.NEW_DEVELOPMENT;
  const themeColor = type === ActivityType.NEW_DEVELOPMENT ? 'purple' : 'teal';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-2xl shadow-xl border border-slate-100 overflow-hidden animate-in fade-in zoom-in duration-200 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-slate-100 sticky top-0 bg-white z-10">
          <h2 className="text-xl font-semibold text-slate-800">Nova Solicitação</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Tipo de Atividade</label>
              <select 
                value={type}
                onChange={(e) => setType(e.target.value as ActivityType)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-700"
              >
                {ACTIVITY_TYPES.map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Data Início</label>
              <input 
                type="date" 
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-700"
              />
            </div>
          </div>

          {/* Conditional Fields for Drawings */}
          {type === ActivityType.NEW_DRAWING && (
            <div className="bg-indigo-50 p-4 rounded-lg space-y-3 border border-indigo-100 animate-in slide-in-from-top-2 duration-200">
              <h3 className="text-xs font-bold text-indigo-800 uppercase tracking-wide">Detalhes do Projeto</h3>
              
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-indigo-700 mb-1">Nº do Desenho</label>
                  <input 
                    type="text" 
                    value={drawingNumber}
                    onChange={(e) => setDrawingNumber(e.target.value)}
                    placeholder="Ex: DES-2023-001"
                    className="w-full px-3 py-2 bg-white border border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-indigo-700 mb-1">Máquina</label>
                  <input 
                    type="text" 
                    value={machine}
                    onChange={(e) => setMachine(e.target.value)}
                    required
                    className="w-full px-3 py-2 bg-white border border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-indigo-700 mb-1">Setor</label>
                  <input 
                    type="text" 
                    value={sector}
                    onChange={(e) => setSector(e.target.value)}
                    required
                    className="w-full px-3 py-2 bg-white border border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-indigo-700 mb-1">Data Requisitada</label>
                  <input 
                    type="date" 
                    value={requestedDate}
                    onChange={(e) => setRequestedDate(e.target.value)}
                    required
                    className="w-full px-3 py-2 bg-white border border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-indigo-700 mb-1">Complexidade</label>
                  <select
                    value={complexity}
                    onChange={(e) => setComplexity(e.target.value as ComplexityLevel)}
                    className="w-full px-3 py-2 bg-white border border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                  >
                    <option value="Baixa">Baixa</option>
                    <option value="Média">Média</option>
                    <option value="Alta">Alta</option>
                  </select>
                </div>
              </div>

              <div>
                 <label className="block text-xs font-medium text-indigo-700 mb-1">Anexar Desenho (Opcional)</label>
                 <div className="border-2 border-dashed border-indigo-200 rounded-lg p-3 bg-white text-center hover:bg-indigo-50 transition-colors cursor-pointer" onClick={() => setHasFile(!hasFile)}>
                    {hasFile ? (
                      <span className="text-xs text-indigo-600 font-medium flex items-center justify-center gap-1">
                        Arquivo selecionado.pdf
                      </span>
                    ) : (
                      <span className="text-xs text-indigo-400 flex items-center justify-center gap-1">
                        <Upload size={12}/> Clique para upload
                      </span>
                    )}
                 </div>
              </div>
            </div>
          )}

          {/* Shared Fields for Technical Comparison AND New Development */}
          {isDimensionalType && (
            <div className={`bg-${themeColor}-50 p-4 rounded-lg space-y-4 border border-${themeColor}-100 animate-in slide-in-from-top-2 duration-200`}>
              <div className={`flex items-center justify-between border-b border-${themeColor}-200 pb-2`}>
                 <h3 className={`text-xs font-bold text-${themeColor}-800 uppercase tracking-wide`}>
                    {type === ActivityType.NEW_DEVELOPMENT ? 'Info Técnica & Foto' : 'Dados Dimensionais'}
                 </h3>
                 <div className="flex gap-2">
                   <label className="flex items-center gap-1 cursor-pointer">
                     <input 
                      type="radio" 
                      name="prodType" 
                      checked={productType === 'Pote'} 
                      onChange={() => setProductType('Pote')}
                      className={`accent-${themeColor}-600`}
                    />
                     <span className={`text-xs text-${themeColor}-900 font-medium`}>Pote</span>
                   </label>
                   <label className="flex items-center gap-1 cursor-pointer">
                     <input 
                      type="radio" 
                      name="prodType" 
                      checked={productType === 'Tampa'} 
                      onChange={() => setProductType('Tampa')}
                      className={`accent-${themeColor}-600`}
                     />
                     <span className={`text-xs text-${themeColor}-900 font-medium`}>Tampa</span>
                   </label>
                 </div>
              </div>

              {type === ActivityType.NEW_DEVELOPMENT && (
                 <div>
                    <label className="block text-xs font-medium text-purple-700 mb-1">Foto da Amostra (Opcional)</label>
                    <div className="border-2 border-dashed border-purple-200 rounded-lg p-3 bg-white text-center hover:bg-purple-50 transition-colors cursor-pointer" onClick={() => setHasFile(!hasFile)}>
                      {hasFile ? (
                        <span className="text-xs text-purple-600 font-medium flex items-center justify-center gap-1">
                          Imagem_Amostra.jpg
                        </span>
                      ) : (
                        <span className="text-xs text-purple-400 flex items-center justify-center gap-1">
                          <Upload size={12}/> Clique para upload da foto
                        </span>
                      )}
                    </div>
                 </div>
              )}

              {/* Shared Fields */}
              <div className="grid grid-cols-2 gap-3">
                 <div className="col-span-2">
                  <label className={`block text-xs font-medium text-${themeColor}-700 mb-1`}>Amostra (ID/Nome)</label>
                  <input type="text" value={sampleName} onChange={e => setSampleName(e.target.value)} className={`w-full px-3 py-2 bg-white border border-${themeColor}-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-${themeColor}-500 text-sm`} placeholder="Ex: Pote 500g Concorrente Y" required />
                 </div>
                 <div>
                   <label className={`block text-xs font-medium text-${themeColor}-700 mb-1`}>Peso [g]</label>
                   <input type="number" step="0.01" value={weight} onChange={e => setWeight(Number(e.target.value))} className={`w-full px-3 py-2 bg-white border border-${themeColor}-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-${themeColor}-500 text-sm`} required />
                 </div>
                 <div>
                   <label className={`block text-xs font-medium text-${themeColor}-700 mb-1`}>Altura Total [mm]</label>
                   <input type="number" step="0.01" value={totalHeight} onChange={e => setTotalHeight(Number(e.target.value))} className={`w-full px-3 py-2 bg-white border border-${themeColor}-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-${themeColor}-500 text-sm`} required />
                 </div>
                 <div>
                   <label className={`block text-xs font-medium text-${themeColor}-700 mb-1`}>Ø de Corte [mm]</label>
                   <input type="number" step="0.01" value={cutDiameter} onChange={e => setCutDiameter(Number(e.target.value))} className={`w-full px-3 py-2 bg-white border border-${themeColor}-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-${themeColor}-500 text-sm`} required />
                 </div>
                 <div>
                   <label className={`block text-xs font-medium text-${themeColor}-700 mb-1`}>Cor da Chapa</label>
                   <input type="text" value={sheetColor} onChange={e => setSheetColor(e.target.value)} className={`w-full px-3 py-2 bg-white border border-${themeColor}-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-${themeColor}-500 text-sm`} required />
                 </div>
              </div>

              {/* Pote Specific Fields */}
              {productType === 'Pote' && (
                <div className={`grid grid-cols-3 gap-3 pt-2 border-t border-${themeColor}-100`}>
                  <div>
                    <label className={`block text-[10px] font-medium text-${themeColor}-700 mb-1`}>Alt. Colarinho [mm]</label>
                    <input type="number" step="0.01" value={collarHeight} onChange={e => setCollarHeight(Number(e.target.value))} className={`w-full px-2 py-2 bg-white border border-${themeColor}-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-${themeColor}-500 text-sm`} required />
                  </div>
                  <div>
                    <label className={`block text-[10px] font-medium text-${themeColor}-700 mb-1`}>Prof. Fundo [mm]</label>
                    <input type="number" step="0.01" value={bottomDepth} onChange={e => setBottomDepth(Number(e.target.value))} className={`w-full px-2 py-2 bg-white border border-${themeColor}-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-${themeColor}-500 text-sm`} required />
                  </div>
                  <div>
                    <label className={`block text-[10px] font-medium text-${themeColor}-700 mb-1`}>Ø Colarinho [mm]</label>
                    <input type="number" step="0.01" value={collarDiameter} onChange={e => setCollarDiameter(Number(e.target.value))} className={`w-full px-2 py-2 bg-white border border-${themeColor}-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-${themeColor}-500 text-sm`} required />
                  </div>
                  <div>
                    <label className={`block text-[10px] font-medium text-${themeColor}-700 mb-1`}>Ø Fundo [mm]</label>
                    <input type="number" step="0.01" value={bottomDiameter} onChange={e => setBottomDiameter(Number(e.target.value))} className={`w-full px-2 py-2 bg-white border border-${themeColor}-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-${themeColor}-500 text-sm`} required />
                  </div>
                  <div>
                    <label className={`block text-[10px] font-medium text-${themeColor}-700 mb-1`}>Ø Base [mm]</label>
                    <input type="number" step="0.01" value={baseDiameter} onChange={e => setBaseDiameter(Number(e.target.value))} className={`w-full px-2 py-2 bg-white border border-${themeColor}-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-${themeColor}-500 text-sm`} required />
                  </div>
                  <div>
                    <label className={`block text-[10px] font-medium text-${themeColor}-700 mb-1`}>Esp. Aba [mm]</label>
                    <input type="number" step="0.01" value={rimThickness} onChange={e => setRimThickness(Number(e.target.value))} className={`w-full px-2 py-2 bg-white border border-${themeColor}-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-${themeColor}-500 text-sm`} required />
                  </div>
                  <div>
                    <label className={`block text-[10px] font-medium text-${themeColor}-700 mb-1`}>Tipo Aba</label>
                    <input type="text" value={rimType} onChange={e => setRimType(e.target.value)} className={`w-full px-2 py-2 bg-white border border-${themeColor}-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-${themeColor}-500 text-sm`} required />
                  </div>
                  <div>
                    <label className={`block text-[10px] font-medium text-${themeColor}-700 mb-1`}>Volume [mL]</label>
                    <input type="number" step="0.1" value={volume} onChange={e => setVolume(Number(e.target.value))} className={`w-full px-2 py-2 bg-white border border-${themeColor}-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-${themeColor}-500 text-sm`} required />
                  </div>
                </div>
              )}

              {/* Tampa Specific Fields */}
              {productType === 'Tampa' && (
                <div className={`grid grid-cols-3 gap-3 pt-2 border-t border-${themeColor}-100`}>
                  <div>
                    <label className={`block text-[10px] font-medium text-${themeColor}-700 mb-1`}>Alt. Espelho [mm]</label>
                    <input type="number" step="0.01" value={mirrorHeight} onChange={e => setMirrorHeight(Number(e.target.value))} className={`w-full px-2 py-2 bg-white border border-${themeColor}-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-${themeColor}-500 text-sm`} required />
                  </div>
                  <div>
                    <label className={`block text-[10px] font-medium text-${themeColor}-700 mb-1`}>Ø Ombro [mm]</label>
                    <input type="number" step="0.01" value={shoulderDiameter} onChange={e => setShoulderDiameter(Number(e.target.value))} className={`w-full px-2 py-2 bg-white border border-${themeColor}-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-${themeColor}-500 text-sm`} required />
                  </div>
                  <div>
                    <label className={`block text-[10px] font-medium text-${themeColor}-700 mb-1`}>Ø Espelho [mm]</label>
                    <input type="number" step="0.01" value={mirrorDiameter} onChange={e => setMirrorDiameter(Number(e.target.value))} className={`w-full px-2 py-2 bg-white border border-${themeColor}-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-${themeColor}-500 text-sm`} required />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Conditional Fields for SC */}
          {type === ActivityType.PURCHASE_REQUEST && (
            <div className="bg-orange-50 p-4 rounded-lg space-y-3 border border-orange-100 animate-in slide-in-from-top-2 duration-200">
              <h3 className="text-xs font-bold text-orange-800 uppercase tracking-wide">Rastreio de Compra</h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-orange-700 mb-1">Nº Fluig</label>
                  <input 
                    type="text" 
                    value={fluigId}
                    onChange={(e) => setFluigId(e.target.value)}
                    placeholder="Ex: 9821"
                    className="w-full px-3 py-2 bg-white border border-orange-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-orange-700 mb-1">Nº SC</label>
                  <input 
                    type="text" 
                    value={scId}
                    onChange={(e) => setScId(e.target.value)}
                    placeholder="Ex: 001/23"
                    className="w-full px-3 py-2 bg-white border border-orange-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-orange-700 mb-1">Nº PC</label>
                  <input 
                    type="text" 
                    value={pcId}
                    onChange={(e) => setPcId(e.target.value)}
                    placeholder="Ex: 4500"
                    className="w-full px-3 py-2 bg-white border border-orange-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              {type === ActivityType.NEW_DRAWING ? 'Info Coletada / Descrição' : 'Descrição'}
            </label>
            <textarea 
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descreva brevemente..."
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-700 resize-none"
            />
          </div>

          <div className="flex justify-end pt-2 space-x-3">
            <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
            <Button type="submit" isLoading={isSubmitting}>Salvar Registro</Button>
          </div>
        </form>
      </div>
    </div>
  );
};