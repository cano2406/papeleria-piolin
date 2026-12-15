import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Modal, ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const HISTORIAL = [
  { id: '1', nombre: 'Cuadernos', detalle: '$100 / 2 piezas', fecha: 'hoy, 12:20 PM', tipo: 'Compras', icon: 'book-outline', color: '#3B82F6', folio: 'MOV-8841', usuario: 'Edgardo Santos', comentario: 'Compra surtida a proveedor local' },
  { id: '2', nombre: 'Plumas', detalle: '$12 / 1 pieza', fecha: 'hoy, 12:30 PM', tipo: 'Compras', icon: 'create-outline', color: '#3B82F6', folio: 'MOV-8842', usuario: 'Edgardo Santos', comentario: 'Reposición de stock escolar' },
  { id: '3', nombre: 'Lápiz #2', detalle: '$40 / 5 piezas', fecha: 'ayer, 04:15 PM', tipo: 'Ventas', icon: 'pencil-outline', color: '#F59E0B', folio: 'MOV-8835', usuario: 'Edgardo Santos', comentario: 'Venta mostrador' },
  { id: '4', nombre: 'Cuaderno Profesional', detalle: '$70 / 2 piezas', fecha: 'ayer, 11:00 AM', tipo: 'Ventas', icon: 'book-outline', color: '#10B981', folio: 'MOV-8830', usuario: 'Edgardo Santos', comentario: 'Venta especial' },
];

