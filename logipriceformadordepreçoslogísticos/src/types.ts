/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface LoadDimensions {
  length: number;
  width: number;
  height: number;
  weight: number;
}

export interface RouteInfo {
  origin: string;
  destination: string;
  distanceLoaded: number;
  distanceMob: number;
  distanceDemob: number;
  tolls: number;
  days: number;
}

export interface Equipment {
  id: string;
  name: string;
  group: string;
  tare: number; // t
  maxCapacity: number; // t
  deckHeight: number; // m
  usefulLength: number; // m
  usefulWidth: number; // m
  costLoaded: number;
  costEmpty: number;
  dailyRate: number;
  axles: number;
  observations?: string;
  usageRules?: string;
  mesaLength?: number; // m (for rebaixo or specific deck)
  isExtensible?: boolean;
  maxLength?: number; // m (when extended)
}

export interface Base {
  id: string;
  name: string;
  city: string;
  state: string;
  lat: number;
  lng: number;
}

export interface PricingResult {
  mobilizationCost: number;
  transportCost: number;
  demobilizationCost: number;
  totalMileageCost: number;
  dailyCost: number;
  totalDailiesCost: number;
  escortCost: number;
  taxes: number | string;
  tolls: number;
  fees: number;
  totalCost: number;
  margin: number;
  finalPrice: number;
  baseUsed: string;
}

export const BASES: Base[] = [
  { id: 'base-betim', name: 'Base Betim', city: 'Betim', state: 'MG', lat: -19.9676, lng: -44.1985 },
  { id: 'base-atibaia', name: 'Base Atibaia', city: 'Atibaia', state: 'SP', lat: -23.1171, lng: -46.5502 },
  { id: 'base-parauapebas', name: 'Base Parauapebas', city: 'Parauapebas', state: 'PA', lat: -6.0673, lng: -49.9016 },
  { id: 'base-sao-goncalo', name: 'Base São Gonçalo', city: 'São Gonçalo do Amarante', state: 'CE', lat: -3.6074, lng: -38.9683 },
];

