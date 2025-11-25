import { ActivityType } from './types';

export const ACTIVITY_TYPES = [
  ActivityType.STUDY,
  ActivityType.PURCHASE_REQUEST,
  ActivityType.ITEM_REGISTRATION,
  ActivityType.NEW_DRAWING,
  ActivityType.COMMERCIAL_REQUEST,
  ActivityType.TECHNICAL_COMPARISON,
  ActivityType.NEW_DEVELOPMENT
];

export const MOCK_INITIAL_DATA = [
  { 
    id: '1', 
    type: ActivityType.NEW_DRAWING, 
    date: '2023-10-23', 
    requestedDate: '2023-10-20',
    description: 'Desenho do suporte do motor principal', 
    drawingNumber: 'DES-23-001-A',
    machine: 'Extrusora 01',
    sector: 'Extrusão',
    complexity: 'Média',
    createdAt: 1698000000000,
    attachmentUrl: '#' 
  },
  { 
    id: '2', 
    type: ActivityType.PURCHASE_REQUEST, 
    date: '2023-10-24', 
    description: 'Compra de parafusos M8', 
    purpose: 'Manutenção da Extrusora 02',
    createdAt: 1698100000000,
    fluigId: '9821',
    scId: 'SC-2023-001',
    pcId: 'PC-550',
    status: 'Pedido Emitido',
    orderIssueDate: '2023-10-25',
    deliveryForecastDate: '2023-10-30',
    manufacturer: 'Ciser',
    responsible: 'João Silva',
    totalValue: 450.00
  },
  { 
    id: '3', 
    type: ActivityType.STUDY, 
    date: '2023-10-25', 
    description: 'Análise de carga da estrutura', 
    createdAt: 1698200000000 
  },
  { 
    id: '9', 
    type: ActivityType.TECHNICAL_COMPARISON, 
    date: '2023-11-05', 
    description: 'Pote Margarina 500g Concorrente X', 
    productType: 'Pote',
    sampleName: 'Amostra A-202',
    weight: 18.5,
    totalHeight: 65.2,
    collarHeight: 8.5,
    bottomDepth: 55.0,
    cutDiameter: 120.0,
    collarDiameter: 115.5,
    bottomDiameter: 95.0,
    baseDiameter: 90.0,
    rimThickness: 0.8,
    rimType: 'Invólucro',
    sheetColor: 'Branco',
    volume: 520,
    createdAt: 1698450000000 
  },
  { 
    id: '11', 
    type: ActivityType.NEW_DEVELOPMENT, 
    date: '2024-01-10', 
    description: 'Pote 200ml Requeijão - Novo Cliente', 
    productType: 'Pote',
    sampleName: 'Ref. Cliente RJ-200',
    attachmentUrl: 'https://via.placeholder.com/150',
    
    // Medidas
    weight: 10.5,
    totalHeight: 80.0,
    collarHeight: 6.0,
    bottomDepth: 70.0,
    cutDiameter: 75.0,
    collarDiameter: 72.0,
    bottomDiameter: 55.0,
    baseDiameter: 50.0,
    rimThickness: 0.7,
    rimType: 'Simples',
    sheetColor: 'Natural',
    volume: 210,

    // 10 Etapas
    developmentStages: {
      stage1_productDev: {
        startDate: '2024-01-10',
        forecastDate: '2024-01-20',
        completionDate: '2024-01-21',
        status: 'Concluído'
      },
      stage2_clientApproval: {
        startDate: '2024-01-22',
        forecastDate: '2024-01-25',
        completionDate: '2024-01-24',
        status: 'Concluído'
      },
      stage3_toolDev: {
        startDate: '2024-01-25',
        forecastDate: '2024-02-05',
        completionDate: '2024-02-04',
        status: 'Concluído'
      },
      stage4_toolPurchase: {
        startDate: '2024-02-05',
        forecastDate: '2024-02-10',
        completionDate: '2024-02-08',
        scNumber: 'SC-102030',
        fluigId: 'FLUIG-9988',
        status: 'Concluído'
      },
      stage5_toolValidation: {
        startDate: '2024-04-10',
        forecastDate: '2024-04-15',
        completionDate: '2024-04-14', // Chegada da ferramenta e teste
        status: 'Concluído'
      },
      stage6_sampleApproval: {
        startDate: '2024-04-15',
        forecastDate: '2024-04-20',
        status: 'Em Andamento'
      },
      stage7_toolAdjustments: {},
      stage8_finalToolPurchase: {},
      stage9_pilotBatch: {},
      stage10_batchApproval: {}
    },
    createdAt: 1704844800000 
  },
  { 
    id: '10', 
    type: ActivityType.TECHNICAL_COMPARISON, 
    date: '2023-11-06', 
    description: 'Tampa Retangular Sorvete', 
    productType: 'Tampa',
    sampleName: 'Amostra T-55',
    weight: 12.0,
    totalHeight: 10.0,
    mirrorHeight: 8.0,
    cutDiameter: 180.0,
    shoulderDiameter: 175.0,
    mirrorDiameter: 160.0,
    sheetColor: 'Transparente',
    createdAt: 1698460000000 
  },
  { 
    id: '7', 
    type: ActivityType.PURCHASE_REQUEST, 
    date: '2023-11-01', 
    description: 'Atuador Pneumático Festo', 
    purpose: 'Novo projeto de automação',
    createdAt: 1698400000000,
    fluigId: '9905',
    scId: 'SC-2023-042',
    pcId: '',
    status: 'Aprovado',
    orderIssueDate: '',
    deliveryForecastDate: '2023-11-10', 
    manufacturer: 'Festo',
    responsible: 'Maria Souza',
    totalValue: 12500.00
  },
  { 
    id: '4', 
    type: ActivityType.NEW_DRAWING, 
    date: '2023-10-26', 
    requestedDate: '2023-10-25',
    description: 'Revisão layout geral da fábrica', 
    drawingNumber: 'LAY-GERAL-05-B',
    machine: 'Geral',
    sector: 'Engenharia',
    complexity: 'Alta',
    createdAt: 1698300000000 
  },
  { 
    id: '5', 
    type: ActivityType.ITEM_REGISTRATION, 
    date: '2023-10-26', 
    description: 'Cadastro rolamento SKF', 
    createdAt: 1698350000000 
  },
  { 
    id: '6', 
    type: ActivityType.COMMERCIAL_REQUEST, 
    date: '2023-10-27', 
    description: 'Layout para cliente X', 
    createdAt: 1698400000000 
  },
   { 
    id: '8', 
    type: ActivityType.PURCHASE_REQUEST, 
    date: '2024-05-20', 
    description: 'Resina Polipropileno', 
    purpose: 'Injeção Molde 05',
    createdAt: 1716163200000,
    fluigId: '10234',
    scId: 'SC-2024-115',
    pcId: 'PC-8890',
    status: 'Concluído',
    orderIssueDate: '2024-05-21',
    deliveryForecastDate: '2024-05-25',
    manufacturer: 'Braskem',
    responsible: 'Carlos Compras',
    totalValue: 54000.00
  },
];