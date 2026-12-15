import React, { useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  StatusBar,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { UserContext } from '../App';
import { useStore } from '../context/StoreContext';
import { POS_THEME } from '../constants/posTheme';
import DecorativeRings from '../components/pos/DecorativeRings';
import PosHeader from '../components/pos/PosHeader';

export default function ProfileScreen({ navigation, route }) {
  const { usuario: contextUsuario, setUsuario } = useContext(UserContext);
  const { products, salesHistory } = useStore();

  const usuarioActual = route?.params?.usuario || contextUsuario || global.currentUser || {
    nombre: 'Saydi',
    rol: 'administrador',
    correo: 'saydi@papeleria.com',
  };

  const iniciales = (usuarioActual.nombre || 'S')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  const handleLogout = () => {
    global.currentUser = null;
    if (setUsuario) setUsuario(null);
    const parentNav = navigation.getParent?.();
    if (parentNav) {
      parentNav.reset({ index: 0, routes: [{ name: 'Login' }] });
    } else {
      navigation.navigate('Login');
    }
  };

  return (
    <LinearGradient colors={POS_THEME.bgGradient} style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={POS_THEME.bgPrimary} />
      <DecorativeRings />

      <SafeAreaView style={styles.safeArea}>
        <PosHeader
          usuario={usuarioActual}
          sectionLabel="Perfil"
          onOpenDrawer={() => navigation?.openDrawer?.()}
          onLogout={handleLogout}
        />

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.card}>
            <LinearGradient colors={POS_THEME.orangeGradient} style={styles.avatar}>
              <Text style={styles.avatarText}>{iniciales}</Text>
            </LinearGradient>

            <Text style={styles.userName}>{usuarioActual.nombre}</Text>

            <View style={styles.roleBadge}>
              <Ionicons name="shield-checkmark-outline" size={14} color={POS_THEME.yellow} />
              <Text style={styles.roleText}>Administrador</Text>
            </View>

            {usuarioActual.correo ? (
              <View style={styles.emailPill}>
                <Ionicons name="mail-outline" size={15} color={POS_THEME.orangeStart} />
                <Text style={styles.emailText}>{usuarioActual.correo}</Text>
              </View>
            ) : null}

            <View style={styles.statsRow}>
              <View style={styles.statBox}>
                <Text style={styles.statValue}>{products.length}</Text>
                <Text style={styles.statLabel}>Productos en MySQL</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statValue}>{salesHistory.length}</Text>
                <Text style={styles.statLabel}>Ventas Registradas</Text>
              </View>
            </View>

            <View style={styles.infoBanner}>
              <Ionicons name="storefront-outline" size={18} color={POS_THEME.orangeStart} />
              <Text style={styles.infoBannerText}>
                Cuenta única de administración conectada a Papelería Piolín.
              </Text>
            </View>

            <TouchableOpacity
              onPress={handleLogout}
              activeOpacity={0.9}
              style={styles.logoutWrap}
            >
              <LinearGradient
                colors={POS_THEME.orangeGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.logoutBtn}
              >
                <Ionicons name="log-out-outline" size={20} color={POS_THEME.darkText} />
                <Text style={styles.logoutText}>Cerrar Sesión</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  safeArea: { flex: 1, zIndex: 1 },
  scroll: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 480,
    backgroundColor: POS_THEME.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: POS_THEME.borderAccent,
    padding: 28,
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 92,
    height: 92,
    borderRadius: 46,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  avatarText: { color: POS_THEME.darkText, fontSize: 34, fontWeight: '900' },
  userName: { color: POS_THEME.textPrimary, fontSize: 22, fontWeight: '900' },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 149, 0, 0.14)',
    borderWidth: 1,
    borderColor: POS_THEME.borderAccent,
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 20,
  },
  roleText: { color: POS_THEME.yellow, fontSize: 13, fontWeight: '800' },
  emailPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: POS_THEME.bgPrimary,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  emailText: { color: POS_THEME.textSecondary, fontSize: 13 },
  statsRow: { flexDirection: 'row', gap: 12, width: '100%', marginTop: 6 },
  statBox: {
    flex: 1,
    backgroundColor: POS_THEME.bgPrimary,
    borderWidth: 1,
    borderColor: POS_THEME.border,
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
  },
  statValue: { color: POS_THEME.yellow, fontSize: 22, fontWeight: '900' },
  statLabel: { color: POS_THEME.textSecondary, fontSize: 12, marginTop: 2, textAlign: 'center' },
  infoBanner: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: POS_THEME.bgPrimary,
    borderWidth: 1,
    borderColor: POS_THEME.border,
    borderRadius: 14,
    padding: 14,
    marginTop: 4,
  },
  infoBannerText: { flex: 1, color: POS_THEME.textSecondary, fontSize: 13 },
  logoutWrap: {
    width: '100%',
    borderRadius: 14,
    overflow: 'hidden',
    marginTop: 8,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } : {}),
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 15,
    borderRadius: 14,
  },
  logoutText: { color: POS_THEME.darkText, fontSize: 15.5, fontWeight: '900' },
});
