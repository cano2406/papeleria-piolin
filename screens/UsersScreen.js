import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Modal, TextInput, ActivityIndicator, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

export default function UsersScreen({ navigation }) {
  const [activeTab, setActiveTab] = useState('Empleados');
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);

  const [historialAcciones, setHistorialAcciones] = useState([
    { id: 'h1', texto: 'Sesión iniciada como Administrador', fecha: 'Hoy, 08:30 AM' },
  ]);

  // Estados para el Modal de Agregar / Editar
  const [modalFormVisible, setModalFormVisible] = useState(false);
  const [usuarioEditando, setUsuarioEditando] = useState(null);
  const [nombreInput, setNombreInput] = useState('');
  const [correoInput, setCorreoInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [rolInput, setRolInput] = useState('empleado');

  // Estados para el Modal de Eliminar
  const [modalDeleteVisible, setModalDeleteVisible] = useState(false);
  const [usuarioAEliminar, setUsuarioAEliminar] = useState(null);

  const webNoOutline = Platform.OS === 'web' ? {
    outlineStyle: 'none',
    outlineWidth: 0,
    boxShadow: 'none',
  } : {};

  // 1. CARGAR USUARIOS DESDE LA BASE DE DATOS (Python Flask)
  const obtenerUsuarios = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:5000/usuarios');
      const data = await response.json();
      setUsuarios(data);
    } catch (error) {
      console.log('Error al conectar con la base de datos:', error);
      setUsuarios([
        { id_usuario: 1, nombre: 'Irvin Edgardo Santos Cano', rol: 'administrador', correo: 'admin@test.com' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    obtenerUsuarios();
  }, []);

  const registrarEnHistorial = (texto) => {
    const nuevaAccion = {
      id: Date.now().toString(),
      texto,
      fecha: 'Ahora mismo',
    };
    setHistorialAcciones([nuevaAccion, ...historialAcciones]);
  };

  const abrirAgregar = () => {
    setUsuarioEditando(null);
    setNombreInput('');
    setCorreoInput('');
    setPasswordInput('');
    setRolInput('empleado');
    setModalFormVisible(true);
  };

  const abrirEditar = (usuario) => {
    setUsuarioEditando(usuario);
    setNombreInput(usuario.nombre);
    setCorreoInput(usuario.correo || '');
    setPasswordInput('');
    setRolInput(usuario.rol);
    setModalFormVisible(true);
  };

  // 2. GUARDAR (CREAR O EDITAR) EN LA BASE DE DATOS REAL
  const handleGuardarUsuario = async () => {
    if (!nombreInput.trim() || !correoInput.trim()) {
      alert('Por favor completa el nombre y el correo.');
      return;
    }

    try {
      if (usuarioEditando) {
        await fetch(`http://localhost:5000/usuarios/${usuarioEditando.id_usuario}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nombre: nombreInput, correo: correoInput, rol: rolInput })
        });
        registrarEnHistorial(`Se editó al usuario: ${nombreInput.trim()} (${rolInput})`);
      } else {
        await fetch('http://localhost:5000/usuarios', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nombre: nombreInput, correo: correoInput, contraseña_hash: passwordInput, rol: rolInput })
        });
        registrarEnHistorial(`Se agregó nuevo usuario: ${nombreInput.trim()} (${rolInput})`);
      }

      setModalFormVisible(false);
      obtenerUsuarios();
    } catch (error) {
      alert('No se pudo guardar en la base de datos.');
    }
  };

  const confirmarEliminar = (usuario) => {
    setUsuarioAEliminar(usuario);
    setModalDeleteVisible(true);
  };

  // 3. ELIMINAR DE LA BASE DE DATOS REAL
  const handleEliminarUsuario = async () => {
    if (!usuarioAEliminar) return;

    try {
      await fetch(`http://localhost:5000/usuarios/${usuarioAEliminar.id_usuario}`, {
        method: 'DELETE'
      });
      setUsuarios(usuarios.filter((u) => u.id_usuario !== usuarioAEliminar.id_usuario));
      registrarEnHistorial(`Se eliminó al usuario: ${usuarioAEliminar.nombre}`);
    } catch (error) {
      alert('No se pudo eliminar el usuario de la base de datos.');
    } finally {
      setModalDeleteVisible(false);
      setUsuarioAEliminar(null);
    }
  };

  const renderUsuario = ({ item }) => (
    <View style={styles.userCard}>
      <View style={styles.avatar}>
        <Ionicons name="person" size={24} color="#4C1D95" />
      </View>
      <View style={styles.userInfo}>
        <Text style={styles.userName}>{item.nombre}</Text>
        <Text style={styles.userRole}>{item.rol}</Text>
        <Text style={styles.userEmail}>{item.correo}</Text>
      </View>
      <TouchableOpacity style={[styles.actionIcon, webNoOutline]} onPress={() => abrirEditar(item)}>
        <Ionicons name="pencil" size={20} color="#64748B" />
      </TouchableOpacity>
      <TouchableOpacity style={[styles.actionIcon, webNoOutline]} onPress={() => confirmarEliminar(item)}>
        <Ionicons name="trash" size={20} color="#EF4444" />
      </TouchableOpacity>
    </View>
  );

  const renderHistorial = ({ item }) => (
    <View style={styles.historyCard}>
      <View style={styles.historyIconBox}>
        <Ionicons name="time-outline" size={20} color="#7C3AED" />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.historyText}>{item.texto}</Text>
        <Text style={styles.historyDate}>{item.fecha}</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={[styles.backButton, webNoOutline]}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>Papelería</Text>
          <Text style={styles.headerSubtitle}>Piolín</Text>
        </View>
      </View>

      <View style={styles.bodyWrapper}>
        <View style={styles.tabsContainer}>
          <TouchableOpacity
            style={[styles.tab, webNoOutline, activeTab === 'Empleados' && styles.activeTab]}
            onPress={() => setActiveTab('Empleados')}
          >
            <Text style={[styles.tabText, activeTab === 'Empleados' && styles.activeTabText]}>Empleados</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, webNoOutline, activeTab === 'Historial' && styles.activeTab]}
            onPress={() => setActiveTab('Historial')}
          >
            <Text style={[styles.tabText, activeTab === 'Historial' && styles.activeTabText]}>Historial</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          {activeTab === 'Empleados' ? (
            <>
              <TouchableOpacity style={[styles.addButton, webNoOutline]} onPress={abrirAgregar}>
                <LinearGradient colors={['#FFB800', '#FF5500']} start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }} style={styles.gradientButton}>
                  <Text style={styles.addButtonText}>+ Agregar Usuario</Text>
                </LinearGradient>
              </TouchableOpacity>

              {loading ? (
                <ActivityIndicator size="large" color="#FF5500" style={{ marginTop: 40 }} />
              ) : (
                <FlatList
                  data={usuarios}
                  keyExtractor={(item) => (item.id_usuario ? item.id_usuario.toString() : Math.random().toString())}
                  renderItem={renderUsuario}
                  showsVerticalScrollIndicator={false}
                />
              )}
            </>
          ) : (
            <FlatList
              data={historialAcciones}
              keyExtractor={(item) => item.id}
              renderItem={renderHistorial}
              showsVerticalScrollIndicator={false}
            />
          )}
        </View>
      </View>

      {/* MODAL: AGREGAR / EDITAR */}
      <Modal animationType="fade" transparent={true} visible={modalFormVisible} onRequestClose={() => setModalFormVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{usuarioEditando ? 'Editar Usuario' : 'Nuevo Usuario'}</Text>
              <TouchableOpacity style={webNoOutline} onPress={() => setModalFormVisible(false)}>
                <Ionicons name="close" size={22} color="#64748B" />
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>Nombre Completo:</Text>
            <TextInput style={[styles.inputField, webNoOutline]} placeholder="Ej. María Gómez" placeholderTextColor="#94A3B8" value={nombreInput} onChangeText={setNombreInput} />

            <Text style={styles.inputLabel}>Correo Electrónico:</Text>
            <TextInput style={[styles.inputField, webNoOutline]} placeholder="Ej. maria@piolin.com" placeholderTextColor="#94A3B8" keyboardType="email-address" autoCapitalize="none" value={correoInput} onChangeText={setCorreoInput} />

            {!usuarioEditando && (
              <>
                <Text style={styles.inputLabel}>Contraseña:</Text>
                <TextInput style={[styles.inputField, webNoOutline]} placeholder="Contraseña temporal" placeholderTextColor="#94A3B8" secureTextEntry value={passwordInput} onChangeText={setPasswordInput} />
              </>
            )}

            <Text style={styles.inputLabel}>Rol en la Papelería:</Text>
            <View style={styles.roleSelectorRow}>
              <TouchableOpacity style={[styles.roleOption, webNoOutline, rolInput === 'empleado' && styles.roleOptionActive]} onPress={() => setRolInput('empleado')}>
                <Text style={[styles.roleOptionText, rolInput === 'empleado' && styles.roleOptionTextActive]}>Empleado</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.roleOption, webNoOutline, rolInput === 'administrador' && styles.roleOptionActive]} onPress={() => setRolInput('administrador')}>
                <Text style={[styles.roleOptionText, rolInput === 'administrador' && styles.roleOptionTextActive]}>Administrador</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={[styles.modalActionBtn, webNoOutline]} onPress={handleGuardarUsuario}>
              <LinearGradient colors={['#FFB800', '#FF5500']} start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }} style={styles.gradientButtonModal}>
                <Text style={styles.modalActionText}>{usuarioEditando ? 'Guardar Cambios' : 'Crear Usuario'}</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* MODAL: ELIMINAR */}
      <Modal animationType="fade" transparent={true} visible={modalDeleteVisible} onRequestClose={() => setModalDeleteVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.deleteIconWrapper}>
              <Ionicons name="trash-outline" size={32} color="#EF4444" />
            </View>
            <Text style={styles.deleteTitle}>¿Eliminar Usuario?</Text>
            <Text style={styles.deleteSubtitle}>Estás a punto de eliminar a <Text style={{ fontWeight: '800', color: '#1A0B2E' }}>{usuarioAEliminar?.nombre}</Text>.</Text>

            <View style={styles.deleteButtonsRow}>
              <TouchableOpacity style={[styles.cancelDeleteBtn, webNoOutline]} onPress={() => setModalDeleteVisible(false)}>
                <Text style={styles.cancelDeleteText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.confirmDeleteBtn, webNoOutline]} onPress={handleEliminarUsuario}>
                <Text style={styles.confirmDeleteText}>Eliminar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#120524' },
  header: { backgroundColor: '#120524', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 24 },
  backButton: { marginRight: 15 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#FFFFFF', letterSpacing: 0.2 },
  headerSubtitle: { fontSize: 22, fontWeight: '900', color: '#FFE600', marginTop: -2 },
  bodyWrapper: { flex: 1, backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, overflow: 'hidden' },
  tabsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 18,
    borderBottomWidth: 1.5,
    borderBottomColor: '#F1F5F9',
    paddingTop: 4,
    gap: 36,
  },
  tab: {
    paddingHorizontal: 10,
    paddingBottom: 12,
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
    alignItems: 'center',
  },
  activeTab: { borderBottomColor: '#FF5500' },
  tabText: { fontSize: 14, fontWeight: '700', color: '#94A3B8', textAlign: 'center' },
  activeTabText: { color: '#FF5500', fontWeight: '800' },
  content: { flex: 1, padding: 18 },
  addButton: { borderRadius: 12, overflow: 'hidden', marginBottom: 16, elevation: 4 },
  gradientButton: { paddingVertical: 14, alignItems: 'center' },
  addButtonText: { color: '#1A0B2E', fontSize: 14, fontWeight: '900' },
  userCard: { flexDirection: 'row', backgroundColor: '#FFFFFF', borderRadius: 16, padding: 14, marginBottom: 12, alignItems: 'center', borderWidth: 1.5, borderColor: '#F1F5F9', elevation: 3 },
  avatar: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#F3E8FF', justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  userInfo: { flex: 1 },
  userName: { fontSize: 14, fontWeight: '800', color: '#1A0B2E', marginBottom: 2 },
  userRole: { fontSize: 12, fontWeight: '600', color: '#7C3AED', textTransform: 'capitalize' },
  userEmail: { fontSize: 11, color: '#64748B', marginTop: 1 },
  actionIcon: { padding: 8, marginLeft: 4, backgroundColor: '#F8FAFC', borderRadius: 10, borderWidth: 1, borderColor: '#E2E8F0' },
  historyCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8FAFC', padding: 12, borderRadius: 14, marginBottom: 10, borderWidth: 1, borderColor: '#E2E8F0' },
  historyIconBox: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#EDE9FE', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  historyText: { fontSize: 13, fontWeight: '700', color: '#1A0B2E' },
  historyDate: { fontSize: 11, fontWeight: '600', color: '#64748B', marginTop: 2 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(18, 5, 36, 0.7)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalContent: { backgroundColor: '#FFFFFF', borderRadius: 20, width: '100%', maxWidth: 360, padding: 20, elevation: 5 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, borderBottomWidth: 1, borderBottomColor: '#F1F5F9', paddingBottom: 10 },
  modalTitle: { fontSize: 16, fontWeight: '800', color: '#1A0B2E' },
  inputLabel: { fontSize: 13, fontWeight: '700', color: '#64748B', marginBottom: 6 },
  inputField: { backgroundColor: '#F8FAFC', borderWidth: 1.5, borderColor: '#E2E8F0', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, color: '#1A0B2E', marginBottom: 14 },
  roleSelectorRow: { flexDirection: 'row', gap: 10, marginBottom: 18 },
  roleOption: { flex: 1, paddingVertical: 10, borderRadius: 10, borderWidth: 1.5, borderColor: '#E2E8F0', alignItems: 'center', backgroundColor: '#F8FAFC' },
  roleOptionActive: { borderColor: '#FF5500', backgroundColor: '#FFF7ED' },
  roleOptionText: { fontSize: 13, fontWeight: '700', color: '#64748B' },
  roleOptionTextActive: { color: '#FF5500', fontWeight: '800' },
  modalActionBtn: { borderRadius: 12, overflow: 'hidden' },
  gradientButtonModal: { paddingVertical: 12, alignItems: 'center', justifyContent: 'center' },
  modalActionText: { color: '#1A0B2E', fontSize: 14, fontWeight: '900' },
  deleteIconWrapper: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#FEE2E2', justifyContent: 'center', alignItems: 'center', alignSelf: 'center', marginBottom: 12 },
  deleteTitle: { fontSize: 18, fontWeight: '800', color: '#1A0B2E', textAlign: 'center', marginBottom: 6 },
  deleteSubtitle: { fontSize: 13, color: '#64748B', textAlign: 'center', lineHeight: 18, marginBottom: 20 },
  deleteButtonsRow: { flexDirection: 'row', gap: 10 },
  cancelDeleteBtn: { flex: 1, paddingVertical: 12, borderRadius: 12, borderWidth: 1.5, borderColor: '#E2E8F0', alignItems: 'center', backgroundColor: '#F8FAFC' },
  cancelDeleteText: { fontSize: 14, fontWeight: '700', color: '#64748B' },
  confirmDeleteBtn: { flex: 1, paddingVertical: 12, borderRadius: 12, backgroundColor: '#EF4444', alignItems: 'center' },
  confirmDeleteText: { fontSize: 14, fontWeight: '800', color: '#FFFFFF' },
});