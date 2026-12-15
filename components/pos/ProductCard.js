import React from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { POS_THEME, formatCurrency } from '../../constants/posTheme';

export default function ProductCard({ product, qtyInCart = 0, onAdd, cardWidth }) {
  const availableStock = Math.max(0, Number(product.stock || 0) - qtyInCart);
  const isOutOfStock = availableStock <= 0;
  const isLowStock =
    availableStock > 0 && availableStock <= Number(product.stock_minimo || 5);
  const accentColor = product.color || POS_THEME.orangeStart;

  return (
    <TouchableOpacity
      activeOpacity={isOutOfStock ? 1 : 0.88}
      onPress={() => !isOutOfStock && onAdd(product)}
      disabled={isOutOfStock}
      style={[
        styles.card,
        cardWidth ? { width: cardWidth } : null,
        qtyInCart > 0 && styles.cardSelected,
        isOutOfStock && styles.cardDisabled,
      ]}
    >
      <View style={styles.topRow}>
        <View
          style={[
            styles.iconBox,
            { backgroundColor: `${accentColor}22`, borderColor: `${accentColor}44` },
          ]}
        >
          {product.imagen ? (
            <Image source={{ uri: product.imagen }} style={styles.thumb} />
          ) : (
            <Ionicons
              name={product.icon || 'cube-outline'}
              size={24}
              color={accentColor}
            />
          )}
        </View>

        <View
          style={[
            styles.stockBadge,
            isOutOfStock
              ? styles.stockBadgeEmpty
              : isLowStock
              ? styles.stockBadgeLow
              : styles.stockBadgeOk,
          ]}
        >
          <Text
            style={[
              styles.stockText,
              isOutOfStock
                ? styles.stockTextEmpty
                : isLowStock
                ? styles.stockTextLow
                : styles.stockTextOk,
            ]}
          >
            {isOutOfStock ? 'Agotado' : `Stock: ${availableStock}`}
          </Text>
        </View>
      </View>

      <View style={styles.body}>
        <Text style={styles.categoryLabel} numberOfLines={1}>
          {product.categoria}
        </Text>
        <Text style={styles.name} numberOfLines={2}>
          {product.nombre}
        </Text>
      </View>

      <View style={styles.footer}>
        <View>
          <Text style={styles.price}>{formatCurrency(product.precio)}</Text>
          {qtyInCart > 0 && (
            <Text style={styles.inCartLabel}>En ticket: {qtyInCart}</Text>
          )}
        </View>

        <TouchableOpacity
          activeOpacity={0.85}
          disabled={isOutOfStock}
          onPress={(e) => {
            e?.stopPropagation?.();
            if (!isOutOfStock) onAdd(product);
          }}
          style={styles.addBtnWrap}
          accessibilityLabel={`Agregar ${product.nombre}`}
        >
          <LinearGradient
            colors={
              isOutOfStock ? ['#332D4B', '#28233C'] : POS_THEME.orangeGradient
            }
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.addBtn}
          >
            <Ionicons
              name="add"
              size={22}
              color={isOutOfStock ? POS_THEME.textMuted : POS_THEME.darkText}
            />
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: POS_THEME.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: POS_THEME.border,
    padding: 12,
    justifyContent: 'space-between',
    minHeight: 158,
    ...(Platform.OS === 'web'
      ? {
          cursor: 'pointer',
          boxShadow: '0 6px 18px rgba(0, 0, 0, 0.28)',
        }
      : {
          elevation: 3,
        }),
  },
  cardSelected: {
    borderColor: 'rgba(255, 149, 0, 0.65)',
    backgroundColor: POS_THEME.surfaceElevated,
  },
  cardDisabled: {
    opacity: 0.55,
    ...(Platform.OS === 'web' ? { cursor: 'not-allowed' } : {}),
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  iconBox: {
    width: 46,
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  thumb: {
    width: 46,
    height: 46,
    resizeMode: 'cover',
  },
  stockBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
  },
  stockBadgeOk: {
    backgroundColor: 'rgba(34, 197, 94, 0.12)',
    borderColor: 'rgba(34, 197, 94, 0.35)',
  },
  stockBadgeLow: {
    backgroundColor: 'rgba(245, 158, 11, 0.14)',
    borderColor: 'rgba(245, 158, 11, 0.45)',
  },
  stockBadgeEmpty: {
    backgroundColor: 'rgba(239, 68, 68, 0.14)',
    borderColor: 'rgba(239, 68, 68, 0.45)',
  },
  stockText: { fontSize: 11, fontWeight: '700' },
  stockTextOk: { color: '#4ADE80' },
  stockTextLow: { color: '#FBBF24' },
  stockTextEmpty: { color: '#F87171' },
  body: { flex: 1, marginBottom: 10 },
  categoryLabel: {
    fontSize: 10.5,
    color: POS_THEME.textSecondary,
    fontWeight: '600',
    marginBottom: 3,
  },
  name: {
    fontSize: 13.5,
    fontWeight: '700',
    color: POS_THEME.textPrimary,
    lineHeight: 18,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 8,
  },
  price: {
    fontSize: 17,
    fontWeight: '900',
    color: POS_THEME.yellow,
  },
  inCartLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: POS_THEME.orangeStart,
    marginTop: 1,
  },
  addBtnWrap: { borderRadius: 10, overflow: 'hidden' },
  addBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
