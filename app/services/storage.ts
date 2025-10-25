import AsyncStorage from '@react-native-async-storage/async-storage';

// Claves de almacenamiento
export const STORAGE_KEYS = {
  CURRENT_USER: '@sportforecasts:current_user',
  USERS: '@sportforecasts:users',
  JUGADORES: '@sportforecasts:jugadores',
  LIGAS: '@sportforecasts:ligas',
};

// Tipos de datos
export interface User {
  id: string;
  username: string;
  password: string;
  createdAt: string;
  stats: UserStats;
  currentTeam: PlayerInTeam[];
  activeLiga: ActiveLiga | null;
  history: LigaHistory[];
}

export interface UserStats {
  ligasJugadas: number;
  ligasGanadas: number;
  totalGoles: number;
  totalGolesRecibidos: number;
}

export interface PlayerInTeam {
  jugadorId: string;
  posicion: 'POR' | 'DEF' | 'MED' | 'DEL';
}

export interface ActiveLiga {
  ligaId: string;
  ligaNombre: string;
  partidosJugados: number;
  puntos: number;
  golesAFavor: number;
  golesEnContra: number;
  partidos: PartidoResult[];
  tablaCompleta: TablaPosicion[];
  calendario: string[]; // IDs de equipos rivales en orden
}

export interface PartidoResult {
  rival: string;
  golesUsuario: number;
  golesRival: number;
  resultado: 'W' | 'D' | 'L'; // Win, Draw, Loss
}

export interface TablaPosicion {
  nombre: string;
  puntos: number;
  golesAFavor: number;
  golesEnContra: number;
  diferenciaGol: number;
  partidosJugados: number;
}

export interface LigaHistory {
  ligaId: string;
  fecha: string;
  posicionFinal: number;
  puntos: number;
  campeón: boolean;
}

// ============================================
// FUNCIONES CRUD GENERALES
// ============================================

/**
 * Guardar datos en AsyncStorage
 */
export const saveData = async (key: string, data: any): Promise<boolean> => {
  try {
    const jsonValue = JSON.stringify(data);
    await AsyncStorage.setItem(key, jsonValue);
    return true;
  } catch (error) {
    console.error(`Error saving data for key ${key}:`, error);
    return false;
  }
};

/**
 * Obtener datos de AsyncStorage
 */
export const getData = async <T>(key: string): Promise<T | null> => {
  try {
    const jsonValue = await AsyncStorage.getItem(key);
    return jsonValue != null ? JSON.parse(jsonValue) : null;
  } catch (error) {
    console.error(`Error getting data for key ${key}:`, error);
    return null;
  }
};

/**
 * Eliminar datos de AsyncStorage
 */
export const removeData = async (key: string): Promise<boolean> => {
  try {
    await AsyncStorage.removeItem(key);
    return true;
  } catch (error) {
    console.error(`Error removing data for key ${key}:`, error);
    return false;
  }
};

/**
 * Limpiar todo el almacenamiento (útil para desarrollo)
 */
export const clearAll = async (): Promise<boolean> => {
  try {
    await AsyncStorage.clear();
    return true;
  } catch (error) {
    console.error('Error clearing storage:', error);
    return false;
  }
};

// ============================================
// FUNCIONES ESPECÍFICAS PARA USUARIOS
// ============================================

/**
 * Obtener todos los usuarios
 */
export const getAllUsers = async (): Promise<{ [key: string]: User }> => {
  const users = await getData<{ [key: string]: User }>(STORAGE_KEYS.USERS);
  return users || {};
};

/**
 * Crear un nuevo usuario
 */
export const createUser = async (username: string, password: string): Promise<User | null> => {
  try {
    const users = await getAllUsers();
    
    // Verificar si el usuario ya existe
    const userExists = Object.values(users).some(
      (user) => user.username.toLowerCase() === username.toLowerCase()
    );
    
    if (userExists) {
      console.error('User already exists');
      return null;
    }

    const newUser: User = {
      id: `user_${Date.now()}`,
      username,
      password, // En producción deberías usar hash
      createdAt: new Date().toISOString(),
      stats: {
        ligasJugadas: 0,
        ligasGanadas: 0,
        totalGoles: 0,
        totalGolesRecibidos: 0,
      },
      currentTeam: [],
      activeLiga: null,
      history: [],
    };

    users[newUser.id] = newUser;
    await saveData(STORAGE_KEYS.USERS, users);
    
    return newUser;
  } catch (error) {
    console.error('Error creating user:', error);
    return null;
  }
};

