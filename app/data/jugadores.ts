export type Posicion = 'POR' | 'DEF' | 'MED' | 'DEL';

export const cantidadJugadores = {
  TOTAL: 7,
  POR: 1,
  DEF: 2,
  MED: 2,
  DEL: 2,
};

export const puntosPorTeam = 20;

export interface Jugador {
  id: string;
  nombre: string;
  posicion: Posicion;
  nivel: 2 | 3 | 4 | 5; // Costo en puntos
  nacionalidad: string;
  stats: {
    ataque: number;    // 1-99
    defensa: number;   // 1-99
    velocidad: number; // 1-99
    pase: number;      // 1-99
  };
}

// ============================================
// PORTEROS (POR)
// ============================================
const porteros: Jugador[] = [
  // Nivel 5 - Elite
  { id: 'por_001', nombre: 'Neuer', posicion: 'POR', nivel: 5, nacionalidad: 'Alemania', stats: { ataque: 30, defensa: 95, velocidad: 65, pase: 75 } },
  { id: 'por_002', nombre: 'Alisson', posicion: 'POR', nivel: 5, nacionalidad: 'Brasil', stats: { ataque: 28, defensa: 94, velocidad: 70, pase: 72 } },
  { id: 'por_003', nombre: 'Courtois', posicion: 'POR', nivel: 5, nacionalidad: 'Bélgica', stats: { ataque: 25, defensa: 93, velocidad: 68, pase: 70 } },
  
  // Nivel 4 - Muy bueno
  { id: 'por_004', nombre: 'Ederson', posicion: 'POR', nivel: 4, nacionalidad: 'Brasil', stats: { ataque: 32, defensa: 88, velocidad: 72, pase: 85 } },
  { id: 'por_005', nombre: 'Donnarumma', posicion: 'POR', nivel: 4, nacionalidad: 'Italia', stats: { ataque: 26, defensa: 87, velocidad: 69, pase: 68 } },
  { id: 'por_006', nombre: 'Ter Stegen', posicion: 'POR', nivel: 4, nacionalidad: 'Alemania', stats: { ataque: 30, defensa: 86, velocidad: 66, pase: 80 } },
  { id: 'por_007', nombre: 'Oblak', posicion: 'POR', nivel: 4, nacionalidad: 'Eslovenia', stats: { ataque: 24, defensa: 89, velocidad: 64, pase: 65 } },
  
  // Nivel 3 - Bueno
  { id: 'por_008', nombre: 'Mendy', posicion: 'POR', nivel: 3, nacionalidad: 'Senegal', stats: { ataque: 22, defensa: 82, velocidad: 70, pase: 62 } },
  { id: 'por_009', nombre: 'Lloris', posicion: 'POR', nivel: 3, nacionalidad: 'Francia', stats: { ataque: 20, defensa: 80, velocidad: 67, pase: 64 } },
  { id: 'por_010', nombre: 'Maignan', posicion: 'POR', nivel: 3, nacionalidad: 'Francia', stats: { ataque: 24, defensa: 81, velocidad: 68, pase: 66 } },
  { id: 'por_011', nombre: 'Ramsdale', posicion: 'POR', nivel: 3, nacionalidad: 'Inglaterra', stats: { ataque: 26, defensa: 79, velocidad: 71, pase: 70 } },
  
  // Nivel 2 - Promedio
  { id: 'por_012', nombre: 'Pickford', posicion: 'POR', nivel: 2, nacionalidad: 'Inglaterra', stats: { ataque: 20, defensa: 75, velocidad: 65, pase: 60 } },
  { id: 'por_013', nombre: 'Onana', posicion: 'POR', nivel: 2, nacionalidad: 'Camerún', stats: { ataque: 22, defensa: 74, velocidad: 66, pase: 72 } },
  { id: 'por_014', nombre: 'Areola', posicion: 'POR', nivel: 2, nacionalidad: 'Francia', stats: { ataque: 18, defensa: 73, velocidad: 63, pase: 58 } },
  { id: 'por_015', nombre: 'Rui Silva', posicion: 'POR', nivel: 2, nacionalidad: 'Portugal', stats: { ataque: 19, defensa: 72, velocidad: 64, pase: 61 } },
];

