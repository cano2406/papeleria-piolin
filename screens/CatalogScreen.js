import React, { useState, useMemo, useContext, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  Modal,
  ActivityIndicator,
  StyleSheet,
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

const API_URL = 'https://papeleria-piolin-production.up.railway.app';

const webNoOutline =
  Platform.OS === 'web'
    ? { outlineStyle: 'none', outlineWidth: 0, boxShadow: 'none' }
    : {};

export default function CatalogScreen({ navigation, route }) {
  const { usuario: contextUsuario, setUsuario } = useContext(UserContext);
  const {
    products,
    categories,
    loadingProducts,
    productsError,
    refreshProducts,
    deleteProduct,
  } = useStore();
  const { width } = useWindowDimensions();

  const usuario = route?.params?.usuario || contextUsuario || global.currentUser || {
    nombre: 'Saydi',
    rol: 'administrador',
  };

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [gridWidth, setGridWidth] = useState(0);
  const [productToDelete, setProductToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useFocusEffect(
    useCallback(() => {
      refreshProducts();
    }, [refreshProducts])
  );

  const filterLabels = useMemo(
    () => ['Todos', ...categories.map((c) => c.nombre)],
    [categories]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCat =
        selectedCategory === 'Todos' ||
        p.categoria.toLowerCase() === selectedCategory.toLowerCase();
      const matchesQuery =
        !q ||
        p.nombre.toLowerCase().includes(q) ||
        p.categoria.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [products, searchQuery, selectedCategory]);

  const numColumns = gridWidth >= 1020 ? 3 : gridWidth >= 640 ? 2 : 1;
  const gap = 12;
  const cardWidth =
    gridWidth > 0
      ? Math.floor((gridWidth - gap * (numColumns - 1)) / numColumns)
      : undefined;

  const handleConfirmDelete = async () => {
    if (!productToDelete) return;
    try {
      setDeleting(true);
      await deleteProduct(productToDelete.id);
      setProductToDelete(null);
    } catch (error) {
      console.log('Error al eliminar producto:', error);
    } finally {
      setDeleting(false);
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
          sectionLabel="Productos"
          onOpenDrawer={() => navigation?.openDrawer?.()}
          onLogout={handleLogout}
        />

        <View style={styles.content} data-api={API_URL}>
          {/* Barra superior: buscador + botón Nuevo Producto */}
          <View style={[styles.topControls, width < 700 && styles.topControlsCol]}>
            <View style={styles.searchBox}>
              <Ionicons
                name="search"
                size={20}
                color={POS_THEME.orangeEnd}
                style={{ marginRight: 10 }}
              />
              <TextInput
                style={[styles.searchInput, webNoOutline]}
                placeholder="Buscar producto por nombre..."
                placeholderTextColor={POS_THEME.inputPlaceholder}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                  <Ionicons name="close-circle" size={20} color="#64748B" />
                </TouchableOpacity>
              )}
            </View>

            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => navigation.navigate('ProductForm', { usuario })}
              style={styles.newBtnWrap}
            >
              <LinearGradient
                colors={POS_THEME.orangeGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.newBtn}
              >
                <Ionicons name="add-circle" size={20} color={POS_THEME.darkText} />
                <Text style={styles.newBtnText}>Nuevo Producto</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {/* Filtros de categoría */}
          <View style={styles.filtersWrap}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filtersRow}
            >
              {filterLabels.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <TouchableOpacity
                    key={cat}
                    onPress={() => setSelectedCategory(cat)}
                    activeOpacity={0.85}
                  >
                    {active ? (
                      <LinearGradient
                        colors={POS_THEME.orangeGradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.chipActive}
                      >
                        <Text style={styles.chipTextActive}>{cat}</Text>
                      </LinearGradient>
                    ) : (
                      <View style={styles.chip}>
                        <Text style={styles.chipText}>{cat}</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          <View style={styles.countRow}>
            <Text style={styles.countLabel}>
              Mostrando <Text style={styles.highlight}>{filteredProducts.length}</Text>{' '}
              productos en MySQL
            </Text>
            <TouchableOpacity onPress={refreshProducts} style={styles.refreshBtn}>
              <Ionicons name="refresh" size={16} color={POS_THEME.yellow} />
              <Text style={styles.refreshText}>Actualizar</Text>
            </TouchableOpacity>
          </View>

          {/* Lista / Grid de Productos */}
          <ScrollView
            style={styles.listScroll}
            contentContainerStyle={styles.listContent}
            onLayout={(e) => setGridWidth(e.nativeEvent.layout.width - 4)}
            showsVerticalScrollIndicator={true}
          >
            {loadingProducts && products.length === 0 ? (
              <View style={styles.emptyBox}>
                <ActivityIndicator size="large" color={POS_THEME.orangeStart} />
                <Text style={styles.emptySub}>Cargando productos desde MySQL...</Text>
              </View>
            ) : productsError ? (
              <View style={styles.emptyBox}>
                <Ionicons name="cloud-offline-outline" size={42} color="#F87171" />
                <Text style={styles.emptyTitle}>Sin conexión con MySQL / api.py</Text>
                <Text style={styles.emptySub}>{productsError}</Text>
                <TouchableOpacity onPress={refreshProducts} style={styles.retryBtn}>
                  <Text style={styles.retryText}>Reintentar</Text>
                </TouchableOpacity>
              </View>
            ) : filteredProducts.length === 0 ? (
              <View style={styles.emptyBox}>
                <Ionicons name="cube-outline" size={42} color={POS_THEME.textMuted} />
                <Text style={styles.emptyTitle}>No hay productos</Text>
                <Text style={styles.emptySub}>
                  Prueba otra búsqueda o crea un nuevo producto.
                </Text>
              </View>
            ) : (
              <View style={[styles.grid, { gap }]}>
                {filteredProducts.map((product) => {
                  const isEmpty = product.stock <= 0;
                  const isLow =
                    product.stock > 0 && product.stock <= (product.stock_minimo || 5);
                  const accent = product.color || POS_THEME.orangeStart;

                  return (
                    <TouchableOpacity
                      key={String(product.id)}
                      activeOpacity={0.9}
                      onPress={() =>
                        navigation.navigate('ProductDetail', { producto: product, usuario })
                      }
                      style={[styles.card, cardWidth ? { width: cardWidth } : null]}
                    >
                      <View style={styles.cardHeader}>
                        <View
                          style={[
                            styles.iconBox,
                            {
                              backgroundColor: `${accent}20`,
                              borderColor: `${accent}44`,
                            },
                          ]}
                        >
                          {product.imagen ? (
                            <Image
                              source={{ uri: product.imagen }}
                              style={styles.productThumb}
                            />
                          ) : (
                            <Ionicons
                              name={product.icon || 'cube-outline'}
                              size={24}
                              color={accent}
                            />
                          )}
                        </View>

                        <View style={styles.cardInfo}>
                          <Text style={styles.cardName} numberOfLines={2}>
                            {product.nombre}
                          </Text>
                          <Text style={styles.cardMeta} numberOfLines={1}>
                            {product.categoria}
                          </Text>
                        </View>
                      </View>

                      <View style={styles.cardMetrics}>
                        <Text style={styles.cardPrice}>
                          {formatCurrency(product.precio)}
                        </Text>

                        <View
                          style={[
                            styles.stockPill,
                            isEmpty
                              ? styles.stockEmpty
                              : isLow
                              ? styles.stockLow
                              : styles.stockOk,
                          ]}
                        >
                          <Text
                            style={[
                              styles.stockText,
                              isEmpty
                                ? styles.stockTextEmpty
                                : isLow
                                ? styles.stockTextLow
                                : styles.stockTextOk,
                            ]}
                          >
                            {isEmpty ? 'Agotado (0)' : `Stock: ${product.stock}`}
                          </Text>
                        </View>
                      </View>

                      <View style={styles.cardActions}>
                        <TouchableOpacity
                          onPress={(e) => {
                            e?.stopPropagation?.();
                            navigation.navigate('ProductForm', {
                              producto: product,
                              usuario,
                            });
                          }}
                          style={styles.editBtn}
                          activeOpacity={0.85}
                        >
                          <Ionicons
                            name="create-outline"
                            size={16}
                            color={POS_THEME.yellow}
                          />
                          <Text style={styles.editBtnText}>Editar</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          onPress={(e) => {
                            e?.stopPropagation?.();
                            setProductToDelete(product);
                          }}
                          style={styles.deleteBtn}
                          activeOpacity={0.85}
                        >
                          <Ionicons name="trash-outline" size={16} color="#FCA5A5" />
                          <Text style={styles.deleteBtnText}>Eliminar</Text>
                        </TouchableOpacity>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </ScrollView>
        </View>
      </SafeAreaView>

      {/* Modal Confirmar Eliminación */}
      <Modal
        visible={Boolean(productToDelete)}
        transparent
        animationType="fade"
        onRequestClose={() => setProductToDelete(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { maxWidth: 400 }]}>
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleGroup}>
                <View style={styles.dangerIconBox}>
                  <Ionicons name="trash" size={18} color="#F87171" />
                </View>
                <Text style={styles.modalTitle}>Eliminar Producto</Text>
              </View>
            </View>
            <Text style={styles.confirmText}>
              ¿Seguro que deseas eliminar{' '}
              <Text style={styles.highlight}>{productToDelete?.nombre}</Text> del
              catálogo? Esta acción también lo quitará del Punto de Venta.
            </Text>
            <View style={styles.modalFooter}>
              <TouchableOpacity
                onPress={() => setProductToDelete(null)}
                style={styles.cancelBtn}
                disabled={deleting}
              >
                <Text style={styles.cancelBtnText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleConfirmDelete}
                style={styles.confirmDeleteBtn}
                disabled={deleting}
              >
                <Text style={styles.confirmDeleteText}>
                  {deleting ? 'Eliminando...' : 'Sí, Eliminar'}
                </Text>
              </TouchableOpacity>
            </View>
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
    maxWidth: 1260,
    alignSelf: 'center',
    padding: 18,
    gap: 12,
  },
  topControls: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  topControlsCol: { flexDirection: 'column', alignItems: 'stretch' },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: POS_THEME.inputBg,
    borderRadius: 12,
    height: 48,
    paddingHorizontal: 14,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: POS_THEME.inputText,
    backgroundColor: 'transparent',
    borderWidth: 0,
  },
  newBtnWrap: {
    borderRadius: 12,
    overflow: 'hidden',
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } : {}),
  },
  newBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 48,
    paddingHorizontal: 20,
    borderRadius: 12,
  },
  newBtnText: { color: POS_THEME.darkText, fontSize: 14.5, fontWeight: '900' },
  filtersWrap: { marginBottom: 2 },
  filtersRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  chip: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: POS_THEME.surface,
    borderWidth: 1,
    borderColor: POS_THEME.border,
  },
  chipActive: { paddingHorizontal: 15, paddingVertical: 8, borderRadius: 10 },
  chipText: { color: POS_THEME.textSecondary, fontSize: 13, fontWeight: '600' },
  chipTextActive: { color: POS_THEME.darkText, fontSize: 13, fontWeight: '800' },
  countRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  countLabel: { color: POS_THEME.textSecondary, fontSize: 13, fontWeight: '600' },
  highlight: { color: POS_THEME.yellow, fontWeight: '800' },
  refreshBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: POS_THEME.surface,
    borderWidth: 1,
    borderColor: POS_THEME.borderAccent,
  },
  refreshText: { color: POS_THEME.textPrimary, fontSize: 12, fontWeight: '700' },
  listScroll: { flex: 1, minHeight: 0 },
  listContent: { paddingBottom: 24 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  card: {
    backgroundColor: POS_THEME.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: POS_THEME.border,
    padding: 14,
    gap: 12,
    justifyContent: 'space-between',
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } : {}),
  },
  cardHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  iconBox: {
    width: 50,
    height: 50,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  productThumb: { width: '100%', height: '100%', resizeMode: 'cover' },
  cardInfo: { flex: 1 },
  cardName: {
    color: POS_THEME.textPrimary,
    fontSize: 14.5,
    fontWeight: '700',
    lineHeight: 19,
  },
  cardMeta: { color: POS_THEME.textSecondary, fontSize: 12, marginTop: 3 },
  cardMetrics: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardPrice: { color: POS_THEME.yellow, fontSize: 19, fontWeight: '900' },
  stockPill: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 8, borderWidth: 1 },
  stockOk: { backgroundColor: 'rgba(34, 197, 94, 0.12)', borderColor: 'rgba(34, 197, 94, 0.35)' },
  stockLow: { backgroundColor: 'rgba(245, 158, 11, 0.14)', borderColor: 'rgba(245, 158, 11, 0.45)' },
  stockEmpty: { backgroundColor: 'rgba(239, 68, 68, 0.14)', borderColor: 'rgba(239, 68, 68, 0.45)' },
  stockText: { fontSize: 11.5, fontWeight: '700' },
  stockTextOk: { color: '#4ADE80' },
  stockTextLow: { color: '#FBBF24' },
  stockTextEmpty: { color: '#F87171' },
  cardActions: { flexDirection: 'row', gap: 8 },
  editBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 149, 0, 0.12)',
    borderWidth: 1,
    borderColor: POS_THEME.borderAccent,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } : {}),
  },
  editBtnText: { color: POS_THEME.textPrimary, fontSize: 12.5, fontWeight: '700' },
  deleteBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.35)',
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } : {}),
  },
  deleteBtnText: { color: '#FCA5A5', fontSize: 12.5, fontWeight: '700' },
  emptyBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 56,
    paddingHorizontal: 20,
    gap: 10,
  },
  emptyTitle: { color: POS_THEME.textPrimary, fontSize: 16, fontWeight: '700' },
  emptySub: { color: POS_THEME.textSecondary, fontSize: 13, textAlign: 'center' },
  retryBtn: {
    backgroundColor: POS_THEME.orangeStart,
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 10,
  },
  retryText: { color: POS_THEME.darkText, fontWeight: '800', fontSize: 13 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(6, 4, 14, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: POS_THEME.bgSecondary,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: POS_THEME.borderAccent,
    padding: 20,
    gap: 14,
  },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  modalTitleGroup: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dangerIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: 'rgba(239, 68, 68, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: { color: POS_THEME.textPrimary, fontSize: 17, fontWeight: '800' },
  confirmText: { color: POS_THEME.textSecondary, fontSize: 14, lineHeight: 20 },
  modalFooter: { flexDirection: 'row', gap: 10, marginTop: 4 },
  cancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: POS_THEME.surface,
    borderWidth: 1,
    borderColor: POS_THEME.border,
    alignItems: 'center',
  },
  cancelBtnText: { color: POS_THEME.textSecondary, fontSize: 14, fontWeight: '700' },
  confirmDeleteBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#DC2626',
    alignItems: 'center',
  },
  confirmDeleteText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
});
