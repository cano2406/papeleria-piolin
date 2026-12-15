import React, { useContext, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import { UserContext } from '../App';
import { useStore } from '../context/StoreContext';
import { POS_THEME, formatCurrency } from '../constants/posTheme';
import DecorativeRings from '../components/pos/DecorativeRings';
import PosHeader from '../components/pos/PosHeader';

export default function DashboardScreen({ navigation, route }) {
  const { usuario: contextUsuario, setUsuario } = useContext(UserContext);
  const { products, salesHistory, refreshProducts } = useStore();
  const { width } = useWindowDimensions();
  const isWide = width >= 860;

  const usuario = route?.params?.usuario || contextUsuario || global.currentUser || {
    nombre: 'Saydi',
    rol: 'administrador',
  };

  useFocusEffect(
    useCallback(() => {
      refreshProducts();
    }, [refreshProducts])
  );

  const todayISO = new Date().toISOString().slice(0, 10);

  const { ventasHoy, totalVendidoHoy, lowStockCount, totalUnits } = useMemo(() => {
    const todaySales = salesHistory.filter((s) => s.fechaISO === todayISO);
    const total = todaySales.reduce((sum, s) => sum + Number(s.total || 0), 0);
    const low = products.filter((p) => p.stock <= (p.stock_minimo || 5)).length;
    const units = products.reduce((sum, p) => sum + Number(p.stock || 0), 0);
    return {
      ventasHoy: todaySales,
      totalVendidoHoy: total,
      lowStockCount: low,
      totalUnits: units,
    };
  }, [salesHistory, products, todayISO]);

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
          usuario={usuario}
          sectionLabel="Inicio"
          onOpenDrawer={() => navigation?.openDrawer?.()}
          onLogout={handleLogout}
        />

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.inner}>
            <View style={styles.welcomeRow}>
              <Text style={styles.welcomeTitle}>
                Bienvenida, <Text style={styles.highlight}>{usuario.nombre}</Text>
              </Text>
              <Text style={styles.welcomeSub}>
                Resumen rápido de tu papelería hoy
              </Text>
            </View>

            {/* KPIs principales */}
            <View style={[styles.kpiGrid, !isWide && styles.kpiCol]}>
              <LinearGradient
                colors={POS_THEME.orangeGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[styles.kpiCard, styles.kpiPrimary]}
              >
                <View style={styles.kpiTop}>
                  <Text style={styles.kpiPrimaryLabel}>Ventas de Hoy</Text>
                  <Ionicons name="cash-outline" size={22} color={POS_THEME.darkText} />
                </View>
                <Text style={styles.kpiPrimaryValue}>
                  {formatCurrency(totalVendidoHoy)}
                </Text>
                <Text style={styles.kpiPrimarySub}>
                  {ventasHoy.length}{' '}
                  {ventasHoy.length === 1 ? 'venta cobrada' : 'ventas cobradas'}
                </Text>
              </LinearGradient>

              <TouchableOpacity
                activeOpacity={0.88}
                onPress={() => navigation.navigate('Alertas')}
                style={[
                  styles.kpiCard,
                  styles.kpiDark,
                  lowStockCount > 0 && styles.kpiAlertBorder,
                ]}
              >
                <View style={styles.kpiTop}>
                  <Text style={styles.kpiLabel}>Productos con Poco Stock</Text>
                  <Ionicons
                    name="warning-outline"
                    size={22}
                    color={lowStockCount > 0 ? '#FBBF24' : '#4ADE80'}
                  />
                </View>
                <Text
                  style={[
                    styles.kpiValue,
                    { color: lowStockCount > 0 ? '#FBBF24' : '#4ADE80' },
                  ]}
                >
                  {lowStockCount}
                </Text>
                <Text style={styles.kpiSub}>
                  {lowStockCount > 0 ? 'Toca para revisar alertas' : 'Inventario saludable'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.88}
                onPress={() => navigation.navigate('Productos')}
                style={[styles.kpiCard, styles.kpiDark]}
              >
                <View style={styles.kpiTop}>
                  <Text style={styles.kpiLabel}>Catálogo en MySQL</Text>
                  <Ionicons name="cube-outline" size={22} color={POS_THEME.orangeStart} />
                </View>
                <Text style={styles.kpiValue}>{products.length}</Text>
                <Text style={styles.kpiSub}>{totalUnits.toLocaleString()} unidades totales</Text>
              </TouchableOpacity>
            </View>

            {/* Accesos rápidos */}
            <Text style={styles.sectionTitle}>Accesos Rápidos</Text>
            <View style={[styles.actionsRow, !isWide && styles.kpiCol]}>
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => navigation.navigate('POS')}
                style={styles.actionPrimaryWrap}
              >
                <LinearGradient
                  colors={POS_THEME.orangeGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.actionPrimaryBtn}
                >
                  <Ionicons name="cart" size={22} color={POS_THEME.darkText} />
                  <View>
                    <Text style={styles.actionPrimaryTitle}>Abrir Punto de Venta</Text>
                    <Text style={styles.actionPrimarySub}>Buscar productos y cobrar</Text>
                  </View>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.88}
                onPress={() => navigation.navigate('Productos')}
                style={styles.actionSecondaryBtn}
              >
                <View style={styles.actionIconBox}>
                  <Ionicons name="pricetags-outline" size={22} color={POS_THEME.orangeStart} />
                </View>
                <View>
                  <Text style={styles.actionSecondaryTitle}>Administrar Productos</Text>
                  <Text style={styles.actionSecondarySub}>
                    Crear, editar precios, fotos o actualizar stock
                  </Text>
                </View>
              </TouchableOpacity>
            </View>

            {/* Últimas ventas */}
            <Text style={styles.sectionTitle}>Últimas Ventas de Hoy</Text>
            {ventasHoy.length === 0 ? (
              <View style={styles.emptyCard}>
                <Ionicons name="receipt-outline" size={32} color={POS_THEME.textMuted} />
                <Text style={styles.emptyTitle}>Sin ventas registradas hoy</Text>
                <Text style={styles.emptySub}>
                  Cuando cobres una venta en el Punto de Venta aparecerá aquí.
                </Text>
              </View>
            ) : (
              <View style={styles.salesList}>
                {ventasHoy.slice(0, 8).map((sale) => (
                  <View key={sale.folio} style={styles.saleRow}>
                    <View style={styles.saleLeft}>
                      <View style={styles.saleIcon}>
                        <Ionicons
                          name={sale.metodoPago === 'Tarjeta' ? 'card-outline' : 'cash-outline'}
                          size={18}
                          color={POS_THEME.orangeStart}
                        />
                      </View>
                      <View>
                        <Text style={styles.saleFolio}>
                          {sale.folio} • {sale.metodoPago}
                        </Text>
                        <Text style={styles.saleMeta}>
                          {sale.hora} • {sale.items.reduce((a, i) => a + i.cantidad, 0)} artículos
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.saleTotal}>{formatCurrency(sale.total)}</Text>
                  </View>
                ))}
              </View>
            )}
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
  scrollContent: { padding: 20, paddingBottom: 36, alignItems: 'center' },
  inner: { width: '100%', maxWidth: 1100, gap: 18 },
  welcomeRow: { gap: 4 },
  welcomeTitle: { color: POS_THEME.textPrimary, fontSize: 26, fontWeight: '900' },
  highlight: { color: POS_THEME.yellow },
  welcomeSub: { color: POS_THEME.textSecondary, fontSize: 14 },
  kpiGrid: { flexDirection: 'row', gap: 14 },
  kpiCol: { flexDirection: 'column' },
  kpiCard: {
    flex: 1,
    borderRadius: 16,
    padding: 18,
    justifyContent: 'space-between',
    minHeight: 128,
  },
  kpiPrimary: {
    ...(Platform.OS === 'web'
      ? { boxShadow: '0 10px 24px rgba(255, 90, 0, 0.28)' }
      : { elevation: 4 }),
  },
  kpiDark: {
    backgroundColor: POS_THEME.surface,
    borderWidth: 1,
    borderColor: POS_THEME.border,
  },
  kpiAlertBorder: { borderColor: 'rgba(251, 191, 36, 0.45)' },
  kpiTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  kpiPrimaryLabel: { color: POS_THEME.darkText, fontSize: 13.5, fontWeight: '800' },
  kpiPrimaryValue: { color: POS_THEME.darkText, fontSize: 30, fontWeight: '900', marginVertical: 4 },
  kpiPrimarySub: { color: 'rgba(13, 10, 26, 0.8)', fontSize: 12.5, fontWeight: '700' },
  kpiLabel: { color: POS_THEME.textSecondary, fontSize: 13.5, fontWeight: '700' },
  kpiValue: { color: POS_THEME.yellow, fontSize: 30, fontWeight: '900', marginVertical: 4 },
  kpiSub: { color: POS_THEME.textSecondary, fontSize: 12.5 },
  sectionTitle: { color: POS_THEME.textPrimary, fontSize: 16, fontWeight: '800', marginTop: 4 },
  actionsRow: { flexDirection: 'row', gap: 14 },
  actionPrimaryWrap: {
    flex: 1,
    borderRadius: 14,
    overflow: 'hidden',
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } : {}),
  },
  actionPrimaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 18,
    borderRadius: 14,
  },
  actionPrimaryTitle: { color: POS_THEME.darkText, fontSize: 16, fontWeight: '900' },
  actionPrimarySub: { color: 'rgba(13, 10, 26, 0.8)', fontSize: 12.5, fontWeight: '700' },
  actionSecondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 18,
    borderRadius: 14,
    backgroundColor: POS_THEME.surface,
    borderWidth: 1,
    borderColor: POS_THEME.borderAccent,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } : {}),
  },
  actionIconBox: {
    width: 42,
    height: 42,
    borderRadius: 11,
    backgroundColor: 'rgba(255, 149, 0, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionSecondaryTitle: { color: POS_THEME.textPrimary, fontSize: 16, fontWeight: '800' },
  actionSecondarySub: { color: POS_THEME.textSecondary, fontSize: 12.5 },
  emptyCard: {
    backgroundColor: POS_THEME.surface,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: POS_THEME.border,
    borderRadius: 14,
    padding: 28,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: { color: POS_THEME.textPrimary, fontSize: 15, fontWeight: '700' },
  emptySub: { color: POS_THEME.textSecondary, fontSize: 13, textAlign: 'center' },
  salesList: { gap: 10 },
  saleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: POS_THEME.surface,
    borderWidth: 1,
    borderColor: POS_THEME.border,
    borderRadius: 12,
    padding: 14,
  },
  saleLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  saleIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 149, 0, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  saleFolio: { color: POS_THEME.textPrimary, fontSize: 14, fontWeight: '700' },
  saleMeta: { color: POS_THEME.textSecondary, fontSize: 12, marginTop: 1 },
  saleTotal: { color: POS_THEME.yellow, fontSize: 16, fontWeight: '900' },
});