/**
 * Autenticar usuario
 */
export const authenticateUser = async (username: string, password: string): Promise<User | null> => {
  try {
    const users = await getAllUsers();
    
    const user = Object.values(users).find(
      (u) => u.username.toLowerCase() === username.toLowerCase() && u.password === password
    );
    
    if (user) {
      await saveData(STORAGE_KEYS.CURRENT_USER, user.id);
      return user;
    }
    
    return null;
  } catch (error) {
    console.error('Error authenticating user:', error);
    return null;
  }
};

/**
 * Obtener usuario actual
 */
export const getCurrentUser = async (): Promise<User | null> => {
  try {
    const userId = await getData<string>(STORAGE_KEYS.CURRENT_USER);
    if (!userId) return null;
    
    const users = await getAllUsers();
    return users[userId] || null;
  } catch (error) {
    console.error('Error getting current user:', error);
    return null;
  }
};

/**
 * Actualizar usuario
 */
export const updateUser = async (userId: string, updates: Partial<User>): Promise<boolean> => {
  try {
    const users = await getAllUsers();
    
    if (!users[userId]) {
      console.error('User not found');
      return false;
    }
    
    users[userId] = { ...users[userId], ...updates };
    return await saveData(STORAGE_KEYS.USERS, users);
  } catch (error) {
    console.error('Error updating user:', error);
    return false;
  }
};

/**
 * Cerrar sesión
 */
export const logout = async (): Promise<boolean> => {
  return await removeData(STORAGE_KEYS.CURRENT_USER);
};

// ============================================
// FUNCIONES PARA EQUIPO
// ============================================

/**
 * Guardar equipo del usuario
 */
export const saveTeam = async (userId: string, team: PlayerInTeam[]): Promise<boolean> => {
  return await updateUser(userId, { currentTeam: team });
};

/**
 * Obtener equipo del usuario
 */
export const getTeam = async (userId: string): Promise<PlayerInTeam[]> => {
  const users = await getAllUsers();
  return users[userId]?.currentTeam || [];
};

// ============================================
// FUNCIONES PARA LIGA ACTIVA
// ============================================

/**
 * Iniciar una nueva liga
 */
export const startLiga = async (
  userId: string, 
  ligaId: string, 
  ligaNombre: string,
  calendario: string[]
): Promise<boolean> => {
  const activeLiga: ActiveLiga = {
    ligaId,
    ligaNombre,
    partidosJugados: 0,
    puntos: 0,
    golesAFavor: 0,
    golesEnContra: 0,
    partidos: [],
    tablaCompleta: [],
    calendario: [],
  };
  
  return await updateUser(userId, { activeLiga });
};

/**
 * Actualizar liga activa
 */
export const updateActiveLiga = async (userId: string, ligaData: Partial<ActiveLiga>): Promise<boolean> => {
  try {
    const users = await getAllUsers();
    const user = users[userId];
    
    if (!user || !user.activeLiga) return false;
    
    user.activeLiga = { ...user.activeLiga, ...ligaData };
    return await saveData(STORAGE_KEYS.USERS, users);
  } catch (error) {
    console.error('Error updating active liga:', error);
    return false;
  }
};

/**
 * Finalizar liga y guardar en historial
 */
export const finalizarLiga = async (userId: string, posicionFinal: number, campeón: boolean): Promise<boolean> => {
  try {
    const users = await getAllUsers();
    const user = users[userId];
    
    if (!user || !user.activeLiga) return false;
    
    const historyEntry: LigaHistory = {
      ligaId: user.activeLiga.ligaId,
      fecha: new Date().toISOString(),
      posicionFinal,
      puntos: user.activeLiga.puntos,
      campeón,
    };
    
    user.history.push(historyEntry);
    user.stats.ligasJugadas += 1;
    if (campeón) user.stats.ligasGanadas += 1;
    user.stats.totalGoles += user.activeLiga.golesAFavor;
    user.stats.totalGolesRecibidos += user.activeLiga.golesEnContra;
    user.activeLiga = null;
    
    return await saveData(STORAGE_KEYS.USERS, users);
  } catch (error) {
    console.error('Error finalizing liga:', error);
    return false;
  }
};