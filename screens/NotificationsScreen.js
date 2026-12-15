import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Modal, ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';

const API_URL = 'https://papeleria-piolin-production.up.railway.app';

function enriquecerNotificacion(item) {
  const tipo = (item.tipo || '').toLowerCase();
  if (tipo === 'alerta') {
    return {
      ...item,
      detalle: item.detalle || item.mensaje || '',
      icono: item.icono || 'warning',
      colorIcono: item.colorIcono || '#EF4444',
      fondoIcono: item.fondoIcono || '#FEE2E2',
      descripcion: item.descripcion || `${item.titulo}. ${item.mensaje || 'Revisa el stock del producto.'}`,
    };
  }
  if (tipo === 'movimiento') {
    const esEntrada = (item.titulo || '').toLowerCase().includes('entrada');
    return {
      ...item,
      detalle: item.detalle || item.mensaje || '',
      icono: item.icono || (esEntrada ? 'cube' : 'warning'),
      colorIcono: item.colorIcono || (esEntrada ? '#F59E0B' : '#EF4444'),
      fondoIcono: item.fondoIcono || (esEntrada ? '#FEF3C7' : '#FEE2E2'),
      descripcion: item.descripcion || `${item.mensaje || 'Movimiento registrado.'}`,
    };
  }
  return {
    ...item,
    detalle: item.detalle || item.mensaje || '',
    icono: item.icono || 'alert-circle',
    colorIcono: item.colorIcono || '#7C3AED',
    fondoIcono: item.fondoIcono || '#F3E8FF',
    descripcion: item.descripcion || `${item.mensaje || 'Evento registrado.'}`,
  };
}

export default function NotificationsScreen({ navigation }) {
  const [notificaciones, setNotificaciones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notifSeleccionada, setNotifSeleccionada] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  const cargarNotificaciones = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/notificaciones`);
      const data = await response.json();
      const lista = Array.isArray(data) ? data.map(enriquecerNotificacion) : [];
      setNotificaciones(lista);
    } catch (error) {
      console.log('Error al cargar notificaciones:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { cargarNotificaciones(); }, [cargarNotificaciones]));

  const abrirDetalle = (item) => {
    setNotifSeleccionada(item);
    setModalVisible(true);
  };

  const renderNotificacion = ({ item }) => (
    <View style={styles.card}>
      <View style={[styles.iconContainer, { backgroundColor: item.fondoIcono }]}>
        <Ionicons name={item.icono} size={24} color={item.colorIcono} />
      </View>
      <View style={styles.infoContainer}>
        <Text style={styles.notifTitle}>{item.titulo}</Text>
        <Text style={styles.notifDetail}>{item.detalle}</Text>
        <Text style={styles.notifTime}>{item.tiempo}</Text>
      </View>
      <TouchableOpacity style={styles.verButton} onPress={() => abrirDetalle(item)}>
        <Text style={styles.verButtonText}>Ver</Text>
      </TouchableOpacity>
    </View>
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
            Papelería <Text style={styles.headerSubtitle}>Piolín</Text>
          </Text>
        </View>
      </View>

      <View style={styles.bodyWrapper}>
        <View style={styles.innerContent}>
          {loading ? (
            <ActivityIndicator size="large" color="#FF5500" style={{ marginTop: 40 }} />
          ) : (
            <FlatList
              data={notificaciones}
              keyExtractor={(item, index) => (item.id ? String(item.id) : String(index))}
              renderItem={renderNotificacion}
              style={{ flex: 1 }}
              contentContainerStyle={{ paddingBottom: 20 }}
              showsVerticalScrollIndicator={false}
              ListEmptyComponent={<Text style={styles.emptyText}>No hay notificaciones recientes.</Text>}
            />
          )}
        </View>
      </View>

      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Detalle de Notificación</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={22} color="#64748B" />
              </TouchableOpacity>
            </View>
            {notifSeleccionada && (
              <View>
                <View style={styles.modalSubHeader}>
                  <View style={[styles.modalIconBox, { backgroundColor: notifSeleccionada.fondoIcono }]}>
                    <Ionicons name={notifSeleccionada.icono} size={26} color={notifSeleccionada.colorIcono} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.modalNotifTitle}>{notifSeleccionada.titulo}</Text>
                    <Text style={styles.modalNotifTime}>{notifSeleccionada.tiempo}</Text>
                  </View>
                </View>
                <View style={styles.modalCommentBox}>
                  <Text style={styles.modalLabel}>Descripción del evento:</Text>
                  <Text style={styles.modalCommentText}>{notifSeleccionada.descripcion}</Text>
                </View>
              </View>
            )}
            <TouchableOpacity style={styles.modalCloseBtn} onPress={() => setModalVisible(false)}>
              <LinearGradient colors={['#FFB800', '#FF5500']} style={styles.gradientButton}>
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
  headerSubtitle: { fontSize: 20, fontWeight: '900', color: '#FFE600' },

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
  iconContainer: {
    width: 46,
    height: 46,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  infoContainer: { flex: 1 },
  notifTitle: { fontSize: 14, fontWeight: '800', color: '#1A0B2E', marginBottom: 2 },
  notifDetail: { fontSize: 12, fontWeight: '600', color: '#64748B', marginBottom: 2 },
  notifTime: { fontSize: 11, fontWeight: '600', color: '#94A3B8' },
  verButton: {
    backgroundColor: '#F3E8FF',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#DDD6FE',
  },
  verButtonText: { color: '#7C3AED', fontWeight: '800', fontSize: 13 },
  emptyText: { textAlign: 'center', color: '#94A3B8', marginTop: 40, fontWeight: '600' },

  // MODAL
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(18, 5, 36, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    width: '100%',
    maxWidth: 360,
    padding: 20,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingBottom: 10,
  },
  modalTitle: { fontSize: 16, fontWeight: '800', color: '#1A0B2E' },
  modalSubHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 12,
  },
  modalIconBox: {
    width: 44,
    height: 44,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  modalNotifTitle: { fontSize: 14, fontWeight: '800', color: '#1A0B2E' },
  modalNotifTime: { fontSize: 12, fontWeight: '600', color: '#64748B' },
  modalCommentBox: {
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 10,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  modalLabel: { fontSize: 12, fontWeight: '700', color: '#64748B', marginBottom: 4 },
  modalCommentText: { fontSize: 13, fontWeight: '600', color: '#1A0B2E', lineHeight: 18 },
  modalCloseBtn: { borderRadius: 12, overflow: 'hidden' },
  gradientButton: { paddingVertical: 12, alignItems: 'center', justifyContent: 'center' },
  modalCloseText: { color: '#1A0B2E', fontSize: 14, fontWeight: '900' },
});