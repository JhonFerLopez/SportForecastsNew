import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import {
  cantidadJugadores
} from '../data/jugadores';
import { TODAS_LAS_LIGAS, generarCalendario, getEquipoRivalById, getLigaById } from '../data/ligas';
import {
  EquipoTabla,
  actualizarTablaCompleta,
  obtenerPosicionUsuario,
  simularJornada,
  simularPartido
} from '../services/simulationEngine';
import { finalizarLiga, startLiga, updateActiveLiga } from '../services/storage';

export default function LigaScreen() {
  const { user, refreshUser } = useAuth();
  const router = useRouter();
  const [modalSeleccion, setModalSeleccion] = useState(false);
  const [simulando, setSimulando] = useState(false);

  const hasTeam = user?.currentTeam && user.currentTeam.length === cantidadJugadores.TOTAL;
  const hasActiveLiga = user?.activeLiga !== null;

  useEffect(() => {
    if (!hasTeam) {
      Alert.alert(
        'Equipo incompleto',
        'Primero debes armar tu equipo antes de jugar una liga',
        [{ text: 'OK', onPress: () => router.push('/(tabs)/team') }]
      );
    }
  }, [hasTeam]);

  const handleSeleccionarLiga = async (ligaId: string) => {
    if (!user || !hasTeam) return;

    const liga = getLigaById(ligaId);
    if (!liga) return;

    const calendario = generarCalendario(ligaId);
    const success = await startLiga(user.id, ligaId, liga.nombre, calendario.map(e => e.id));

    if (success) {
      await refreshUser();
      setModalSeleccion(false);
      Alert.alert('¡Liga iniciada!', `Bienvenido a ${liga.nombre}`);
    }
  };

  const handleSimularPartido = async () => {
    if (!user || !user.activeLiga) return;

    setSimulando(true);

    try {
      const { activeLiga } = user;
      const partidoActual = activeLiga.partidosJugados;

      if (partidoActual >= 12) {
        Alert.alert('Liga finalizada', 'Ya completaste todos los partidos');
        return;
      }

      // Obtener rival del calendario
      const rivalId = activeLiga.calendario[partidoActual];
      const rivalData = getEquipoRivalById(rivalId);
      
      if (!rivalData) {
        Alert.alert('Error', 'No se pudo cargar el rival');
        return;
      }

      // Simular el partido
      const resultado = simularPartido(
        user.currentTeam.map(p => p.jugadorId),
        rivalData.equipo
      );

      // Simular jornada completa para la tabla
      const liga = getLigaById(activeLiga.ligaId);
      if (!liga) return;

      const nuevaJornada = simularJornada(
        liga.equipos,
        { nombre: user.username, poder: resultado.detalles.poderUsuario },
        resultado
      );

      // Actualizar tabla completa
      const tablaActualizada = activeLiga.tablaCompleta.length === 0
        ? nuevaJornada
        : actualizarTablaCompleta(activeLiga.tablaCompleta, nuevaJornada);

      // Actualizar liga activa
      const nuevoPartido = {
        rival: rivalData.equipo.nombre,
        golesUsuario: resultado.golesUsuario,
        golesRival: resultado.golesRival,
        resultado: resultado.resultado,
      };

      const puntosGanados = resultado.resultado === 'W' ? 3 : resultado.resultado === 'D' ? 1 : 0;

      await updateActiveLiga(user.id, {
        partidosJugados: partidoActual + 1,
        puntos: activeLiga.puntos + puntosGanados,
        golesAFavor: activeLiga.golesAFavor + resultado.golesUsuario,
        golesEnContra: activeLiga.golesEnContra + resultado.golesRival,
        partidos: [...activeLiga.partidos, nuevoPartido],
        tablaCompleta: tablaActualizada,
      });

      await refreshUser();

      // Mostrar resultado
      const mensajeResultado = 
        resultado.resultado === 'W' ? '🎉 ¡Victoria!' :
        resultado.resultado === 'D' ? '🤝 Empate' :
        '😞 Derrota';

      Alert.alert(
        mensajeResultado,
        `${user.username} ${resultado.golesUsuario} - ${resultado.golesRival} ${rivalData.equipo.nombre}\n\n` +
        `Probabilidad de victoria: ${resultado.detalles.probabilidadVictoria}%`,
        [{ text: 'Continuar' }]
      );

      // Si terminó la liga, finalizar
      if (partidoActual + 1 >= 12) {
        setTimeout(() => handleFinalizarLiga(tablaActualizada), 1000);
      }

    } catch (error) {
      Alert.alert('Error', 'No se pudo simular el partido');
      console.error(error);
    } finally {
      setSimulando(false);
    }
  };

  const handleFinalizarLiga = async (tablaFinal: EquipoTabla[]) => {
    if (!user) return;

    const posicionFinal = obtenerPosicionUsuario(tablaFinal, user.username);
    const esCampeon = posicionFinal === 1;

    const mensaje = esCampeon
      ? '🏆 ¡CAMPEÓN! ¡Felicitaciones, ganaste la liga!'
      : `Terminaste en la posición ${posicionFinal}°`;

    Alert.alert(
      'Liga Finalizada',
      mensaje,
      [
        {
          text: 'Cerrar',
          onPress: () => {
          },
        },
        {
          text: 'Nueva Liga',
          onPress: async () => {
            await finalizarLiga(user.id, posicionFinal, esCampeon);
            await refreshUser();
            setModalSeleccion(true);
          },
        },
      ]
    );
  };

  const renderTabla = () => {
    if (!user?.activeLiga?.tablaCompleta || user.activeLiga.tablaCompleta.length === 0) {
      return (
        <View style={styles.emptyTable}>
          <Text style={styles.emptyTableText}>
            La tabla se generará después del primer partido
          </Text>
        </View>
      );
    }

    return (
      <View style={styles.tabla}>
        <View style={styles.tablaHeader}>
          <Text style={[styles.tablaHeaderText, styles.colPos]}>#</Text>
          <Text style={[styles.tablaHeaderText, styles.colEquipo]}>Equipo</Text>
          <Text style={[styles.tablaHeaderText, styles.colPts]}>PTS</Text>
          <Text style={[styles.tablaHeaderText, styles.colGF]}>GF</Text>
          <Text style={[styles.tablaHeaderText, styles.colGC]}>GC</Text>
          <Text style={[styles.tablaHeaderText, styles.colDG]}>DG</Text>
        </View>

        {user.activeLiga.tablaCompleta.map((equipo, index) => {
          const isUsuario = equipo.nombre === user.username;
          return (
            <View
              key={index}
              style={[
                styles.tablaRow,
                isUsuario && styles.tablaRowUser,
                index === 0 && styles.tablaRowFirst,
              ]}
            >
              <Text style={[styles.tablaCell, styles.colPos, isUsuario && styles.textUser]}>
                {index + 1}
              </Text>
              <Text style={[styles.tablaCell, styles.colEquipo, isUsuario && styles.textUser]}>
                {equipo.nombre} {isUsuario && '👤'}
              </Text>
              <Text style={[styles.tablaCell, styles.colPts, isUsuario && styles.textUser, styles.textBold]}>
                {equipo.puntos}
              </Text>
              <Text style={[styles.tablaCell, styles.colGF, isUsuario && styles.textUser]}>
                {equipo.golesAFavor}
              </Text>
              <Text style={[styles.tablaCell, styles.colGC, isUsuario && styles.textUser]}>
                {equipo.golesEnContra}
              </Text>
              <Text style={[styles.tablaCell, styles.colDG, isUsuario && styles.textUser]}>
                {equipo.diferenciaGol > 0 ? '+' : ''}{equipo.diferenciaGol}
              </Text>
            </View>
          );
        })}
      </View>
    );
  };

  const renderHistorialPartidos = () => {
    if (!user?.activeLiga?.partidos || user.activeLiga.partidos.length === 0) {
      return null;
    }

    return (
      <View style={styles.historial}>
        <Text style={styles.sectionTitle}>📋 Últimos Partidos</Text>
        {user.activeLiga.partidos.slice(-5).reverse().map((partido, index) => {
          const resultIcon = 
            partido.resultado === 'W' ? '✅' :
            partido.resultado === 'D' ? '🟡' : '❌';

          return (
            <View key={index} style={styles.partidoCard}>
              <Text style={styles.partidoResultIcon}>{resultIcon}</Text>
              <View style={styles.partidoInfo}>
                <Text style={styles.partidoText}>
                  vs {partido.rival}
                </Text>
                <Text style={styles.partidoScore}>
                  {partido.golesUsuario} - {partido.golesRival}
                </Text>
              </View>
            </View>
          );
        })}
      </View>
    );
  };

  if (!hasTeam) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateEmoji}>⚽</Text>
          <Text style={styles.emptyStateTitle}>Equipo incompleto</Text>
          <Text style={styles.emptyStateText}>
            Primero debes armar tu equipo para jugar una liga
          </Text>
          <TouchableOpacity
            style={styles.button}
            onPress={() => router.push('/(tabs)/team')}
          >
            <Text style={styles.buttonText}>Ir a Mi Equipo</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (!hasActiveLiga) {
    return (
      <View style={styles.container}>
        <ScrollView style={styles.scrollView}>
          <View style={styles.hero}>
            <Text style={styles.heroEmoji}>🏆</Text>
            <Text style={styles.heroTitle}>Elige tu Liga</Text>
            <Text style={styles.heroSubtitle}>
              Compite en las mejores ligas de Europa
            </Text>
          </View>

          <View style={styles.ligasContainer}>
            {TODAS_LAS_LIGAS.map((liga) => (
              <TouchableOpacity
                key={liga.id}
                style={styles.ligaCard}
                onPress={() => handleSeleccionarLiga(liga.id)}
              >
                <Text style={styles.ligaEmoji}>
                  {liga.pais === 'España' ? '🇪🇸' : liga.pais === 'Inglaterra' ? '🏴󠁧󠁢󠁥󠁮󠁧󠁿' : '🇮🇹'}
                </Text>
                <Text style={styles.ligaNombre}>{liga.nombre}</Text>
                <Text style={styles.ligaPais}>{liga.pais}</Text>
                <Text style={styles.ligaDescripcion}>{liga.descripcion}</Text>
                <Text style={styles.ligaEquipos}>
                  {liga.equipos.length} equipos
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>
    );
  }
  
  const partidoActual = user.activeLiga?.partidosJugados || 0;
  if (partidoActual + 1 > 12 && user.activeLiga?.tablaCompleta.length) {
    // console.log('🔍 user >>>> :', user.activeLiga?.tablaCompleta);
    console.log('🔍 partidoActual >>>> :');
    const tablaCompleta = user.activeLiga?.tablaCompleta;
    setTimeout(() => handleFinalizarLiga(tablaCompleta), 10);
  }

  // Vista de liga activa
  if(user.activeLiga && user.activeLiga.calendario.length === 0){
    handleSeleccionarLiga(user.activeLiga.ligaId);
    return null;
  }

  const proximoRival = user.activeLiga &&user.activeLiga.partidosJugados < 12
    ? getEquipoRivalById(user.activeLiga.calendario[user.activeLiga.partidosJugados])
    : null;

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Header de liga activa */}
        <View style={styles.ligaActiva}>
          <Text style={styles.ligaActivaNombre}>{user.activeLiga?.ligaNombre}</Text>
          <View style={styles.ligaActivaStats}>
            <View style={styles.statMini}>
              <Text style={styles.statMiniValue}>{user.activeLiga?.partidosJugados}/12</Text>
              <Text style={styles.statMiniLabel}>Partidos</Text>
            </View>
            <View style={styles.statMini}>
              <Text style={styles.statMiniValue}>{user.activeLiga?.puntos}</Text>
              <Text style={styles.statMiniLabel}>Puntos</Text>
            </View>
            <View style={styles.statMini}>
              <Text style={styles.statMiniValue}>
                {user.activeLiga?.golesAFavor}-{user.activeLiga?.golesEnContra}
              </Text>
              <Text style={styles.statMiniLabel}>Goles</Text>
            </View>
          </View>
        </View>

        {/* Próximo partido */}
        {proximoRival && (
          <View style={styles.proximoPartido}>
            <Text style={styles.sectionTitle}>⚽ Próximo Partido</Text>
            <View style={styles.partidoPreview}>
              <View style={styles.equipoPreview}>
                <Text style={styles.equipoPreviewNombre}>{user.username}</Text>
                <Text style={styles.equipoPreviewLabel}>TÚ</Text>
              </View>
              <Text style={styles.vs}>VS</Text>
              <View style={styles.equipoPreview}>
                <Text style={styles.equipoPreviewNombre}>{proximoRival.equipo.nombre}</Text>
                <Text style={styles.equipoPreviewLabel}>
                  Nivel {proximoRival.equipo.nivel}
                </Text>
              </View>
            </View>
            <TouchableOpacity
              style={[styles.simularButton, simulando && styles.simularButtonDisabled]}
              onPress={handleSimularPartido}
              disabled={simulando}
            >
              <Text style={styles.simularButtonText}>
                {simulando ? 'Simulando...' : 'Simular Partido'}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Tabla de posiciones */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📊 Tabla de Posiciones</Text>
          {renderTabla()}
        </View>

        {/* Historial */}
        {renderHistorialPartidos()}

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  scrollView: {
    flex: 1,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyStateEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyStateTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#94a3b8',
    textAlign: 'center',
    marginBottom: 24,
  },
  hero: {
    alignItems: 'center',
    paddingTop: 40,
    paddingBottom: 32,
  },
  heroEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  heroSubtitle: {
    fontSize: 16,
    color: '#94a3b8',
  },
  ligasContainer: {
    padding: 16,
    gap: 16,
  },
  ligaCard: {
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#334155',
  },
  ligaEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  ligaNombre: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  ligaPais: {
    fontSize: 16,
    color: '#3b82f6',
    marginBottom: 8,
  },
  ligaDescripcion: {
    fontSize: 14,
    color: '#94a3b8',
    textAlign: 'center',
    marginBottom: 12,
  },
  ligaEquipos: {
    fontSize: 12,
    color: '#64748b',
  },
  ligaActiva: {
    backgroundColor: '#1e293b',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  ligaActivaNombre: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 16,
  },
  ligaActivaStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statMini: {
    alignItems: 'center',
  },
  statMiniValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#3b82f6',
  },
  statMiniLabel: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 4,
  },
  proximoPartido: {
    padding: 16,
    backgroundColor: '#1e293b',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
  },
  partidoPreview: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    backgroundColor: '#0f172a',
    padding: 20,
    borderRadius: 12,
  },
  equipoPreview: {
    flex: 1,
    alignItems: 'center',
  },
  equipoPreviewNombre: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
    textAlign: 'center',
  },
  equipoPreviewLabel: {
    fontSize: 12,
    color: '#64748b',
  },
  vs: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#3b82f6',
    marginHorizontal: 16,
  },
  simularButton: {
    backgroundColor: '#3b82f6',
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
  },
  simularButtonDisabled: {
    backgroundColor: '#475569',
  },
  simularButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  section: {
    padding: 16,
  },
  tabla: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    overflow: 'hidden',
  },
  tablaHeader: {
    flexDirection: 'row',
    backgroundColor: '#334155',
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  tablaHeaderText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#94a3b8',
    textAlign: 'center',
  },
  tablaRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
  },
  tablaRowUser: {
    backgroundColor: '#1e3a5f',
  },
  tablaRowFirst: {
    backgroundColor: '#422006',
  },
  tablaCell: {
    fontSize: 14,
    color: '#fff',
    textAlign: 'center',
  },
  colPos: {
    width: 40,
  },
  colEquipo: {
    flex: 1,
    textAlign: 'left',
  },
  colPts: {
    width: 50,
  },
  colGF: {
    width: 40,
  },
  colGC: {
    width: 40,
  },
  colDG: {
    width: 50,
  },
  textUser: {
    fontWeight: 'bold',
    color: '#60a5fa',
  },
  textBold: {
    fontWeight: 'bold',
  },
  emptyTable: {
    backgroundColor: '#1e293b',
    padding: 32,
    borderRadius: 12,
    alignItems: 'center',
  },
  emptyTableText: {
    color: '#94a3b8',
    fontSize: 14,
    textAlign: 'center',
  },
  historial: {
    padding: 16,
  },
  partidoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
  },
  partidoResultIcon: {
    fontSize: 24,
    marginRight: 16,
  },
  partidoInfo: {
    flex: 1,
  },
  partidoText: {
    fontSize: 14,
    color: '#fff',
    marginBottom: 4,
  },
  partidoScore: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#3b82f6',
  },
  button: {
    backgroundColor: '#3b82f6',
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
    minWidth: 200,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  bottomSpacer: {
    height: 40,
  },
});