// ============================================
// DEFENSAS (DEF)
// ============================================
const defensas: Jugador[] = [
  // Nivel 5 - Elite
  { id: 'def_001', nombre: 'Van Dijk', posicion: 'DEF', nivel: 5, nacionalidad: 'Holanda', stats: { ataque: 45, defensa: 95, velocidad: 75, pase: 80 } },
  { id: 'def_002', nombre: 'Rüdiger', posicion: 'DEF', nivel: 5, nacionalidad: 'Alemania', stats: { ataque: 42, defensa: 93, velocidad: 78, pase: 75 } },
  { id: 'def_003', nombre: 'Saliba', posicion: 'DEF', nivel: 5, nacionalidad: 'Francia', stats: { ataque: 40, defensa: 92, velocidad: 80, pase: 77 } },
  { id: 'def_004', nombre: 'Dias', posicion: 'DEF', nivel: 5, nacionalidad: 'Portugal', stats: { ataque: 38, defensa: 94, velocidad: 72, pase: 82 } },
  
  // Nivel 4 - Muy bueno
  { id: 'def_005', nombre: 'Koundé', posicion: 'DEF', nivel: 4, nacionalidad: 'Francia', stats: { ataque: 44, defensa: 88, velocidad: 82, pase: 74 } },
  { id: 'def_006', nombre: 'Marquinhos', posicion: 'DEF', nivel: 4, nacionalidad: 'Brasil', stats: { ataque: 41, defensa: 87, velocidad: 76, pase: 78 } },
  { id: 'def_007', nombre: 'Gabriel', posicion: 'DEF', nivel: 4, nacionalidad: 'Brasil', stats: { ataque: 46, defensa: 86, velocidad: 74, pase: 72 } },
  { id: 'def_008', nombre: 'Bastoni', posicion: 'DEF', nivel: 4, nacionalidad: 'Italia', stats: { ataque: 43, defensa: 85, velocidad: 73, pase: 80 } },
  { id: 'def_009', nombre: 'Stones', posicion: 'DEF', nivel: 4, nacionalidad: 'Inglaterra', stats: { ataque: 39, defensa: 84, velocidad: 70, pase: 83 } },
  
  // Nivel 3 - Bueno
  { id: 'def_010', nombre: 'Romero', posicion: 'DEF', nivel: 3, nacionalidad: 'Argentina', stats: { ataque: 40, defensa: 82, velocidad: 75, pase: 70 } },
  { id: 'def_011', nombre: 'Bremer', posicion: 'DEF', nivel: 3, nacionalidad: 'Brasil', stats: { ataque: 38, defensa: 81, velocidad: 72, pase: 68 } },
  { id: 'def_012', nombre: 'Timber', posicion: 'DEF', nivel: 3, nacionalidad: 'Holanda', stats: { ataque: 42, defensa: 80, velocidad: 78, pase: 76 } },
  { id: 'def_013', nombre: 'Koulibaly', posicion: 'DEF', nivel: 3, nacionalidad: 'Senegal', stats: { ataque: 37, defensa: 83, velocidad: 71, pase: 69 } },
  { id: 'def_014', nombre: 'Gvardiol', posicion: 'DEF', nivel: 3, nacionalidad: 'Croacia', stats: { ataque: 44, defensa: 79, velocidad: 80, pase: 74 } },
  
  // Nivel 2 - Promedio
  { id: 'def_015', nombre: 'Maguire', posicion: 'DEF', nivel: 2, nacionalidad: 'Inglaterra', stats: { ataque: 35, defensa: 74, velocidad: 60, pase: 66 } },
  { id: 'def_016', nombre: 'Lenglet', posicion: 'DEF', nivel: 2, nacionalidad: 'Francia', stats: { ataque: 36, defensa: 73, velocidad: 65, pase: 70 } },
  { id: 'def_017', nombre: 'Zouma', posicion: 'DEF', nivel: 2, nacionalidad: 'Francia', stats: { ataque: 38, defensa: 75, velocidad: 68, pase: 62 } },
  { id: 'def_018', nombre: 'Akanji', posicion: 'DEF', nivel: 2, nacionalidad: 'Suiza', stats: { ataque: 34, defensa: 72, velocidad: 74, pase: 68 } },
  { id: 'def_019', nombre: 'Dier', posicion: 'DEF', nivel: 2, nacionalidad: 'Inglaterra', stats: { ataque: 32, defensa: 71, velocidad: 62, pase: 67 } },
  { id: 'def_020', nombre: 'Mancini', posicion: 'DEF', nivel: 2, nacionalidad: 'Italia', stats: { ataque: 33, defensa: 70, velocidad: 66, pase: 65 } },
];

