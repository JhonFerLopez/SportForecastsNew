import { useRouter } from 'expo-router';
import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import {
  cantidadJugadores,
  puntosPorTeam
} from '../data/jugadores';

export default function HomeScreen() {
  const { user } = useAuth();
  const router = useRouter();

  const hasTeam = user?.currentTeam && user.currentTeam.length === cantidadJugadores.TOTAL;
  const hasActiveLiga = user?.activeLiga !== null;

  return (
    <ScrollView style={styles.container}>
      {/* Hero Section */}
      <View style={styles.hero}>
        <Text style={styles.heroEmoji}>⚽</Text>
        <Text style={styles.heroTitle}>¡Bienvenido, {user?.username}!</Text>
        <Text style={styles.heroSubtitle}>
          Arma tu equipo y conviértete en campeón
        </Text>
      </View>

      {/* Quick Stats */}
      <View style={styles.quickStats}>
        <View style={styles.quickStatCard}>
          <Text style={styles.quickStatValue}>{user?.stats.ligasGanadas || 0}</Text>
          <Text style={styles.quickStatLabel}>🏆 Títulos</Text>
        </View>
        <View style={styles.quickStatCard}>
          <Text style={styles.quickStatValue}>{user?.stats.ligasJugadas || 0}</Text>
          <Text style={styles.quickStatLabel}>📊 Ligas</Text>
        </View>
        <View style={styles.quickStatCard}>
          <Text style={styles.quickStatValue}>{user?.stats.totalGoles || 0}</Text>
          <Text style={styles.quickStatLabel}>⚽ Goles</Text>
        </View>
      </View>

      {/* Action Cards */}
      <View style={styles.actionCards}>
        {/* Equipo Card */}
        <TouchableOpacity
          style={[
            styles.actionCard,
            hasTeam && styles.actionCardComplete
          ]}
          onPress={() => router.push('/(tabs)/team')}
        >
          <View style={styles.actionCardHeader}>
            <Text style={styles.actionCardEmoji}>👥</Text>
            {hasTeam && <Text style={styles.completeBadge}>✓</Text>}
          </View>
          <Text style={styles.actionCardTitle}>Mi Equipo</Text>
          <Text style={styles.actionCardDescription}>
            {hasTeam
              ? 'Equipo completo y listo'
              : `Arma tu equipo de ${cantidadJugadores.TOTAL} jugadores`}
          </Text>
          <View style={styles.actionCardFooter}>
            <Text style={styles.actionCardButton}>
              {hasTeam ? 'Ver equipo →' : 'Crear equipo →'}
            </Text>
          </View>
        </TouchableOpacity>

        {/* Liga Card */}
        <TouchableOpacity
          style={[
            styles.actionCard,
            !hasTeam && styles.actionCardDisabled,
            hasActiveLiga && styles.actionCardActive
          ]}
          onPress={() => {
            if (hasTeam) {
              router.push('/(tabs)/liga');
            }
          }}
          disabled={!hasTeam}
        >
          <View style={styles.actionCardHeader}>
            <Text style={styles.actionCardEmoji}>🏆</Text>
            {hasActiveLiga && <Text style={styles.activeBadge}>🔴 ACTIVA</Text>}
          </View>
          <Text style={styles.actionCardTitle}>Liga</Text>
          <Text style={styles.actionCardDescription}>
            {!hasTeam
              ? 'Primero debes armar tu equipo'
              : hasActiveLiga
              ? `Partido ${user?.activeLiga?.partidosJugados}/12`
              : 'Inicia una nueva liga'}
          </Text>
          <View style={styles.actionCardFooter}>
            <Text style={[
              styles.actionCardButton,
              !hasTeam && styles.actionCardButtonDisabled
            ]}>
              {hasActiveLiga ? 'Continuar →' : 'Iniciar liga →'}
            </Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Instrucciones rápidas */}
      <View style={styles.instructionsSection}>
        <Text style={styles.instructionsTitle}>📖 Cómo jugar</Text>
        
        <View style={styles.instructionCard}>
          <View style={styles.instructionNumber}>
            <Text style={styles.instructionNumberText}>1</Text>
          </View>
          <View style={styles.instructionContent}>
            <Text style={styles.instructionTitle}>Arma tu equipo</Text>
            <Text style={styles.instructionText}>
              Selecciona {cantidadJugadores.TOTAL} jugadores: {cantidadJugadores.POR} portero, {cantidadJugadores.DEF} defensas, {cantidadJugadores.MED} medios y {cantidadJugadores.DEL} delanteros.
              Tienes {puntosPorTeam} puntos para gastar.
            </Text>
          </View>
        </View>

        <View style={styles.instructionCard}>
          <View style={styles.instructionNumber}>
            <Text style={styles.instructionNumberText}>2</Text>
          </View>
          <View style={styles.instructionContent}>
            <Text style={styles.instructionTitle}>Elige una liga</Text>
            <Text style={styles.instructionText}>
              Compite en La Liga (España), Premier League (Inglaterra) o Serie A (Italia).
            </Text>
          </View>
        </View>

        <View style={styles.instructionCard}>
          <View style={styles.instructionNumber}>
            <Text style={styles.instructionNumberText}>3</Text>
          </View>
          <View style={styles.instructionContent}>
            <Text style={styles.instructionTitle}>Juega 12 partidos</Text>
            <Text style={styles.instructionText}>
              Simula partido por partido. Gana 3 puntos por victoria, 1 por empate.
            </Text>
          </View>
        </View>

        <View style={styles.instructionCard}>
          <View style={styles.instructionNumber}>
            <Text style={styles.instructionNumberText}>4</Text>
          </View>
          <View style={styles.instructionContent}>
            <Text style={styles.instructionTitle}>¡Sé campeón!</Text>
            <Text style={styles.instructionText}>
              El campeón se define por puntos, diferencia de gol y goles a favor.
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  hero: {
    alignItems: 'center',
    paddingTop: 40,
    paddingBottom: 32,
    paddingHorizontal: 24,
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
    textAlign: 'center',
  },
  quickStats: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 24,
  },
  quickStatCard: {
    flex: 1,
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  quickStatValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#3b82f6',
    marginBottom: 4,
  },
  quickStatLabel: {
    fontSize: 12,
    color: '#94a3b8',
    textAlign: 'center',
  },
  actionCards: {
    paddingHorizontal: 16,
    gap: 16,
    marginBottom: 32,
  },
  actionCard: {
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 20,
    borderWidth: 2,
    borderColor: '#334155',
  },
  actionCardComplete: {
    borderColor: '#10b981',
    backgroundColor: '#064e3b',
  },
  actionCardActive: {
    borderColor: '#3b82f6',
    backgroundColor: '#1e3a5f',
  },
  actionCardDisabled: {
    opacity: 0.5,
  },
  actionCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  actionCardEmoji: {
    fontSize: 48,
  },
  completeBadge: {
    fontSize: 24,
    color: '#10b981',
  },
  activeBadge: {
    fontSize: 12,
    color: '#ef4444',
    fontWeight: 'bold',
  },
  actionCardTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  actionCardDescription: {
    fontSize: 14,
    color: '#94a3b8',
    marginBottom: 16,
    lineHeight: 20,
  },
  actionCardFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  actionCardButton: {
    fontSize: 16,
    fontWeight: '600',
    color: '#3b82f6',
  },
  actionCardButtonDisabled: {
    color: '#64748b',
  },
  instructionsSection: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  instructionsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
  },
  instructionCard: {
    flexDirection: 'row',
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  instructionNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#3b82f6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  instructionNumberText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  instructionContent: {
    flex: 1,
  },
  instructionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  instructionText: {
    fontSize: 14,
    color: '#94a3b8',
    lineHeight: 20,
  },
  bottomSpacer: {
    height: 40,
  },
});