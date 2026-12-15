import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { POS_THEME, formatCurrency } from '../../constants/posTheme';

export default function CartPanel({
  cartItems,
  productsMap,
  onIncrement,
  onDecrement,
  onRemove,
  onClearCart,
  total,
  onCheckout,
  processing = false,
}) {
  const totalUnits = cartItems.reduce((sum, item) => sum + item.cantidad, 0);
  const hasItems = cartItems.length > 0;

  return (
    <View style={styles.container}>
      {/* Cabecera limpia de venta */}
      <View style={styles.header}>
        <View style={styles.titleGroup}>
          <LinearGradient colors={POS_THEME.orangeGradient} style={styles.titleIcon}>
            <Ionicons name="cart-outline" size={18} color={POS_THEME.darkText} />
          </LinearGradient>
          <View>
            <Text style={styles.title}>Venta Actual</Text>
            <Text style={styles.subtitle}>
              {totalUnits} {totalUnits === 1 ? 'artículo' : 'artículos'}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={onClearCart}
          disabled={!hasItems || processing}
          activeOpacity={0.8}
          style={[styles.clearBtn, !hasItems && styles.disabledBtn]}
        >
          <Ionicons name="trash-outline" size={15} color="#FCA5A5" />
          <Text style={styles.clearBtnText}>Limpiar</Text>
        </TouchableOpacity>
      </View>

      {/* Lista de productos agregados */}
      <ScrollView
        style={styles.itemsScroll}
        contentContainerStyle={styles.itemsContent}
        showsVerticalScrollIndicator={true}
      >
        {!hasItems ? (
          <View style={styles.emptyCart}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="cart-outline" size={34} color={POS_THEME.orangeStart} />
            </View>
            <Text style={styles.emptyTitle}>Sin artículos</Text>
            <Text style={styles.emptyText}>
              Agrega productos desde el catálogo para calcular el total.
            </Text>
          </View>
        ) : (
          cartItems.map((item) => {
            const product = productsMap[item.id];
            const maxStock = product ? product.stock : item.cantidad;
            const atMax = item.cantidad >= maxStock;
            const lineSubtotal = item.precio * item.cantidad;

            return (
              <View key={String(item.id)} style={styles.cartRow}>
                <View style={styles.cartRowTop}>
                  <View style={styles.cartItemInfo}>
                    <Text style={styles.cartItemName} numberOfLines={1}>
                      {item.nombre}
                    </Text>
                    <Text style={styles.cartItemUnit}>
                      {formatCurrency(item.precio)} c/u
                    </Text>
                  </View>

                  <Text style={styles.cartItemSubtotal}>
                    {formatCurrency(lineSubtotal)}
                  </Text>
                </View>

                <View style={styles.cartRowBottom}>
                  <View style={styles.qtyControl}>
                    <TouchableOpacity
                      onPress={() => onDecrement(item.id)}
                      style={styles.qtyBtn}
                      activeOpacity={0.8}
                    >
                      <Ionicons name="remove" size={16} color={POS_THEME.textPrimary} />
                    </TouchableOpacity>

                    <Text style={styles.qtyValue}>{item.cantidad}</Text>

                    <TouchableOpacity
                      onPress={() => !atMax && onIncrement(item.id)}
                      disabled={atMax}
                      style={[styles.qtyBtn, atMax && styles.qtyBtnDisabled]}
                      activeOpacity={0.8}
                    >
                      <Ionicons
                        name="add"
                        size={16}
                        color={atMax ? POS_THEME.textMuted : POS_THEME.yellow}
                      />
                    </TouchableOpacity>
                  </View>

                  <TouchableOpacity
                    onPress={() => onRemove(item.id)}
                    style={styles.removeBtn}
                    activeOpacity={0.8}
                    accessibilityLabel={`Quitar ${item.nombre}`}
                  >
                    <Ionicons name="close-circle-outline" size={17} color="#F87171" />
                    <Text style={styles.removeText}>Quitar</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Totales y botón único de finalizar venta */}
      <View style={styles.summarySection}>
        <View style={styles.totalsBox}>
          <View style={styles.totalLine}>
            <Text style={styles.totalLabel}>Subtotal</Text>
            <Text style={styles.totalValue}>{formatCurrency(total)}</Text>
          </View>

          <View style={styles.grandTotalRow}>
            <Text style={styles.grandTotalLabel}>TOTAL</Text>
            <Text style={styles.grandTotalValue}>{formatCurrency(total)}</Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={onCheckout}
          disabled={!hasItems || processing}
          activeOpacity={0.9}
          style={[styles.checkoutTouchable, (!hasItems || processing) && styles.disabledBtn]}
        >
          <LinearGradient
            colors={hasItems ? POS_THEME.orangeGradient : ['#332D4B', '#28233C']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.checkoutBtn}
          >
            <Ionicons
              name="checkmark-circle"
              size={22}
              color={hasItems ? POS_THEME.darkText : POS_THEME.textMuted}
            />
            <Text
              style={[
                styles.checkoutText,
                !hasItems && { color: POS_THEME.textMuted },
              ]}
            >
              {processing ? 'PROCESANDO...' : 'FINALIZAR VENTA'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: 0,
    backgroundColor: 'rgba(18, 14, 31, 0.86)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: POS_THEME.border,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  titleGroup: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  titleIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { color: POS_THEME.textPrimary, fontSize: 18, fontWeight: '800' },
  subtitle: { color: POS_THEME.textSecondary, fontSize: 12 },
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 9,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } : {}),
  },
  clearBtnText: { color: '#FCA5A5', fontSize: 12, fontWeight: '700' },
  disabledBtn: { opacity: 0.45 },
  itemsScroll: { flex: 1, minHeight: 120, marginBottom: 14 },
  itemsContent: { gap: 10, paddingBottom: 6 },
  emptyCart: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 44,
    paddingHorizontal: 20,
    backgroundColor: POS_THEME.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: POS_THEME.border,
  },
  emptyIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 149, 0, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  emptyTitle: { color: POS_THEME.textPrimary, fontSize: 15, fontWeight: '700', marginBottom: 4 },
  emptyText: { color: POS_THEME.textSecondary, fontSize: 12.5, textAlign: 'center' },
  cartRow: {
    backgroundColor: POS_THEME.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: POS_THEME.border,
    padding: 12,
    gap: 9,
  },
  cartRowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 },
  cartItemInfo: { flex: 1 },
  cartItemName: { color: POS_THEME.textPrimary, fontSize: 14, fontWeight: '700' },
  cartItemUnit: { color: POS_THEME.textSecondary, fontSize: 12, marginTop: 2 },
  cartItemSubtotal: { color: POS_THEME.yellow, fontSize: 15.5, fontWeight: '900' },
  cartRowBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  qtyControl: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: POS_THEME.bgPrimary,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: POS_THEME.border,
    padding: 3,
    gap: 8,
  },
  qtyBtn: {
    width: 30,
    height: 30,
    borderRadius: 7,
    backgroundColor: POS_THEME.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyBtnDisabled: { opacity: 0.4 },
  qtyValue: { color: POS_THEME.textPrimary, fontSize: 14, fontWeight: '800', minWidth: 24, textAlign: 'center' },
  removeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
  },
  removeText: { color: '#F87171', fontSize: 12, fontWeight: '600' },
  summarySection: {
    borderTopWidth: 1,
    borderTopColor: POS_THEME.border,
    paddingTop: 14,
    gap: 12,
  },
  totalsBox: {
    backgroundColor: POS_THEME.surface,
    borderRadius: 13,
    padding: 14,
    borderWidth: 1,
    borderColor: POS_THEME.border,
    gap: 6,
  },
  totalLine: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel: { color: POS_THEME.textSecondary, fontSize: 13.5 },
  totalValue: { color: POS_THEME.textPrimary, fontSize: 14, fontWeight: '700' },
  grandTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: POS_THEME.border,
    marginTop: 6,
    paddingTop: 8,
  },
  grandTotalLabel: { color: POS_THEME.textPrimary, fontSize: 16, fontWeight: '900', letterSpacing: 0.6 },
  grandTotalValue: { color: POS_THEME.yellow, fontSize: 28, fontWeight: '900' },
  checkoutTouchable: {
    borderRadius: 14,
    overflow: 'hidden',
    ...(Platform.OS === 'web'
      ? { cursor: 'pointer', boxShadow: '0 8px 22px rgba(255, 90, 0, 0.35)' }
      : { elevation: 5 }),
  },
  checkoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    paddingVertical: 15,
    borderRadius: 14,
  },
  checkoutText: { color: POS_THEME.darkText, fontSize: 15.5, fontWeight: '900', letterSpacing: 0.4 },
});