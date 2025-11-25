import React, { useState } from 'react';
import { Search, FileText, ShoppingCart, PenTool, BookOpen, Briefcase } from 'lucide-react';
import { Activity, ActivityType } from '../types';

interface ActivityListProps {
  activities: Activity[];
}

export const ActivityList: React.FC<ActivityListProps> = ({ activities }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = activities.filter(a => 
    a.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (a.fluigId && a.fluigId.includes(searchTerm)) ||
    (a.scId && a.scId.includes(searchTerm))
  );

  const getIcon = (type: ActivityType) => {
    switch (type) {
      case ActivityType.NEW_DRAWING: return <PenTool size={18} />;
      case ActivityType.PURCHASE_REQUEST: return <ShoppingCart size={18} />;
      case ActivityType.STUDY: return <BookOpen size={18} />;
      case ActivityType.COMMERCIAL_REQUEST: return <Briefcase size={18} />;
      default: return <FileText size={18} />;
    }
  };

  const getColor = (type: ActivityType) => {
    switch (type) {
      case ActivityType.NEW_DRAWING: return 'bg-blue-100 text-blue-700';
      case ActivityType.PURCHASE_REQUEST: return 'bg-orange-100 text-orange-700';
      case ActivityType.STUDY: return 'bg-purple-100 text-purple-700';
      case ActivityType.ITEM_REGISTRATION: return 'bg-emerald-100 text-emerald-700';
      case ActivityType.COMMERCIAL_REQUEST: return 'bg-rose-100 text-rose-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <div className="bg-white border border-slate-100 rounded-xl shadow-sm flex flex-col h-full">
      <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h3 className="text-lg font-semibold text-slate-800">Histórico de Atividades</h3>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input 
            type="text" 
            placeholder="Pesquisar (Atividade, Fluig, SC)..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
        </div>
      </div>
      
      <div className="overflow-auto flex-1 p-0">
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-50 sticky top-0 z-10">
            <tr>
              <th className="py-3 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">Tipo</th>
              <th className="py-3 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">Descrição & Rastreio</th>
              <th className="py-3 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider w-32">Data</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length > 0 ? (
              filtered.map((activity) => (
                <tr key={activity.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-4 px-6 align-top">
                    <span className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap ${getColor(activity.type)}`}>
                      {getIcon(activity.type)}
                      {activity.type}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-sm text-slate-700">
                    <div className="font-medium mb-1">{activity.description}</div>
                    {activity.type === ActivityType.PURCHASE_REQUEST && (
                      <div className="flex flex-wrap gap-2 text-xs">
                        {activity.fluigId && (
                           <span className="inline-flex items-center px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                             Fluig: <b>{activity.fluigId}</b>
                           </span>
                        )}
                        {activity.scId && (
                           <span className="inline-flex items-center px-2 py-0.5 rounded bg-orange-50 text-orange-700 border border-orange-100">
                             SC: <b>{activity.scId}</b>
                           </span>
                        )}
                         {activity.pcId && (
                           <span className="inline-flex items-center px-2 py-0.5 rounded bg-green-50 text-green-700 border border-green-100">
                             PC: <b>{activity.pcId}</b>
                           </span>
                        )}
                        {!activity.fluigId && !activity.scId && !activity.pcId && (
                          <span className="text-slate-400 italic">Sem dados de rastreio</span>
                        )}
                      </div>
                    )}
                  </td>
                  <td className="py-4 px-6 text-sm text-slate-500 whitespace-nowrap align-top">
                    {new Date(activity.date).toLocaleDateString('pt-BR')}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={3} className="py-12 text-center text-slate-400 text-sm">
                  Nenhuma atividade encontrada para "{searchTerm}".
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};