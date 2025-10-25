import { calcularPoderEquipo } from '../data/jugadores';
import { EquipoRival } from '../data/ligas';

export interface ResultadoPartido {
  golesUsuario: number;
  golesRival: number;
  resultado: 'W' | 'D' | 'L'; // Win, Draw, Loss
  detalles: {
    poderUsuario: number;
    poderRival: number;
    probabilidadVictoria: number;
  };
}

/**
 * Simular un partido entre el equipo del usuario y un rival
 */
export const simularPartido = (
  equipoUsuarioIds: string[],
  equipoRival: EquipoRival
): ResultadoPartido => {
  // Calcular poder del equipo del usuario
  const poderUsuario = calcularPoderEquipo(equipoUsuarioIds);
  const poderRival = equipoRival.nivel;

  // Calcular diferencia de poder
  const diferenciaPoder = poderUsuario - poderRival;

  // Calcular probabilidad de victoria (0-100)
  // Si están igualados (diferencia = 0), probabilidad = 50%
  // Por cada punto de diferencia, +/- 2% de probabilidad
  let probabilidadVictoria = 50 + (diferenciaPoder * 2);
  
  // Limitar entre 10% y 90% para mantener algo de aleatoriedad
  probabilidadVictoria = Math.max(10, Math.min(90, probabilidadVictoria));

  // Generar resultado aleatorio
  const random = Math.random() * 100;

  let golesUsuario = 0;
  let golesRival = 0;
  let resultado: 'W' | 'D' | 'L';

  if (random < probabilidadVictoria) {
    // Victoria
    resultado = 'W';
    golesUsuario = generarGoles(poderUsuario, true);
    golesRival = generarGoles(poderRival, false);
    
    // Asegurar que el usuario gane
    if (golesUsuario <= golesRival) {
      golesUsuario = golesRival + Math.floor(Math.random() * 2) + 1;
    }
  } else if (random < probabilidadVictoria + 20) {
    // Empate (20% de probabilidad adicional)
    resultado = 'D';
    const goles = Math.floor(Math.random() * 4); // 0-3 goles
    golesUsuario = goles;
    golesRival = goles;
  } else {
    // Derrota
    resultado = 'L';
    golesUsuario = generarGoles(poderUsuario, false);
    golesRival = generarGoles(poderRival, true);
    
    // Asegurar que el rival gane
    if (golesRival <= golesUsuario) {
      golesRival = golesUsuario + Math.floor(Math.random() * 2) + 1;
    }
  }

  return {
    golesUsuario,
    golesRival,
    resultado,
    detalles: {
      poderUsuario,
      poderRival,
      probabilidadVictoria: Math.round(probabilidadVictoria),
    },
  };
};

/**
 * Generar cantidad de goles basado en el poder del equipo
 */
function generarGoles(poder: number, esGanador: boolean): number {
  // Normalizar poder entre 0-100
  const poderNormalizado = Math.max(0, Math.min(100, poder));
  
  // Calcular probabilidad de marcar basado en el poder
  const probabilidadGol = poderNormalizado / 100;
  
  let goles = 0;
  const maxIntentos = esGanador ? 6 : 4; // El ganador tiene más intentos
  
  for (let i = 0; i < maxIntentos; i++) {
    if (Math.random() < probabilidadGol) {
      goles++;
    }
  }
  
  // Mínimo 0 goles, máximo realista
  return Math.min(goles, 5);
}

/**
 * Simular toda una jornada de liga para la tabla completa
 */
export interface EquipoTabla {
  nombre: string;
  puntos: number;
  golesAFavor: number;
  golesEnContra: number;
  diferenciaGol: number;
  partidosJugados: number;
}