export default function HistoryScreen({ navigation }) {
  const [tabActiva, setTabActiva] = useState('Compras');
  const [movimientoSeleccionado, setMovimientoSeleccionado] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  const movimientosFiltrados = HISTORIAL.filter(item => item.tipo === tabActiva);

  const abrirDetalle = (item) => {
    setMovimientoSeleccionado(item);
    setModalVisible(true);
  };

  const renderMovimiento = ({ item }) => (
    <TouchableOpacity style={styles.card} onPress={() => abrirDetalle(item)}>
      <View style={[styles.iconBox, { backgroundColor: item.color + '15' }]}>
        <Ionicons name={item.icon} size={28} color={item.color} />
      </View>
      <View style={styles.infoBox}>
        <Text style={styles.itemTitle}>{item.nombre}</Text>
        <Text style={styles.itemDetail}>{item.detalle}</Text>
        <Text style={styles.itemDate}>{item.fecha}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* HEADER UNIFICADO CON MENÚ LATERAL Y LOGO CENTRADO */}
      <View style={styles.headerContainer}>
        <TouchableOpacity onPress={() => navigation.openDrawer()} style={styles.menuButton}>
          <Ionicons name="menu" size={30} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={styles.headerLogoContainer}>
          <Text style={styles.headerTitle}>
            Historial de Movimientos
          </Text>
        </View>
      </View>

      <View style={styles.bodyWrapper}>
        <View style={styles.innerContent}>

          {/* Pestañas Compras / Ventas */}
          <View style={styles.tabsRow}>
            <TouchableOpacity
              style={[styles.tabButton, tabActiva === 'Compras' && styles.tabButtonActive]}
              onPress={() => setTabActiva('Compras')}
            >
              <Text style={[styles.tabText, tabActiva === 'Compras' && styles.tabTextActive]}>
                Compras
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tabButton, tabActiva === 'Ventas' && styles.tabButtonActive]}
              onPress={() => setTabActiva('Ventas')}
            >
              <Text style={[styles.tabText, tabActiva === 'Ventas' && styles.tabTextActive]}>
                Ventas
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.sectionTitle}>Movimientos</Text>

          <FlatList
            data={movimientosFiltrados}
            keyExtractor={(item) => item.id}
            renderItem={renderMovimiento}
            showsVerticalScrollIndicator={false}
            style={{ flex: 1 }}
            contentContainerStyle={{ paddingBottom: 30 }}
          />
        </View>
      </View>

      {/* MODAL DE DETALLE */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Detalle del Movimiento</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={22} color="#64748B" />
              </TouchableOpacity>
            </View>

            {movimientoSeleccionado && (
              <View>
                <View style={styles.modalProductHeader}>
                  <View style={[styles.modalIconBox, { backgroundColor: movimientoSeleccionado.color + '15' }]}>
                    <Ionicons name={movimientoSeleccionado.icon} size={32} color={movimientoSeleccionado.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.modalProductName}>{movimientoSeleccionado.nombre}</Text>
                    <Text style={styles.modalProductFolio}>Folio: {movimientoSeleccionado.folio}</Text>
                  </View>
                </View>

                <View style={styles.modalRow}>
                  <Text style={styles.modalLabel}>Tipo de Operación:</Text>
                  <Text style={styles.modalValue}>{movimientoSeleccionado.tipo}</Text>
                </View>
                <View style={styles.modalRow}>
                  <Text style={styles.modalLabel}>Cantidad / Monto:</Text>
                  <Text style={styles.modalValue}>{movimientoSeleccionado.detalle}</Text>
                </View>
                <View style={styles.modalRow}>
                  <Text style={styles.modalLabel}>Fecha y Hora:</Text>
                  <Text style={styles.modalValue}>{movimientoSeleccionado.fecha}</Text>
                </View>
                <View style={styles.modalRow}>
                  <Text style={styles.modalLabel}>Registrado por:</Text>
                  <Text style={styles.modalValue}>{movimientoSeleccionado.usuario}</Text>
                </View>

                <View style={styles.modalCommentBox}>
                  <Text style={styles.modalLabel}>Comentario:</Text>
                  <Text style={styles.modalCommentText}>{movimientoSeleccionado.comentario}</Text>
                </View>
              </View>
            )}

            <TouchableOpacity style={styles.modalCloseBtn} onPress={() => setModalVisible(false)}>
              <LinearGradient
                colors={['#FFB800', '#FF5500']}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={styles.gradientButton}
              >
                <Text style={styles.modalCloseText}>Entendido</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#120524' },

  // HEADER UNIFICADO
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
  },
  innerContent: {
    flex: 1,
    width: '100%',
    maxWidth: 800,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
  },

  // PESTAÑAS
  tabsRow: {
    flexDirection: 'row',
    borderBottomWidth: 1.5,
    borderBottomColor: '#F1F5F9',
    paddingTop: 8,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  tabButtonActive: { borderBottomColor: '#2563EB' },
  tabText: { fontSize: 15, fontWeight: '700', color: '#818CF8' },
  tabTextActive: { color: '#2563EB', fontWeight: '800' },

  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#1A0B2E',
    textAlign: 'center',
    marginVertical: 16,
  },

  // TARJETAS CON BORDE NARANJA
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#FF9500',
    elevation: 3,
    shadowColor: '#FF9500',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  iconBox: {
    width: 54,
    height: 54,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  infoBox: { flex: 1 },
  itemTitle: { fontSize: 15, fontWeight: '800', color: '#1A0B2E', marginBottom: 2 },
  itemDetail: { fontSize: 13, fontWeight: '600', color: '#4338CA', marginBottom: 2 },
  itemDate: { fontSize: 12, fontWeight: '500', color: '#6366F1' },

  // MODAL
  modalOverlay: { flex: 1, backgroundColor: 'rgba(18, 5, 36, 0.7)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalContent: { backgroundColor: '#FFFFFF', borderRadius: 20, width: '100%', maxWidth: 360, padding: 20, elevation: 5 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, borderBottomWidth: 1, borderBottomColor: '#F1F5F9', paddingBottom: 10 },
  modalTitle: { fontSize: 16, fontWeight: '800', color: '#1A0B2E' },
  modalProductHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, backgroundColor: '#F8FAFC', padding: 10, borderRadius: 12 },
  modalIconBox: { width: 48, height: 48, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  modalProductName: { fontSize: 15, fontWeight: '800', color: '#1A0B2E' },
  modalProductFolio: { fontSize: 12, fontWeight: '600', color: '#64748B' },
  modalRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#F8FAFC' },
  modalLabel: { fontSize: 13, fontWeight: '700', color: '#64748B' },
  modalValue: { fontSize: 13, fontWeight: '800', color: '#1A0B2E' },
  modalCommentBox: { marginTop: 10, backgroundColor: '#F8FAFC', padding: 10, borderRadius: 10, marginBottom: 20 },
  modalCommentText: { fontSize: 12, fontWeight: '600', color: '#334155', marginTop: 4 },
  modalCloseBtn: { borderRadius: 12, overflow: 'hidden' },
  gradientButton: { paddingVertical: 12, alignItems: 'center', justifyContent: 'center' },
  modalCloseText: { color: '#1A0B2E', fontSize: 14, fontWeight: '900' },
});