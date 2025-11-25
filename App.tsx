import React, { useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, 
  Plus, 
  FileText, 
  PenTool, 
  ShoppingCart, 
  Bot,
  Briefcase,
  ClipboardList,
  Ruler,
  Scale,
  Rocket,
  Clock,
  Calendar,
  Layers,
  Download
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import * as XLSX from 'xlsx';

import { Activity, ActivityType } from './types';
import { getActivities, saveActivity, saveActivities } from './services/dataService';
import { generateWeeklyInsight } from './services/aiService';

import { Button } from './components/Button';
import { StatsCard } from './components/StatsCard';
import { NewRequestModal } from './components/NewRequestModal';
import { ActivityList } from './components/ActivityList';
import { PurchaseTrackingTable } from './components/PurchaseTrackingTable';
import { TechnicalDrawingManagement } from './components/TechnicalDrawingManagement';
import { TechnicalComparison } from './components/TechnicalComparison';
import { NewDevelopmentTracking } from './components/NewDevelopmentTracking';

// Chart colors (Added Rose for Commercial)
const COLORS = ['#6366f1', '#f59e0b', '#10b981', '#a855f7', '#f43f5e'];

function App() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'drawings' | 'purchases' | 'comparison' | 'development'>('dashboard');
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);
  
  // Month Filter State (Default to current month YYYY-MM)
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  
  // Real-time Clock State
  const [currentTime, setCurrentTime] = useState(new Date());

  // Load initial data
  useEffect(() => {
    const data = getActivities();
    setActivities(data);
  }, []);

  // Clock Interval
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleSaveActivity = (activity: Activity) => {
    const updated = saveActivity(activity);
    setActivities(updated);
    // Invalidate AI insight when data changes so user knows to regenerate
    if(aiInsight) setAiInsight(null); 
  };
  
  const handleImportActivities = (newActivities: Activity[]) => {
    const updated = saveActivities(newActivities);
    setActivities(updated);
    // Force view to "All" so user sees imported data immediately
    setSelectedMonth('');
    if(aiInsight) setAiInsight(null);
  };

  const handleExportAllData = () => {
    const wb = XLSX.utils.book_new();

    // 1. Aba de Compras
    const purchases = activities.filter(a => a.type === ActivityType.PURCHASE_REQUEST);
    const wsPurchases = XLSX.utils.json_to_sheet(purchases.map(p => ({
      'ID': p.id,
      'Data Início': new Date(p.date).toLocaleDateString('pt-BR'),
      'Descrição': p.description,
      'Fluig': p.fluigId || '',
      'SC': p.scId || '',
      'PC': p.pcId || '',
      'Status': p.status || 'Aberto',
      'Valor': p.totalValue || 0,
      'Fabricante': p.manufacturer || '',
      'Finalidade': p.purpose || '',
      'Previsão Entrega': p.deliveryForecastDate ? new Date(p.deliveryForecastDate).toLocaleDateString('pt-BR') : ''
    })));
    XLSX.utils.book_append_sheet(wb, wsPurchases, "Compras");

    // 2. Aba de Desenhos
    const drawings = activities.filter(a => a.type === ActivityType.NEW_DRAWING);
    const wsDrawings = XLSX.utils.json_to_sheet(drawings.map(d => ({
      'ID': d.id,
      'Data': new Date(d.date).toLocaleDateString('pt-BR'),
      'Nº Desenho': d.drawingNumber || '',
      'Descrição': d.description,
      'Máquina': d.machine || '',
      'Setor': d.sector || '',
      'Complexidade': d.complexity || '',
      'Data Requisitada': d.requestedDate ? new Date(d.requestedDate).toLocaleDateString('pt-BR') : ''
    })));
    XLSX.utils.book_append_sheet(wb, wsDrawings, "Desenhos");

    // 3. Aba de Comparativos
    const comparisons = activities.filter(a => a.type === ActivityType.TECHNICAL_COMPARISON);
    const wsComparisons = XLSX.utils.json_to_sheet(comparisons.map(c => ({
      'ID': c.id,
      'Data': new Date(c.date).toLocaleDateString('pt-BR'),
      'Tipo': c.productType,
      'Amostra': c.sampleName,
      'Descrição': c.description,
      'Peso (g)': c.weight,
      'Altura (mm)': c.totalHeight,
      'Ø Corte (mm)': c.cutDiameter,
      'Cor': c.sheetColor
    })));
    XLSX.utils.book_append_sheet(wb, wsComparisons, "Comparativos");

    // 4. Aba de Desenvolvimentos
    const developments = activities.filter(a => a.type === ActivityType.NEW_DEVELOPMENT);
    const wsDevelopments = XLSX.utils.json_to_sheet(developments.map(d => {
      // Flatten stages status
      const stages: any = {};
      if (d.developmentStages) {
        Object.entries(d.developmentStages).forEach(([key, val]: [string, any]) => {
           stages[`${key}_status`] = val.status || (val.completionDate ? 'Concluído' : 'Pendente');
           stages[`${key}_data`] = val.completionDate ? new Date(val.completionDate).toLocaleDateString('pt-BR') : '';
        });
      }
      return {
        'ID': d.id,
        'Data Início': new Date(d.date).toLocaleDateString('pt-BR'),
        'Produto': d.productType,
        'Descrição': d.description,
        'Amostra': d.sampleName,
        ...stages
      };
    }));
    XLSX.utils.book_append_sheet(wb, wsDevelopments, "Desenvolvimentos");

    // Download File
    XLSX.writeFile(wb, "Relatorio_Geral_Fibrasa.xlsx");
  };

  const handleGenerateInsight = async () => {
    setLoadingAi(true);
    const insight = await generateWeeklyInsight(activities); // AI can analyze all data or filtered data depending on preference
    setAiInsight(insight);
    setLoadingAi(false);
  };

  // Filter Activities based on Selected Month
  const filteredActivities = useMemo(() => {
    if (!selectedMonth) return activities;
    return activities.filter(a => a.date.startsWith(selectedMonth));
  }, [activities, selectedMonth]);

  // KPI Calculations (Based on Filtered Data)
  const stats = useMemo(() => {
    const totalRequests = filteredActivities.length;
    const scCount = filteredActivities.filter(a => a.type === ActivityType.PURCHASE_REQUEST).length;
    const drawingCount = filteredActivities.filter(a => a.type === ActivityType.NEW_DRAWING).length;
    const commercialCount = filteredActivities.filter(a => a.type === ActivityType.COMMERCIAL_REQUEST).length;
    
    // Simple Weekly calculation (last 7 days from now, regardless of month filter visually, but good for trend)
    // We will calculate 'weekly' within the selected month context if needed, or just simple count
    const weeklyCount = filteredActivities.length; // Simplifying to total in view for now

    return { totalRequests, scCount, drawingCount, weeklyCount, commercialCount };
  }, [filteredActivities]);

  // Chart Data Preparation (Based on Filtered Data)
  const chartData = useMemo(() => {
    const counts = filteredActivities.reduce((acc, curr) => {
      acc[curr.type] = (acc[curr.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.keys(counts).map(key => ({
      name: key,
      value: counts[key]
    }));
  }, [filteredActivities]);

  // Weekly Trend Data (Mock logic for visual - adjusted to show dynamic data based on filtered count if possible, but keeping simple for UI)
  const weeklyData = useMemo(() => {
     return [
       { name: 'Sem 1', total: Math.floor(filteredActivities.length * 0.2) },
       { name: 'Sem 2', total: Math.floor(filteredActivities.length * 0.3) },
       { name: 'Sem 3', total: Math.floor(filteredActivities.length * 0.4) },
       { name: 'Sem 4', total: Math.floor(filteredActivities.length * 0.1) },
     ];
  }, [filteredActivities.length]);

  const renderContent = () => {
    switch(activeTab) {
      case 'dashboard':
        return (
          <>
            {/* KPI Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatsCard 
                title="Total Solicitações" 
                value={stats.totalRequests} 
                icon={<FileText size={24} />} 
                trend={selectedMonth ? "No mês selecionado" : "Todo o período"}
              />
              <StatsCard 
                title="Solicitação Comercial" 
                value={stats.commercialCount} 
                icon={<Briefcase size={24} />} 
              />
              <StatsCard 
                title="SC Requisitadas" 
                value={stats.scCount} 
                icon={<ShoppingCart size={24} />} 
              />
              <StatsCard 
                title="Desenhos Realizados" 
                value={stats.drawingCount} 
                icon={<PenTool size={24} />} 
              />
            </div>

            {/* AI Insight Section */}
            <div className="bg-gradient-to-r from-indigo-50 to-white p-6 rounded-xl border border-indigo-100 shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-2 text-indigo-800 font-semibold">
                  <Bot size={20} />
                  <span>Gemini Assistant Insight</span>
                </div>
                <Button variant="secondary" onClick={handleGenerateInsight} isLoading={loadingAi} className="text-xs h-8">
                  {aiInsight ? "Atualizar Análise" : "Gerar Análise Semanal"}
                </Button>
              </div>
              {aiInsight ? (
                <p className="text-slate-700 text-sm leading-relaxed whitespace-pre-line animate-in fade-in duration-500">
                  {aiInsight}
                </p>
              ) : (
                <p className="text-slate-400 text-sm italic">
                  Clique em "Gerar Análise" para obter um resumo inteligente da sua produtividade recente usando Gemini AI.
                </p>
              )}
            </div>

            {/* Charts & List Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[600px] lg:h-[500px]">
              
              {/* Charts Column */}
              <div className="lg:col-span-1 flex flex-col gap-6">
                 <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm flex-1">
                    <h3 className="text-sm font-semibold text-slate-500 mb-4 uppercase tracking-wider">Distribuição por Tipo</h3>
                    <div className="h-48 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={chartData}
                            cx="50%"
                            cy="50%"
                            innerRadius={40}
                            outerRadius={70}
                            paddingAngle={5}
                            dataKey="value"
                          >
                            {chartData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="mt-4 space-y-2 max-h-40 overflow-auto">
                      {chartData.map((entry, index) => (
                        <div key={entry.name} className="flex items-center justify-between text-xs text-slate-600">
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                            <span className="truncate max-w-[150px]">{entry.name}</span>
                          </div>
                          <span className="font-medium">{entry.value}</span>
                        </div>
                      ))}
                    </div>
                 </div>

                 <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm flex-1">
                    <h3 className="text-sm font-semibold text-slate-500 mb-4 uppercase tracking-wider">Volume Mensal</h3>
                    <div className="h-32 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={weeklyData}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                          <XAxis dataKey="name" tick={{fontSize: 10}} axisLine={false} tickLine={false} />
                          <Tooltip cursor={{fill: '#f1f5f9'}} />
                          <Bar dataKey="total" fill="#6366f1" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                 </div>
              </div>

              {/* Activity List Column */}
              <div className="lg:col-span-2 h-full min-h-[400px]">
                <ActivityList activities={filteredActivities} />
              </div>
            </div>
          </>
        );
      
      case 'purchases':
        return <PurchaseTrackingTable activities={filteredActivities} onImport={handleImportActivities} onSave={handleSaveActivity} />;

      case 'drawings':
        return <TechnicalDrawingManagement activities={filteredActivities} onSave={handleSaveActivity} />;

      case 'comparison':
        return <TechnicalComparison activities={filteredActivities} />;

      case 'development':
        return <NewDevelopmentTracking activities={filteredActivities} />;
      
      default:
        return null;
    }
  };

  const getHeaderTitle = () => {
    switch(activeTab) {
      case 'dashboard': return 'Visão Geral';
      case 'purchases': return 'Solicitações de Compra';
      case 'drawings': return 'Desenho Técnico';
      case 'comparison': return 'Comparativo Técnico';
      case 'development': return 'Novo Desenvolvimento';
      default: return '';
    }
  };

  // Helper to format current date for the widget
  const formattedDate = currentTime.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' });
  const formattedTime = currentTime.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  return (
    <div className="min-h-screen flex flex-col md:flex-row font-sans text-slate-800 bg-slate-50/50">
      
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-white border-r border-slate-200 flex flex-col shadow-sm z-10">
        {/* Updated Logo Area: Green Block with White Text */}
        <div className="h-24 bg-emerald-700 border-b border-emerald-800 flex items-center justify-center px-6 shadow-inner">
          <img 
            src="https://fibrasa.com.br/wp-content/uploads/2019/11/logo-branca.png" // Trying a white logo URL or fallback
            alt="Fibrasa" 
            className="h-12 w-auto object-contain opacity-90"
            onError={(e) => {
              // Fallback text if image fails to load
              e.currentTarget.style.display = 'none';
              const container = e.currentTarget.parentNode;
              if (container) {
                // Clear previous fallbacks
                const existingSpan = container.querySelector('span');
                if (!existingSpan) {
                   const span = document.createElement('span');
                   span.innerText = 'Fibrasa';
                   span.className = 'text-3xl font-bold text-white tracking-tight drop-shadow-md';
                   container.appendChild(span);
                }
              }
            }}
          />
        </div>
        
        <nav className="flex-1 p-4 space-y-1">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-all ${
              activeTab === 'dashboard' 
                ? 'bg-indigo-50 text-indigo-700' 
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <LayoutDashboard size={18} />
            Dashboard
          </button>

          <button 
            onClick={() => setActiveTab('purchases')}
            className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-all ${
              activeTab === 'purchases' 
                ? 'bg-indigo-50 text-indigo-700' 
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <ClipboardList size={18} />
            Solicitação de Compra
          </button>
          
          <button 
            onClick={() => setActiveTab('drawings')}
            className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-all ${
              activeTab === 'drawings' 
                ? 'bg-indigo-50 text-indigo-700' 
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Ruler size={18} />
            Desenho Técnico
          </button>

          <button 
            onClick={() => setActiveTab('comparison')}
            className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-all ${
              activeTab === 'comparison' 
                ? 'bg-indigo-50 text-indigo-700' 
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Scale size={18} />
            Comparativo Técnico
          </button>

          <button 
            onClick={() => setActiveTab('development')}
            className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-all ${
              activeTab === 'development' 
                ? 'bg-indigo-50 text-indigo-700' 
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Rocket size={18} />
            Novo Desenvolvimento
          </button>
        </nav>

        <div className="p-4 border-t border-slate-100">
            {/* Real-time Clock Widget */}
            <div className="bg-slate-800 rounded-xl p-4 text-white shadow-lg">
              <div className="flex items-center gap-2 text-slate-400 mb-2">
                <Clock size={14} />
                <span className="text-xs font-medium uppercase tracking-wider">Tempo Real</span>
              </div>
              <div className="text-3xl font-bold tracking-widest font-mono mb-1">
                {formattedTime}
              </div>
              <div className="text-xs text-slate-300 capitalize border-t border-slate-700 pt-2 mt-1">
                {formattedDate}
              </div>
            </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 sm:px-8">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-semibold text-slate-800">
              {getHeaderTitle()}
            </h1>
            
            {/* Month Filter in Header - Updated to include 'All' option */}
            <div className="flex items-center bg-white rounded-lg border border-slate-200 p-1 shadow-sm ml-4">
              <button
                onClick={() => setSelectedMonth('')}
                className={`flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-md transition-all ${
                  selectedMonth === ''
                    ? 'bg-indigo-100 text-indigo-700 shadow-sm'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                }`}
              >
                <Layers size={14} />
                Todos
              </button>

              <div className="w-px h-4 bg-slate-200 mx-1"></div>

              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-md transition-all ${
                  selectedMonth !== '' 
                    ? 'bg-indigo-50' 
                    : 'hover:bg-slate-50'
                }`}>
                <Calendar size={14} className={selectedMonth !== '' ? "text-indigo-600" : "text-slate-400"} />
                <input 
                  type="month" 
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className={`bg-transparent border-none text-sm font-medium focus:ring-0 cursor-pointer outline-none ${
                    selectedMonth !== '' ? 'text-indigo-700' : 'text-slate-500'
                  }`}
                />
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <Button variant="secondary" onClick={handleExportAllData} className="text-slate-600">
              <Download size={18} className="mr-2" />
              Exportar Geral
            </Button>
            <Button onClick={() => setIsModalOpen(true)}>
              <Plus size={18} className="mr-2" />
              Nova Solicitação
            </Button>
          </div>
        </header>

        {/* Scrollable Area */}
        <div className="flex-1 overflow-auto p-6 sm:p-8 space-y-8">
          {renderContent()}
        </div>
      </main>

      <NewRequestModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={handleSaveActivity} 
      />
    </div>
  );
}

export default App;