export const simularJornada = (
  equipos: EquipoRival[],
  equipoUsuario: { nombre: string; poder: number },
  resultadoUsuario: ResultadoPartido
): EquipoTabla[] => {
  const tabla: EquipoTabla[] = [];

  // Agregar resultado del usuario
  tabla.push({
    nombre: equipoUsuario.nombre,
    puntos: resultadoUsuario.resultado === 'W' ? 3 : resultadoUsuario.resultado === 'D' ? 1 : 0,
    golesAFavor: resultadoUsuario.golesUsuario,
    golesEnContra: resultadoUsuario.golesRival,
    diferenciaGol: resultadoUsuario.golesUsuario - resultadoUsuario.golesRival,
    partidosJugados: 1,
  });

  // Simular partidos entre los demás equipos
  const equiposRestantes = [...equipos];
  const partidosSimulados = new Set<string>();

  equiposRestantes.forEach((equipo) => {
    if (!tabla.find(e => e.nombre === equipo.nombre)) {
      // Simular un partido aleatorio para este equipo
      const resultado = simularPartidoAleatorio(equipo.nivel);
      
      tabla.push({
        nombre: equipo.nombre,
        puntos: resultado.puntos,
        golesAFavor: resultado.goles,
        golesEnContra: resultado.golesRecibidos,
        diferenciaGol: resultado.goles - resultado.golesRecibidos,
        partidosJugados: 1,
      });
    }
  });

  return ordenarTabla(tabla);
};

/**
 * Simular un partido aleatorio para equipos de IA
 */
function simularPartidoAleatorio(nivelEquipo: number): {
  puntos: number;
  goles: number;
  golesRecibidos: number;
} {
  const random = Math.random() * 100;
  const probabilidadVictoria = nivelEquipo * 0.6; // Equipos fuertes tienen más probabilidad

  let puntos = 0;
  let goles = 0;
  let golesRecibidos = 0;

  if (random < probabilidadVictoria) {
    // Victoria
    puntos = 3;
    goles = Math.floor(Math.random() * 3) + 1; // 1-3 goles
    golesRecibidos = Math.floor(Math.random() * 2); // 0-1 goles
  } else if (random < probabilidadVictoria + 25) {
    // Empate
    puntos = 1;
    const golesEmpate = Math.floor(Math.random() * 3); // 0-2 goles
    goles = golesEmpate;
    golesRecibidos = golesEmpate;
  } else {
    // Derrota
    puntos = 0;
    goles = Math.floor(Math.random() * 2); // 0-1 goles
    golesRecibidos = Math.floor(Math.random() * 3) + 1; // 1-3 goles
  }

  return { puntos, goles, golesRecibidos };
}

/**
 * Actualizar tabla completa sumando una nueva jornada
 */
export const actualizarTablaCompleta = (
  tablaActual: EquipoTabla[],
  nuevaJornada: EquipoTabla[]
): EquipoTabla[] => {
  const tablaActualizada = [...tablaActual];

  nuevaJornada.forEach((equipoNuevo) => {
    const equipoExistente = tablaActualizada.find(e => e.nombre === equipoNuevo.nombre);
    
    if (equipoExistente) {
      equipoExistente.puntos += equipoNuevo.puntos;
      equipoExistente.golesAFavor += equipoNuevo.golesAFavor;
      equipoExistente.golesEnContra += equipoNuevo.golesEnContra;
      equipoExistente.diferenciaGol = equipoExistente.golesAFavor - equipoExistente.golesEnContra;
      equipoExistente.partidosJugados += 1;
    } else {
      tablaActualizada.push(equipoNuevo);
    }
  });

  return ordenarTabla(tablaActualizada);
};

/**
 * Ordenar tabla según las reglas:
 * 1. Puntos
 * 2. Diferencia de gol
 * 3. Goles a favor
 * 4. Goles en contra (menor es mejor)
 */
export const ordenarTabla = (tabla: EquipoTabla[]): EquipoTabla[] => {
  return [...tabla].sort((a, b) => {
    // 1. Por puntos (descendente)
    if (a.puntos !== b.puntos) {
      return b.puntos - a.puntos;
    }
    
    // 2. Por diferencia de gol (descendente)
    if (a.diferenciaGol !== b.diferenciaGol) {
      return b.diferenciaGol - a.diferenciaGol;
    }
    
    // 3. Por goles a favor (descendente)
    if (a.golesAFavor !== b.golesAFavor) {
      return b.golesAFavor - a.golesAFavor;
    }
    
    // 4. Por goles en contra (ascendente - menos es mejor)
    return a.golesEnContra - b.golesEnContra;
  });
};

/**
 * Obtener posición del usuario en la tabla
 */
export const obtenerPosicionUsuario = (
  tabla: EquipoTabla[],
  nombreUsuario: string
): number => {
  return tabla.findIndex(e => e.nombre === nombreUsuario) + 1;
};