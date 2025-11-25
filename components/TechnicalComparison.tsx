import React, { useState } from 'react';
import { Activity, ActivityType, ProductType } from '../types';
import { Scale, Package, CircleDot, ArrowLeftRight } from 'lucide-react';
import { Button } from './Button';

interface TechnicalComparisonProps {
  activities: Activity[];
}

export const TechnicalComparison: React.FC<TechnicalComparisonProps> = ({ activities }) => {
  const [viewType, setViewType] = useState<ProductType>('Pote');

  // Filter comparisons by selected type
  const items = activities.filter(
    a => a.type === ActivityType.TECHNICAL_COMPARISON && a.productType === viewType
  );

  // Helper component for Table Headers with Units underneath
  const ThWithUnit = ({ label, unit, className = "", highlight = false }: { label: string, unit?: string, className?: string, highlight?: boolean }) => (
    <th className={`py-3 px-4 text-xs font-bold ${highlight ? 'text-teal-700 bg-teal-50/50' : 'text-slate-600'} uppercase tracking-wider border-b border-slate-200 ${className}`}>
      <div className="flex flex-col gap-0.5">
        <span>{label}</span>
        {unit && <span className="text-[10px] font-medium opacity-70 normal-case">{unit}</span>}
      </div>
    </th>
  );

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col h-full">
      <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-50 gap-4">
        <div>
           <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
             <Scale size={20} className="text-teal-600"/>
             Comparativo Técnico
           </h3>
           <p className="text-sm text-slate-500 mt-1">Análise dimensional de amostras comerciais x Linha Padrão</p>
        </div>
        
        <div className="flex bg-white rounded-lg p-1 border border-slate-200 shadow-sm">
          <button
            onClick={() => setViewType('Pote')}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-all ${
              viewType === 'Pote' 
                ? 'bg-teal-50 text-teal-700 shadow-sm ring-1 ring-teal-200' 
                : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Package size={16} />
            Potes
          </button>
          <button
            onClick={() => setViewType('Tampa')}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-all ${
              viewType === 'Tampa' 
                ? 'bg-teal-50 text-teal-700 shadow-sm ring-1 ring-teal-200' 
                : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
            }`}
          >
            <CircleDot size={16} />
            Tampas
          </button>
        </div>
      </div>
      
      <div className="overflow-auto flex-1">
        <table className="w-full text-left border-collapse min-w-[1400px]">
          <thead className="bg-slate-100 sticky top-0 z-10 shadow-sm">
            <tr>
              <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200 sticky left-0 bg-slate-100 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]">
                Amostra
              </th>
              <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200 min-w-[150px]">
                Descrição
              </th>
              <ThWithUnit label="Peso" unit="[g]" />
              <ThWithUnit label="Alt. Total" unit="[mm]" />
              <ThWithUnit label="Ø Corte" unit="[mm]" />
              <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200">
                Cor Chapa
              </th>
              
              {/* Dynamic Columns based on Type */}
              {viewType === 'Pote' ? (
                <>
                  <ThWithUnit label="Alt. Colarinho" unit="[mm]" highlight />
                  <ThWithUnit label="Prof. Fundo" unit="[mm]" highlight />
                  <ThWithUnit label="Ø Colarinho" unit="[mm]" highlight />
                  <ThWithUnit label="Ø Fundo" unit="[mm]" highlight />
                  <ThWithUnit label="Ø Base" unit="[mm]" highlight />
                  <ThWithUnit label="Esp. Aba" unit="[mm]" highlight />
                  <ThWithUnit label="Tipo Aba" highlight />
                  <ThWithUnit label="Vol." unit="[mL]" highlight />
                </>
              ) : (
                <>
                  <ThWithUnit label="Alt. Espelho" unit="[mm]" highlight />
                  <ThWithUnit label="Ø Ombro" unit="[mm]" highlight />
                  <ThWithUnit label="Ø Espelho" unit="[mm]" highlight />
                </>
              )}
              
              <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200">Data</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.length > 0 ? (
              items.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-4 text-sm font-semibold text-slate-800 sticky left-0 bg-white group-hover:bg-slate-50 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)] border-r border-slate-100">
                    {item.sampleName || '-'}
                  </td>
                  <td className="py-3 px-4 text-sm text-slate-600 font-medium">
                    {item.description}
                  </td>
                  <td className="py-3 px-4 text-sm text-slate-600">{item.weight ?? '-'}</td>
                  <td className="py-3 px-4 text-sm text-slate-600">{item.totalHeight ?? '-'}</td>
                  <td className="py-3 px-4 text-sm text-slate-600">{item.cutDiameter ?? '-'}</td>
                  <td className="py-3 px-4 text-sm text-slate-600">{item.sheetColor || '-'}</td>
                  
                  {viewType === 'Pote' ? (
                    <>
                      <td className="py-3 px-4 text-sm text-teal-800 bg-teal-50/30">{item.collarHeight ?? '-'}</td>
                      <td className="py-3 px-4 text-sm text-teal-800 bg-teal-50/30">{item.bottomDepth ?? '-'}</td>
                      <td className="py-3 px-4 text-sm text-teal-800 bg-teal-50/30">{item.collarDiameter ?? '-'}</td>
                      <td className="py-3 px-4 text-sm text-teal-800 bg-teal-50/30">{item.bottomDiameter ?? '-'}</td>
                      <td className="py-3 px-4 text-sm text-teal-800 bg-teal-50/30">{item.baseDiameter ?? '-'}</td>
                      <td className="py-3 px-4 text-sm text-teal-800 bg-teal-50/30">{item.rimThickness ?? '-'}</td>
                      <td className="py-3 px-4 text-sm text-teal-800 bg-teal-50/30">{item.rimType || '-'}</td>
                      <td className="py-3 px-4 text-sm text-teal-800 bg-teal-50/30 font-semibold">{item.volume ?? '-'}</td>
                    </>
                  ) : (
                    <>
                      <td className="py-3 px-4 text-sm text-teal-800 bg-teal-50/30">{item.mirrorHeight ?? '-'}</td>
                      <td className="py-3 px-4 text-sm text-teal-800 bg-teal-50/30">{item.shoulderDiameter ?? '-'}</td>
                      <td className="py-3 px-4 text-sm text-teal-800 bg-teal-50/30">{item.mirrorDiameter ?? '-'}</td>
                    </>
                  )}
                  
                  <td className="py-3 px-4 text-sm text-slate-400 whitespace-nowrap">
                    {new Date(item.date).toLocaleDateString('pt-BR')}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={viewType === 'Pote' ? 15 : 10} className="py-12 text-center text-slate-400">
                  Nenhum comparativo de {viewType.toLowerCase()} registrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};