export const EQUIPMENT_MODELS: Equipment[] = [
  // CAMINHÕES
  { 
    id: 'truck', group: 'Caminhões', name: 'Truck', 
    tare: 8.5, maxCapacity: 10, deckHeight: 1.60, usefulLength: 7.0, usefulWidth: 2.60, 
    axles: 3, costLoaded: 8.85, costEmpty: 7.10, dailyRate: 1500 
  },
  { 
    id: 'caminhao-plataforma-6x2', group: 'Caminhões', name: 'Caminhão Plataforma - 6x2', 
    tare: 10.0, maxCapacity: 11, deckHeight: 1.50, usefulLength: 10.0, usefulWidth: 2.60, 
    axles: 3, costLoaded: 8.85, costEmpty: 7.10, dailyRate: 1750,
    usageRules: 'Atenção ao Peso Concentrado'
  },
  { 
    id: 'caminhao-plataforma-8x4', group: 'Caminhões', name: 'Caminhão Plataforma - 8x4', 
    tare: 12.0, maxCapacity: 15, deckHeight: 1.50, usefulLength: 10.0, usefulWidth: 2.60, 
    axles: 4, costLoaded: 9.80, costEmpty: 7.85, dailyRate: 1950,
    usageRules: 'Atenção ao Peso Concentrado'
  },

  // CARRETAS
  { 
    id: '4x2-wand', group: 'Carretas', name: '4x2 + Wand', 
    tare: 8.5, maxCapacity: 27, deckHeight: 1.60, usefulLength: 14.0, usefulWidth: 2.60, 
    axles: 2, costLoaded: 9.60, costEmpty: 7.70, dailyRate: 2100,
    observations: 'Histórico Comercial', usageRules: 'Atenção ao Peso Concentrado'
  },
  { 
    id: '6x2-wand', group: 'Carretas', name: '6x2 + Wand', 
    tare: 9.5, maxCapacity: 33, deckHeight: 1.60, usefulLength: 14.0, usefulWidth: 2.60, 
    axles: 3, costLoaded: 10.10, costEmpty: 8.10, dailyRate: 2200,
    observations: 'Histórico Comercial', usageRules: 'Atenção ao Peso Concentrado'
  },
  { 
    id: '4x2-cs', group: 'Carretas', name: '4x2 + CS', 
    tare: 8.0, maxCapacity: 25, deckHeight: 1.60, usefulLength: 12.0, usefulWidth: 2.60, 
    axles: 2, costLoaded: 9.40, costEmpty: 7.70, dailyRate: 1750,
    observations: 'Histórico Comercial', usageRules: 'Atenção ao Peso Concentrado'
  },
  { 
    id: '6x2-cs', group: 'Carretas', name: '6x2 + CS', 
    tare: 9.2, maxCapacity: 30, deckHeight: 1.60, usefulLength: 12.0, usefulWidth: 2.60, 
    axles: 3, costLoaded: 9.90, costEmpty: 7.90, dailyRate: 1900,
    observations: 'Histórico Comercial', usageRules: 'Atenção ao Peso Concentrado'
  },
  { 
    id: '4x2-ext', group: 'Carretas', name: '4x2 + Ext', 
    tare: 10.0, maxCapacity: 25, deckHeight: 1.60, usefulLength: 18.0, usefulWidth: 2.60, 
    axles: 2, costLoaded: 11.40, costEmpty: 9.10, dailyRate: 2350,
    usageRules: 'Atenção ao Peso Concentrado', isExtensible: true, maxLength: 25
  },
  { 
    id: '6x2-ext', group: 'Carretas', name: '6x2 + Ext', 
    tare: 12.0, maxCapacity: 33, deckHeight: 1.60, usefulLength: 18.0, usefulWidth: 2.60, 
    axles: 3, costLoaded: 12.00, costEmpty: 9.60, dailyRate: 2450,
    usageRules: 'Atenção ao Peso Concentrado', isExtensible: true, maxLength: 25
  },

  // 03 EIXOS
  { 
    id: '4x2-p3', group: '03 Eixos', name: '4x2 + P3', 
    tare: 10.0, maxCapacity: 25, deckHeight: 1.15, usefulLength: 12.0, usefulWidth: 3.00, 
    axles: 3, costLoaded: 11.40, costEmpty: 9.10, dailyRate: 2350 
  },
  { 
    id: '6x2-p3', group: '03 Eixos', name: '6x2 + P3', 
    tare: 11.0, maxCapacity: 33, deckHeight: 1.15, usefulLength: 12.0, usefulWidth: 3.00, 
    axles: 3, costLoaded: 12.00, costEmpty: 9.90, dailyRate: 2500 
  },
  { 
    id: '4x2-p3-b', group: '03 Eixos', name: '4x2 + P3 B - Pesc. Remov.', 
    tare: 11.0, maxCapacity: 25, deckHeight: 0.90, usefulLength: 12.0, usefulWidth: 3.00, 
    axles: 3, costLoaded: 13.70, costEmpty: 10.96, dailyRate: 2800,
    observations: 'Cumprimento do rebaixo até 6 m', mesaLength: 6
  },
  { 
    id: '6x2-p3-b', group: '03 Eixos', name: '6x2 + P3 B - Pesc. Remov.', 
    tare: 12.0, maxCapacity: 33, deckHeight: 0.90, usefulLength: 12.0, usefulWidth: 3.00, 
    axles: 3, costLoaded: 14.40, costEmpty: 11.50, dailyRate: 2950,
    observations: 'Cumprimento do rebaixo até 6 m', mesaLength: 6
  },

  // 04 EIXOS
  { 
    id: '6x4-p4', group: '04 Eixos', name: '6x4 + P4', 
    tare: 16.0, maxCapacity: 42, deckHeight: 1.10, usefulLength: 12.0, usefulWidth: 3.00, 
    axles: 4, costLoaded: 14.40, costEmpty: 11.50, dailyRate: 3100 
  },
  { 
    id: '6x4-p4-h', group: '04 Eixos', name: '6x4 + P4 H', 
    tare: 18.5, maxCapacity: 42, deckHeight: 0.60, usefulLength: 12.0, usefulWidth: 3.00, 
    axles: 4, costLoaded: 18.70, costEmpty: 15.00, dailyRate: 3600,
    observations: 'Cumprimento do rebaixo até 7 m', mesaLength: 7
  },
  { 
    id: '6x4-di-p4', group: '04 Eixos', name: '6x4 + DI + P4', 
    tare: 18.0, maxCapacity: 58, deckHeight: 1.10, usefulLength: 12.0, usefulWidth: 3.00, 
    axles: 4, costLoaded: 15.10, costEmpty: 12.10, dailyRate: 3500 
  },
  { 
    id: '6x4-di-p4-h', group: '04 Eixos', name: '6x4 + DI + P4 H', 
    tare: 19.0, maxCapacity: 58, deckHeight: 0.60, usefulLength: 12.0, usefulWidth: 3.00, 
    axles: 4, costLoaded: 19.50, costEmpty: 15.60, dailyRate: 4000,
    observations: 'Cumprimento do rebaixo até 7 m', mesaLength: 7
  },
  { 
    id: '6x4-p4-ext', group: '04 Eixos', name: '6x4 + P4 EXT', 
    tare: 18.0, maxCapacity: 42, deckHeight: 1.10, usefulLength: 18.0, usefulWidth: 3.00, 
    axles: 4, costLoaded: 17.30, costEmpty: 13.80, dailyRate: 3700,
    observations: 'Quanto maior o comprimento da carreta, menor a capacidade.',
    usageRules: 'Abre até 26 m', isExtensible: true, maxLength: 26
  },
  { 
    id: '6x4-di-p4-ext', group: '04 Eixos', name: '6x4 + DI + P4 EXT', 
    tare: 20.0, maxCapacity: 56, deckHeight: 1.10, usefulLength: 18.0, usefulWidth: 3.00, 
    axles: 4, costLoaded: 18.20, costEmpty: 14.50, dailyRate: 4100,
    observations: 'Quanto maior o comprimento da carreta, menor a capacidade.',
    usageRules: 'Abre até 26 m', isExtensible: true, maxLength: 26
  },

  // 05 EIXOS
  { 
    id: '6x4-p5-ext', group: '05 Eixos', name: '6x4 + P5 EXT', 
    tare: 20.0, maxCapacity: 50, deckHeight: 1.10, usefulLength: 18.0, usefulWidth: 3.00, 
    axles: 5, costLoaded: 19.50, costEmpty: 15.50, dailyRate: 4000,
    observations: 'Quanto maior o comprimento da carreta, menor a capacidade.',
    usageRules: 'Abre até 26 m', isExtensible: true, maxLength: 26
  },
  { 
    id: '6x4-di-p5-ext', group: '05 Eixos', name: '6x4 + DI + P5 EXT', 
    tare: 22.0, maxCapacity: 65, deckHeight: 1.10, usefulLength: 18.0, usefulWidth: 3.00, 
    axles: 5, costLoaded: 20.50, costEmpty: 16.40, dailyRate: 4400,
    observations: 'Quanto maior o comprimento da carreta, menor a capacidade.',
    usageRules: 'Abre até 26 m', isExtensible: true, maxLength: 26
  },

  // ESPECIAIS
  { 
    id: '6x4-fay', group: 'Especiais', name: '6x4 + FAY', 
    tare: 25.0, maxCapacity: 60, deckHeight: 0.80, usefulLength: 15.0, usefulWidth: 3.00, 
    axles: 6, costLoaded: 44.80, costEmpty: 35.85, dailyRate: 7000 
  },
  { 
    id: '6x4-lx4', group: 'Especiais', name: '6x4 + LX4', 
    tare: 15.0, maxCapacity: 25, deckHeight: 0.65, usefulLength: 16.0, usefulWidth: 3.00, 
    axles: 5, costLoaded: 17.90, costEmpty: 14.30, dailyRate: 4200,
    mesaLength: 9.20,
    observations: 'Usa-se para cargas muito altas, porém se tiverem peso concentrado, não fica viável. Comprimento total 16 m, sendo 9,20 m de mesa. Caso a carga tenha comprimento maior que 9,20 m, deve-se forrar a mesa com dormentes para ficar mais alto que os pneus traseiros, aumentando a altura total do equipamento de 0,65 m para 0,90 m',
    usageRules: 'Limite máximo de carga conforme o peso informado, independente do cavalo que irá utilizar. Isso ocorre devido a baixa altura da estrutura, com risco de danificá-la.'
  },
  { 
    id: '6x4-lx5', group: 'Especiais', name: '6x4 + LX5', 
    tare: 18.0, maxCapacity: 35, deckHeight: 0.65, usefulLength: 16.0, usefulWidth: 3.00, 
    axles: 6, costLoaded: 23.90, costEmpty: 19.15, dailyRate: 4500,
    mesaLength: 9.20
  },

  // 06 EIXOS
  { 
    id: '6x4-p6', group: '06 Eixos', name: '6x4 + P6', 
    tare: 22.0, maxCapacity: 60, deckHeight: 1.20, usefulLength: 12.0, usefulWidth: 3.00, 
    axles: 6, costLoaded: 21.40, costEmpty: 17.10, dailyRate: 4500 
  },
  { 
    id: '6x4-p6-ext', group: '06 Eixos', name: '6x4 + P6 Ext', 
    tare: 24.0, maxCapacity: 60, deckHeight: 1.20, usefulLength: 18.0, usefulWidth: 3.00, 
    axles: 6, costLoaded: 24.60, costEmpty: 19.70, dailyRate: 5200,
    isExtensible: true, maxLength: 26
  },
  { 
    id: '6x4-di-p6', group: '06 Eixos', name: '6x4 + DI + P6', 
    tare: 25.0, maxCapacity: 78, deckHeight: 1.20, usefulLength: 12.0, usefulWidth: 3.00, 
    axles: 6, costLoaded: 25.70, costEmpty: 20.50, dailyRate: 5000 
  },
  { 
    id: '6x4-di-p6-ext', group: '06 Eixos', name: '6x4 + DI + P6 Ext', 
    tare: 27.0, maxCapacity: 78, deckHeight: 1.20, usefulLength: 18.0, usefulWidth: 3.00, 
    axles: 6, costLoaded: 29.60, costEmpty: 23.70, dailyRate: 5800,
    isExtensible: true, maxLength: 26
  },

  // OUTROS / ESCOLTA
  { 
    id: '6x4-p3-mg-da', group: 'Especiais', name: '6x4 + P3 + MG + DA', 
    tare: 20.0, maxCapacity: 40, deckHeight: 1.00, usefulLength: 12.0, usefulWidth: 3.00, 
    axles: 5, costLoaded: 20.80, costEmpty: 16.65, dailyRate: 4000 
  },
  { 
    id: '6x4-p4-mg-da', group: 'Especiais', name: '6x4 + P4 + MG + DA', 
    tare: 22.0, maxCapacity: 50, deckHeight: 1.00, usefulLength: 12.0, usefulWidth: 3.00, 
    axles: 6, costLoaded: 26.25, costEmpty: 21.00, dailyRate: 5000 
  },
  { 
    id: 'escolta', group: 'Outros', name: 'Escolta', 
    tare: 0, maxCapacity: 0, deckHeight: 0, usefulLength: 0, usefulWidth: 0, 
    axles: 0, costLoaded: 4.40, costEmpty: 0, dailyRate: 700 
  },
  { 
    id: 'cv-6x4', group: 'Outros', name: 'CV 6x4', 
    tare: 0, maxCapacity: 0, deckHeight: 0, usefulLength: 0, usefulWidth: 0, 
    axles: 0, costLoaded: 8.75, costEmpty: 0, dailyRate: 3500 
  },

  // LINHA DE EIXO (Base para solução especial)
  { 
    id: 'linha-eixo', group: 'Linha de Eixo', name: 'Linha de Eixo (por eixo)', 
    tare: 3.5, maxCapacity: 15, deckHeight: 1.00, usefulLength: 1.55, usefulWidth: 3.00, 
    axles: 1, costLoaded: 0, costEmpty: 0, dailyRate: 900 
  },
];

export const LEGISLATION_LIMITS = {
  maxWidth: 2.6,
  maxHeight: 4.4,
  maxLength: 18.6,
  maxWeight: 45,
};
