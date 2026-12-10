import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  TextInput, ActivityIndicator, ScrollView, Image
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';

const API_URL = 'http://localhost:5000';
const CATEGORIAS_FILTRO = ['Todos', 'Cuadernos', 'Plumas', 'Oficina', 'Juguetes', 'Otros'];

const MAPA_CATEGORIAS = {
  1: 'Cuadernos',
  2: 'Plumas',
  3: 'Oficina',
  4: 'Juguetes',
  5: 'Otros',
};

function normalizarCategoria(item) {
  if (typeof item.categoria === 'string' && item.categoria.trim() !== '') {
    const num = Number(item.categoria);
    if (!Number.isNaN(num) && MAPA_CATEGORIAS[num]) {
      return MAPA_CATEGORIAS[num];
    }
    if (item.categoria.trim().toLowerCase() === 'juegos') {
      return 'Juguetes';
    }
    return item.categoria.trim();
  }
  return MAPA_CATEGORIAS[Number(item.categoria)] || 'Otros';
}

export default function CatalogScreen({ navigation }) {
  const [productos, setProductos] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [loading, setLoading] = useState(true);

  const aplicarFiltros = useCallback((lista, texto, categoria) => {
    const t = (texto || '').trim().toLowerCase();
    const resultado = (lista || []).filter((item) => {
      const catNombre = normalizarCategoria(item).toLowerCase();
      const coincideCategoria =
        categoria === 'Todos' || catNombre === categoria.toLowerCase();
      const coincideTexto =
        !t ||
        (item.nombre || '').toLowerCase().includes(t) ||
        catNombre.includes(t) ||
        String(item.codigo || '').toLowerCase().includes(t);
      return coincideCategoria && coincideTexto;
    });
    setFilteredProducts(resultado);
  }, []);

  const cargarProductos = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/productos`);
      const data = await response.json();
      const lista = Array.isArray(data) ? data : [];
      setProductos(lista);
      aplicarFiltros(lista, searchText, selectedCategory);
    } catch (error) {
      console.log('Error al cargar productos:', error);
    } finally {
      setLoading(false);
    }
  }, [searchText, selectedCategory, aplicarFiltros]);

  useFocusEffect(
    useCallback(() => {
      cargarProductos();
    }, [cargarProductos])
  );

  const handleSearchChange = (text) => {
    setSearchText(text);
    aplicarFiltros(productos, text, selectedCategory);
  };

  const handleSelectCategory = (cat) => {
    setSelectedCategory(cat);
    aplicarFiltros(productos, searchText, cat);
  };

  const renderProducto = ({ item }) => {
    const catLabel = normalizarCategoria(item);
    return (
      <TouchableOpacity
        style={styles.productCard}
        onPress={() =>
          navigation?.navigate('ProductDetail', {
            producto: { ...item, categoria: catLabel },
          })
        }
      >
        <View style={[styles.imagePlaceholder, { backgroundColor: (item.color || '#3B82F6') + '15' }]}>
          {item.imagen ? (
            <Image source={{ uri: item.imagen }} style={styles.productThumb} />
          ) : (
            <Ionicons name={item.icon || 'cube-outline'} size={28} color={item.color || '#3B82F6'} />
          )}
        </View>
        <View style={styles.productInfo}>
          <Text style={styles.productName}>{item.nombre}</Text>
          <Text style={styles.productPrice}>{item.precio}</Text>
          <View style={styles.stockBadge}>
            <Text style={styles.stockText}>Stock: {item.stock}</Text>
          </View>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Papelería</Text>
          <Text style={styles.headerSubtitle}>Piolín</Text>
        </View>
      </View>

      <View style={styles.bodyWrapper}>
        <View style={styles.contentContainer}>

          <View style={styles.searchBar}>
            <TouchableOpacity
              onPress={() => aplicarFiltros(productos, searchText, selectedCategory)}
              style={styles.searchIconContainer}
            >
              <Ionicons name="search" size={20} color="#FF6B00" />
            </TouchableOpacity>

            <TextInput
              placeholder="Buscar productos..."
              placeholderTextColor="#94A3B8"
              style={styles.searchInput}
              value={searchText}
              onChangeText={handleSearchChange}
              onSubmitEditing={() => aplicarFiltros(productos, searchText, selectedCategory)}
              returnKeyType="search"
            />
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filtersRow}
            style={styles.filtersScroll}
          >
            {CATEGORIAS_FILTRO.map((cat) => {
              const activa = selectedCategory === cat;
              return (
                <TouchableOpacity
                  key={cat}
                  style={[styles.filterChip, activa && styles.filterChipActive]}
                  onPress={() => handleSelectCategory(cat)}
                >
                  <Text style={activa ? styles.filterChipTextActive : styles.filterChipText}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {loading ? (
            <ActivityIndicator size="large" color="#FF5500" style={{ marginTop: 30 }} />
          ) : (
            <FlatList
              data={filteredProducts}
              keyExtractor={(item, index) => (item.id ? String(item.id) : String(index))}
              renderItem={renderProducto}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 90 }}
              ListEmptyComponent={
                <Text style={styles.emptyText}>No hay productos en esta categoría.</Text>
              }
            />
          )}
        </View>
      </View>

      <TouchableOpacity
        style={styles.floatingButton}
        onPress={() => navigation?.navigate('ProductForm')}
      >
        <LinearGradient
          colors={['#FFB800', '#FF5500']}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={styles.floatingButtonGradient}
        >
          <Ionicons name="add" size={30} color="#FFFFFF" />
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#120524' },
  header: { backgroundColor: '#120524', justifyContent: 'center', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 24 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#FFFFFF', letterSpacing: 0.2 },
  headerSubtitle: { fontSize: 26, fontWeight: '900', color: '#FFE600', marginTop: -2 },
  bodyWrapper: { flex: 1, backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, overflow: 'hidden' },
  contentContainer: { flex: 1, paddingHorizontal: 16, paddingTop: 16 },
  searchBar: { backgroundColor: '#F8FAFC', borderRadius: 14, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, height: 48, marginBottom: 12, borderWidth: 1.5, borderColor: '#E2E8F0' },
  searchIconContainer: { marginRight: 8, justifyContent: 'center', alignItems: 'center' },
  searchInput: { flex: 1, fontSize: 14, fontWeight: '500', color: '#1E293B', paddingVertical: 0, borderWidth: 0, outlineStyle: 'none' },
  filtersScroll: { marginBottom: 14, minHeight: 44, maxHeight: 48 },
  filtersRow: { flexDirection: 'row', alignItems: 'center', paddingRight: 12, paddingVertical: 2, gap: 8 },
  filterChip: { backgroundColor: '#EDE9FE', paddingVertical: 7, paddingHorizontal: 14, borderRadius: 20 },
  filterChipActive: { backgroundColor: '#FF9500' },
  filterChipText: { fontSize: 12, color: '#4C1D95', fontWeight: '700' },
  filterChipTextActive: { fontSize: 12, color: '#FFFFFF', fontWeight: '800' },
  productCard: { flexDirection: 'row', backgroundColor: '#FFFFFF', borderRadius: 16, padding: 12, marginBottom: 12, alignItems: 'center', borderWidth: 1.5, borderColor: '#F1F5F9', shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 3 },
  imagePlaceholder: { width: 52, height: 52, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 14, overflow: 'hidden' },
  productThumb: { width: '100%', height: '100%', resizeMode: 'cover' },
  productInfo: { flex: 1 },
  productName: { fontSize: 14, fontWeight: '700', color: '#1A0B2E', marginBottom: 2, letterSpacing: 0.1 },
  productPrice: { fontSize: 15, fontWeight: '800', color: '#1A0B2E', marginBottom: 6, letterSpacing: 0.2 },
  stockBadge: { backgroundColor: '#FCE373', paddingVertical: 3, paddingHorizontal: 8, borderRadius: 6, alignSelf: 'flex-start' },
  stockText: { fontSize: 11, fontWeight: '700', color: '#1A0B2E' },
  emptyText: { textAlign: 'center', color: '#94A3B8', marginTop: 30, fontWeight: '600' },
  floatingButton: { position: 'absolute', bottom: 24, right: 20, borderRadius: 28, shadowColor: '#FF5500', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 6, elevation: 6 },
  floatingButtonGradient: { width: 56, height: 56, borderRadius: 28, justifyContent: 'center', alignItems: 'center' },
});