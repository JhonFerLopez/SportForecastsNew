export interface EquipoRival {
  id: string;
  nombre: string;
  nivel: number; // 50-95 (poder del equipo)
  logo?: string;
}

export interface Liga {
  id: string;
  nombre: string;
  pais: string;
  equipos: EquipoRival[];
  descripcion: string;
}

// ============================================
// LIGA ESPAÑOLA
// ============================================
const ligaEspanola: Liga = {
  id: 'liga_esp',
  nombre: 'La Liga',
  pais: 'España',
  descripcion: 'La competición más técnica de Europa',
  equipos: [
    { id: 'esp_001', nombre: 'Real Madrid', nivel: 92 },
    { id: 'esp_002', nombre: 'Barcelona', nivel: 90 },
    { id: 'esp_003', nombre: 'Atlético Madrid', nivel: 86 },
    { id: 'esp_004', nombre: 'Real Sociedad', nivel: 80 },
    { id: 'esp_005', nombre: 'Villarreal', nivel: 78 },
    { id: 'esp_006', nombre: 'Athletic Bilbao', nivel: 76 },
    { id: 'esp_007', nombre: 'Real Betis', nivel: 75 },
    { id: 'esp_008', nombre: 'Valencia', nivel: 73 },
    { id: 'esp_009', nombre: 'Sevilla', nivel: 77 },
    { id: 'esp_010', nombre: 'Osasuna', nivel: 68 },
    { id: 'esp_011', nombre: 'Getafe', nivel: 65 },
    { id: 'esp_012', nombre: 'Cádiz', nivel: 62 },
  ],
};

// ============================================
// LIGA INGLESA
// ============================================
const ligaInglesa: Liga = {
  id: 'liga_ing',
  nombre: 'Premier League',
  pais: 'Inglaterra',
  descripcion: 'La liga más competitiva del mundo',
  equipos: [
    { id: 'ing_001', nombre: 'Manchester City', nivel: 94 },
    { id: 'ing_002', nombre: 'Arsenal', nivel: 89 },
    { id: 'ing_003', nombre: 'Liverpool', nivel: 91 },
    { id: 'ing_004', nombre: 'Newcastle', nivel: 82 },
    { id: 'ing_005', nombre: 'Manchester United', nivel: 84 },
    { id: 'ing_006', nombre: 'Tottenham', nivel: 81 },
    { id: 'ing_007', nombre: 'Chelsea', nivel: 83 },
    { id: 'ing_008', nombre: 'Brighton', nivel: 77 },
    { id: 'ing_009', nombre: 'Aston Villa', nivel: 79 },
    { id: 'ing_010', nombre: 'West Ham', nivel: 74 },
    { id: 'ing_011', nombre: 'Everton', nivel: 69 },
    { id: 'ing_012', nombre: 'Fulham', nivel: 71 },
  ],
};

// ============================================
// LIGA ITALIANA
// ============================================
const ligaItaliana: Liga = {
  id: 'liga_ita',
  nombre: 'Serie A',
  pais: 'Italia',
  descripcion: 'La liga de la defensa y táctica',
  equipos: [
    { id: 'ita_001', nombre: 'Inter Milan', nivel: 90 },
    { id: 'ita_002', nombre: 'AC Milan', nivel: 87 },
    { id: 'ita_003', nombre: 'Napoli', nivel: 88 },
    { id: 'ita_004', nombre: 'Juventus', nivel: 85 },
    { id: 'ita_005', nombre: 'Lazio', nivel: 81 },
    { id: 'ita_006', nombre: 'Roma', nivel: 83 },
    { id: 'ita_007', nombre: 'Atalanta', nivel: 82 },
    { id: 'ita_008', nombre: 'Fiorentina', nivel: 76 },
    { id: 'ita_009', nombre: 'Bologna', nivel: 73 },
    { id: 'ita_010', nombre: 'Torino', nivel: 70 },
    { id: 'ita_011', nombre: 'Sassuolo', nivel: 68 },
    { id: 'ita_012', nombre: 'Monza', nivel: 66 },
  ],
};

// ============================================
// EXPORTAR LIGAS
// ============================================
export const TODAS_LAS_LIGAS: Liga[] = [
  ligaEspanola,
  ligaInglesa,
  ligaItaliana,
];

// ============================================
// FUNCIONES HELPER
// ============================================

/**
 * Obtener liga por ID
 */
export const getLigaById = (id: string): Liga | undefined => {
  return TODAS_LAS_LIGAS.find((l) => l.id === id);
};

/**
 * Obtener equipo rival por ID
 */
export const getEquipoRivalById = (equipoId: string): { equipo: EquipoRival; liga: Liga } | null => {
  for (const liga of TODAS_LAS_LIGAS) {
    const equipo = liga.equipos.find((e) => e.id === equipoId);
    if (equipo) {
      return { equipo, liga };
    }
  }
  return null;
};

/**
 * Generar calendario aleatorio de 12 partidos
 */
export const generarCalendario = (ligaId: string): EquipoRival[] => {
  const liga = getLigaById(ligaId);
  if (!liga) return [];
  
  // Crear copia del array y mezclar
  const equiposDisponibles = [...liga.equipos];
  const calendario: EquipoRival[] = [];
  
  // Seleccionar 12 equipos aleatorios (puede repetir)
  for (let i = 0; i < 12; i++) {
    const randomIndex = Math.floor(Math.random() * equiposDisponibles.length);
    calendario.push(equiposDisponibles[randomIndex]);
  }
  
  return calendario;
};