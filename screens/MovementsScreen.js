import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  ScrollView, KeyboardAvoidingView, Platform, ActivityIndicator,
  FlatList, Modal
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const API_URL = 'https://papeleria-piolin-production.up.railway.app';

export default function MovementsScreen({ route, navigation }) {
  const params = route?.params || {};

  // Estado del producto seleccionado
  const [productoSeleccionado, setProductoSeleccionado] = useState(params.producto || null);
  const [stockActual, setStockActual] = useState(Number(params.producto?.stock || 0));
  const [tipo, setTipo] = useState('salida');
  const [cantidad, setCantidad] = useState(Number(params.cantidad || 1));
  const [comentario, setComentario] = useState('');
  const [guardando, setGuardando] = useState(false);

  // Estado para el buscador de productos
  const [productos, setProductos] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [modalBusquedaVisible, setModalBusquedaVisible] = useState(false);
  const [cargandoProductos, setCargandoProductos] = useState(false);

  // Cargar productos para el buscador
  useEffect(() => {
    if (modalBusquedaVisible) {
      cargarProductos();
    }
  }, [modalBusquedaVisible]);

  const cargarProductos = async () => {
    try {
      setCargandoProductos(true);
      const response = await fetch(`${API_URL}/productos`);
      const data = await response.json();
      setProductos(Array.isArray(data) ? data : []);
    } catch (error) {
      console.log('Error al cargar productos:', error);
    } finally {
      setCargandoProductos(false);
    }
  };

  const seleccionarProducto = (prod) => {
    setProductoSeleccionado(prod);
    setStockActual(Number(prod.stock || 0));
    setModalBusquedaVisible(false);
    setBusqueda('');
  };

  const productosFiltrados = productos.filter(p =>
    p.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  const stockMinimo = Number(productoSeleccionado?.stock_minimo ?? 5);
  const excedeStock = tipo === 'salida' && cantidad > stockActual;
  const stockFinal = tipo === 'entrada' ? stockActual + cantidad : Math.max(0, stockActual - cantidad);
  const quedaraBajoMinimo = stockFinal <= stockMinimo;

  const handleRegistrarMovimiento = async () => {
    if (!productoSeleccionado) {
      alert('Por favor selecciona un producto.');
      return;
    }
    if (cantidad <= 0) {
      alert('La cantidad debe ser mayor a 0.');
      return;
    }
    if (excedeStock) {
      alert(`No hay suficiente stock. Stock actual: ${stockActual}`);
      return;
    }

    try {
      setGuardando(true);
      const response = await fetch(`${API_URL}/movimientos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_producto: productoSeleccionado.id,
          tipo,
          cantidad,
          motivo: comentario.trim(),
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        const nuevoStock = data.stock_nuevo ?? stockFinal;
        setStockActual(nuevoStock);
        const msgAlerta = data.alerta_activa
          ? '\n⚠️ Se generó/actualizó una alerta de stock bajo.'
          : '';
        alert(`${data.mensaje || `Movimiento registrado. Nuevo stock: ${nuevoStock}`}${msgAlerta}`);
        navigation.navigate('Catalog');
      } else {
        alert(data.mensaje || 'No se pudo registrar el movimiento.');
      }
    } catch (error) {
      console.log('Error al registrar movimiento:', error);
      alert('No se pudo conectar con el servidor. Verifica que api.py esté corriendo.');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* HEADER CON MENÚ LATERAL Y TÍTULO CENTRADO */}
      <View style={styles.headerContainer}>
        <TouchableOpacity onPress={() => navigation.openDrawer()} style={styles.menuButton}>
          <Ionicons name="menu" size={30} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={styles.headerLogoContainer}>
          <Text style={styles.headerTitle}>Registrar Movimiento</Text>
        </View>
      </View>

      <View style={styles.bodyWrapper}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1, width: '100%' }}>
          <ScrollView
            style={styles.content}
            contentContainerStyle={{ alignItems: 'center', paddingBottom: 40 }}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.innerContent}>

              {/* BUSCADOR DE PRODUCTO */}
              <Text style={styles.label}>Selecciona el producto:</Text>
              <TouchableOpacity
                style={styles.searchProductButton}
                onPress={() => setModalBusquedaVisible(true)}
              >
                <Ionicons name="search" size={20} color="#FF6B00" style={{ marginRight: 8 }} />
                <Text style={productoSeleccionado ? styles.searchProductText : styles.searchProductPlaceholder}>
                  {productoSeleccionado ? productoSeleccionado.nombre : 'Buscar y seleccionar producto...'}
                </Text>
                <Ionicons name="chevron-down" size={20} color="#94A3B8" />
              </TouchableOpacity>

              {/* Tarjeta del producto seleccionado */}
              {productoSeleccionado ? (
                <View style={styles.productSummaryCard}>
                  <View style={[styles.iconBox, { backgroundColor: (productoSeleccionado.color || '#3B82F6') + '15' }]}>
                    <Ionicons name={productoSeleccionado.icon || 'cube-outline'} size={28} color={productoSeleccionado.color || '#3B82F6'} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.productName}>{productoSeleccionado.nombre}</Text>
                    <View style={styles.stockPill}>
                      <Text style={styles.stockPillText}>Stock Actual: {stockActual}</Text>
                    </View>
                  </View>
                </View>
              ) : (
                <View style={styles.emptyProductBox}>
                  <Ionicons name="cube-outline" size={40} color="#CBD5E1" />
                  <Text style={styles.emptyProductText}>Ningún producto seleccionado</Text>
                </View>
              )}

              {/* Tipo de Movimiento */}
              <Text style={styles.label}>Tipo de Movimiento:</Text>
              <View style={styles.typeRow}>
                <TouchableOpacity
                  style={[styles.typeBtn, tipo === 'entrada' && styles.typeBtnEntradaActive]}
                  onPress={() => setTipo('entrada')}
                >
                  <Text style={[styles.typeBtnText, tipo === 'entrada' && styles.typeBtnTextActive]}>
                    Entrada
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.typeBtn, tipo === 'salida' && styles.typeBtnSalidaActive]}
                  onPress={() => setTipo('salida')}
                >
                  <Text style={[styles.typeBtnText, tipo === 'salida' && styles.typeBtnTextActive]}>
                    Salida
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Cantidad */}
              <View style={styles.qtyHeaderRow}>
                <Text style={styles.label}>Cantidad:</Text>
                <Text style={styles.stockFinalLabel}>Stock final: {stockFinal}</Text>
              </View>

              <View style={styles.qtyBox}>
                <TouchableOpacity
                  style={styles.qtyBtn}
                  onPress={() => setCantidad((c) => Math.max(1, c - 1))}
                >
                  <Text style={styles.qtyBtnText}>−</Text>
                </TouchableOpacity>
                <Text style={styles.qtyValue}>{cantidad}</Text>
                <TouchableOpacity
                  style={styles.qtyBtn}
                  onPress={() => setCantidad((c) => c + 1)}
                >
                  <Text style={styles.qtyBtnText}>+</Text>
                </TouchableOpacity>
              </View>

              {/* Comentario */}
              <Text style={styles.label}>Comentario (opcional):</Text>
              <TextInput
                style={styles.commentInput}
                placeholder={tipo === 'entrada' ? 'Ej. Compra a proveedor' : 'Ej. Venta en mostrador'}
                placeholderTextColor="#94A3B8"
                value={comentario}
                onChangeText={setComentario}
                multiline
              />

              {/* Alerta de stock insuficiente */}
              {excedeStock && (
                <View style={styles.warningBannerDanger}>
                  <Ionicons name="alert-circle" size={18} color="#DC2626" />
                  <Text style={styles.warningTextDanger}>
                    La salida ({cantidad}) supera el stock actual ({stockActual}). Ajusta la cantidad para continuar.
                  </Text>
                </View>
              )}

              {/* Alerta de stock bajo */}
              {!excedeStock && quedaraBajoMinimo && (
                <View style={styles.warningBannerAmber}>
                  <Ionicons name="warning" size={18} color="#D97706" />
                  <Text style={styles.warningTextAmber}>
                    ¡Alerta de stock bajo! El stock final ({stockFinal}) quedará igual o menor al mínimo ({stockMinimo}).
                  </Text>
                </View>
              )}

              {/* Botón Registrar */}
              <TouchableOpacity
                style={[styles.submitBtn, (!productoSeleccionado || excedeStock) && { opacity: 0.6 }]}
                onPress={handleRegistrarMovimiento}
                disabled={guardando || !productoSeleccionado || excedeStock}
              >
                <LinearGradient
                  colors={['#FFB800', '#FF5500']}
                  start={{ x: 0.5, y: 0 }}
                  end={{ x: 0.5, y: 1 }}
                  style={styles.gradientBtn}
                >
                  {guardando ? (
                    <ActivityIndicator color="#1A0B2E" />
                  ) : (
                    <Text style={styles.submitBtnText}>Registrar Movimiento</Text>
                  )}
                </LinearGradient>
              </TouchableOpacity>

            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>

      {/* MODAL DEL BUSCADOR */}
      <Modal visible={modalBusquedaVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Buscar Producto</Text>
              <TouchableOpacity onPress={() => setModalBusquedaVisible(false)}>
                <Ionicons name="close" size={24} color="#64748B" />
              </TouchableOpacity>
            </View>

            <View style={styles.modalSearchBar}>
              <Ionicons name="search" size={20} color="#94A3B8" style={{ marginRight: 8 }} />
              <TextInput
                style={styles.modalSearchInput}
                placeholder="Escribe el nombre del producto..."
                placeholderTextColor="#94A3B8"
                value={busqueda}
                onChangeText={setBusqueda}
                autoFocus
              />
            </View>

            {cargandoProductos ? (
              <ActivityIndicator size="large" color="#FF5500" style={{ marginTop: 20 }} />
            ) : (
              <FlatList
                data={productosFiltrados}
                keyExtractor={(item) => String(item.id)}
                renderItem={({ item }) => (
                  <TouchableOpacity style={styles.productoItem} onPress={() => seleccionarProducto(item)}>
                    <View style={[styles.productoIcon, { backgroundColor: (item.color || '#3B82F6') + '15' }]}>
                      <Ionicons name={item.icon || 'cube-outline'} size={20} color={item.color || '#3B82F6'} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.productoNombre}>{item.nombre}</Text>
                      <Text style={styles.productoStock}>Stock: {item.stock}</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
                  </TouchableOpacity>
                )}
                contentContainerStyle={{ paddingHorizontal: 4, paddingBottom: 20 }}
                ListEmptyComponent={<Text style={styles.emptyText}>No se encontraron productos.</Text>}
              />
            )}
          </View>
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#120524' },

  // HEADER
  headerContainer: {
    backgroundColor: '#120524',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  menuButton: { position: 'absolute', left: 20, zIndex: 1 },
  headerLogoContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 20, fontWeight: '700', color: '#FFFFFF' },

  // BODY
  bodyWrapper: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
    alignItems: 'center',
    width: '100%',
  },
  content: { flex: 1, width: '100%' },
  innerContent: {
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 30,
  },

  // Buscador de producto
  searchProductButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#FF9500',
    paddingHorizontal: 14,
    height: 52,
    marginBottom: 16,
  },
  searchProductText: { flex: 1, fontSize: 14, fontWeight: '700', color: '#1A0B2E' },
  searchProductPlaceholder: { flex: 1, fontSize: 14, color: '#94A3B8' },

  // Tarjeta del producto
  productSummaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1.5,
    borderColor: '#FF9500',
    marginBottom: 20,
    elevation: 3,
  },
  iconBox: {
    width: 52,
    height: 52,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  productName: { fontSize: 15, fontWeight: '800', color: '#1A0B2E', marginBottom: 6 },
  stockPill: {
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    alignSelf: 'flex-start',
  },
  stockPillText: { fontSize: 12, fontWeight: '700', color: '#059669' },

  emptyProductBox: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    marginBottom: 20,
  },
  emptyProductText: { fontSize: 13, color: '#94A3B8', fontWeight: '600', marginTop: 8 },

  // Formulario
  label: { fontSize: 14, fontWeight: '800', color: '#1A0B2E', marginBottom: 8 },
  typeRow: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 4,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    marginBottom: 20,
  },
  typeBtn: { flex: 1, paddingVertical: 11, borderRadius: 10, alignItems: 'center' },
  typeBtnEntradaActive: { backgroundColor: '#FF7A00' },
  typeBtnSalidaActive: { backgroundColor: '#7C3AED' },
  typeBtnText: { fontSize: 13, fontWeight: '700', color: '#64748B' },
  typeBtnTextActive: { color: '#FFFFFF', fontWeight: '800' },

  qtyHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  stockFinalLabel: { fontSize: 12, fontWeight: '800', color: '#7C3AED' },
  qtyBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    paddingHorizontal: 18,
    height: 52,
    marginBottom: 20,
  },
  qtyBtn: { paddingHorizontal: 10 },
  qtyBtnText: { fontSize: 22, fontWeight: '700', color: '#1A0B2E' },
  qtyValue: { fontSize: 16, fontWeight: '800', color: '#1A0B2E' },

  commentInput: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    padding: 14,
    minHeight: 85,
    fontSize: 13,
    color: '#1E293B',
    textAlignVertical: 'top',
    marginBottom: 20,
  },

  // Alertas
  warningBannerAmber: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#F59E0B',
    padding: 10,
    borderRadius: 12,
    marginBottom: 16,
    gap: 8,
  },
  warningTextAmber: { flex: 1, fontSize: 12, fontWeight: '700', color: '#92400E' },
  warningBannerDanger: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#EF4444',
    padding: 10,
    borderRadius: 12,
    marginBottom: 16,
    gap: 8,
  },
  warningTextDanger: { flex: 1, fontSize: 12, fontWeight: '700', color: '#991B1B' },

  // Botón
  submitBtn: { borderRadius: 14, overflow: 'hidden', marginBottom: 30, elevation: 4 },
  gradientBtn: { paddingVertical: 15, alignItems: 'center' },
  submitBtnText: { color: '#1A0B2E', fontSize: 14, fontWeight: '900' },

  // MODAL
  modalOverlay: { flex: 1, backgroundColor: 'rgba(18, 5, 36, 0.7)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalContent: { backgroundColor: '#FFFFFF', borderRadius: 20, width: '100%', maxWidth: 500, padding: 20, maxHeight: '80%', elevation: 5 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  modalTitle: { fontSize: 18, fontWeight: '800', color: '#1A0B2E' },
  modalSearchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    paddingHorizontal: 12,
    height: 48,
    marginBottom: 16,
  },
  modalSearchInput: { flex: 1, fontSize: 14, color: '#1E293B', paddingVertical: 0, outlineStyle: 'none' },

  // TARJETAS DEL MODAL CON BORDE NARANJA
  productoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#FF9500',
    padding: 12,
    marginBottom: 10,
    elevation: 2,
    shadowColor: '#FF9500',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  productoIcon: { width: 44, height: 44, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  productoNombre: { fontSize: 14, fontWeight: '700', color: '#1A0B2E' },
  productoStock: { fontSize: 12, color: '#64748B', marginTop: 2 },
  emptyText: { textAlign: 'center', color: '#94A3B8', marginTop: 20 },
});