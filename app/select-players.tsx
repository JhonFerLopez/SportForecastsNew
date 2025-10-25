import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from './contexts/AuthContext';
import {
  cantidadJugadores,
  Jugador,
  Posicion,
  puntosPorTeam,
  TODOS_LOS_JUGADORES,
  validarEquipo
} from './data/jugadores';
import { getTeam, PlayerInTeam, saveTeam } from './services/storage';

type Filtro = 'TODOS' | Posicion;

export default function SelectPlayersScreen() {
  const router = useRouter();
  const { user, refreshUser } = useAuth();
  const [equipoSeleccionado, setEquipoSeleccionado] = useState<PlayerInTeam[]>([]);
  const [filtro, setFiltro] = useState<Filtro>('TODOS');
  const [busqueda, setBusqueda] = useState('');

  useEffect(() => {
    loadCurrentTeam();
  }, []);

  const loadCurrentTeam = async () => {
    if (!user) return;
    const savedTeam = await getTeam(user.id);
    setEquipoSeleccionado(savedTeam);
  };

  const jugadoresFiltrados = TODOS_LOS_JUGADORES.filter(jugador => {
    const cumpleFiltro = filtro === 'TODOS' || jugador.posicion === filtro;
    const cumpleBusqueda = jugador.nombre.toLowerCase().includes(busqueda.toLowerCase());
    return cumpleFiltro && cumpleBusqueda;
  });

  const validacion = validarEquipo(equipoSeleccionado.map(p => p.jugadorId));

  const isJugadorSeleccionado = (jugadorId: string) => {
    return equipoSeleccionado.some(p => p.jugadorId === jugadorId);
  };

  const handleSelectJugador = (jugador: Jugador) => {
    const yaSeleccionado = isJugadorSeleccionado(jugador.id);

    if (yaSeleccionado) {
      // Quitar jugador
      setEquipoSeleccionado(prev => prev.filter(p => p.jugadorId !== jugador.id));
    } else {
      // Validar que no supere los puntosPorTeam 
      const puntosActuales = equipoSeleccionado.reduce((sum, p) => {
        const j = TODOS_LOS_JUGADORES.find(jug => jug.id === p.jugadorId);
        return sum + (j?.nivel || 0);
      }, 0);

      if (puntosActuales + jugador.nivel > puntosPorTeam) {
        Alert.alert('Límite superado', `No puedes superar los ${puntosPorTeam} puntos`);
        return;
      }

      // Validar límite por posición
      const cantidadEnPosicion = equipoSeleccionado.filter(
        p => {
          const j = TODOS_LOS_JUGADORES.find(jug => jug.id === p.jugadorId);
          return j?.posicion === jugador.posicion;
        }
      ).length;

      const limitesPorPosicion = { 
        POR: cantidadJugadores.POR, 
        DEF: cantidadJugadores.DEF,
        MED: cantidadJugadores.MED,
        DEL: cantidadJugadores.DEL, 
      };
      const limite = limitesPorPosicion[jugador.posicion];

      if (cantidadEnPosicion >= limite) {
        Alert.alert(
          'Límite de posición',
          `Solo puedes tener ${limite} ${getPosicionNombre(jugador.posicion)}`
        );
        return;
      }

      // Agregar jugador
      setEquipoSeleccionado(prev => [
        ...prev,
        { jugadorId: jugador.id, posicion: jugador.posicion }
      ]);
    }
  };

  const handleSave = async () => {
    if (!user) return;

    if (!validacion.valido) {
      Alert.alert('Equipo incompleto', validacion.errores.join('\n'));
      return;
    }

    try {
      const success = await saveTeam(user.id, equipoSeleccionado);
      if (success) {
        await refreshUser();
        Alert.alert('¡Éxito!', 'Tu equipo ha sido guardado', [
          { text: 'OK', onPress: () => router.replace('/(tabs)/team') }
        ]);
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar el equipo');
    }
  };

  const getCantidadPorPosicion = (posicion: Posicion): number => {
    return equipoSeleccionado.filter(p => {
      const jugador = TODOS_LOS_JUGADORES.find(j => j.id === p.jugadorId);
      return jugador?.posicion === posicion;
    }).length;
  };

  const renderFiltroButton = (filtroValue: Filtro, label: string) => {
    let cantidad = 0;
    let maxCantidad = 0;

    if (filtroValue !== 'TODOS') {
      cantidad = getCantidadPorPosicion(filtroValue);
      const limites = { 
        POR: cantidadJugadores.POR, 
        DEF: cantidadJugadores.DEF,
        MED: cantidadJugadores.MED,
        DEL: cantidadJugadores.DEL, 
      };
      maxCantidad = limites[filtroValue];
    }

    return (
      <TouchableOpacity
        key={filtroValue}
        style={[
          styles.filtroButton,
          filtro === filtroValue && styles.filtroButtonActive
        ]}
        onPress={() => setFiltro(filtroValue)}
      >
        <Text style={[
          styles.filtroText,
          filtro === filtroValue && styles.filtroTextActive
        ]}>
          {label}
          {filtroValue !== 'TODOS' && (
            <Text style={[
              styles.cantidadBadge,
              cantidad === maxCantidad && styles.cantidadCompleta
            ]}>
              {' '}({cantidad}/{maxCantidad})
            </Text>
          )}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderJugador = (jugador: Jugador) => {
    const seleccionado = isJugadorSeleccionado(jugador.id);

    return (
      <TouchableOpacity
        key={jugador.id}
        style={[
          styles.jugadorCard,
          seleccionado && styles.jugadorCardSelected
        ]}
        onPress={() => handleSelectJugador(jugador)}
      >
        <View style={styles.jugadorHeader}>
          <View>
            <Text style={styles.jugadorName}>{jugador.nombre}</Text>
            <Text style={styles.jugadorNacionality}>🌍 {jugador.nacionalidad}</Text>
          </View>
          <View style={styles.jugadorRight}>
            <View style={[
              styles.nivelBadge,
              { backgroundColor: getNivelColor(jugador.nivel) }
            ]}>
              <Text style={styles.nivelText}>{jugador.nivel}</Text>
            </View>
            {seleccionado && (
              <View style={styles.checkMark}>
                <Text style={styles.checkMarkText}>✓</Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statMini}>
            <Text style={styles.statMiniLabel}>ATQ</Text>
            <Text style={styles.statMiniValue}>{jugador.stats.ataque}</Text>
          </View>
          <View style={styles.statMini}>
            <Text style={styles.statMiniLabel}>DEF</Text>
            <Text style={styles.statMiniValue}>{jugador.stats.defensa}</Text>
          </View>
          <View style={styles.statMini}>
            <Text style={styles.statMiniLabel}>VEL</Text>
            <Text style={styles.statMiniValue}>{jugador.stats.velocidad}</Text>
          </View>
          <View style={styles.statMini}>
            <Text style={styles.statMiniLabel}>PAS</Text>
            <Text style={styles.statMiniValue}>{jugador.stats.pase}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header Fixed */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => router.replace('/(tabs)/team')}>
            <Text style={styles.backButton}>← Atrás</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Seleccionar Jugadores</Text>
          <TouchableOpacity onPress={handleSave}>
            <Text style={[
              styles.saveButton,
              !validacion.valido && styles.saveButtonDisabled
            ]}>
              Guardar
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.statsBar}>
          <Text style={[
            styles.statText,
            validacion.puntosUsados > puntosPorTeam && styles.errorText
          ]}>
            Puntos: {validacion.puntosUsados}/{puntosPorTeam}
          </Text>
          <Text style={styles.statText}>
            Jugadores: {equipoSeleccionado.length}/{cantidadJugadores.TOTAL}
          </Text>
        </View>

        {/* Búsqueda */}
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar jugador..."
          placeholderTextColor="#64748b"
          value={busqueda}
          onChangeText={setBusqueda}
        />

        {/* Filtros */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtros}>
          {renderFiltroButton('TODOS', 'Todos')}
          {renderFiltroButton('POR', 'Porteros')}
          {renderFiltroButton('DEF', 'Defensas')}
          {renderFiltroButton('MED', 'Medios')}
          {renderFiltroButton('DEL', 'Delanteros')}
        </ScrollView>
      </View>

      {/* Lista de jugadores */}
      <ScrollView style={styles.scrollView}>
        <View style={styles.jugadoresList}>
          {jugadoresFiltrados.map(renderJugador)}
        </View>
        <View style={styles.bottomSpacer} />
      </ScrollView>
    </View>
  );
}

function getNivelColor(nivel: number): string {
  switch (nivel) {
    case 5: return '#fbbf24';
    case 4: return '#a78bfa';
    case 3: return '#3b82f6';
    case 2: return '#6b7280';
    default: return '#6b7280';
  }
}

function getPosicionNombre(posicion: Posicion): string {
  switch (posicion) {
    case 'POR': return 'portero(s)';
    case 'DEF': return 'defensa(s)';
    case 'MED': return 'mediocampista(s)';
    case 'DEL': return 'delantero(s)';
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  header: {
    backgroundColor: '#1e293b',
    paddingTop: 50,
    paddingBottom: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  backButton: {
    color: '#3b82f6',
    fontSize: 16,
    fontWeight: '600',
  },
  headerTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  saveButton: {
    color: '#3b82f6',
    fontSize: 16,
    fontWeight: '600',
  },
  saveButtonDisabled: {
    color: '#64748b',
  },
  statsBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  statText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  errorText: {
    color: '#ef4444',
  },
  searchInput: {
    backgroundColor: '#0f172a',
    borderRadius: 12,
    padding: 12,
    color: '#fff',
    fontSize: 16,
    marginBottom: 12,
  },
  filtros: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  filtroButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#334155',
    marginRight: 8,
  },
  filtroButtonActive: {
    backgroundColor: '#3b82f6',
  },
  filtroText: {
    color: '#94a3b8',
    fontSize: 14,
    fontWeight: '600',
  },
  filtroTextActive: {
    color: '#fff',
  },
  cantidadBadge: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: 'normal',
  },
  cantidadCompleta: {
    color: '#10b981',
    fontWeight: 'bold',
  },
  scrollView: {
    flex: 1,
  },
  jugadoresList: {
    padding: 16,
  },
  jugadorCard: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  jugadorCardSelected: {
    borderColor: '#3b82f6',
    backgroundColor: '#1e3a5f',
  },
  jugadorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  jugadorName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  jugadorNacionality: {
    fontSize: 14,
    color: '#94a3b8',
  },
  jugadorRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  nivelBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  nivelText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  checkMark: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#10b981',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkMarkText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statMini: {
    alignItems: 'center',
  },
  statMiniLabel: {
    fontSize: 10,
    color: '#64748b',
    marginBottom: 2,
  },
  statMiniValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#3b82f6',
  },
  bottomSpacer: {
    height: 20,
  },
});