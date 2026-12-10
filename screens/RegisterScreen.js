import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Picker } from '@react-native-picker/picker';

export default function RegisterScreen({ navigation }) {

  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');
  const [regRole, setRegRole] = useState('empleado');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const styleId = 'fix-picker-piolin-register';
      if (!document.getElementById(styleId)) {
        const style = document.createElement('style');
        style.id = styleId;
        style.innerHTML = `
          select, select option {
            background-color: #FFFFFF !important;
            color: #1E293B !important;
          }
          select option:checked, select option:hover {
            background-color: #FFF7ED !important;
            color: #FF4500 !important;
          }
          input, input:focus, input:active,
          input:-webkit-autofill,
          input:-webkit-autofill:hover,
          input:-webkit-autofill:focus,
          input:-webkit-autofill:active {
            background-color: #FFFFFF !important;
            color: #1E293B !important;
            -webkit-text-fill-color: #1E293B !important;
            -webkit-box-shadow: 0 0 0 1000px #FFFFFF inset !important;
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

  const handleRegister = async () => {

    if (!regName.trim() || !regEmail.trim() || !regPassword.trim() || !regConfirm.trim()) {
      alert('Por favor completa todos los campos.');
      return;
    }

    if (regPassword !== regConfirm) {
      alert('Las contraseñas no coinciden.');
      return;
    }

    try {
      setLoading(true);
      const response = await fetch('http://localhost:5000/usuarios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: regName.trim(),
          correo: regEmail.trim(),
          contraseña_hash: regPassword,
          rol: regRole.toLowerCase()
        })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        alert('¡Cuenta creada con éxito! Ahora puedes iniciar sesión.');
        navigation.navigate('Login');
      } else {
        alert(data.mensaje || 'No se pudo registrar el usuario.');
      }
    } catch (error) {
      console.log('Error al registrar:', error);
      alert('No se pudo conectar con el servidor. Verifica que api.py esté encendido.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={['#1A0B2E', '#0F0518']}
      style={styles.container}
    >

      <SafeAreaView style={{ flex: 1 }}>

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >

          <ScrollView contentContainerStyle={styles.scrollContainer}>

            <View style={styles.registerContainer}>

              {/* Botón Volver */}
              <TouchableOpacity
                onPress={() => navigation.goBack()}
                style={[styles.backButton, webNoOutline]}
              >
                <Ionicons
                  name="arrow-back"
                  size={24}
                  color="#FFFFFF"
                />

                <Text style={styles.backButtonText}>
                  Volver al login
                </Text>
              </TouchableOpacity>

              {/* Tarjeta Blanca */}
              <View style={styles.card}>

                <Text style={styles.cardTitle}>
                  Crear Cuenta
                </Text>

                <Text style={styles.cardSubtitle}>
                  Regístrate para comenzar
                </Text>

                {/* Nombre */}
                <View style={styles.inputContainer}>

                  <Ionicons
                    name="person-outline"
                    size={20}
                    color="#FF4500"
                    style={styles.icon}
                  />

                  <TextInput
                    style={[styles.input, webNoOutline]}
                    placeholder="Nombre completo"
                    placeholderTextColor="#94A3B8"
                    value={regName}
                    onChangeText={setRegName}
                  />

                </View>

                {/* Correo */}
                <View style={styles.inputContainer}>

                  <Ionicons
                    name="mail-outline"
                    size={20}
                    color="#FF4500"
                    style={styles.icon}
                  />

                  <TextInput
                    style={[styles.input, webNoOutline]}
                    placeholder="Correo electrónico"
                    placeholderTextColor="#94A3B8"
                    value={regEmail}
                    onChangeText={setRegEmail}
                    autoCapitalize="none"
                    keyboardType="email-address"
                  />

                </View>

                {/* Contraseña */}
                <View style={styles.inputContainer}>

                  <Ionicons
                    name="lock-closed-outline"
                    size={20}
                    color="#FF4500"
                    style={styles.icon}
                  />

                  <TextInput
                    style={[styles.input, webNoOutline]}
                    placeholder="Contraseña"
                    placeholderTextColor="#94A3B8"
                    secureTextEntry={!showPassword}
                    value={regPassword}
                    onChangeText={setRegPassword}
                  />

                  <TouchableOpacity
                    style={[styles.eyeButton, webNoOutline]}
                    onPress={() => setShowPassword(!showPassword)}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                      size={20}
                      color="#FF4500"
                    />
                  </TouchableOpacity>

                </View>

                {/* Confirmar Contraseña */}
                <View style={styles.inputContainer}>

                  <Ionicons
                    name="lock-closed-outline"
                    size={20}
                    color="#FF4500"
                    style={styles.icon}
                  />

                  <TextInput
                    style={[styles.input, webNoOutline]}
                    placeholder="Confirmar contraseña"
                    placeholderTextColor="#94A3B8"
                    secureTextEntry={!showConfirm}
                    value={regConfirm}
                    onChangeText={setRegConfirm}
                  />

                  <TouchableOpacity
                    style={[styles.eyeButton, webNoOutline]}
                    onPress={() => setShowConfirm(!showConfirm)}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name={showConfirm ? 'eye-outline' : 'eye-off-outline'}
                      size={20}
                      color="#FF4500"
                    />
                  </TouchableOpacity>

                </View>

                {/* Selector de Rol */}
                <Text style={styles.labelRol}>
                  Rol:
                </Text>

                <View style={styles.pickerContainer}>

                  <Picker
                    selectedValue={regRole}
                    onValueChange={(itemValue) => setRegRole(itemValue)}
                    style={[
                      styles.picker,
                      Platform.OS === 'web' && {
                        border: 'none',
                        outline: 'none',
                        boxShadow: 'none',
                        paddingLeft: 12,
                        paddingRight: 35,
                        appearance: 'none',
                        WebkitAppearance: 'none',
                        backgroundColor: '#FFFFFF',
                        color: '#1E293B',
                      }
                    ]}
                    dropdownIconColor="transparent"
                  >

                    <Picker.Item
                      label="Empleado"
                      value="empleado"
                      color="#1E293B"
                      style={{ backgroundColor: '#FFFFFF', color: '#1E293B' }}
                    />

                    <Picker.Item
                      label="Administrador"
                      value="administrador"
                      color="#1E293B"
                      style={{ backgroundColor: '#FFFFFF', color: '#1E293B' }}
                    />

                  </Picker>

                  <View style={styles.pickerIcon}>
                    <Ionicons
                      name="chevron-down"
                      size={18}
                      color="#64748B"
                    />
                  </View>

                </View>

                {/* Botón Registrarse */}
                <TouchableOpacity
                  style={[styles.registerButton, webNoOutline]}
                  onPress={handleRegister}
                  disabled={loading}
                >

                  <LinearGradient
                    colors={['#FF8C00', '#FF4500']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.gradientButton}
                  >
                    {loading ? (
                      <ActivityIndicator color="#1A0B2E" />
                    ) : (
                      <Text style={styles.registerButtonText}>
                        Registrarse
                      </Text>
                    )}
                  </LinearGradient>

                </TouchableOpacity>

                {/* Enlace Login */}
                <TouchableOpacity
                  style={[styles.footerLink, webNoOutline]}
                  onPress={() => navigation.navigate('Login')}
                >

                  <Text style={styles.footerLinkText}>
                    ¿Ya tienes cuenta?{' '}
                    <Text style={styles.footerLinkBold}>
                      Iniciar sesión
                    </Text>
                  </Text>

                </TouchableOpacity>

              </View>
            </View>

          </ScrollView>

        </KeyboardAvoidingView>

      </SafeAreaView>

    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContainer: { flexGrow: 1, justifyContent: 'center', padding: 20 },
  registerContainer: { width: '100%', maxWidth: 420, alignSelf: 'center' },
  backButton: { flexDirection: 'row', alignItems: 'center', marginBottom: 15, paddingVertical: 5 },
  backButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600', marginLeft: 10 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 30, padding: 25, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 10, elevation: 8 },
  cardTitle: { fontSize: 28, fontWeight: '800', color: '#FF4500', textAlign: 'center', marginBottom: 5 },
  cardSubtitle: { fontSize: 15, color: '#64748B', textAlign: 'center', marginBottom: 25 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderWidth: 2, borderColor: '#FFD700', borderRadius: 12, paddingHorizontal: 15, height: 55, marginBottom: 15 },
  icon: { marginRight: 10 },
  input: { flex: 1, fontSize: 15, color: '#1E293B', minWidth: 0 },
  eyeButton: { width: 36, height: 40, marginLeft: 8, marginRight: 2, alignItems: 'center', justifyContent: 'center' },
  labelRol: { fontSize: 15, fontWeight: '700', color: '#1E293B', marginBottom: 8, marginLeft: 5 },
  pickerContainer: { borderWidth: 2, borderColor: '#FFD700', borderRadius: 12, marginBottom: 20, backgroundColor: '#FFFFFF', height: 55, justifyContent: 'center', overflow: 'hidden', position: 'relative' },
  picker: { height: 55, width: '100%', color: '#1E293B', backgroundColor: '#FFFFFF', borderWidth: 0, outlineStyle: 'none', boxShadow: 'none', paddingLeft: 12, paddingRight: 35, boxSizing: 'border-box' },
  pickerIcon: { position: 'absolute', right: 14, top: 0, height: 55, justifyContent: 'center', pointerEvents: 'none' },
  registerButton: { borderRadius: 12, overflow: 'hidden', marginBottom: 20 },
  gradientButton: { paddingVertical: 16, alignItems: 'center' },
  registerButtonText: { color: '#1A0B2E', fontSize: 17, fontWeight: '800' },
  footerLink: { alignItems: 'center', paddingVertical: 5 },
  footerLinkText: { color: '#64748B', fontSize: 14 },
  footerLinkBold: { color: '#1A0B2E', fontWeight: '700' }
});