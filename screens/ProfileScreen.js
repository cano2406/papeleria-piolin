import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  Modal, TextInput, ActivityIndicator, Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

export default function ProfileScreen({ navigation, route }) {
  const usuarioParam = route?.params?.usuario;

  const [usuarioActual, setUsuarioActual] = useState(
    usuarioParam || {
      id_usuario: 4,
      nombre: 'irvin',
      rol: 'administrador',
      correo: 'irvin24@gmail.com',
    }
  );

  useEffect(() => {
    if (usuarioParam) {
      setUsuarioActual(usuarioParam);
    }
  }, [usuarioParam]);

  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const styleId = 'fix-autofill-piolin-profile';
      if (!document.getElementById(styleId)) {
        const style = document.createElement('style');
        style.id = styleId;
        style.innerHTML = `
          input, input:focus, input:active,
          input:-webkit-autofill,
          input:-webkit-autofill:hover,
          input:-webkit-autofill:focus,
          input:-webkit-autofill:active {
            background-color: transparent !important;
            color: #1A0B2E !important;
            -webkit-text-fill-color: #1A0B2E !important;
            -webkit-box-shadow: 0 0 0 1000px #F8FAFC inset !important;
            box-shadow: none !important;
            outline: none !important;
          }
        `;
        document.head.appendChild(style);
      }
    }
  }, []);

  const webNoOutline = Platform.OS === 'web' ? {
    outlineStyle: 'none',
    outlineWidth: 0,
    boxShadow: 'none',
  } : {};

  const [modalPasswordVisible, setModalPasswordVisible] = useState(false);
  const [passwordNueva, setPasswordNueva] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [guardando, setGuardando] = useState(false);

  const iniciales = (usuarioActual.nombre || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  const handleGuardarPassword = async () => {
    if (!passwordNueva.trim()) {
      alert('Por favor ingresa la nueva contraseña.');
      return;
    }

    try {
      setGuardando(true);
      const response = await fetch('http://localhost:5000/recuperar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          correo: usuarioActual.correo,
          nueva_contraseña: passwordNueva,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setModalPasswordVisible(false);
        setPasswordNueva('');
        setShowNewPassword(false);
        alert('Contraseña actualizada en la base de datos correctamente.');
      } else {
        alert(data.mensaje || 'No se pudo actualizar la contraseña.');
      }
    } catch (error) {
      console.log('Error al actualizar contraseña:', error);
      alert('No se pudo conectar con el servidor. Verifica que api.py esté corriendo.');
    } finally {
      setGuardando(false);
    }
  };

  const esAdministrador = (usuarioActual.rol || '').toLowerCase() === 'administrador';

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Papelería</Text>
          <Text style={styles.headerSubtitle}>Piolín</Text>
        </View>
      </View>

      <View style={styles.bodyWrapper}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

          <View style={styles.avatarContainer}>
            <LinearGradient colors={['#FFB800', '#FF5500']} style={styles.avatarGradient}>
              <Text style={styles.avatarText}>{iniciales}</Text>
            </LinearGradient>
          </View>

          <Text style={styles.userName}>{usuarioActual.nombre}</Text>
          <Text style={styles.userRole}>{usuarioActual.rol}</Text>

          <View style={styles.emailContainer}>
            <Ionicons name="mail-outline" size={16} color="#64748B" style={{ marginRight: 6 }} />
            <Text style={styles.userEmail}>{usuarioActual.correo}</Text>
          </View>

          <View style={styles.buttonsContainer}>

            {esAdministrador && (
              <TouchableOpacity
                style={[styles.outlineButton, webNoOutline]}
                onPress={() => navigation.navigate('Users')}
              >
                <Ionicons name="settings-outline" size={22} color="#FF7A00" style={styles.buttonIcon} />
                <View style={styles.buttonTextContainer}>
                  <Text style={styles.outlineButtonText}>Administrar usuarios</Text>
                  <Text style={styles.outlineButtonSubText}>(solo administrador)</Text>
                </View>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={[styles.outlineButton, webNoOutline]}
              onPress={() => setModalPasswordVisible(true)}
            >
              <Ionicons name="lock-closed-outline" size={22} color="#FF7A00" style={styles.buttonIcon} />
              <Text style={styles.outlineButtonText}>Cambiar Contraseña</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.logoutButton, webNoOutline]}
              onPress={() => navigation.navigate('Login')}
            >
              <LinearGradient
                colors={['#FFB800', '#FF5500']}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={styles.gradientButton}
              >
                <Ionicons name="log-out-outline" size={22} color="#1A0B2E" style={styles.buttonIcon} />
                <Text style={styles.logoutButtonText}>Cerrar Sesión</Text>
              </LinearGradient>
            </TouchableOpacity>

          </View>
        </ScrollView>
      </View>

      {/* MODAL: NUEVA CONTRASEÑA */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={modalPasswordVisible}
        onRequestClose={() => setModalPasswordVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>

            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Nueva Contraseña</Text>
              <TouchableOpacity
                style={webNoOutline}
                onPress={() => {
                  setModalPasswordVisible(false);
                  setShowNewPassword(false);
                }}
              >
                <Ionicons name="close" size={22} color="#64748B" />
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>Nueva Contraseña para {usuarioActual.correo}:</Text>

            <View style={styles.passwordInputWrapper}>
              <TextInput
                style={[styles.passwordInput, webNoOutline]}
                secureTextEntry={!showNewPassword}
                placeholder="Ingresa nueva contraseña"
                placeholderTextColor="#94A3B8"
                value={passwordNueva}
                onChangeText={setPasswordNueva}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <TouchableOpacity
                style={webNoOutline}
                onPress={() => setShowNewPassword(!showNewPassword)}
                activeOpacity={0.7}
              >
                <Ionicons
                  name={showNewPassword ? 'eye-outline' : 'eye-off-outline'}
                  size={20}
                  color="#475569"
                />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[styles.modalActionBtn, webNoOutline]}
              onPress={handleGuardarPassword}
              disabled={guardando}
            >
              <LinearGradient
                colors={['#FFB800', '#FF5500']}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={styles.gradientButtonModal}
              >
                {guardando ? (
                  <ActivityIndicator color="#1A0B2E" />
                ) : (
                  <Text style={styles.modalActionText}>Guardar Cambios</Text>
                )}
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
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#FFFFFF' },
  headerSubtitle: { fontSize: 26, fontWeight: '900', color: '#FFE600', marginTop: -2 },
  bodyWrapper: { flex: 1, backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, overflow: 'hidden' },
  content: { alignItems: 'center', paddingTop: 30, paddingHorizontal: 20, paddingBottom: 40 },
  avatarContainer: { marginBottom: 16 },
  avatarGradient: { width: 90, height: 90, borderRadius: 45, justifyContent: 'center', alignItems: 'center', elevation: 4 },
  avatarText: { fontSize: 32, fontWeight: '900', color: '#1A0B2E' },
  userName: { fontSize: 18, fontWeight: '800', color: '#1A0B2E', marginBottom: 4, textAlign: 'center' },
  userRole: { fontSize: 14, fontWeight: '600', color: '#64748B', marginBottom: 12 },
  emailContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 30, backgroundColor: '#F8FAFC', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 20, borderWidth: 1, borderColor: '#E2E8F0' },
  userEmail: { fontSize: 13, fontWeight: '600', color: '#64748B' },
  buttonsContainer: { width: '100%' },
  outlineButton: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: '#DDD6FE', backgroundColor: '#F5F3FF', borderRadius: 14, paddingVertical: 14, paddingHorizontal: 16, marginBottom: 12, elevation: 2 },
  buttonIcon: { marginRight: 14 },
  buttonTextContainer: { flex: 1 },
  outlineButtonText: { fontSize: 14, fontWeight: '800', color: '#1A0B2E' },
  outlineButtonSubText: { fontSize: 11, fontWeight: '600', color: '#7C3AED', marginTop: 1 },
  logoutButton: { borderRadius: 14, overflow: 'hidden', marginTop: 6, elevation: 4 },
  gradientButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14 },
  logoutButtonText: { fontSize: 14, fontWeight: '900', color: '#1A0B2E' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(18, 5, 36, 0.7)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalContent: { backgroundColor: '#FFFFFF', borderRadius: 20, width: '100%', maxWidth: 360, padding: 20, elevation: 5 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, borderBottomWidth: 1, borderBottomColor: '#F1F5F9', paddingBottom: 10 },
  modalTitle: { fontSize: 16, fontWeight: '800', color: '#1A0B2E' },
  inputLabel: { fontSize: 13, fontWeight: '700', color: '#64748B', marginBottom: 8 },
  passwordInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    paddingHorizontal: 12,
    marginBottom: 16,
    height: 46,
  },
  passwordInput: {
    flex: 1,
    fontSize: 14,
    color: '#1A0B2E',
    paddingVertical: 0,
  },
  modalActionBtn: { borderRadius: 12, overflow: 'hidden', marginTop: 6 },
  gradientButtonModal: { paddingVertical: 12, alignItems: 'center', justifyContent: 'center' },
  modalActionText: { color: '#1A0B2E', fontSize: 14, fontWeight: '900' },
});