import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { POS_THEME } from '../../constants/posTheme';
import ProductCard from './ProductCard';

const webNoOutline =
  Platform.OS === 'web'
    ? { outlineStyle: 'none', outlineWidth: 0, boxShadow: 'none' }
    : {};

export default function ProductCatalog({
  products,
  categories = [],
  loading = false,
  errorMsg = '',
  onRefresh,
  searchQuery,
  onChangeSearch,
  selectedCategory,
  onSelectCategory,
  cartMap,
  onAddProduct,
}) {
  const [gridWidth, setGridWidth] = useState(0);

  const numColumns =
    gridWidth >= 940 ? 4 : gridWidth >= 600 ? 3 : gridWidth >= 360 ? 2 : 1;
  const gap = 12;
  const cardWidth =
    gridWidth > 0
      ? Math.floor((gridWidth - gap * (numColumns - 1)) / numColumns)
      : undefined;

  const filterLabels = ['Todos', ...categories.map((c) => c.nombre)];

  return (
    <View style={styles.container}>
      {/* Barra de búsqueda */}
      <View style={styles.searchRow}>
        <View style={styles.searchInputBox}>
          <Ionicons
            name="search"
            size={20}
            color={POS_THEME.orangeEnd}
            style={styles.searchIcon}
          />
          <TextInput
            style={[styles.searchInput, webNoOutline]}
            placeholder="Buscar producto por nombre..."
            placeholderTextColor={POS_THEME.inputPlaceholder}
            value={searchQuery}
            onChangeText={onChangeSearch}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              onPress={() => onChangeSearch('')}
              style={styles.clearSearchBtn}
            >
              <Ionicons name="close-circle" size={20} color="#64748B" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Chips de categoría horizontales */}
      <View style={styles.categoriesWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesRow}
        >
          {filterLabels.map((category) => {
            const active = selectedCategory === category;
            return (
              <TouchableOpacity
                key={category}
                activeOpacity={0.85}
                onPress={() => onSelectCategory(category)}
                style={styles.chipTouchable}
              >
                {active ? (
                  <LinearGradient
                    colors={POS_THEME.orangeGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.chipActive}
                  >
                    <Text style={styles.chipTextActive}>{category}</Text>
                  </LinearGradient>
                ) : (
                  <View style={styles.chip}>
                    <Text style={styles.chipText}>{category}</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Cabecera de resultados */}
      <View style={styles.resultsBar}>
        <Text style={styles.resultsTitle}>
          Catálogo de Productos{' '}
          <Text style={styles.resultsCount}>({products.length})</Text>
        </Text>
        <Text style={styles.resultsHint}>Toca un producto o "+" para agregar</Text>
      </View>

      {/* Grid con scroll independiente */}
      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={true}
        onLayout={(e) => setGridWidth(e.nativeEvent.layout.width - 4)}
      >
        {loading ? (
          <View style={styles.emptyState}>
            <ActivityIndicator size="large" color={POS_THEME.orangeStart} />
            <Text style={styles.emptySubtitle}>Cargando productos desde MySQL...</Text>
          </View>
        ) : errorMsg ? (
          <View style={styles.emptyState}>
            <Ionicons name="cloud-offline-outline" size={44} color="#F87171" />
            <Text style={styles.emptyTitle}>Sin conexión con el servidor</Text>
            <Text style={styles.emptySubtitle}>{errorMsg}</Text>
            {onRefresh && (
              <TouchableOpacity onPress={onRefresh} style={styles.retryBtn}>
                <Text style={styles.retryText}>Reintentar</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : products.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons
              name="search-outline"
              size={44}
              color={POS_THEME.textMuted}
            />
            <Text style={styles.emptyTitle}>Sin coincidencias</Text>
            <Text style={styles.emptySubtitle}>
              No se encontraron productos para "{searchQuery || selectedCategory}".
            </Text>
          </View>
        ) : (
          <View style={[styles.grid, { gap }]}>
            {products.map((product) => (
              <ProductCard
                key={String(product.id)}
                product={product}
                qtyInCart={cartMap[product.id] || 0}
                onAdd={onAddProduct}
                cardWidth={cardWidth}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: 0,
    backgroundColor: 'rgba(18, 14, 31, 0.72)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: POS_THEME.border,
    padding: 14,
  },
  searchRow: { marginBottom: 12 },
  searchInputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: POS_THEME.inputBg,
    borderRadius: 12,
    height: 48,
    paddingHorizontal: 14,
    ...(Platform.OS === 'web'
      ? { boxShadow: '0 4px 14px rgba(0, 0, 0, 0.25)' }
      : { elevation: 2 }),
  },
  searchIcon: { marginRight: 10 },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: POS_THEME.inputText,
    fontWeight: '500',
    backgroundColor: 'transparent',
    borderWidth: 0,
  },
  clearSearchBtn: { padding: 4 },
  categoriesWrapper: { marginBottom: 12 },
  categoriesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 2,
  },
  chipTouchable: { ...(Platform.OS === 'web' ? { cursor: 'pointer' } : {}) },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: POS_THEME.surface,
    borderWidth: 1,
    borderColor: POS_THEME.border,
  },
  chipActive: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 10 },
  chipText: { color: POS_THEME.textSecondary, fontSize: 13, fontWeight: '600' },
  chipTextActive: { color: POS_THEME.darkText, fontSize: 13, fontWeight: '800' },
  resultsBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    paddingHorizontal: 2,
  },
  resultsTitle: { color: POS_THEME.textPrimary, fontSize: 14, fontWeight: '700' },
  resultsCount: { color: POS_THEME.yellow, fontWeight: '800' },
  resultsHint: { color: POS_THEME.textSecondary, fontSize: 11.5 },
  scrollArea: { flex: 1, minHeight: 0 },
  scrollContent: { paddingBottom: 12, paddingRight: 2 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'stretch' },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 56,
    paddingHorizontal: 20,
    gap: 10,
  },
  emptyTitle: { color: POS_THEME.textPrimary, fontSize: 16, fontWeight: '700' },
  emptySubtitle: { color: POS_THEME.textSecondary, fontSize: 13, textAlign: 'center' },
  retryBtn: {
    backgroundColor: POS_THEME.orangeStart,
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 10,
    marginTop: 4,
  },
  retryText: { color: POS_THEME.darkText, fontWeight: '800', fontSize: 13 },
});