// ============================================
// MEDIOCAMPISTAS (MED)
// ============================================
const mediocampistas: Jugador[] = [
  // Nivel 5 - Elite
  { id: 'med_001', nombre: 'De Bruyne', posicion: 'MED', nivel: 5, nacionalidad: 'Bélgica', stats: { ataque: 88, defensa: 65, velocidad: 76, pase: 95 } },
  { id: 'med_002', nombre: 'Modric', posicion: 'MED', nivel: 5, nacionalidad: 'Croacia', stats: { ataque: 80, defensa: 70, velocidad: 74, pase: 93 } },
  { id: 'med_003', nombre: 'Kroos', posicion: 'MED', nivel: 5, nacionalidad: 'Alemania', stats: { ataque: 78, defensa: 68, velocidad: 65, pase: 94 } },
  { id: 'med_004', nombre: 'Rodri', posicion: 'MED', nivel: 5, nacionalidad: 'España', stats: { ataque: 75, defensa: 88, velocidad: 68, pase: 90 } },
  
  // Nivel 4 - Muy bueno
  { id: 'med_005', nombre: 'Bellingham', posicion: 'MED', nivel: 4, nacionalidad: 'Inglaterra', stats: { ataque: 84, defensa: 75, velocidad: 80, pase: 85 } },
  { id: 'med_006', nombre: 'Frenkie de Jong', posicion: 'MED', nivel: 4, nacionalidad: 'Holanda', stats: { ataque: 76, defensa: 78, velocidad: 77, pase: 88 } },
  { id: 'med_007', nombre: 'Valverde', posicion: 'MED', nivel: 4, nacionalidad: 'Uruguay', stats: { ataque: 82, defensa: 80, velocidad: 85, pase: 84 } },
  { id: 'med_008', nombre: 'Bruno Fernandes', posicion: 'MED', nivel: 4, nacionalidad: 'Portugal', stats: { ataque: 86, defensa: 66, velocidad: 73, pase: 87 } },
  { id: 'med_009', nombre: 'Barella', posicion: 'MED', nivel: 4, nacionalidad: 'Italia', stats: { ataque: 79, defensa: 77, velocidad: 79, pase: 83 } },
  
  // Nivel 3 - Bueno
  { id: 'med_010', nombre: 'Ødegaard', posicion: 'MED', nivel: 3, nacionalidad: 'Noruega', stats: { ataque: 81, defensa: 64, velocidad: 75, pase: 86 } },
  { id: 'med_011', nombre: 'Tchouaméni', posicion: 'MED', nivel: 3, nacionalidad: 'Francia', stats: { ataque: 72, defensa: 82, velocidad: 76, pase: 78 } },
  { id: 'med_012', nombre: 'Kessié', posicion: 'MED', nivel: 3, nacionalidad: 'Costa de Marfil', stats: { ataque: 75, defensa: 79, velocidad: 77, pase: 76 } },
  { id: 'med_013', nombre: 'Paquetá', posicion: 'MED', nivel: 3, nacionalidad: 'Brasil', stats: { ataque: 78, defensa: 68, velocidad: 74, pase: 80 } },
  { id: 'med_014', nombre: 'Rice', posicion: 'MED', nivel: 3, nacionalidad: 'Inglaterra', stats: { ataque: 70, defensa: 84, velocidad: 72, pase: 79 } },
  
  // Nivel 2 - Promedio
  { id: 'med_015', nombre: 'Højbjerg', posicion: 'MED', nivel: 2, nacionalidad: 'Dinamarca', stats: { ataque: 66, defensa: 76, velocidad: 68, pase: 74 } },
  { id: 'med_016', nombre: 'Zakaria', posicion: 'MED', nivel: 2, nacionalidad: 'Suiza', stats: { ataque: 68, defensa: 75, velocidad: 74, pase: 70 } },
  { id: 'med_017', nombre: 'Sabitzer', posicion: 'MED', nivel: 2, nacionalidad: 'Austria', stats: { ataque: 72, defensa: 70, velocidad: 71, pase: 76 } },
  { id: 'med_018', nombre: 'Kovacic', posicion: 'MED', nivel: 2, nacionalidad: 'Croacia', stats: { ataque: 70, defensa: 72, velocidad: 73, pase: 78 } },
  { id: 'med_019', nombre: 'Gallagher', posicion: 'MED', nivel: 2, nacionalidad: 'Inglaterra', stats: { ataque: 74, defensa: 73, velocidad: 76, pase: 72 } },
  { id: 'med_020', nombre: 'Tonali', posicion: 'MED', nivel: 2, nacionalidad: 'Italia', stats: { ataque: 69, defensa: 77, velocidad: 70, pase: 75 } },
];

