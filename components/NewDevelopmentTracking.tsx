import React, { useState } from 'react';
import { Activity, ActivityType, ProductType, DevelopmentStages, StageData } from '../types';
import { 
  Rocket, 
  ChevronDown, 
  ChevronUp, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  Image as ImageIcon, 
  Download,
  Calendar,
  Link as LinkIcon
} from 'lucide-react';
import { Button } from './Button';

interface NewDevelopmentTrackingProps {
  activities: Activity[];
}

// Configuration for the 10 stages
const STAGE_CONFIG: { key: keyof DevelopmentStages; label: string; isPurchase?: boolean }[] = [
  { key: 'stage1_productDev', label: '1. Desenvolvimento de produto' },
  { key: 'stage2_clientApproval', label: '2. Aprovação do cliente' },
  { key: 'stage3_toolDev', label: '3. Desenvolvimento da ferramenta' },
  { key: 'stage4_toolPurchase', label: '4. Compra Ferramenta', isPurchase: true },
  { key: 'stage5_toolValidation', label: '5. Entrada teste validação' },
  { key: 'stage6_sampleApproval', label: '6. Aprovação amostra (Cliente)' },
  { key: 'stage7_toolAdjustments', label: '7. Ajustes da ferramenta' },
  { key: 'stage8_finalToolPurchase', label: '8. Compra ferramental definitivo', isPurchase: true },
  { key: 'stage9_pilotBatch', label: '9. Entrada Lote Piloto' },
  { key: 'stage10_batchApproval', label: '10. Aprovação Lote Piloto' },
];

