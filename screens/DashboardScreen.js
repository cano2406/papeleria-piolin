import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  SafeAreaView, StatusBar, Modal, ActivityIndicator
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';

const API_URL = 'http://localhost:5000';

export default function DashboardScreen({ navigation }) {
  const [stockTotal, setStockTotal] = useState(0);
  const [alertasPendientesCount, setAlertasPendientesCount] = useState(0);
  const [usuarios, setUsuarios] = useState([]);
  const [cargandoMetricas, setCargandoMetricas] = useState(true);
  const [modalUsersVisible, setModalUsersVisible] = useState(false);

  const cargarResumen = useCallback(async () => {
    try {
      setCargandoMetricas(true);

      const [resProd, resAlertas, resUsers] = await Promise.all([
        fetch(`${API_URL}/productos`),
        fetch(`${API_URL}/alertas`),
        fetch(`${API_URL}/usuarios`),
      ]);

      const dataProd = await resProd.json();
      const dataAlertas = await resAlertas.json();
      const dataUsers = await resUsers.json();

      if (Array.isArray(dataProd)) {
        const sumaStock = dataProd.reduce(
          (acc, item) => acc + Number(item.stock || 0),
          0
        );
        setStockTotal(sumaStock);
      }

      if (dataAlertas && Array.isArray(dataAlertas.pendientes)) {
        setAlertasPendientesCount(dataAlertas.pendientes.length);
      }

      if (Array.isArray(dataUsers)) {
        setUsuarios(dataUsers);
      }
    } catch (error) {
      console.log('Error al cargar datos del dashboard:', error);
    } finally {
      setCargandoMetricas(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargarResumen();
    }, [cargarResumen])
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#120524" />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>Papelería</Text>
        <Text style={styles.headerSubtitle}>Piolín</Text>
      </View>

      <View style={styles.bodyWrapper}>
        <ScrollView style={styles.contentContainer} showsVerticalScrollIndicator={false}>

          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => navigation?.navigate('History')}
          >
            <LinearGradient
              colors={['#FFB800', '#FF5500']}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={styles.stockCard}
            >
              <View style={styles.stockIconBackground}>
                <MaterialCommunityIcons name="cube" size={36} color="#FDE68A" />
              </View>
              <View style={styles.stockTextContainer}>
                <Text style={styles.stockLabel}>Stock Total</Text>
                {cargandoMetricas ? (
                  <ActivityIndicator size="small" color="#FFFFFF" style={{ alignSelf: 'flex-start', marginVertical: 4 }} />
                ) : (
                  <Text style={styles.stockNumber}>{stockTotal.toLocaleString()}</Text>
                )}
                <Text style={styles.stockSubtext}>unidades</Text>
              </View>
              <Ionicons name="time-outline" size={24} color="#FFFFFF" />
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.alertsCard}
            activeOpacity={0.9}
            onPress={() => navigation?.navigate('Notificaciones')}
          >
            <View style={styles.alertIconContainer}>
              <Ionicons name="warning" size={46} color="#FF3B1D" />
            </View>
            <View style={styles.alertTextContainer}>
              <Text style={styles.alertLabel}>Alertas Pendientes</Text>
              {cargandoMetricas ? (
                <ActivityIndicator size="small" color="#1A0B2E" style={{ alignSelf: 'flex-start', marginVertical: 4 }} />
              ) : (
                <Text style={styles.alertNumber}>{alertasPendientesCount}</Text>
              )}
              <Text style={styles.alertSubtext}>productos</Text>
            </View>
          </TouchableOpacity>

          <Text style={styles.sectionTitle}>Accesos Rápidos</Text>

          <View style={styles.quickAccessGrid}>
            <TouchableOpacity
              style={[styles.quickButton, styles.quickButtonHighlighted]}
              onPress={() => navigation?.navigate('Notificaciones')}
            >
              <Ionicons name="notifications-outline" size={26} color="#FF9500" />
              <Text style={styles.quickButtonTextBold}>Notificaciones</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickButton}
              onPress={() => navigation?.navigate('Movements')}
            >
              <Ionicons name="swap-vertical-outline" size={26} color="#FF9500" />
              <Text style={styles.quickButtonText}>Registrar Movimiento</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickButton}
              onPress={() => navigation?.navigate('History')}
            >
              <Ionicons name="receipt-outline" size={26} color="#FF9500" />
              <Text style={styles.quickButtonText}>Historial de Movimientos</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickButton}
              onPress={() => setModalUsersVisible(true)}
            >
              <Ionicons name="people-outline" size={26} color="#FF9500" />
              <Text style={styles.quickButtonText}>Usuarios</Text>
            </TouchableOpacity>
          </View>

        </ScrollView>
      </View>

      <Modal
        animationType="fade"
        transparent={true}
        visible={modalUsersVisible}
        onRequestClose={() => setModalUsersVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>

            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Usuarios Registrados</Text>
              <TouchableOpacity onPress={() => setModalUsersVisible(false)}>
                <Ionicons name="close" size={22} color="#64748B" />
              </TouchableOpacity>
            </View>

            {usuarios.length === 0 ? (
              <Text style={styles.emptyUsersText}>No hay usuarios registrados.</Text>
            ) : (
              usuarios.map((user, idx) => (
                <View key={user.id_usuario ?? idx} style={styles.userCardModal}>
                  <Ionicons name="person-circle-outline" size={38} color="#7C3AED" style={{ marginRight: 12 }} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.userModalName}>{user.nombre}</Text>
                    <Text style={styles.userModalRole}>{user.rol || 'usuario'}</Text>
                  </View>
                </View>
              ))
            )}

            <TouchableOpacity style={styles.modalCloseBtn} onPress={() => setModalUsersVisible(false)}>
              <LinearGradient
                colors={['#FFB800', '#FF5500']}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={styles.gradientButtonModal}
              >
                <Text style={styles.modalCloseText}>Cerrar</Text>
              </LinearGradient>
            </TouchableOpacity>

          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#120524' },
  header: { backgroundColor: '#120524', paddingHorizontal: 20, paddingTop: 10, paddingBottom: 28 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#FFFFFF' },
  headerSubtitle: { fontSize: 26, fontWeight: '900', color: '#FFE600', marginTop: -2 },
  bodyWrapper: { flex: 1, backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, overflow: 'hidden' },
  contentContainer: { flex: 1, paddingHorizontal: 16, paddingTop: 14 },
  stockCard: { flexDirection: 'row', borderRadius: 14, padding: 12, alignItems: 'center', marginBottom: 10, elevation: 3 },
  stockIconBackground: { backgroundColor: '#6D4AFF', width: 58, height: 58, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  stockTextContainer: { flex: 1 },
  stockLabel: { fontSize: 13, fontWeight: '700', color: '#FFFFFF' },
  stockNumber: { fontSize: 24, fontWeight: '900', color: '#FFFFFF', lineHeight: 28 },
  stockSubtext: { fontSize: 13, fontWeight: '500', color: '#FFFFFF' },
  alertsCard: { flexDirection: 'row', backgroundColor: '#FCE373', borderRadius: 14, padding: 12, alignItems: 'center', marginBottom: 14 },
  alertIconContainer: { width: 58, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  alertTextContainer: { flex: 1 },
  alertLabel: { fontSize: 13, fontWeight: '800', color: '#1A0B2E' },
  alertNumber: { fontSize: 24, fontWeight: '900', color: '#1A0B2E', lineHeight: 28 },
  alertSubtext: { fontSize: 13, fontWeight: '600', color: '#1A0B2E' },
  sectionTitle: { fontSize: 17, fontWeight: '900', color: '#1A0B2E', marginBottom: 10 },
  quickAccessGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', paddingBottom: 10 },
  quickButton: { width: '48%', backgroundColor: '#FFFFFF', borderWidth: 1.5, borderColor: '#FACC15', borderRadius: 14, paddingVertical: 10, paddingHorizontal: 8, alignItems: 'center', marginBottom: 10, minHeight: 88, justifyContent: 'center' },
  quickButtonHighlighted: { borderWidth: 2, borderColor: '#FF9500' },
  quickButtonTextBold: { fontSize: 12, fontWeight: '800', color: '#1A0B2E', textAlign: 'center', marginTop: 6 },
  quickButtonText: { fontSize: 12, fontWeight: '700', color: '#1A0B2E', textAlign: 'center', marginTop: 4 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(18, 5, 36, 0.7)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalContent: { backgroundColor: '#FFFFFF', borderRadius: 20, width: '100%', maxWidth: 360, padding: 20, elevation: 5 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, borderBottomWidth: 1, borderBottomColor: '#F1F5F9', paddingBottom: 10 },
  modalTitle: { fontSize: 16, fontWeight: '800', color: '#1A0B2E' },
  emptyUsersText: { textAlign: 'center', color: '#94A3B8', fontSize: 13, fontWeight: '600', marginVertical: 14 },
  userCardModal: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8FAFC', padding: 12, borderRadius: 12, marginBottom: 10, borderWidth: 1, borderColor: '#E2E8F0' },
  userModalName: { fontSize: 14, fontWeight: '800', color: '#1A0B2E' },
  userModalRole: { fontSize: 12, fontWeight: '600', color: '#7C3AED', marginTop: 2 },
  modalCloseBtn: { borderRadius: 12, overflow: 'hidden', marginTop: 10 },
  gradientButtonModal: { paddingVertical: 12, alignItems: 'center', justifyContent: 'center' },
  modalCloseText: { color: '#1A0B2E', fontSize: 14, fontWeight: '900' },
});