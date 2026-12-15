import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { POS_THEME } from '../../constants/posTheme';

function formatLiveDateTime(date) {
  try {
    const fecha = date.toLocaleDateString('es-MX', {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const hora = date.toLocaleTimeString('es-MX', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    return { fecha, hora };
  } catch {
    return {
      fecha: date.toDateString(),
      hora: date.toTimeString().slice(0, 8),
    };
  }
}

export default function PosHeader({
  usuario,
  sectionLabel = 'Punto de Venta',
  onOpenDrawer,
  onLogout,
}) {
  const [now, setNow] = useState(() => new Date());
  const { width } = useWindowDimensions();
  const isCompact = width < 920;

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const { fecha, hora } = formatLiveDateTime(now);
  const nombreUsuario = usuario?.nombre || 'Administrador';
  const rolUsuario = usuario?.rol || 'Administrador';
  const iniciales = nombreUsuario
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  return (
    <View style={styles.header}>
      <View style={styles.leftGroup}>
        {onOpenDrawer && (
          <TouchableOpacity
            onPress={onOpenDrawer}
            style={styles.menuBtn}
            activeOpacity={0.8}
            accessibilityLabel="Abrir menú lateral"
          >
            <Ionicons name="menu" size={22} color={POS_THEME.yellow} />
          </TouchableOpacity>
        )}

        <LinearGradient colors={POS_THEME.orangeGradient} style={styles.brandIconWrap}>
          <Ionicons name="storefront" size={20} color={POS_THEME.darkText} />
        </LinearGradient>

        <View style={styles.brandTextWrap}>
          <View style={styles.brandTitleRow}>
            <Text style={styles.brandTitle}>
              Papelería <Text style={styles.brandHighlight}>Piolín</Text>
            </Text>
            <View style={styles.posBadge}>
              <Text style={styles.posBadgeText}>{sectionLabel}</Text>
            </View>
          </View>
          {!isCompact && (
            <Text style={styles.brandTagline}>Organiza. Controla. Crece.</Text>
          )}
        </View>
      </View>

      <View style={styles.rightGroup}>
        <View style={styles.clockCard}>
          <Ionicons name="time-outline" size={16} color={POS_THEME.orangeStart} />
          <View style={styles.clockTextWrap}>
            <Text style={styles.clockTime}>{hora}</Text>
            {!isCompact && <Text style={styles.clockDate}>{fecha}</Text>}
          </View>
        </View>

        <View style={styles.userCard}>
          <LinearGradient colors={POS_THEME.orangeGradient} style={styles.avatar}>
            <Text style={styles.avatarText}>{iniciales || 'A'}</Text>
          </LinearGradient>
          <View style={styles.userInfo}>
            <Text style={styles.userName} numberOfLines={1}>
              {nombreUsuario}
            </Text>
            <Text style={styles.userRole} numberOfLines={1}>
              {rolUsuario}
            </Text>
          </View>
        </View>

        {onLogout && (
          <TouchableOpacity
            onPress={onLogout}
            activeOpacity={0.85}
            style={styles.logoutBtn}
          >
            <Ionicons name="log-out-outline" size={18} color={POS_THEME.orangeStart} />
            {!isCompact && <Text style={styles.logoutText}>Cerrar Sesión</Text>}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 11,
    backgroundColor: 'rgba(18, 14, 31, 0.94)',
    borderBottomWidth: 1,
    borderBottomColor: POS_THEME.border,
    zIndex: 10,
    gap: 12,
  },
  leftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flexShrink: 1,
  },
  menuBtn: {
    width: 40,
    height: 40,
    borderRadius: 11,
    backgroundColor: POS_THEME.surface,
    borderWidth: 1,
    borderColor: POS_THEME.borderAccent,
    alignItems: 'center',
    justifyContent: 'center',
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } : {}),
  },
  brandIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTextWrap: {
    justifyContent: 'center',
  },
  brandTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: POS_THEME.textPrimary,
    letterSpacing: -0.3,
  },
  brandHighlight: {
    color: POS_THEME.yellow,
    fontWeight: '900',
  },
  posBadge: {
    backgroundColor: 'rgba(255, 149, 0, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255, 149, 0, 0.4)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 7,
  },
  posBadgeText: {
    color: POS_THEME.yellow,
    fontSize: 11,
    fontWeight: '800',
  },
  brandTagline: {
    fontSize: 11,
    color: POS_THEME.textSecondary,
    marginTop: 1,
  },
  rightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  clockCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: POS_THEME.surface,
    borderWidth: 1,
    borderColor: POS_THEME.border,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 11,
  },
  clockTextWrap: {
    alignItems: 'flex-start',
  },
  clockTime: {
    color: POS_THEME.textPrimary,
    fontSize: 13,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  clockDate: {
    color: POS_THEME.textSecondary,
    fontSize: 11,
    textTransform: 'capitalize',
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: POS_THEME.surface,
    borderWidth: 1,
    borderColor: POS_THEME.border,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 11,
    maxWidth: 190,
  },
  avatar: {
    width: 30,
    height: 30,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: POS_THEME.darkText,
    fontSize: 12,
    fontWeight: '900',
  },
  userInfo: {
    justifyContent: 'center',
    flexShrink: 1,
  },
  userName: {
    color: POS_THEME.textPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
  userRole: {
    color: POS_THEME.yellow,
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 90, 0, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255, 149, 0, 0.4)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 11,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } : {}),
  },
  logoutText: {
    color: POS_THEME.textPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
});
