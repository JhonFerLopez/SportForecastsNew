import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import {
  calcularPoderEquipo,
  getJugadorById,
  Jugador,
  Posicion,
  puntosPorTeam,
  validarEquipo
} from '../data/jugadores';
import { getTeam, PlayerInTeam, saveTeam } from '../services/storage';

export default function TeamScreen() {
  const { user, refreshUser } = useAuth();
  const router = useRouter();
  const [equipo, setEquipo] = useState<PlayerInTeam[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTeam();
  }, []);

  const loadTeam = async () => {
    if (!user) return;
    
    try {
      const savedTeam = await getTeam(user.id);
      setEquipo(savedTeam);
    } catch (error) {
      console.error('Error loading team:', error);
    } finally {
      setLoading(false);
    }
  };

  const jugadoresEnEquipo = equipo
    .map(p => getJugadorById(p.jugadorId))
    .filter((j): j is Jugador => j !== undefined);

  const validacion = validarEquipo(equipo.map(p => p.jugadorId));
  const poderEquipo = calcularPoderEquipo(equipo.map(p => p.jugadorId));

  const getJugadoresPorPosicion = (posicion: Posicion) => {
    return jugadoresEnEquipo.filter(j => j.posicion === posicion);
  };

  const porteros = getJugadoresPorPosicion('POR');
  const defensas = getJugadoresPorPosicion('DEF');
  const medios = getJugadoresPorPosicion('MED');
  const delanteros = getJugadoresPorPosicion('DEL');

  const handleEditTeam = () => {
    console.log('🔍 handleEditTeam ejecutado');
    console.log('🔍 user.activeLiga:', user?.activeLiga);
    if (user?.activeLiga) {
      Alert.alert(
        'Liga en curso',
        'No puedes modificar tu equipo mientras tienes una liga activa. Debes finalizar la liga actual primero.',
        [{ text: 'OK' }]
      );
      return;
    }
    console.log('🔍 Navegando a /select-players');
    router.push('/select-players');
  };

  const handleSaveTeam = async () => {
    if (!user) return;

    if (!validacion.valido) {
      Alert.alert('Equipo incompleto', validacion.errores.join('\n'));
      return;
    }

    try {
      const success = await saveTeam(user.id, equipo);
      if (success) {
        await refreshUser();
        Alert.alert('¡Éxito!', 'Tu equipo ha sido guardado correctamente');
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar el equipo');
    }
  };

  const renderJugadorCard = (jugador: Jugador) => (
    <View key={jugador.id} style={styles.playerCard}>
      <View style={styles.playerHeader}>
        <Text style={styles.playerName}>{jugador.nombre}</Text>
        <View style={[styles.nivelBadge, { backgroundColor: getNivelColor(jugador.nivel) }]}>
          <Text style={styles.nivelText}>{jugador.nivel}</Text>
        </View>
      </View>
      <Text style={styles.playerNacionality}>🌍 {jugador.nacionalidad}</Text>
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>ATQ</Text>
          <Text style={styles.statValue}>{jugador.stats.ataque}</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>DEF</Text>
          <Text style={styles.statValue}>{jugador.stats.defensa}</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>VEL</Text>
          <Text style={styles.statValue}>{jugador.stats.velocidad}</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>PAS</Text>
          <Text style={styles.statValue}>{jugador.stats.pase}</Text>
        </View>
      </View>
    </View>
  );

  const renderPosicionSection = (titulo: string, jugadores: Jugador[], emoji: string) => (
    <View style={styles.posicionSection}>
      <Text style={styles.posicionTitle}>{emoji} {titulo}</Text>
      {jugadores.length > 0 ? (
        jugadores.map(renderJugadorCard)
      ) : (
        <View style={styles.emptySlot}>
          <Text style={styles.emptyText}>Sin jugador</Text>
        </View>
      )}
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Cargando equipo...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header con stats del equipo */}
      <View style={styles.header}>
        <View style={styles.headerStats}>
          <View style={styles.headerStatItem}>
            <Text style={styles.headerStatLabel}>Puntos</Text>
            <Text style={[
              styles.headerStatValue,
              validacion.puntosUsados > puntosPorTeam && styles.errorText
            ]}>
              {validacion.puntosUsados}/{puntosPorTeam}
            </Text>
          </View>
          <View style={styles.headerStatItem}>
            <Text style={styles.headerStatLabel}>Poder</Text>
            <Text style={styles.headerStatValue}>{poderEquipo}</Text>
          </View>
          <View style={styles.headerStatItem}>
            <Text style={styles.headerStatLabel}>Jugadores</Text>
            <Text style={styles.headerStatValue}>{equipo.length}/7</Text>
          </View>
        </View>

        {!validacion.valido && (
          <View style={styles.warningContainer}>
            <Text style={styles.warningText}>⚠️ {validacion.errores[0]}</Text>
          </View>
        )}
      </View>

      <ScrollView style={styles.scrollView}>
        {equipo.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateTitle}>⚽ Arma tu equipo</Text>
            <Text style={styles.emptyStateText}>
              Aún no has seleccionado jugadores.{'\n'}
              Toca "Seleccionar Jugadores" para comenzar.
            </Text>
          </View>
        ) : (
          <>
            {renderPosicionSection('Portero', porteros, '🧤')}
            {renderPosicionSection('Defensas', defensas, '🛡️')}
            {renderPosicionSection('Mediocampistas', medios, '⚡')}
            {renderPosicionSection('Delanteros', delanteros, '⚽')}
          </>
        )}

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Botones de acción */}
      <View style={styles.actions}>
        <TouchableOpacity 
          style={[styles.button, styles.buttonSecondary]} 
          onPress={handleEditTeam}
        >
          <Text style={styles.buttonSecondaryText}>
            {equipo.length === 0 ? 'Seleccionar Jugadores' : 'Editar Equipo'}
          </Text>
        </TouchableOpacity>

        {equipo.length > 0 && validacion.valido && (
          <TouchableOpacity 
            style={[styles.button, styles.buttonPrimary]} 
            onPress={handleSaveTeam}
          >
            <Text style={styles.buttonPrimaryText}>Guardar Equipo</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

function getNivelColor(nivel: number): string {
  switch (nivel) {
    case 5: return '#fbbf24'; // Oro
    case 4: return '#a78bfa'; // Púrpura
    case 3: return '#3b82f6'; // Azul
    case 2: return '#6b7280'; // Gris
    default: return '#6b7280';
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0f172a',
  },
  loadingText: {
    color: '#94a3b8',
    fontSize: 16,
  },
  header: {
    backgroundColor: '#1e293b',
    paddingTop: 16,
    paddingBottom: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  headerStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  headerStatItem: {
    alignItems: 'center',
  },
  headerStatLabel: {
    fontSize: 12,
    color: '#94a3b8',
    marginBottom: 4,
  },
  headerStatValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  errorText: {
    color: '#ef4444',
  },
  warningContainer: {
    marginTop: 12,
    backgroundColor: '#7c2d12',
    padding: 12,
    borderRadius: 8,
  },
  warningText: {
    color: '#fbbf24',
    fontSize: 12,
    textAlign: 'center',
  },
  scrollView: {
    flex: 1,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
    paddingHorizontal: 32,
  },
  emptyStateTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#94a3b8',
    textAlign: 'center',
    lineHeight: 24,
  },
  posicionSection: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
  },
  posicionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
  },
  playerCard: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
  },
  playerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  playerName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  nivelBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  nivelText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  playerNacionality: {
    fontSize: 14,
    color: '#94a3b8',
    marginBottom: 12,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 10,
    color: '#64748b',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#3b82f6',
  },
  emptySlot: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#334155',
    borderStyle: 'dashed',
  },
  emptyText: {
    color: '#64748b',
    fontSize: 14,
  },
  actions: {
    padding: 16,
    backgroundColor: '#1e293b',
    borderTopWidth: 1,
    borderTopColor: '#334155',
    gap: 8,
  },
  button: {
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonPrimary: {
    backgroundColor: '#3b82f6',
  },
  buttonPrimaryText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  buttonSecondary: {
    backgroundColor: '#334155',
  },
  buttonSecondaryText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  bottomSpacer: {
    height: 20,
  },
});