// ============================================
// DELANTEROS (DEL)
// ============================================
const delanteros: Jugador[] = [
  // Nivel 5 - Elite
  { id: 'del_001', nombre: 'Haaland', posicion: 'DEL', nivel: 5, nacionalidad: 'Noruega', stats: { ataque: 96, defensa: 40, velocidad: 90, pase: 70 } },
  { id: 'del_002', nombre: 'Mbappé', posicion: 'DEL', nivel: 5, nacionalidad: 'Francia', stats: { ataque: 94, defensa: 38, velocidad: 97, pase: 82 } },
  { id: 'del_003', nombre: 'Kane', posicion: 'DEL', nivel: 5, nacionalidad: 'Inglaterra', stats: { ataque: 93, defensa: 45, velocidad: 75, pase: 85 } },
  { id: 'del_004', nombre: 'Lewandowski', posicion: 'DEL', nivel: 5, nacionalidad: 'Polonia', stats: { ataque: 92, defensa: 42, velocidad: 76, pase: 80 } },
  
  // Nivel 4 - Muy bueno
  { id: 'del_005', nombre: 'Salah', posicion: 'DEL', nivel: 4, nacionalidad: 'Egipto', stats: { ataque: 90, defensa: 40, velocidad: 88, pase: 81 } },
  { id: 'del_006', nombre: 'Vinicius Jr', posicion: 'DEL', nivel: 4, nacionalidad: 'Brasil', stats: { ataque: 88, defensa: 36, velocidad: 94, pase: 79 } },
  { id: 'del_007', nombre: 'Osimhen', posicion: 'DEL', nivel: 4, nacionalidad: 'Nigeria', stats: { ataque: 89, defensa: 38, velocidad: 91, pase: 72 } },
  { id: 'del_008', nombre: 'Son', posicion: 'DEL', nivel: 4, nacionalidad: 'Corea del Sur', stats: { ataque: 87, defensa: 41, velocidad: 86, pase: 80 } },
  { id: 'del_009', nombre: 'Lautaro', posicion: 'DEL', nivel: 4, nacionalidad: 'Argentina', stats: { ataque: 86, defensa: 44, velocidad: 83, pase: 76 } },
  
  // Nivel 3 - Bueno
  { id: 'del_010', nombre: 'Isak', posicion: 'DEL', nivel: 3, nacionalidad: 'Suecia', stats: { ataque: 84, defensa: 38, velocidad: 87, pase: 74 } },
  { id: 'del_011', nombre: 'Vlahovic', posicion: 'DEL', nivel: 3, nacionalidad: 'Serbia', stats: { ataque: 85, defensa: 40, velocidad: 79, pase: 71 } },
  { id: 'del_012', nombre: 'Núñez', posicion: 'DEL', nivel: 3, nacionalidad: 'Uruguay', stats: { ataque: 83, defensa: 39, velocidad: 89, pase: 68 } },
  { id: 'del_013', nombre: 'Richarlison', posicion: 'DEL', nivel: 3, nacionalidad: 'Brasil', stats: { ataque: 82, defensa: 46, velocidad: 84, pase: 73 } },
  { id: 'del_014', nombre: 'Dybala', posicion: 'DEL', nivel: 3, nacionalidad: 'Argentina', stats: { ataque: 86, defensa: 35, velocidad: 80, pase: 83 } },
  
  // Nivel 2 - Promedio
  { id: 'del_015', nombre: 'Álvarez', posicion: 'DEL', nivel: 2, nacionalidad: 'Argentina', stats: { ataque: 80, defensa: 42, velocidad: 82, pase: 76 } },
  { id: 'del_016', nombre: 'Havertz', posicion: 'DEL', nivel: 2, nacionalidad: 'Alemania', stats: { ataque: 78, defensa: 44, velocidad: 77, pase: 79 } },
  { id: 'del_017', nombre: 'Lukaku', posicion: 'DEL', nivel: 2, nacionalidad: 'Bélgica', stats: { ataque: 81, defensa: 48, velocidad: 78, pase: 70 } },
  { id: 'del_018', nombre: 'Dzeko', posicion: 'DEL', nivel: 2, nacionalidad: 'Bosnia', stats: { ataque: 79, defensa: 46, velocidad: 68, pase: 75 } },
  { id: 'del_019', nombre: 'Immobile', posicion: 'DEL', nivel: 2, nacionalidad: 'Italia', stats: { ataque: 82, defensa: 37, velocidad: 81, pase: 72 } },
  { id: 'del_020', nombre: 'Werner', posicion: 'DEL', nivel: 2, nacionalidad: 'Alemania', stats: { ataque: 77, defensa: 40, velocidad: 92, pase: 74 } },
];


