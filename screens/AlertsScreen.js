import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Modal, Platform, ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';

const API_URL = 'http://localhost:5000';

const MAPA_CATEGORIAS = {
  1: 'Cuadernos',
  2: 'Plumas',
  3: 'Oficina',
  4: 'Juguetes',
  5: 'Otros',
};

function formatearCategoria(cat) {
  const num = Number(cat);
  if (!Number.isNaN(num) && MAPA_CATEGORIAS[num]) {
    return MAPA_CATEGORIAS[num];
  }
  return cat || 'Otros';
}

export default function AlertsScreen({ navigation }) {
  const [activeTab, setActiveTab] = useState('Pendientes');
  const [pendientes, setPendientes] = useState([]);
  const [resueltas, setResueltas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alertaSeleccionada, setAlertaSeleccionada] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  const webNoOutline = Platform.OS === 'web' ? {
    outlineStyle: 'none',
    outlineWidth: 0,
    boxShadow: 'none',
  } : {};

  const cargarAlertas = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/alertas`);
      const data = await response.json();
      setPendientes(Array.isArray(data?.pendientes) ? data.pendientes : []);
      setResueltas(Array.isArray(data?.resueltas) ? data.resueltas : []);
    } catch (error) {
      console.log('Error al cargar alertas:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargarAlertas();
    }, [cargarAlertas])
  );

  const datosActuales = activeTab === 'Pendientes' ? pendientes : resueltas;

  const abrirDetalle = (item) => {
    setAlertaSeleccionada(item);
    setModalVisible(true);
  };

  const handleAccionModal = () => {
    const item = alertaSeleccionada;
    setModalVisible(false);
    if (!item) return;

    if (item.estado === 'Pendiente') {
      const faltante = Math.max(1, Number(item.min || 5) - Number(item.stock || 0) + 1);
      navigation?.navigate('Movements', {
        producto: {
          id: Number(item.id),
          nombre: item.nombre,
          stock: Number(item.stock || 0),
          stock_minimo: Number(item.min || 5),
          icon: item.icono || 'warning-outline',
          color: item.color || '#EF4444',
        },
        cantidad: faltante,
      });
    } else {
      navigation?.navigate('Catalog');
    }
  };

  const renderAlerta = ({ item }) => {
    const esPendiente = item.estado === 'Pendiente';
    return (
      <TouchableOpacity style={[styles.alertCard, webNoOutline]} onPress={() => abrirDetalle(item)}>
        <View style={[styles.alertIconContainer, { backgroundColor: esPendiente ? '#FEE2E2' : '#D1FAE5' }]}>
          <Ionicons
            name={esPendiente ? 'warning-outline' : 'checkmark-circle-outline'}
            size={24}
            color={esPendiente ? '#EF4444' : '#10B981'}
          />
        </View>
        <View style={styles.alertInfo}>
          <Text style={styles.alertName}>{item.nombre}</Text>
          <Text style={[styles.alertDetails, { color: esPendiente ? '#EF4444' : '#10B981' }]}>
            Stock: {item.stock} | Mínimo: {item.min}
          </Text>
          <Text style={styles.alertDate}>{item.fecha}</Text>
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
        <View style={styles.tabsContainer}>
          <TouchableOpacity
            style={[styles.tab, webNoOutline, activeTab === 'Pendientes' && styles.activeTab]}
            onPress={() => setActiveTab('Pendientes')}
          >
            <Text style={[styles.tabText, activeTab === 'Pendientes' && styles.activeTabText]}>
              Pendientes ({pendientes.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, webNoOutline, activeTab === 'Resueltas' && styles.activeTab]}
            onPress={() => setActiveTab('Resueltas')}
          >
            <Text style={[styles.tabText, activeTab === 'Resueltas' && styles.activeTabText]}>
              Resueltas ({resueltas.length})
            </Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <ActivityIndicator size="large" color="#FF5500" style={{ marginTop: 40 }} />
        ) : (
          <FlatList
            data={datosActuales}
            keyExtractor={(item, index) => (item.id ? String(item.id) : String(index))}
            renderItem={renderAlerta}
            contentContainerStyle={{ padding: 18 }}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <Text style={styles.emptyText}>No hay alertas en esta sección</Text>
            }
          />
        )}
      </View>

      <Modal
        animationType="fade"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>

            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Detalle de Alerta</Text>
              <TouchableOpacity style={webNoOutline} onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={22} color="#64748B" />
              </TouchableOpacity>
            </View>

            {alertaSeleccionada && (
              <View>
                <View style={styles.modalProductHeader}>
                  <View style={[styles.modalIconBox, { backgroundColor: (alertaSeleccionada.color || '#EF4444') + '15' }]}>
                    <Ionicons
                      name={alertaSeleccionada.icono || 'warning-outline'}
                      size={28}
                      color={alertaSeleccionada.color || '#EF4444'}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.modalProductName}>{alertaSeleccionada.nombre}</Text>
                    <Text style={styles.modalProductCategory}>
                      Categoría: {formatearCategoria(alertaSeleccionada.categoria)}
                    </Text>
                  </View>
                </View>

                <View style={styles.modalRow}>
                  <Text style={styles.modalLabel}>Estado:</Text>
                  <Text style={[styles.modalValue, { color: alertaSeleccionada.estado === 'Pendiente' ? '#EF4444' : '#10B981' }]}>
                    {alertaSeleccionada.estado}
                  </Text>
                </View>

                <View style={styles.modalRow}>
                  <Text style={styles.modalLabel}>Stock Actual:</Text>
                  <Text style={styles.modalValue}>{alertaSeleccionada.stock} piezas</Text>
                </View>

                <View style={styles.modalRow}>
                  <Text style={styles.modalLabel}>Stock Mínimo:</Text>
                  <Text style={styles.modalValue}>{alertaSeleccionada.min} piezas</Text>
                </View>

                <View style={styles.modalRow}>
                  <Text style={styles.modalLabel}>Fecha de Alerta:</Text>
                  <Text style={styles.modalValue}>{alertaSeleccionada.fecha}</Text>
                </View>

                <View style={styles.modalCommentBox}>
                  <Text style={styles.modalLabel}>Observación:</Text>
                  <Text style={styles.modalCommentText}>{alertaSeleccionada.descripcion}</Text>
                </View>
              </View>
            )}

            <TouchableOpacity
              style={[styles.modalActionBtn, webNoOutline]}
              onPress={handleAccionModal}
            >
              <LinearGradient
                colors={['#FFB800', '#FF5500']}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={styles.gradientButton}
              >
                <Text style={styles.modalActionText}>
                  {alertaSeleccionada?.estado === 'Pendiente' ? 'Ir a Reabastecer Stock' : 'Ver Producto'}
                </Text>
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
  header: { backgroundColor: '#120524', justifyContent: 'center', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 24 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#FFFFFF', letterSpacing: 0.2 },
  headerSubtitle: { fontSize: 26, fontWeight: '900', color: '#FFE600', marginTop: -2 },
  bodyWrapper: { flex: 1, backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, overflow: 'hidden' },
  tabsContainer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 18, borderBottomWidth: 1.5, borderBottomColor: '#F1F5F9', paddingTop: 4, gap: 28 },
  tab: { paddingHorizontal: 10, paddingBottom: 12, borderBottomWidth: 3, borderBottomColor: 'transparent', alignItems: 'center' },
  activeTab: { borderBottomColor: '#FF5500' },
  tabText: { fontSize: 14, fontWeight: '700', color: '#94A3B8', textAlign: 'center' },
  activeTabText: { color: '#FF5500', fontWeight: '800' },
  alertCard: { flexDirection: 'row', backgroundColor: '#FFFFFF', borderRadius: 16, padding: 14, marginBottom: 12, alignItems: 'center', borderWidth: 1.5, borderColor: '#F1F5F9', shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 3 },
  alertIconContainer: { width: 46, height: 46, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  alertInfo: { flex: 1 },
  alertName: { fontSize: 14, fontWeight: '800', color: '#1A0B2E', marginBottom: 2 },
  alertDetails: { fontSize: 12, fontWeight: '700', marginTop: 2 },
  alertDate: { fontSize: 11, fontWeight: '600', color: '#94A3B8', marginTop: 4 },
  emptyText: { textAlign: 'center', color: '#94A3B8', marginTop: 40, fontWeight: '600' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(18, 5, 36, 0.7)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalContent: { backgroundColor: '#FFFFFF', borderRadius: 20, width: '100%', maxWidth: 360, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 6, elevation: 5 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, borderBottomWidth: 1, borderBottomColor: '#F1F5F9', paddingBottom: 10 },
  modalTitle: { fontSize: 16, fontWeight: '800', color: '#1A0B2E' },
  modalProductHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, backgroundColor: '#F8FAFC', padding: 10, borderRadius: 12 },
  modalIconBox: { width: 48, height: 48, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  modalProductName: { fontSize: 15, fontWeight: '800', color: '#1A0B2E' },
  modalProductCategory: { fontSize: 12, fontWeight: '600', color: '#64748B' },
  modalRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#F8FAFC' },
  modalLabel: { fontSize: 13, fontWeight: '700', color: '#64748B' },
  modalValue: { fontSize: 13, fontWeight: '800', color: '#1A0B2E' },
  modalCommentBox: { marginTop: 10, backgroundColor: '#F8FAFC', padding: 10, borderRadius: 10, marginBottom: 20 },
  modalCommentText: { fontSize: 12, fontWeight: '600', color: '#334155', marginTop: 4 },
  modalActionBtn: { borderRadius: 12, overflow: 'hidden' },
  gradientButton: { paddingVertical: 12, alignItems: 'center', justifyContent: 'center' },
  modalActionText: { color: '#1A0B2E', fontSize: 14, fontWeight: '900' },
});