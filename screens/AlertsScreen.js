import React, { useState, useMemo, useContext, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  SafeAreaView,
  StatusBar,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import { UserContext } from '../App';
import { useStore } from '../context/StoreContext';
import { POS_THEME, formatCurrency } from '../constants/posTheme';
import DecorativeRings from '../components/pos/DecorativeRings';
import PosHeader from '../components/pos/PosHeader';

const webNoOutline =
  Platform.OS === 'web'
    ? { outlineStyle: 'none', outlineWidth: 0, boxShadow: 'none' }
    : {};

export default function AlertsScreen({ navigation, route }) {
  const { usuario: contextUsuario, setUsuario } = useContext(UserContext);
  const { products, restockProduct, refreshProducts } = useStore();

  const usuario = route?.params?.usuario || contextUsuario || global.currentUser || {
    id_usuario: 1,
    nombre: 'Saydi',
    rol: 'administrador',
  };

  useFocusEffect(
    useCallback(() => {
      refreshProducts();
    }, [refreshProducts])
  );

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [restockAmount, setRestockAmount] = useState('10');
  const [savingRestock, setSavingRestock] = useState(false);

  const lowStockProducts = useMemo(() => {
    return products
      .filter((p) => p.stock <= (p.stock_minimo || 5))
      .sort((a, b) => a.stock - b.stock);
  }, [products]);

  const outOfStockCount = lowStockProducts.filter((p) => p.stock <= 0).length;

  const handleOpenRestock = (product) => {
    setSelectedProduct(product);
    setRestockAmount('10');
  };

  const handleConfirmRestock = async () => {
    const qty = parseInt(restockAmount, 10);
    if (!selectedProduct || Number.isNaN(qty) || qty <= 0) return;
    try {
      setSavingRestock(true);
      await restockProduct(selectedProduct.id, qty, usuario?.id_usuario || 1);
      setSelectedProduct(null);
    } finally {
      setSavingRestock(false);
    }
  };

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
          sectionLabel="Alertas"
          onOpenDrawer={() => navigation?.openDrawer?.()}
          onLogout={handleLogout}
        />

        <View style={styles.content}>
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.title}>
                Alertas de <Text style={styles.highlight}>Stock Bajo</Text>
              </Text>
              <Text style={styles.subtitle}>
                Productos con existencia igual o menor al mínimo recomendado
              </Text>
            </View>

            <View style={styles.summaryPills}>
              <View style={styles.pillDanger}>
                <Text style={styles.pillDangerText}>Agotados: {outOfStockCount}</Text>
              </View>
              <View style={styles.pillWarn}>
                <Text style={styles.pillWarnText}>
                  Total alertas: {lowStockProducts.length}
                </Text>
              </View>
            </View>
          </View>

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={true}
          >
            {lowStockProducts.length === 0 ? (
              <View style={styles.emptyCard}>
                <View style={styles.okCircle}>
                  <Ionicons name="checkmark-circle" size={40} color="#4ADE80" />
                </View>
                <Text style={styles.emptyTitle}>¡Todo el inventario está en orden!</Text>
                <Text style={styles.emptySub}>
                  No hay productos agotados ni por debajo del stock mínimo.
                </Text>
              </View>
            ) : (
              lowStockProducts.map((item) => {
                const isEmpty = item.stock <= 0;
                return (
                  <View
                    key={String(item.id)}
                    style={[styles.alertCard, isEmpty && styles.alertCardDanger]}
                  >
                    <View
                      style={[
                        styles.alertIcon,
                        {
                          backgroundColor: isEmpty
                            ? 'rgba(239, 68, 68, 0.16)'
                            : 'rgba(245, 158, 11, 0.16)',
                        },
                      ]}
                    >
                      <Ionicons
                        name={isEmpty ? 'alert-circle-outline' : 'warning-outline'}
                        size={24}
                        color={isEmpty ? '#F87171' : '#FBBF24'}
                      />
                    </View>

                    <View style={styles.alertInfo}>
                      <Text style={styles.alertName}>{item.nombre}</Text>
                      <Text style={styles.alertMeta}>
                        {item.categoria} • {formatCurrency(item.precio)}
                      </Text>
                      <Text
                        style={[
                          styles.alertStock,
                          { color: isEmpty ? '#F87171' : '#FBBF24' },
                        ]}
                      >
                        {isEmpty
                          ? 'Sin existencias (0 unidades)'
                          : `Stock actual: ${item.stock} unidades`}{' '}
                        • Mínimo: {item.stock_minimo || 5}
                      </Text>
                    </View>

                    <TouchableOpacity
                      onPress={() => handleOpenRestock(item)}
                      style={styles.restockBtnWrap}
                      activeOpacity={0.88}
                    >
                      <LinearGradient
                        colors={POS_THEME.orangeGradient}
                        style={styles.restockBtn}
                      >
                        <Ionicons name="add" size={18} color={POS_THEME.darkText} />
                        <Text style={styles.restockText}>Reabastecer</Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  </View>
                );
              })
            )}
          </ScrollView>
        </View>
      </SafeAreaView>

      {/* Modal rápido para sumar stock */}
      <Modal
        visible={Boolean(selectedProduct)}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedProduct(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Reabastecer Stock</Text>
              <TouchableOpacity
                onPress={() => setSelectedProduct(null)}
                style={styles.closeBtn}
              >
                <Ionicons name="close" size={20} color={POS_THEME.textSecondary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalProduct}>{selectedProduct?.nombre}</Text>
            <Text style={styles.modalSub}>
              Stock actual: {selectedProduct?.stock ?? 0} unidades
            </Text>

            <View style={styles.whiteInputBox}>
              <Ionicons
                name="add-circle-outline"
                size={19}
                color={POS_THEME.orangeEnd}
                style={{ marginRight: 8 }}
              />
              <TextInput
                style={[styles.whiteInput, webNoOutline]}
                keyboardType="numeric"
                value={restockAmount}
                onChangeText={setRestockAmount}
                placeholder="Unidades a agregar"
                placeholderTextColor={POS_THEME.inputPlaceholder}
              />
            </View>

            <View style={styles.quickQtyRow}>
              {['5', '10', '20', '50'].map((q) => (
                <TouchableOpacity
                  key={q}
                  onPress={() => setRestockAmount(q)}
                  style={[
                    styles.quickChip,
                    restockAmount === q && styles.quickChipActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.quickChipText,
                      restockAmount === q && { color: POS_THEME.yellow },
                    ]}
                  >
                    +{q}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              onPress={handleConfirmRestock}
              style={styles.confirmBtnWrap}
              disabled={savingRestock}
            >
              <LinearGradient colors={POS_THEME.orangeGradient} style={styles.confirmBtn}>
                <Text style={styles.confirmBtnText}>
                  {savingRestock ? 'Guardando...' : 'Sumar al Inventario'}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    ...(Platform.OS === 'web' ? { height: '100vh', overflow: 'hidden' } : {}),
  },
  safeArea: { flex: 1, minHeight: 0, zIndex: 1 },
  content: {
    flex: 1,
    minHeight: 0,
    width: '100%',
    maxWidth: 1020,
    alignSelf: 'center',
    padding: 20,
    gap: 16,
  },
  headerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  title: { color: POS_THEME.textPrimary, fontSize: 24, fontWeight: '900' },
  highlight: { color: POS_THEME.yellow },
  subtitle: { color: POS_THEME.textSecondary, fontSize: 13, marginTop: 2 },
  summaryPills: { flexDirection: 'row', gap: 8 },
  pillDanger: {
    backgroundColor: 'rgba(239, 68, 68, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.4)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  pillDangerText: { color: '#FCA5A5', fontSize: 12.5, fontWeight: '800' },
  pillWarn: {
    backgroundColor: 'rgba(245, 158, 11, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.4)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  pillWarnText: { color: POS_THEME.yellow, fontSize: 12.5, fontWeight: '800' },
  scroll: { flex: 1, minHeight: 0 },
  scrollContent: { gap: 10, paddingBottom: 24 },
  alertCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: POS_THEME.surface,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.35)',
    borderRadius: 14,
    padding: 14,
  },
  alertCardDanger: { borderColor: 'rgba(239, 68, 68, 0.45)' },
  alertIcon: {
    width: 46,
    height: 46,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertInfo: { flex: 1, gap: 2 },
  alertName: { color: POS_THEME.textPrimary, fontSize: 15, fontWeight: '800' },
  alertMeta: { color: POS_THEME.textSecondary, fontSize: 12 },
  alertStock: { fontSize: 12.5, fontWeight: '700', marginTop: 2 },
  restockBtnWrap: {
    borderRadius: 10,
    overflow: 'hidden',
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } : {}),
  },
  restockBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  restockText: { color: POS_THEME.darkText, fontSize: 13, fontWeight: '900' },
  emptyCard: {
    backgroundColor: POS_THEME.surface,
    borderWidth: 1,
    borderColor: POS_THEME.border,
    borderRadius: 16,
    padding: 40,
    alignItems: 'center',
    gap: 8,
  },
  okCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: 'rgba(34, 197, 94, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: { color: POS_THEME.textPrimary, fontSize: 17, fontWeight: '800' },
  emptySub: { color: POS_THEME.textSecondary, fontSize: 13, textAlign: 'center' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(6, 4, 14, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: POS_THEME.bgSecondary,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: POS_THEME.borderAccent,
    padding: 20,
    gap: 12,
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  modalTitle: { color: POS_THEME.textPrimary, fontSize: 17, fontWeight: '800' },
  closeBtn: { padding: 6, borderRadius: 8, backgroundColor: POS_THEME.surface },
  modalProduct: { color: POS_THEME.yellow, fontSize: 15, fontWeight: '800' },
  modalSub: { color: POS_THEME.textSecondary, fontSize: 13 },
  whiteInputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: POS_THEME.inputBg,
    borderRadius: 12,
    height: 46,
    paddingHorizontal: 12,
  },
  whiteInput: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: POS_THEME.inputText,
    backgroundColor: 'transparent',
    borderWidth: 0,
  },
  quickQtyRow: { flexDirection: 'row', gap: 8 },
  quickChip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 9,
    backgroundColor: POS_THEME.surface,
    borderWidth: 1,
    borderColor: POS_THEME.border,
    alignItems: 'center',
  },
  quickChipActive: { borderColor: POS_THEME.orangeStart, backgroundColor: POS_THEME.surfaceElevated },
  quickChipText: { color: POS_THEME.textSecondary, fontSize: 13, fontWeight: '700' },
  confirmBtnWrap: { borderRadius: 12, overflow: 'hidden', marginTop: 4 },
  confirmBtn: { paddingVertical: 13, alignItems: 'center' },
  confirmBtnText: { color: POS_THEME.darkText, fontSize: 14.5, fontWeight: '900' },
});
