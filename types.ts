export enum ActivityType {
  STUDY = 'Estudo',
  PURCHASE_REQUEST = 'Solicitação de Compra (SC)',
  ITEM_REGISTRATION = 'Cadastro de Item',
  NEW_DRAWING = 'Novo Desenho',
  COMMERCIAL_REQUEST = 'Solicitação Comercial',
  TECHNICAL_COMPARISON = 'Comparativo Técnico',
  NEW_DEVELOPMENT = 'Novo Desenvolvimento'
}

export type PurchaseStatus = 'Aberto' | 'Aprovado' | 'Pedido Emitido' | 'Concluído' | 'Cancelado';

export type ComplexityLevel = 'Baixa' | 'Média' | 'Alta';

export type ProductType = 'Pote' | 'Tampa' | 'Outro';

export interface StageData {
  startDate?: string;
  forecastDate?: string;
  completionDate?: string;
  status?: 'Pendente' | 'Em Andamento' | 'Concluído' | 'Atrasado';
  // Specific for purchase stages
  scNumber?: string;
  fluigId?: string;
  // Specific for others
  comments?: string;
}

export interface DevelopmentStages {
  stage1_productDev: StageData;
  stage2_clientApproval: StageData;
  stage3_toolDev: StageData;
  stage4_toolPurchase: StageData;
  stage5_toolValidation: StageData;
  stage6_sampleApproval: StageData;
  stage7_toolAdjustments: StageData;
  stage8_finalToolPurchase: StageData;
  stage9_pilotBatch: StageData;
  stage10_batchApproval: StageData;
}

export interface Activity {
  id: string;
  type: ActivityType;
  date: string; // ISO string YYYY-MM-DD (Data de início)
  description: string; // Descrição do item / Informações coletadas
  createdAt: number;
  
  // Optional fields for SC tracking
  fluigId?: string;
  scId?: string;
  pcId?: string; // Pedido de compra
  
  // Detailed tracking fields for SC
  purpose?: string; // Finalidade
  status?: PurchaseStatus; // Situação
  orderIssueDate?: string; // Emissão do pedido
  deliveryForecastDate?: string; // Previsão do pedido
  manufacturer?: string; // Fabricante
  responsible?: string; // Responsável
  totalValue?: number; // Valor total

  // Detailed tracking for Technical Drawings
  drawingNumber?: string; // Numeração do desenho
  machine?: string;
  sector?: string;
  complexity?: ComplexityLevel;
  attachmentUrl?: string; // Link/Base64 do arquivo
  requestedDate?: string; // Data requisitada

  // Detailed tracking for Technical Comparison (Pote/Tampa) & New Development
  productType?: ProductType;
  sampleName?: string; // Amostra
  weight?: number; // Peso [g]
  totalHeight?: number; // Altura total [mm]
  sheetColor?: string; // Cor da chapa
  cutDiameter?: number; // Diâmetro de corte [mm]

  // Specific for Pote
  collarHeight?: number; // Altura do colarinho [mm]
  bottomDepth?: number; // Profundidade do fundo [mm]
  collarDiameter?: number; // Diâmetro do colarinho [mm]
  bottomDiameter?: number; // Diâmetro do fundo [mm]
  baseDiameter?: number; // Diâmetro da base [mm]
  rimThickness?: number; // Espessura de aba [mm]
  rimType?: string; // Tipo de aba
  volume?: number; // Volume [mL]

  // Specific for Tampa
  mirrorHeight?: number; // Altura do espelho
  shoulderDiameter?: number; // Diâmetro de ombro
  mirrorDiameter?: number; // Diâmetro do espelho

  // Specific for New Development Stages (Updated 10 steps)
  developmentStages?: DevelopmentStages;
  
  // Kept for backward compatibility if needed, but primary is developmentStages
  devStageRelease?: any; 
}

export interface WeeklyStats {
  scCount: number;
  drawingCount: number;
  totalRequests: number;
}

export interface ChartDataPoint {
  name: string;
  value: number;
}