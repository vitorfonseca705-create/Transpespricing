/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  Truck, 
  MapPin, 
  Ruler, 
  Weight, 
  Calculator, 
  FileText, 
  TrendingUp,
  AlertTriangle,
  ChevronRight,
  Info,
  Navigation,
  Calendar,
  DollarSign
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LoadDimensions, 
  RouteInfo, 
  Equipment, 
  EQUIPMENT_MODELS, 
  LEGISLATION_LIMITS, 
  PricingResult,
  BASES,
  Base
} from './types';

// Helper to calculate distance between two coordinates (Haversine)
function getDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371; // Radius of the earth in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c; // Distance in km
  return d * 1.3; // Road factor approximation
}

export default function App() {
  const [sidebarView, setSidebarView] = useState<'equipments' | 'tariffs' | null>(null);
  const [load, setLoad] = useState<LoadDimensions>({
    length: 12,
    width: 2.5,
    height: 3,
    weight: 20
  });

  const [routeInput, setRouteInput] = useState({ origin: 'São Paulo, SP', destination: 'Belo Horizonte, MG' });
  const [isCalculatingRoute, setIsCalculatingRoute] = useState(false);

  const [route, setRoute] = useState<RouteInfo>({
    origin: 'São Paulo, SP',
    destination: 'Belo Horizonte, MG',
    distanceLoaded: 580,
    distanceMob: 0,
    distanceDemob: 0,
    tolls: 150,
    days: 2
  });

  const [selectedEquipment, setSelectedEquipment] = useState<Equipment>(EQUIPMENT_MODELS[0]);
  const [axleCount, setAxleCount] = useState(4);
  const [margin, setMargin] = useState(20);
  const [nearestBaseMob, setNearestBaseMob] = useState<Base>(BASES[0]);
  const [nearestBaseDemob, setNearestBaseDemob] = useState<Base>(BASES[0]);
  const [manualBaseMobId, setManualBaseMobId] = useState<string | null>(null);
  const [manualBaseDemobId, setManualBaseDemobId] = useState<string | null>(null);
  const [selectionReason, setSelectionReason] = useState("");

  // Auto-select equipment based on load
  useEffect(() => {
    const isLinhaEixoRequired = load.weight >= 79;

    const compatible = EQUIPMENT_MODELS.filter(eq => {
      // 1. Capacity Check - MANDATORY (Except for Linha de Eixo which is calculated)
      if (eq.id !== 'linha-eixo' && eq.maxCapacity < load.weight) return false;

      // 2. Linha de Eixo Rule: only for 79t+ 
      if (eq.id === 'linha-eixo' && !isLinhaEixoRequired) {
        return false;
      }
      
      // If weight >= 79t, ONLY Linha de Eixo is compatible
      if (isLinhaEixoRequired && eq.id !== 'linha-eixo') return false;

      // 3. Width Check
      if (eq.usefulWidth < load.width) return false;

      // 4. Length Check
      let isLengthCompatible = false;
      if (eq.isExtensible && eq.maxLength) {
        isLengthCompatible = load.length <= eq.maxLength;
      } else if (eq.mesaLength) {
        if (eq.id === '6x4-lx4' || eq.id === '6x4-lx5') {
          isLengthCompatible = load.length <= 16.0;
        } else {
          isLengthCompatible = load.length <= eq.mesaLength;
        }
      } else {
        isLengthCompatible = load.length <= eq.usefulLength;
      }
      
      return isLengthCompatible;
    });

    if (compatible.length > 0) {
      // Prioritization Logic: COMPETITIVENESS (Lowest Tariff/Km Rate)
      const sorted = [...compatible].sort((a, b) => {
        if (a.costLoaded !== b.costLoaded) return a.costLoaded - b.costLoaded;
        if (a.dailyRate !== b.dailyRate) return a.dailyRate - b.dailyRate;
        const groupPriority: Record<string, number> = {
          'Caminhões': 1,
          'Carretas': 2,
          '03 Eixos': 3,
          '04 Eixos': 4,
          '06 Eixos': 5,
          'Especiais': 6,
          'Linha de Eixo': 7
        };
        return (groupPriority[a.group] || 99) - (groupPriority[b.group] || 99);
      });

      const best = sorted[0];
      
      if (best) {
        setSelectedEquipment(best);
        
        let reason = `Opção mais competitiva identificada: ${best.name}. `;
        if ((best.id === '6x4-lx4' || best.id === '6x4-lx5') && load.length > 9.2) {
          reason += "Nota: Carga excede a mesa de 9,20m. Necessário forrar com dormentes (H final: 0,90m). ";
        }
        if (best.isExtensible && load.length > best.usefulLength) {
          reason += `Equipamento operando em modo EXTENSÍVEL (${load.length}m). `;
        }
        if (best.id === 'linha-eixo') {
          const neededAxles = Math.ceil(load.weight / 15);
          setAxleCount(neededAxles);
          reason += `Configuração necessária: ${neededAxles} linhas de eixo (Capacidade: 15t/eixo). `;
        }
        setSelectionReason(reason);
      }
    } else {
      // Fallback: ONLY if weight >= 79t
      if (isLinhaEixoRequired) {
        const linhaEixo = EQUIPMENT_MODELS.find(e => e.id === 'linha-eixo');
        if (linhaEixo) {
          setSelectedEquipment(linhaEixo);
          const neededAxles = Math.ceil(load.weight / 15);
          setAxleCount(neededAxles);
          setSelectionReason(`Solução técnica necessária para peso elevado: LINHA DE EIXO com ${neededAxles} eixos.`);
        }
      } else {
        setSelectionReason("ALERTA: Nenhuma configuração padrão atende aos requisitos técnicos (Peso/Dimensões). Verifique viabilidade.");
      }
    }
  }, [load.weight, load.length, load.width, load.height]);

  // Removed mock geocoding and old useEffect for route calculation
  const calculateRoute = async (overrideOrigin?: string, overrideDestination?: string) => {
    const origin = overrideOrigin || routeInput.origin;
    const destination = overrideDestination || routeInput.destination;
    
    if (!origin || !destination || isCalculatingRoute) return;
    setIsCalculatingRoute(true);
    
    try {
      // 1. Geocode origin and destination
      const originRes = await fetch(`/api/maps/geocode?address=${encodeURIComponent(origin)}`);
      if (!originRes.ok) {
        const contentType = originRes.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
          const errData = await originRes.json();
          throw new Error(errData.error || "Erro na API de Geocoding (Origem)");
        }
        throw new Error(`Erro HTTP ${originRes.status} na API de Geocoding (Origem)`);
      }
      const originData = await originRes.json();
      const originCoord = originData.results?.[0]?.geometry?.location;

      const destRes = await fetch(`/api/maps/geocode?address=${encodeURIComponent(destination)}`);
      if (!destRes.ok) {
        const contentType = destRes.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
          const errData = await destRes.json();
          throw new Error(errData.error || "Erro na API de Geocoding (Destino)");
        }
        throw new Error(`Erro HTTP ${destRes.status} na API de Geocoding (Destino)`);
      }
      const destData = await destRes.json();
      const destCoord = destData.results?.[0]?.geometry?.location;

      if (!originCoord || !destCoord) {
        alert("Não foi possível encontrar as coordenadas para a origem ou destino.");
        setIsCalculatingRoute(false);
        return;
      }

      // 2. Find nearest bases using Haversine
      let closestMob = BASES[0];
      if (manualBaseMobId) {
        closestMob = BASES.find(b => b.id === manualBaseMobId) || BASES[0];
      } else {
        let minDistanceMob = Infinity;
        BASES.forEach(base => {
          const dist = getDistance(base.lat, base.lng, originCoord.lat, originCoord.lng);
          if (dist < minDistanceMob) {
            minDistanceMob = dist;
            closestMob = base;
          }
        });
      }
      setNearestBaseMob(closestMob);

      let closestDemob = BASES[0];
      if (manualBaseDemobId) {
        closestDemob = BASES.find(b => b.id === manualBaseDemobId) || BASES[0];
      } else {
        let minDistanceDemob = Infinity;
        BASES.forEach(base => {
          const dist = getDistance(base.lat, base.lng, destCoord.lat, destCoord.lng);
          if (dist < minDistanceDemob) {
            minDistanceDemob = dist;
            closestDemob = base;
          }
        });
      }
      setNearestBaseDemob(closestDemob);

      // 3. Get actual driving distances from OSRM API
      const fetchDistance = async (olat: number, olng: number, dlat: number, dlng: number) => {
        const res = await fetch(`/api/maps/distance?olat=${olat}&olng=${olng}&dlat=${dlat}&dlng=${dlng}`);
        if (!res.ok) {
          const contentType = res.headers.get("content-type");
          if (contentType && contentType.includes("application/json")) {
            const errData = await res.json();
            throw new Error(errData.error || "Erro na API de Roteamento");
          }
          throw new Error(`Erro HTTP ${res.status} na API de Roteamento`);
        }
        const data = await res.json();
        return data.distance || 0;
      };

      const [distanceMobMeters, distanceLoadedMeters, distanceDemobMeters] = await Promise.all([
        fetchDistance(closestMob.lat, closestMob.lng, originCoord.lat, originCoord.lng),
        fetchDistance(originCoord.lat, originCoord.lng, destCoord.lat, destCoord.lng),
        fetchDistance(destCoord.lat, destCoord.lng, closestDemob.lat, closestDemob.lng)
      ]);

      const distanceMob = Math.round(distanceMobMeters / 1000);
      const distanceLoaded = Math.round(distanceLoadedMeters / 1000);
      const distanceDemob = Math.round(distanceDemobMeters / 1000);

      setRoute(prev => ({
        ...prev,
        origin: routeInput.origin,
        destination: routeInput.destination,
        distanceMob,
        distanceLoaded,
        distanceDemob,
        days: Math.ceil((distanceMob + distanceLoaded + distanceDemob) / 400) // 400km per day estimate
      }));

    } catch (error) {
      console.error("Error calculating route:", error);
      alert("Erro ao calcular a rota. Verifique sua conexão ou a chave da API.");
    } finally {
      setIsCalculatingRoute(false);
    }
  };

  useEffect(() => {
    calculateRoute();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [manualBaseMobId, manualBaseDemobId]);

  const technicalAnalysis = useMemo(() => {
    let effectiveDeckHeight = selectedEquipment.deckHeight;
    
    // Special rule for LX4/LX5: if load > 9.2m, needs dormentes, height goes to 0.90m
    if ((selectedEquipment.id === '6x4-lx4' || selectedEquipment.id === '6x4-lx5') && load.length > 9.2) {
      effectiveDeckHeight = 0.90;
    }

    const totalHeight = effectiveDeckHeight + load.height;
    const pbtc = selectedEquipment.tare + load.weight;
    
    // Height Classification
    let heightClass = "Padrão";
    if (totalHeight > 5.0) heightClass = "Crítica";
    else if (totalHeight > 4.4) heightClass = "Especial";

    // Load Classification
    let loadClass = "Padrão";
    if (load.width > 4.5 || load.height > 5.0 || load.weight > 100) loadClass = "Superdimensionada";
    else if (load.width > 3.2 || load.height > 4.4 || load.weight > 45) loadClass = "Especial";
    else if (load.width > 2.6 || load.height > 4.4 || load.length > 18.6) loadClass = "Excedente";

    // AET Analysis
    let aetType = "Nenhuma";
    let aetReason = "";
    if (load.width > 2.6 || load.height > 4.4 || load.length > 18.6 || load.weight > 45) {
      aetType = "DNIT / Estadual";
      aetReason = "Dimensões ou peso excedem limites regulamentares (Resolução CONTRAN).";
    }

    // Escort Analysis
    let escortType = "Nenhuma";
    let escortReason = "";
    if (load.width > 5.0) {
      escortType = "Policial + Credenciada";
      escortReason = "Largura crítica exige batedores e apoio policial.";
    } else if (load.width > 3.5 || load.length > 30) {
      escortType = "Escolta Credenciada (02)";
      escortReason = "Dimensões exigem escolta dupla conforme norma DNIT.";
    } else if (load.width > 3.2 || load.length > 25) {
      escortType = "Batedor (01)";
      escortReason = "Excesso lateral ou de comprimento exige batedor simples.";
    }

    // PBTC Classification
    let pbtcClass = "Dentro do limite";
    if (pbtc > 74) pbtcClass = "Excedente";
    else if (pbtc > 57) pbtcClass = "Próximo ao limite";

    // Complexity
    let complexity = "Transporte Padrão";
    if (loadClass === "Superdimensionada" || heightClass === "Crítica") complexity = "Transporte Crítico";
    else if (loadClass === "Especial" || escortType !== "Nenhuma") complexity = "Transporte Especial";

    return {
      totalHeight,
      heightClass,
      loadClass,
      aetType,
      aetReason,
      escortType,
      escortReason,
      pbtc,
      pbtcClass,
      complexity
    };
  }, [load, selectedEquipment]);

  const legislationInfo = useMemo(() => {
    const requirements: string[] = [];
    
    if (technicalAnalysis.aetType !== "Nenhuma") requirements.push(`Necessário AET ${technicalAnalysis.aetType}`);
    if (technicalAnalysis.escortType !== "Nenhuma") requirements.push(`Necessário ${technicalAnalysis.escortType}`);
    if (technicalAnalysis.loadClass !== "Padrão") requirements.push(`Carga ${technicalAnalysis.loadClass}`);

    return { 
      aet: technicalAnalysis.aetType !== "Nenhuma", 
      escorts: technicalAnalysis.escortType.includes("02") ? 2 : (technicalAnalysis.escortType !== "Nenhuma" ? 1 : 0), 
      requirements 
    };
  }, [technicalAnalysis]);

  const pricing = useMemo((): PricingResult => {
    const dailyRate = selectedEquipment.id === 'linha-eixo'
      ? selectedEquipment.dailyRate * axleCount 
      : selectedEquipment.dailyRate;

    let escortCost = 0;
    if (legislationInfo.escorts > 0) {
      // R$ 4.40 per km per escort
      escortCost = route.distanceLoaded * 4.40 * legislationInfo.escorts;
    }

    let fees = 0;
    if (legislationInfo.aet) {
      fees = 450; // Standard AET fee estimate
    }

    // 1. Mileage-based costs
    const mobilizationCost = route.distanceMob * selectedEquipment.costEmpty;
    const transportCost = route.distanceLoaded * selectedEquipment.costLoaded;
    const demobilizationCost = route.distanceDemob * selectedEquipment.costEmpty;
    const subtotalMileage = mobilizationCost + transportCost + demobilizationCost + escortCost + route.tolls + fees;
    const totalMileageCost = subtotalMileage * (1 + margin / 100);
    
    // 2. Daily-based costs
    const dailyCost = route.days * dailyRate;
    const totalDailiesCost = dailyCost * (1 + margin / 100);

    const taxes = "ICMS a incluir";

    return {
      mobilizationCost,
      transportCost,
      demobilizationCost,
      totalMileageCost,
      dailyCost,
      totalDailiesCost,
      escortCost,
      taxes,
      tolls: route.tolls,
      fees,
      totalCost: subtotalMileage + dailyCost,
      margin: (totalMileageCost - subtotalMileage) + (totalDailiesCost - dailyCost),
      finalPrice: totalMileageCost, // Placeholder, UI will use both
      baseUsed: nearestBaseMob.name === nearestBaseDemob.name ? nearestBaseMob.name : `${nearestBaseMob.name} / ${nearestBaseDemob.name}`
    };
  }, [load, route, selectedEquipment, axleCount, margin, legislationInfo, nearestBaseMob, nearestBaseDemob]);

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1A1C1E] font-sans pb-12 flex">
      {/* Left Navigation Rail */}
      <aside className="w-20 bg-[#1A1C1E] flex flex-col items-center py-8 gap-8 border-r border-white/5 sticky top-0 h-screen z-[60]">
        <div className="bg-[#E03A3E] p-3 rounded-2xl shadow-lg shadow-[#E03A3E]/20">
          <Truck className="text-white w-6 h-6" />
        </div>
        <nav className="flex flex-col gap-4 w-full px-2">
          <button 
            onClick={() => setSidebarView(sidebarView === 'equipments' ? null : 'equipments')}
            className={`flex flex-col items-center gap-1 py-4 rounded-2xl transition-all group ${sidebarView === 'equipments' ? 'bg-[#2A62B8] text-white' : 'text-white/40 hover:text-white hover:bg-white/5'}`}
          >
            <Truck className="w-6 h-6" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-center">Equipamentos</span>
          </button>
          <button 
            onClick={() => setSidebarView(sidebarView === 'tariffs' ? null : 'tariffs')}
            className={`flex flex-col items-center gap-1 py-4 rounded-2xl transition-all group ${sidebarView === 'tariffs' ? 'bg-[#2A62B8] text-white' : 'text-white/40 hover:text-white hover:bg-white/5'}`}
          >
            <DollarSign className="w-6 h-6" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-center">Tarifas</span>
          </button>
          <button className="flex flex-col items-center gap-1 py-4 rounded-2xl text-white/40 hover:text-white hover:bg-white/5 transition-all group">
            <Calculator className="w-6 h-6" />
            <span className="text-[10px] font-bold uppercase tracking-widest">Cálculo</span>
          </button>
        </nav>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-white border-b border-[#E1E2E4] px-8 py-4 flex items-center justify-between sticky top-0 z-50 shadow-sm">
          <div>
            <h1 className="text-2xl font-black tracking-tight flex items-center">
              <span className="text-[#E03A3E]">trans</span><span className="text-[#2A62B8]">pes</span>
            </h1>
            <p className="text-[10px] text-[#5E6064] font-bold uppercase tracking-[0.2em] mt-0.5">Sistema de Formação de Preços</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-4 py-2 bg-[#F8F9FA] rounded-full border border-[#E1E2E4]">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-xs font-bold text-[#5E6064]">Bases Operacionais Online</span>
            </div>
            <button className="bg-[#E03A3E] text-white text-xs font-bold px-8 py-3 rounded-full shadow-xl shadow-[#E03A3E]/20 hover:bg-[#C82A2E] transition-all active:scale-95">
              EXPORTAR PROPOSTA
            </button>
          </div>
        </header>

        <main className="max-w-[1400px] w-full mx-auto p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 relative">
          
          {/* Table Slide-over Panel */}
          <AnimatePresence>
            {sidebarView && (
              <>
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setSidebarView(null)}
                  className="fixed inset-0 bg-[#1A1C1E]/40 backdrop-blur-sm z-[70]"
                />
                <motion.div 
                  initial={{ x: '-100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '-100%' }}
                  transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                  className="fixed left-20 top-0 bottom-0 w-[600px] bg-white shadow-2xl z-[80] border-r border-[#E1E2E4] flex flex-col"
                >
                  <div className="p-6 border-b border-[#E1E2E4] flex items-center justify-between bg-[#F8F9FA]">
                    <div className="flex items-center gap-3">
                      <div className="bg-[#2A62B8] p-2 rounded-lg">
                        {sidebarView === 'equipments' ? <Truck className="text-white w-5 h-5" /> : <DollarSign className="text-white w-5 h-5" />}
                      </div>
                      <h2 className="font-black text-lg tracking-tight">
                        {sidebarView === 'equipments' ? 'Base de Equipamentos' : 'Tabela de Tarifas (KM)'}
                      </h2>
                    </div>
                    <button 
                      onClick={() => setSidebarView(null)}
                      className="p-2 hover:bg-[#E1E2E4] rounded-full transition-colors"
                    >
                      <ChevronRight className="w-5 h-5 rotate-180" />
                    </button>
                  </div>
                  
                  <div className="flex-1 overflow-y-auto custom-scrollbar">
                    <table className="w-full text-left border-collapse">
                      <thead className="sticky top-0 bg-white z-10 shadow-sm">
                        <tr className="text-[10px] font-bold text-[#5E6064] uppercase tracking-wider border-b border-[#E1E2E4]">
                          <th className="px-6 py-4 bg-[#F8F9FA]">Equipamento</th>
                          {sidebarView === 'equipments' ? (
                            <>
                              <th className="px-4 py-4 bg-[#F8F9FA] text-center">Eixos</th>
                              <th className="px-4 py-4 bg-[#F8F9FA] text-center">Capac.</th>
                              <th className="px-4 py-4 bg-[#F8F9FA] text-center">Alt. Prancha</th>
                            </>
                          ) : (
                            <>
                              <th className="px-4 py-4 bg-[#F8F9FA] text-right">Carreg. (KM)</th>
                              <th className="px-4 py-4 bg-[#F8F9FA] text-right">Vazio (KM)</th>
                            </>
                          )}
                          <th className="px-6 py-4 bg-[#F8F9FA] text-right">Diária</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F1F2F4]">
                        {EQUIPMENT_MODELS.map((eq) => (
                          <tr 
                            key={eq.id} 
                            className={`hover:bg-[#F0F5FA] transition-colors cursor-pointer group ${selectedEquipment.id === eq.id ? 'bg-[#E1EBF5]' : ''}`}
                            onClick={() => {
                              setSelectedEquipment(eq);
                              setSidebarView(null);
                            }}
                          >
                            <td className="px-6 py-4">
                              <p className="text-[12px] font-bold text-[#1A1C1E] group-hover:text-[#2A62B8] transition-colors">{eq.name}</p>
                              <p className="text-[10px] text-[#5E6064]">{eq.group}</p>
                              {eq.observations && (
                                <p className="text-[9px] text-amber-600 font-medium mt-1 leading-tight italic">Obs: {eq.observations}</p>
                              )}
                              {eq.usageRules && (
                                <p className="text-[9px] text-[#2A62B8] font-medium mt-0.5 leading-tight italic">Regra: {eq.usageRules}</p>
                              )}
                            </td>
                            {sidebarView === 'equipments' ? (
                              <>
                                <td className="px-4 py-4 text-center text-[11px] font-bold">{eq.axles}</td>
                                <td className="px-4 py-4 text-center text-[11px] font-bold text-[#2A62B8]">{eq.maxCapacity}t</td>
                                <td className="px-4 py-4 text-center text-[11px] font-medium">{eq.deckHeight.toFixed(2)}m</td>
                              </>
                            ) : (
                              <>
                                <td className="px-4 py-4 text-right">
                                  <span className="text-[11px] font-bold text-[#2A62B8]">R${eq.costLoaded.toFixed(2)}</span>
                                </td>
                                <td className="px-4 py-4 text-right">
                                  <span className="text-[11px] font-medium text-[#5E6064]">R${eq.costEmpty.toFixed(2)}</span>
                                </td>
                              </>
                            )}
                            <td className="px-6 py-4 text-right">
                              <span className="text-[11px] font-black">R${eq.dailyRate.toLocaleString()}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="p-6 bg-[#F8F9FA] border-t border-[#E1E2E4]">
                    <div className="flex items-start gap-3 p-4 bg-white rounded-xl border border-[#E1E2E4]">
                      <Info className="w-4 h-4 text-[#2A62B8] shrink-0 mt-0.5" />
                      <p className="text-[11px] text-[#5E6064] leading-relaxed">
                        {sidebarView === 'equipments' 
                          ? 'Visualize as especificações técnicas de cada equipamento para garantir a compatibilidade com sua carga.'
                          : 'Consulte os valores de frete por quilômetro (carregado e vazio) utilizados no cálculo automático.'}
                      </p>
                    </div>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>

          {/* Center Column: Inputs */}
          <div className="lg:col-span-8 space-y-8">
          
          {/* Load Dimensions */}
          <section className="bg-white rounded-2xl border border-[#E1E2E4] p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-6">
              <Ruler className="w-5 h-5 text-[#2A62B8]" />
              <h2 className="font-bold text-lg">Dimensões da Carga</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <InputGroup 
                label="Comprimento (m)" 
                value={load.length} 
                onChange={(v) => setLoad({...load, length: v})} 
              />
              <InputGroup 
                label="Largura (m)" 
                value={load.width} 
                onChange={(v) => setLoad({...load, width: v})} 
              />
              <InputGroup 
                label="Altura (m)" 
                value={load.height} 
                onChange={(v) => setLoad({...load, height: v})} 
              />
              <InputGroup 
                label="Peso (ton)" 
                value={load.weight} 
                onChange={(v) => setLoad({...load, weight: v})} 
              />
            </div>

            {/* Legislation Feedback */}
            <AnimatePresence>
              {legislationInfo.requirements.length > 0 && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-6 p-4 bg-amber-50 rounded-xl border border-amber-200"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    <span className="text-sm font-bold text-amber-800 uppercase tracking-wider">Requisitos de Carga Indivisível</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {legislationInfo.requirements.map((req, idx) => (
                      <div key={idx} className="bg-white px-3 py-1.5 rounded-lg border border-amber-200 flex items-center gap-2">
                        <div className="w-1.5 h-1.5 bg-amber-500 rounded-full" />
                        <span className="text-[11px] font-bold text-amber-900">{req}</span>
                      </div>
                    ))}
                  </div>
                  <p className="mt-3 text-[10px] text-amber-700 leading-relaxed italic">
                    * Os requisitos acima são estimativas baseadas na legislação vigente (DNIT/CONTRAN). O custo de AET e Escolta já foi incluído no orçamento final.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </section>

          {/* Route & Base Selection */}
          <section className="bg-white rounded-2xl border border-[#E1E2E4] p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-6">
              <MapPin className="w-5 h-5 text-[#2A62B8]" />
              <h2 className="font-bold text-lg">Rota e Base Operacional</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="space-y-4">
                <CityAutocomplete 
                  label="Origem da Carga"
                  placeholder="Ex: São Paulo, SP"
                  value={routeInput.origin}
                  onChange={(v) => setRouteInput({...routeInput, origin: v})}
                  onSelect={(v) => calculateRoute(v, undefined)}
                />
                <CityAutocomplete 
                  label="Destino da Carga"
                  placeholder="Ex: Belo Horizonte, MG"
                  value={routeInput.destination}
                  onChange={(v) => setRouteInput({...routeInput, destination: v})}
                  onSelect={(v) => calculateRoute(undefined, v)}
                />
                {isCalculatingRoute && (
                  <div className="text-xs text-[#2A62B8] font-medium flex items-center gap-2">
                    <div className="w-3 h-3 border-2 border-[#2A62B8] border-t-transparent rounded-full animate-spin"></div>
                    Calculando rota e distâncias...
                  </div>
                )}
              </div>
              <div className="bg-[#F0F5FA] rounded-2xl p-5 border border-[#C2D6ED] space-y-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Navigation className="w-4 h-4 text-[#2A62B8]" />
                    <span className="text-[10px] font-bold text-[#2A62B8] uppercase tracking-wider">Base de Mobilização</span>
                  </div>
                  <select 
                    className="w-full bg-white border border-[#C2D6ED] rounded-lg px-3 py-2 text-sm font-bold text-[#1E4A8B] focus:outline-none focus:ring-2 focus:ring-[#2A62B8]/20 mb-1"
                    value={manualBaseMobId || 'auto'}
                    onChange={(e) => setManualBaseMobId(e.target.value === 'auto' ? null : e.target.value)}
                  >
                    <option value="auto">Automático (Mais Próxima)</option>
                    {BASES.map(b => (
                      <option key={b.id} value={b.id}>{b.name} ({b.city}, {b.state})</option>
                    ))}
                  </select>
                  <p className="text-[10px] text-[#2A62B8] font-medium">
                    {manualBaseMobId === null ? 'Identificada: ' : 'Selecionada: '}
                    <span className="font-bold">{nearestBaseMob.name}</span> ({nearestBaseMob.city}, {nearestBaseMob.state})
                  </p>
                </div>
                
                <div className="pt-4 border-t border-[#C2D6ED]/50">
                  <div className="flex items-center gap-2 mb-2">
                    <Navigation className="w-4 h-4 text-[#2A62B8]" />
                    <span className="text-[10px] font-bold text-[#2A62B8] uppercase tracking-wider">Base de Desmobilização</span>
                  </div>
                  <select 
                    className="w-full bg-white border border-[#C2D6ED] rounded-lg px-3 py-2 text-sm font-bold text-[#1E4A8B] focus:outline-none focus:ring-2 focus:ring-[#2A62B8]/20 mb-1"
                    value={manualBaseDemobId || 'auto'}
                    onChange={(e) => setManualBaseDemobId(e.target.value === 'auto' ? null : e.target.value)}
                  >
                    <option value="auto">Automático (Mais Próxima)</option>
                    {BASES.map(b => (
                      <option key={b.id} value={b.id}>{b.name} ({b.city}, {b.state})</option>
                    ))}
                  </select>
                  <p className="text-[10px] text-[#2A62B8] font-medium">
                    {manualBaseDemobId === null ? 'Identificada: ' : 'Selecionada: '}
                    <span className="font-bold">{nearestBaseDemob.name}</span> ({nearestBaseDemob.city}, {nearestBaseDemob.state})
                  </p>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 text-center pt-2">
                  <div className="bg-white/50 rounded-lg p-2">
                    <p className="text-[10px] uppercase font-bold opacity-60">Mob</p>
                    <p className="text-sm font-bold">{route.distanceMob}km</p>
                  </div>
                  <div className="bg-white/50 rounded-lg p-2">
                    <p className="text-[10px] uppercase font-bold opacity-60">Carga</p>
                    <p className="text-sm font-bold">{route.distanceLoaded}km</p>
                  </div>
                  <div className="bg-white/50 rounded-lg p-2">
                    <p className="text-[10px] uppercase font-bold opacity-60">Demob</p>
                    <p className="text-sm font-bold">{route.distanceDemob}km</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              <InputGroup 
                label="Pedágios (R$)" 
                value={route.tolls} 
                onChange={(v) => setRoute({...route, tolls: v})} 
              />
              <InputGroup 
                label="Dias Operação" 
                value={route.days} 
                onChange={(v) => setRoute({...route, days: v})} 
                icon={<Calendar className="w-4 h-4" />}
              />
            </div>
          </section>

          {/* Equipment Selection */}
          <section className="bg-white rounded-2xl border border-[#E1E2E4] p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-6">
              <Truck className="w-5 h-5 text-[#2A62B8]" />
              <h2 className="font-bold text-lg">Equipamento Considerado no Orçamento</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#5E6064] uppercase tracking-wider">Modelo do Equipamento</label>
                  <select 
                    className="w-full bg-[#F8F9FA] border border-[#E1E2E4] rounded-xl px-4 py-2.5 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-[#2A62B8]/20 focus:border-[#2A62B8] transition-all"
                    value={selectedEquipment.id}
                    onChange={(e) => {
                      const eq = EQUIPMENT_MODELS.find(m => m.id === e.target.value);
                      if (eq) {
                        setSelectedEquipment(eq);
                        setSelectionReason("Selecionado manualmente pelo usuário.");
                      }
                    }}
                  >
                    {EQUIPMENT_MODELS.map(m => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                  </select>
                </div>
                <div className="p-4 bg-[#F0F5FA] rounded-xl border border-[#C2D6ED]">
                  <p className="text-[11px] font-bold text-[#2A62B8] uppercase mb-1">Motivo Técnico da Escolha</p>
                  <p className="text-xs text-[#1E4A8B] leading-relaxed">{selectionReason}</p>
                  {(selectedEquipment.observations || selectedEquipment.usageRules) && (
                    <div className="mt-3 pt-3 border-t border-[#C2D6ED] space-y-2">
                      {selectedEquipment.observations && (
                        <div className="flex gap-2">
                          <Info className="w-3 h-3 text-amber-600 shrink-0 mt-0.5" />
                          <p className="text-[10px] text-amber-700 italic leading-tight">{selectedEquipment.observations}</p>
                        </div>
                      )}
                      {selectedEquipment.usageRules && (
                        <div className="flex gap-2">
                          <AlertTriangle className="w-3 h-3 text-[#2A62B8] shrink-0 mt-0.5" />
                          <p className="text-[10px] text-[#2A62B8] font-medium leading-tight">{selectedEquipment.usageRules}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
                {selectedEquipment.id === 'linha-eixo' && (
                  <InputGroup 
                    label="Quantidade de Linhas de Eixo" 
                    value={axleCount} 
                    onChange={(v) => setAxleCount(v)} 
                  />
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-[#F8F9FA] p-4 rounded-xl border border-[#E1E2E4]">
                  <p className="text-[10px] font-bold text-[#5E6064] uppercase mb-1">Capacidade</p>
                  <p className="text-lg font-bold text-[#2A62B8]">{selectedEquipment.maxCapacity}t</p>
                </div>
                <div className="bg-[#F8F9FA] p-4 rounded-xl border border-[#E1E2E4]">
                  <p className="text-[10px] font-bold text-[#5E6064] uppercase mb-1">Alt. Prancha</p>
                  <p className="text-lg font-bold text-[#2A62B8]">{selectedEquipment.deckHeight.toFixed(2)}m</p>
                </div>
                <div className="bg-[#F8F9FA] p-4 rounded-xl border border-[#E1E2E4]">
                  <p className="text-[10px] font-bold text-[#5E6064] uppercase mb-1">Eixos</p>
                  <p className="text-lg font-bold text-[#2A62B8]">{selectedEquipment.axles}</p>
                </div>
                <div className="bg-[#F8F9FA] p-4 rounded-xl border border-[#E1E2E4]">
                  <p className="text-[10px] font-bold text-[#5E6064] uppercase mb-1">Tara</p>
                  <p className="text-lg font-bold text-[#2A62B8]">{selectedEquipment.tare}t</p>
                </div>
              </div>
            </div>
          </section>

          {/* Technical Analysis Section */}
          <section className="bg-white rounded-2xl border border-[#E1E2E4] p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-6">
              <AlertTriangle className="w-5 h-5 text-[#2A62B8]" />
              <h2 className="font-bold text-lg">Análise Técnica de Engenharia</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Altura e Dimensões */}
              <div className="space-y-4">
                <div className="p-4 bg-[#F8F9FA] rounded-xl border border-[#E1E2E4]">
                  <p className="text-[10px] font-bold text-[#5E6064] uppercase mb-2">Altura Total do Conjunto</p>
                  <div className="flex items-baseline gap-2">
                    <p className="text-2xl font-black text-[#1A1C1E]">{technicalAnalysis.totalHeight.toFixed(2)}m</p>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      technicalAnalysis.heightClass === 'Crítica' ? 'bg-red-100 text-red-700' : 
                      technicalAnalysis.heightClass === 'Especial' ? 'bg-amber-100 text-amber-700' : 
                      'bg-emerald-100 text-emerald-700'
                    }`}>
                      {technicalAnalysis.heightClass}
                    </span>
                  </div>
                </div>
                <div className="p-4 bg-[#F8F9FA] rounded-xl border border-[#E1E2E4]">
                  <p className="text-[10px] font-bold text-[#5E6064] uppercase mb-2">Classificação da Carga</p>
                  <p className="text-lg font-bold text-[#1A1C1E] mb-1">{technicalAnalysis.loadClass}</p>
                  {selectedEquipment.mesaLength && (
                    <p className="text-[10px] text-[#2A62B8] font-bold">Mesa Útil: {selectedEquipment.mesaLength}m</p>
                  )}
                  {selectedEquipment.isExtensible && (
                    <p className="text-[10px] text-[#2A62B8] font-bold">Extensível até: {selectedEquipment.maxLength}m</p>
                  )}
                </div>
              </div>

              {/* PBTC e Eixos */}
              <div className="space-y-4">
                <div className="p-4 bg-[#F8F9FA] rounded-xl border border-[#E1E2E4]">
                  <p className="text-[10px] font-bold text-[#5E6064] uppercase mb-2">PBTC Estimado</p>
                  <div className="flex items-baseline gap-2">
                    <p className="text-2xl font-black text-[#1A1C1E]">{technicalAnalysis.pbtc.toFixed(1)}t</p>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      technicalAnalysis.pbtcClass === 'Excedente' ? 'bg-red-100 text-red-700' : 
                      technicalAnalysis.pbtcClass === 'Próximo ao limite' ? 'bg-amber-100 text-amber-700' : 
                      'bg-emerald-100 text-emerald-700'
                    }`}>
                      {technicalAnalysis.pbtcClass}
                    </span>
                  </div>
                </div>
                <div className="p-4 bg-[#F8F9FA] rounded-xl border border-[#E1E2E4]">
                  <p className="text-[10px] font-bold text-[#5E6064] uppercase mb-2">Complexidade da Operação</p>
                  <p className="text-lg font-bold text-[#2A62B8]">{technicalAnalysis.complexity}</p>
                </div>
              </div>

              {/* AET e Escolta */}
              <div className="space-y-4">
                <div className="p-4 bg-[#F8F9FA] rounded-xl border border-[#E1E2E4]">
                  <p className="text-[10px] font-bold text-[#5E6064] uppercase mb-1">Necessidade de AET</p>
                  <p className="text-sm font-bold text-[#1A1C1E]">{technicalAnalysis.aetType}</p>
                  <p className="text-[10px] text-[#5E6064] mt-1">{technicalAnalysis.aetReason}</p>
                </div>
                <div className="p-4 bg-[#F8F9FA] rounded-xl border border-[#E1E2E4]">
                  <p className="text-[10px] font-bold text-[#5E6064] uppercase mb-1">Escolta / Batedores</p>
                  <p className="text-sm font-bold text-[#1A1C1E]">{technicalAnalysis.escortType}</p>
                  <p className="text-[10px] text-[#5E6064] mt-1">{technicalAnalysis.escortReason}</p>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Results */}
        <div className="lg:col-span-4 space-y-6">
          <div className="sticky top-24">
            <section className="bg-[#1A1C1E] text-white rounded-3xl p-8 shadow-2xl shadow-[#1A1C1E]/30 overflow-hidden relative">
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-2">
                    <Calculator className="w-5 h-5 text-[#2A62B8]" />
                    <span className="text-sm font-bold uppercase tracking-widest opacity-60">Orçamento Detalhado</span>
                  </div>
                </div>

                <div className="space-y-4 mb-8">
                  <ResultRow label="Mobilização (Km Vazio)" value={pricing.mobilizationCost} />
                  <ResultRow label="Trecho Carregado" value={pricing.transportCost} />
                  <ResultRow label="Desmobilização (Km Vazio)" value={pricing.demobilizationCost} />
                  <ResultRow label="Escolta / Batedor" value={pricing.escortCost} highlight={pricing.escortCost > 0} />
                  <ResultRow label="Pedágios" value={pricing.tolls} />
                  <div className="h-px bg-white/10 my-2" />
                  <ResultRow label="Diárias Operacionais" value={pricing.dailyCost} />
                  <div className="h-px bg-white/10 my-2" />
                  <ResultRow label="Impostos" value={pricing.taxes} />
                  <ResultRow label="Margem" value={pricing.margin} />
                </div>

                <div className="space-y-3">
                  <div className="bg-white/5 rounded-2xl p-5 border border-white/10">
                    <p className="text-[10px] font-bold uppercase tracking-widest opacity-60 mb-1">Total por Quilometragem</p>
                    <div className="flex items-baseline gap-2">
                      <span className="text-lg font-light opacity-60">R$</span>
                      <span className="text-3xl font-black tracking-tight">
                        {pricing.totalMileageCost.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>
                  <div className="bg-white/5 rounded-2xl p-5 border border-white/10">
                    <p className="text-[10px] font-bold uppercase tracking-widest opacity-60 mb-1">Total de Diárias</p>
                    <div className="flex items-baseline gap-2">
                      <span className="text-lg font-light opacity-60">R$</span>
                      <span className="text-3xl font-black tracking-tight">
                        {pricing.totalDailiesCost.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 p-4 bg-white/5 rounded-xl border border-white/10 text-[10px] space-y-2">
                  <div className="flex justify-between">
                    <span className="opacity-60">Equipamento:</span>
                    <span className="font-bold">{selectedEquipment.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="opacity-60">Base Utilizada:</span>
                    <span className="font-bold">{pricing.baseUsed}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="opacity-60">Distância Total:</span>
                    <span className="font-bold">{route.distanceMob + route.distanceLoaded + route.distanceDemob} km</span>
                  </div>
                </div>

                <button className="w-full mt-8 bg-[#E03A3E] text-white font-bold py-4 rounded-2xl hover:bg-[#C82A2E] transition-all flex items-center justify-center gap-2">
                  <FileText className="w-5 h-5" />
                  Gerar Proposta Comercial
                </button>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  </div>
);
}

function InputGroup({ label, value, onChange, icon }: { label: string, value: number, onChange: (v: number) => void, icon?: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-bold text-[#5E6064] uppercase tracking-wider flex items-center gap-1.5">
        {icon}
        {label}
      </label>
      <input 
        type="number" 
        className="w-full bg-[#F8F9FA] border border-[#E1E2E4] rounded-xl px-4 py-2.5 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-[#2A62B8]/20 focus:border-[#2A62B8] transition-all"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}

function ResultRow({ label, value, highlight = false }: { label: string, value: number | string, highlight?: boolean }) {
  return (
    <div className="flex justify-between items-center text-sm">
      <span className={`opacity-60 ${highlight ? 'text-[#E03A3E] opacity-100 font-bold' : ''}`}>{label}</span>
      <span className={`font-medium ${highlight ? 'text-[#E03A3E] font-bold' : ''}`}>
        {typeof value === 'number' 
          ? `R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
          : value
        }
      </span>
    </div>
  );
}

let ibgeCache: string[] | null = null;

function CityAutocomplete({ 
  label, 
  placeholder, 
  value, 
  onChange, 
  onSelect 
}: { 
  label: string, 
  placeholder: string, 
  value: string, 
  onChange: (v: string) => void, 
  onSelect: (v?: string) => void 
}) {
  const [allCities, setAllCities] = useState<string[]>(ibgeCache || []);
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ibgeCache) {
      fetch('https://servicodados.ibge.gov.br/api/v1/localidades/municipios')
        .then(res => res.json())
        .then(data => {
          const formatted = data.map((m: any) => `${m.nome}, ${m.microrregiao?.mesorregiao?.UF?.sigla || m.regiao_imediata?.regiao_intermediaria?.UF?.sigla || ''}`);
          ibgeCache = formatted;
          setAllCities(formatted);
        })
        .catch(err => console.error("Erro ao buscar cidades do IBGE:", err));
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const normalizedValue = value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  
  const suggestions = value.length >= 2 && isOpen
    ? allCities.filter(c => {
        const normalizedCity = c.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        return normalizedCity.includes(normalizedValue);
      }).slice(0, 5)
    : [];

  return (
    <div className="space-y-1.5 relative" ref={wrapperRef}>
      <label className="text-xs font-bold text-[#5E6064] uppercase tracking-wider">{label}</label>
      <input 
        type="text"
        placeholder={placeholder}
        className="w-full bg-[#F8F9FA] border border-[#E1E2E4] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2A62B8]/20 focus:border-[#2A62B8] transition-all"
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setIsOpen(true);
        }}
        onFocus={() => setIsOpen(true)}
        onBlur={() => {
          setIsOpen(false);
          onSelect();
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            setIsOpen(false);
            onSelect();
          }
        }}
      />
      
      <AnimatePresence>
        {isOpen && suggestions.length > 0 && (
          <motion.ul 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute z-50 w-full mt-1 bg-white border border-[#E1E2E4] rounded-xl shadow-xl overflow-hidden"
          >
            {suggestions.map((suggestion, idx) => (
              <li 
                key={idx}
                className="px-4 py-3 text-sm hover:bg-[#F0F5FA] cursor-pointer flex items-center gap-2 text-[#1A1C1E] transition-colors border-b border-[#E1E2E4] last:border-0"
                onMouseDown={(e) => {
                  e.preventDefault(); // Prevents input from losing focus immediately
                  onChange(suggestion);
                  setIsOpen(false);
                  setTimeout(() => onSelect(suggestion), 50);
                }}
              >
                <MapPin className="w-4 h-4 text-[#2A62B8] opacity-70" />
                {suggestion}
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
