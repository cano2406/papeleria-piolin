import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Modal, TextInput, ActivityIndicator, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';

const API_URL = 'https://papeleria-piolin-production.up.railway.app';

export default function UsersScreen({ navigation }) {
  const [activeTab, setActiveTab] = useState('Empleados');
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [nuevoNombre, setNuevoNombre] = useState('');
  const [nuevoCorreo, setNuevoCorreo] = useState('');
  const [nuevoRol, setNuevoRol] = useState('empleado');
  const [guardando, setGuardando] = useState(false);

  const cargarUsuarios = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/usuarios`);
      const data = await response.json();
      setUsuarios(Array.isArray(data) ? data : []);
    } catch (error) {
      console.log('Error al cargar usuarios:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { cargarUsuarios(); }, [cargarUsuarios]));

  const handleCrearUsuario = async () => {
    if (!nuevoNombre.trim() || !nuevoCorreo.trim()) {
      alert('Ingresa nombre y correo.');
      return;
    }
    try {
      setGuardando(true);
      const response = await fetch(`${API_URL}/usuarios`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: nuevoNombre.trim(),
          correo: nuevoCorreo.trim(),
          contraseña_hash: '123',
          rol: nuevoRol,
        }),
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setModalVisible(false);
        setNuevoNombre('');
        setNuevoCorreo('');
        setNuevoRol('empleado');
        cargarUsuarios();
        alert('Usuario creado con éxito.');
      } else {
        alert(data.mensaje || 'No se pudo crear el usuario.');
      }
    } catch (error) {
      alert('No se pudo conectar con el servidor.');
    } finally {
      setGuardando(false);
    }
  };

  const handleEliminar = (id) => {
    Alert.alert('Eliminar usuario', '¿Seguro que deseas eliminarlo?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          try {
            await fetch(`${API_URL}/usuarios/${id}`, { method: 'DELETE' });
            cargarUsuarios();
          } catch (e) {
            alert('Error al eliminar.');
          }
        },
      },
    ]);
  };

  const renderUsuario = ({ item }) => (
    <View style={styles.userCard}>
      <View style={styles.avatar}>
        <Ionicons name="person" size={22} color="#4C1D95" />
      </View>
      <View style={styles.userInfo}>
        <Text style={styles.userName}>{item.nombre}</Text>
        <Text style={styles.userRole}>{item.rol}</Text>
        <Text style={styles.userEmail}>{item.correo}</Text>
      </View>
      <TouchableOpacity style={styles.actionBtn} onPress={() => handleEliminar(item.id_usuario)}>
        <Ionicons name="trash" size={20} color="#EF4444" />
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* HEADER UNIFICADO */}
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
          {/* Tabs */}
          <View style={styles.tabsRow}>
            <TouchableOpacity style={[styles.tab, activeTab === 'Empleados' && styles.tabActive]} onPress={() => setActiveTab('Empleados')}>
              <Text style={[styles.tabText, activeTab === 'Empleados' && styles.tabTextActive]}>Empleados</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.tab, activeTab === 'Historial' && styles.tabActive]} onPress={() => setActiveTab('Historial')}>
              <Text style={[styles.tabText, activeTab === 'Historial' && styles.tabTextActive]}>Historial</Text>
            </TouchableOpacity>
          </View>

          {/* Botón Agregar */}
          <TouchableOpacity style={styles.addButton} onPress={() => setModalVisible(true)}>
            <LinearGradient colors={['#FFB800', '#FF5500']} start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }} style={styles.gradientButton}>
              <Text style={styles.addButtonText}>+ Agregar Usuario</Text>
            </LinearGradient>
          </TouchableOpacity>

          {loading ? (
            <ActivityIndicator size="large" color="#FF5500" style={{ marginTop: 30 }} />
          ) : (
            <FlatList
              data={usuarios}
              keyExtractor={(item) => String(item.id_usuario)}
              renderItem={renderUsuario}
              style={{ flex: 1 }}
              contentContainerStyle={{ paddingBottom: 20 }}
              showsVerticalScrollIndicator={false}
            />
          )}
        </View>
      </View>

      {/* MODAL */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Nuevo Usuario</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={22} color="#64748B" />
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>Nombre:</Text>
            <TextInput style={styles.input} placeholder="Nombre completo" placeholderTextColor="#94A3B8" value={nuevoNombre} onChangeText={setNuevoNombre} />

            <Text style={styles.inputLabel}>Correo:</Text>
            <TextInput style={styles.input} placeholder="correo@ejemplo.com" placeholderTextColor="#94A3B8" value={nuevoCorreo} onChangeText={setNuevoCorreo} autoCapitalize="none" />

            <Text style={styles.inputLabel}>Rol:</Text>
            <View style={styles.roleRow}>
              <TouchableOpacity style={[styles.roleChip, nuevoRol === 'empleado' && styles.roleChipActive]} onPress={() => setNuevoRol('empleado')}>
                <Text style={[styles.roleChipText, nuevoRol === 'empleado' && styles.roleChipTextActive]}>Empleado</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.roleChip, nuevoRol === 'administrador' && styles.roleChipActive]} onPress={() => setNuevoRol('administrador')}>
                <Text style={[styles.roleChipText, nuevoRol === 'administrador' && styles.roleChipTextActive]}>Administrador</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.modalActionBtn} onPress={handleCrearUsuario} disabled={guardando}>
              <LinearGradient colors={['#FFB800', '#FF5500']} style={styles.gradientButtonModal}>
                {guardando ? <ActivityIndicator color="#1A0B2E" /> : <Text style={styles.modalActionText}>Crear Usuario</Text>}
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
    maxWidth: 850,
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
  },

  tabsRow: {
    flexDirection: 'row',
    borderBottomWidth: 1.5,
    borderBottomColor: '#F1F5F9',
    marginBottom: 14,
  },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 12, borderBottomWidth: 3, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: '#FF5500' },
  tabText: { fontSize: 14, fontWeight: '700', color: '#64748B' },
  tabTextActive: { color: '#FF5500', fontWeight: '800' },

  addButton: { borderRadius: 12, overflow: 'hidden', marginBottom: 16 },
  gradientButton: { paddingVertical: 14, alignItems: 'center' },
  addButtonText: { color: '#1A0B2E', fontSize: 15, fontWeight: '800' },

  userCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#FF9500',
    elevation: 2,
  },
  avatar: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#F3E8FF', justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  userInfo: { flex: 1 },
  userName: { fontSize: 15, fontWeight: '800', color: '#1E293B' },
  userRole: { fontSize: 12, fontWeight: '700', color: '#7C3AED', marginTop: 1 },
  userEmail: { fontSize: 12, color: '#64748B', marginTop: 1 },
  actionBtn: { padding: 8, marginLeft: 6 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(18, 5, 36, 0.7)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalContent: { backgroundColor: '#FFFFFF', borderRadius: 20, width: '100%', maxWidth: 400, padding: 20, elevation: 5 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  modalTitle: { fontSize: 18, fontWeight: '800', color: '#1A0B2E' },
  inputLabel: { fontSize: 13, fontWeight: '700', color: '#64748B', marginBottom: 6 },
  input: { backgroundColor: '#F8FAFC', borderRadius: 12, borderWidth: 1.5, borderColor: '#E2E8F0', paddingHorizontal: 14, height: 46, fontSize: 14, color: '#1E293B', marginBottom: 14 },
  roleRow: { flexDirection: 'row', gap: 10, marginBottom: 18 },
  roleChip: { flex: 1, paddingVertical: 10, borderRadius: 10, borderWidth: 1.5, borderColor: '#E2E8F0', alignItems: 'center', backgroundColor: '#F8FAFC' },
  roleChipActive: { backgroundColor: '#FFF7ED', borderColor: '#FF5500' },
  roleChipText: { fontSize: 13, fontWeight: '700', color: '#475569' },
  roleChipTextActive: { color: '#FF5500', fontWeight: '800' },
  modalActionBtn: { borderRadius: 12, overflow: 'hidden' },
  gradientButtonModal: { paddingVertical: 12, alignItems: 'center' },
  modalActionText: { color: '#1A0B2E', fontSize: 14, fontWeight: '900' },
});