export const NewDevelopmentTracking: React.FC<NewDevelopmentTrackingProps> = ({ activities }) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filterProduct, setFilterProduct] = useState<'Todos' | ProductType>('Todos');

  // Filter activities
  const developments = activities.filter(
    a => a.type === ActivityType.NEW_DEVELOPMENT && 
    (filterProduct === 'Todos' || a.productType === filterProduct)
  );

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const calculateDelay = (targetDate?: string, actualDate?: string): number => {
    if (!targetDate) return 0;
    
    const target = new Date(targetDate);
    const actual = actualDate ? new Date(actualDate) : new Date();
    
    // Reset time components
    target.setHours(0,0,0,0);
    actual.setHours(0,0,0,0);

    const diffTime = actual.getTime() - target.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    // If not completed and date hasn't passed, return 0
    if (!actualDate && diffDays < 0) return 0;

    return diffDays;
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('pt-BR');
  };

  const StatusBadge = ({ delay, isCompleted }: { delay: number, isCompleted: boolean }) => {
    if (isCompleted) {
       if (delay > 0) {
         return <span className="text-xs font-bold text-orange-600 flex items-center gap-1"><CheckCircle2 size={12}/> Concluído com Atraso ({delay}d)</span>;
       }
       return <span className="text-xs font-bold text-green-600 flex items-center gap-1"><CheckCircle2 size={12}/> Concluído</span>;
    }
    
    if (delay > 0) {
      return <span className="text-xs font-bold text-red-600 flex items-center gap-1"><AlertTriangle size={12}/> Atrasado ({delay}d)</span>;
    }
    return <span className="text-xs font-bold text-blue-600 flex items-center gap-1"><Clock size={12}/> No Prazo</span>;
  };

  const getCurrentStageLabel = (stages?: DevelopmentStages) => {
    if (!stages) return 'Não iniciado';
    
    // Find first stage that is not completed, or the last one if all done
    for (const config of STAGE_CONFIG) {
      const stage = stages[config.key];
      if (stage && (!stage.completionDate && !stage.status?.includes('Concluído'))) {
        return config.label;
      }
    }
    // If we get here, check if last stage is done
    if (stages.stage10_batchApproval?.status === 'Concluído') return 'Finalizado';
    
    return 'Em Andamento';
  };

  const handleExport = () => {
    alert("Exportando dados para Excel...");
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col h-full">
      {/* Header */}
      <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-50 gap-4">
        <div>
           <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
             <Rocket size={20} className="text-purple-600"/>
             Novo Desenvolvimento
           </h3>
           <p className="text-sm text-slate-500 mt-1">Rastreio de 10 etapas de desenvolvimento e validação</p>
        </div>
        
        <div className="flex gap-2">
           <select 
             className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500"
             value={filterProduct}
             onChange={(e) => setFilterProduct(e.target.value as any)}
           >
             <option value="Todos">Todos os Produtos</option>
             <option value="Pote">Potes</option>
             <option value="Tampa">Tampas</option>
             <option value="Outro">Outros</option>
           </select>
           <Button variant="secondary" onClick={handleExport} className="gap-2">
             <Download size={16}/> Exportar
           </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="overflow-auto flex-1 bg-slate-50/50 p-4">
        <div className="space-y-4">
          {developments.length > 0 ? (
            developments.map((item) => (
              <div key={item.id} className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden transition-all">
                {/* Summary Row */}
                <div 
                  className="p-4 flex items-center justify-between cursor-pointer hover:bg-slate-50"
                  onClick={() => toggleExpand(item.id)}
                >
                  <div className="flex items-center gap-4">
                    <div className="p-2 bg-purple-100 text-purple-600 rounded-lg">
                      {expandedId === item.id ? <ChevronUp size={20}/> : <ChevronDown size={20}/>}
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-800">{item.description}</h4>
                      <p className="text-xs text-slate-500">ID: {item.id} • Iniciado em: {formatDate(item.date)}</p>
                    </div>
                    <span className={`px-2 py-1 rounded text-xs font-medium border ${item.productType === 'Pote' ? 'bg-teal-50 text-teal-700 border-teal-100' : 'bg-blue-50 text-blue-700 border-blue-100'}`}>
                      {item.productType}
                    </span>
                  </div>

                  <div className="flex items-center gap-6 text-sm">
                     <div className="text-right">
                        <p className="text-xs text-slate-500">Etapa Atual</p>
                        <p className="font-medium text-slate-700">
                          {getCurrentStageLabel(item.developmentStages)}
                        </p>
                     </div>
                  </div>
                </div>

                {/* Expanded Details */}
                {expandedId === item.id && (
                  <div className="border-t border-slate-100 p-6 bg-slate-50/30 animate-in slide-in-from-top-2">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      
                      {/* Left Column: Sample Info & Photo */}
                      <div className="space-y-6">
                        <div className="bg-white p-4 rounded-lg border border-slate-200">
                          <h5 className="font-bold text-slate-700 mb-3 flex items-center gap-2">
                            <ImageIcon size={16}/> Amostra
                          </h5>
                          {item.attachmentUrl ? (
                            <div className="aspect-video bg-slate-100 rounded-md flex items-center justify-center border border-slate-200 mb-3 overflow-hidden relative group">
                              <img src={item.attachmentUrl} alt="Amostra" className="w-full h-full object-cover" />
                            </div>
                          ) : (
                             <div className="aspect-video bg-slate-100 rounded-md flex items-center justify-center border border-dashed border-slate-300 mb-3">
                               <span className="text-xs text-slate-400">Sem foto</span>
                             </div>
                          )}
                          <div className="grid grid-cols-2 gap-2 text-xs">
                             <div className="col-span-2">
                               <span className="text-slate-500 block">Nome Amostra</span>
                               <span className="font-medium">{item.sampleName || '-'}</span>
                             </div>
                             <div>
                               <span className="text-slate-500 block">Produto</span>
                               <span className="font-medium">{item.productType}</span>
                             </div>
                             <div>
                               <span className="text-slate-500 block">Cor</span>
                               <span className="font-medium">{item.sheetColor}</span>
                             </div>
                          </div>
                        </div>
                      </div>

                      {/* Middle Column: Measurements */}
                      <div className="lg:col-span-2 space-y-6">
                         <div className="bg-white p-4 rounded-lg border border-slate-200">
                           <h5 className="font-bold text-slate-700 mb-3">Medidas Técnicas</h5>
                           <div className="grid grid-cols-3 sm:grid-cols-4 gap-4">
                              <div className="bg-slate-50 p-2 rounded border border-slate-100">
                                <span className="text-[10px] text-slate-500 block uppercase">Peso</span>
                                <span className="text-sm font-semibold">{item.weight ?? '-'} <span className="text-[10px]">g</span></span>
                              </div>
                              <div className="bg-slate-50 p-2 rounded border border-slate-100">
                                <span className="text-[10px] text-slate-500 block uppercase">Alt. Total</span>
                                <span className="text-sm font-semibold">{item.totalHeight ?? '-'} <span className="text-[10px]">mm</span></span>
                              </div>
                              <div className="bg-slate-50 p-2 rounded border border-slate-100">
                                <span className="text-[10px] text-slate-500 block uppercase">Ø Corte</span>
                                <span className="text-sm font-semibold">{item.cutDiameter ?? '-'} <span className="text-[10px]">mm</span></span>
                              </div>
                              
                              {/* Dynamic Fields */}
                              {item.productType === 'Pote' && (
                                <>
                                  <div className="bg-slate-50 p-2 rounded border border-slate-100">
                                    <span className="text-[10px] text-slate-500 block uppercase">Volume</span>
                                    <span className="text-sm font-semibold">{item.volume ?? '-'} <span className="text-[10px]">mL</span></span>
                                  </div>
                                  <div className="bg-slate-50 p-2 rounded border border-slate-100">
                                    <span className="text-[10px] text-slate-500 block uppercase">Alt. Colarinho</span>
                                    <span className="text-sm font-semibold">{item.collarHeight ?? '-'} <span className="text-[10px]">mm</span></span>
                                  </div>
                                  <div className="bg-slate-50 p-2 rounded border border-slate-100">
                                    <span className="text-[10px] text-slate-500 block uppercase">Ø Fundo</span>
                                    <span className="text-sm font-semibold">{item.bottomDiameter ?? '-'} <span className="text-[10px]">mm</span></span>
                                  </div>
                                  <div className="bg-slate-50 p-2 rounded border border-slate-100">
                                    <span className="text-[10px] text-slate-500 block uppercase">Tipo Aba</span>
                                    <span className="text-sm font-semibold">{item.rimType ?? '-'}</span>
                                  </div>
                                </>
                              )}
                              
                              {item.productType === 'Tampa' && (
                                <>
                                  <div className="bg-slate-50 p-2 rounded border border-slate-100">
                                    <span className="text-[10px] text-slate-500 block uppercase">Alt. Espelho</span>
                                    <span className="text-sm font-semibold">{item.mirrorHeight ?? '-'} <span className="text-[10px]">mm</span></span>
                                  </div>
                                  <div className="bg-slate-50 p-2 rounded border border-slate-100">
                                    <span className="text-[10px] text-slate-500 block uppercase">Ø Ombro</span>
                                    <span className="text-sm font-semibold">{item.shoulderDiameter ?? '-'} <span className="text-[10px]">mm</span></span>
                                  </div>
                                </>
                              )}
                           </div>
                         </div>
                      </div>

                      {/* Full Width: 10 Stages Timeline */}
                      <div className="lg:col-span-3">
                        <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                          <div className="bg-slate-50 px-4 py-3 border-b border-slate-200">
                             <h5 className="font-bold text-slate-700 flex items-center gap-2">
                               <Calendar size={16}/> Cronograma (10 Etapas)
                             </h5>
                          </div>
                          <div className="divide-y divide-slate-100">
                            {STAGE_CONFIG.map((config, index) => {
                              const stageData = item.developmentStages?.[config.key] as StageData | undefined;
                              
                              return (
                                <div key={config.key} className="p-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-center hover:bg-slate-50/50">
                                  {/* Stage Name */}
                                  <div className="md:col-span-4">
                                    <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">Etapa {index + 1}</span>
                                    <h6 className="font-semibold text-slate-800 text-sm">{config.label}</h6>
                                    
                                    {/* Special Display for Tool Purchase Stages (SC & Fluig) */}
                                    {config.isPurchase && stageData && (
                                      <div className="flex flex-wrap gap-2 mt-1">
                                        {stageData.scNumber ? (
                                          <span className="inline-flex items-center gap-1 text-[10px] bg-orange-100 text-orange-700 px-2 py-0.5 rounded border border-orange-200 font-medium cursor-pointer hover:bg-orange-200 transition-colors">
                                            <LinkIcon size={10}/> SC: {stageData.scNumber}
                                          </span>
                                        ) : (
                                          <span className="text-[10px] text-slate-400 italic">SC pendente</span>
                                        )}
                                        {stageData.fluigId ? (
                                          <span className="inline-flex items-center gap-1 text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded border border-blue-200 font-medium cursor-pointer hover:bg-blue-200 transition-colors">
                                            <LinkIcon size={10}/> Fluig: {stageData.fluigId}
                                          </span>
                                        ) : (
                                          <span className="text-[10px] text-slate-400 italic">Fluig pendente</span>
                                        )}
                                      </div>
                                    )}
                                  </div>

                                  {/* Dates */}
                                  <div className="md:col-span-5 grid grid-cols-3 gap-2 text-sm">
                                    <div>
                                      <span className="block text-[10px] text-slate-500 uppercase">Início</span>
                                      <span className="text-slate-700">{formatDate(stageData?.startDate)}</span>
                                    </div>
                                    <div>
                                      <span className="block text-[10px] text-slate-500 uppercase">Previsão</span>
                                      <span className="text-slate-700">{formatDate(stageData?.forecastDate)}</span>
                                    </div>
                                    <div>
                                      <span className="block text-[10px] text-slate-500 uppercase">Conclusão</span>
                                      <span className={stageData?.completionDate ? "text-slate-800 font-medium" : "text-slate-400 italic"}>
                                        {formatDate(stageData?.completionDate)}
                                      </span>
                                    </div>
                                  </div>

                                  {/* Status & Delay */}
                                  <div className="md:col-span-3 text-right">
                                     <StatusBadge 
                                       delay={calculateDelay(stageData?.forecastDate, stageData?.completionDate)}
                                       isCompleted={!!stageData?.completionDate || stageData?.status === 'Concluído'}
                                     />
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                    </div>
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="text-center py-12 bg-white rounded-lg border border-slate-200 border-dashed">
              <p className="text-slate-400">Nenhum desenvolvimento encontrado para este filtro.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};