// ============================================
// EXPORTAR TODOS LOS JUGADORES
// ============================================
export const TODOS_LOS_JUGADORES: Jugador[] = [
  ...porteros,
  ...defensas,
  ...mediocampistas,
  ...delanteros,
];

// ============================================
// FUNCIONES HELPER
// ============================================

/**
 * Obtener jugadores por posición
 */
export const getJugadoresPorPosicion = (posicion: Posicion): Jugador[] => {
  return TODOS_LOS_JUGADORES.filter((j) => j.posicion === posicion);
};

/**
 * Obtener jugadores por nivel
 */
export const getJugadoresPorNivel = (nivel: 2 | 3 | 4 | 5): Jugador[] => {
  return TODOS_LOS_JUGADORES.filter((j) => j.nivel === nivel);
};

/**
 * Obtener jugador por ID
 */
export const getJugadorById = (id: string): Jugador | undefined => {
  return TODOS_LOS_JUGADORES.find((j) => j.id === id);
};

/**
 * Calcular poder total del jugador
 */
export const calcularPoderJugador = (jugador: Jugador): number => {
  const { ataque, defensa, velocidad, pase } = jugador.stats;
  return Math.round((ataque + defensa + velocidad + pase) / 4);
};

/**
 * Validar que un equipo cumpla con las reglas
 */
export interface ValidacionEquipo {
  valido: boolean;
  errores: string[];
  puntosUsados: number;
}

export const validarEquipo = (jugadoresIds: string[]): ValidacionEquipo => {
  const errores: string[] = [];
  let puntosUsados = 0;
  
  const jugadores = jugadoresIds
    .map((id) => getJugadorById(id))
    .filter((j): j is Jugador => j !== undefined);
  
  // Validar cantidad de jugadores
  if (jugadores.length !== cantidadJugadores.TOTAL) {
    errores.push(`Debes seleccionar exactamente ${cantidadJugadores.TOTAL} jugadores (tienes ${jugadores.length})`);
  }
  
  // Contar por posición
  const conteo = {
    POR: jugadores.filter((j) => j.posicion === 'POR').length,
    DEF: jugadores.filter((j) => j.posicion === 'DEF').length,
    MED: jugadores.filter((j) => j.posicion === 'MED').length,
    DEL: jugadores.filter((j) => j.posicion === 'DEL').length,
  };
  
  // Validar formación 1-2-2-2
  if (conteo.POR !== cantidadJugadores.POR) errores.push(`Debes tener ${cantidadJugadores.POR} portero (tienes ${conteo.POR})`);
  if (conteo.DEF !== cantidadJugadores.DEF) errores.push(`Debes tener ${cantidadJugadores.DEF} defensas (tienes ${conteo.DEF})`);
  if (conteo.MED !== cantidadJugadores.MED) errores.push(`Debes tener ${cantidadJugadores.MED} mediocampistas (tienes ${conteo.MED})`);
  if (conteo.DEL !== cantidadJugadores.DEL) errores.push(`Debes tener ${cantidadJugadores.DEL} delanteros (tienes ${conteo.DEL})`);
  
  // Calcular puntos usados
  puntosUsados = jugadores.reduce((sum, j) => sum + j.nivel, 0);
  
  // Validar puntos
  if (puntosUsados > puntosPorTeam) {
    errores.push(`Has superado el límite de ${puntosPorTeam} puntos (usados: ${puntosUsados})`);
  }
  
  return {
    valido: errores.length === 0,
    errores,
    puntosUsados,
  };
};

/**
 * Calcular poder total del equipo
 */
export const calcularPoderEquipo = (jugadoresIds: string[]): number => {
  const jugadores = jugadoresIds
    .map((id) => getJugadorById(id))
    .filter((j): j is Jugador => j !== undefined);
  
  if (jugadores.length === 0) return 0;
  
  const poderTotal = jugadores.reduce((sum, j) => {
    return sum + calcularPoderJugador(j);
  }, 0);
  
  return Math.round(poderTotal / jugadores.length);
};

