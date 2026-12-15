import React, { useState } from 'react';
import {
  StyleSheet, Text, View, TextInput, TouchableOpacity,
  SafeAreaView, KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const API_URL = 'https://papeleria-piolin-production.up.railway.app';

export default function RecoveryScreen({ navigation }) {
  const [paso, setPaso] = useState(1); // 1: verificar correo, 2: cambiar contraseña
  const [correo, setCorreo] = useState('');
  const [nuevaPassword, setNuevaPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [mensaje, setMensaje] = useState('');

  const verificarCorreo = async () => {
    if (!correo.trim()) {
      setMensaje('Por favor ingresa tu correo electrónico.');
      return;
    }
    try {
      setLoading(true);
      setMensaje('');
      const response = await fetch(`${API_URL}/verificar-correo`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ correo: correo.trim() }),
      });
      const data = await response.json();
      if (response.ok && data.existe) {
        setPaso(2);
      } else {
        setMensaje('El correo no está registrado en el sistema.');
      }
    } catch (error) {
      setMensaje('Error de conexión. Verifica que api.py esté corriendo.');
    } finally {
      setLoading(false);
    }
  };

  const cambiarPassword = async () => {
    if (!nuevaPassword.trim()) {
      setMensaje('Por favor ingresa tu nueva contraseña.');
      return;
    }
    try {
      setLoading(true);
      setMensaje('');
      const response = await fetch(`${API_URL}/recuperar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          correo: correo.trim(),
          nueva_contraseña: nuevaPassword,
        }),
      });
      const data = await response.json();
      if (response.ok && data.success) {
        alert('¡Contraseña actualizada con éxito! Ya puedes iniciar sesión.');
        navigation.navigate('Login');
      } else {
        setMensaje(data.mensaje || 'No se pudo actualizar la contraseña.');
      }
    } catch (error) {
      setMensaje('Error de conexión. Verifica que api.py esté corriendo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={['#1A0B2E', '#0F0518']} style={styles.container}>
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={styles.scrollContainer}>
            <View style={styles.recoveryContainer}>
              <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
                <Text style={styles.backButtonText}>Volver al login</Text>
              </TouchableOpacity>

              <View style={styles.card}>
                <View style={styles.iconContainer}>
                  <View style={styles.circleBackground}>
                    <Ionicons name="lock-closed" size={60} color="#1A0B2E" />
                  </View>
                  <View style={styles.decorDot1} />
                  <View style={styles.decorDot2} />
                </View>

                <Text style={styles.cardTitle}>
                  {paso === 1 ? 'Recuperar Contraseña' : 'Nueva Contraseña'}
                </Text>
                <Text style={styles.cardSubtitle}>
                  {paso === 1
                    ? 'Ingresa tu correo para verificar tu cuenta.'
                    : 'Ingresa tu nueva contraseña para acceder.'}
                </Text>

                {paso === 1 ? (
                  <>
                    <View style={styles.inputContainer}>
                      <Ionicons name="mail-outline" size={22} color="#FF4500" style={styles.icon} />
                      <TextInput
                        style={styles.input}
                        placeholder="Correo electrónico"
                        placeholderTextColor="#94A3B8"
                        value={correo}
                        onChangeText={setCorreo}
                        autoCapitalize="none"
                        keyboardType="email-address"
                      />
                    </View>
                    <TouchableOpacity style={styles.buttonWrapper} onPress={verificarCorreo} disabled={loading}>
                      <LinearGradient colors={['#FFB800', '#FF5500']} style={styles.primaryButton}>
                        {loading ? <ActivityIndicator color="#1A0B2E" /> : <Text style={styles.primaryButtonText}>Verificar Correo</Text>}
                      </LinearGradient>
                    </TouchableOpacity>
                  </>
                ) : (
                  <>
                    <View style={styles.inputContainer}>
                      <Ionicons name="lock-closed-outline" size={22} color="#FF4500" style={styles.icon} />
                      <TextInput
                        style={styles.input}
                        placeholder="Nueva Contraseña"
                        placeholderTextColor="#94A3B8"
                        secureTextEntry={!showPassword}
                        value={nuevaPassword}
                        onChangeText={setNuevaPassword}
                      />
                      <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                        <Ionicons name={showPassword ? "eye-outline" : "eye-off-outline"} size={20} color="#1E293B" />
                      </TouchableOpacity>
                    </View>
                    <TouchableOpacity style={styles.buttonWrapper} onPress={cambiarPassword} disabled={loading}>
                      <LinearGradient colors={['#FFB800', '#FF5500']} style={styles.primaryButton}>
                        {loading ? <ActivityIndicator color="#1A0B2E" /> : <Text style={styles.primaryButtonText}>Cambiar Contraseña</Text>}
                      </LinearGradient>
                    </TouchableOpacity>
                  </>
                )}

                {mensaje !== '' && (
                  <View style={styles.errorBanner}>
                    <Ionicons name="alert-circle" size={18} color="#DC2626" />
                    <Text style={styles.errorText}>{mensaje}</Text>
                  </View>
                )}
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
  scrollContainer: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 20, paddingVertical: 40 },
  recoveryContainer: { width: '100%', maxWidth: 500, alignSelf: 'center' },
  backButton: { flexDirection: 'row', alignItems: 'center', marginBottom: 15, paddingVertical: 5 },
  backButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600', marginLeft: 10 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 30, paddingVertical: 40, paddingHorizontal: 25, alignItems: 'center', elevation: 8 },
  iconContainer: { marginBottom: 20, position: 'relative' },
  circleBackground: { width: 130, height: 130, borderRadius: 65, backgroundColor: '#EEF2FF', justifyContent: 'center', alignItems: 'center' },
  decorDot1: { position: 'absolute', top: 10, right: 15, width: 12, height: 12, borderRadius: 6, backgroundColor: '#FFD700', transform: [{ rotate: '45deg' }] },
  decorDot2: { position: 'absolute', bottom: 20, right: 5, width: 8, height: 8, borderRadius: 4, backgroundColor: '#FF8C00' },
  cardTitle: { fontSize: 24, fontWeight: '800', color: '#1A0B2E', textAlign: 'center', marginBottom: 10 },
  cardSubtitle: { fontSize: 14, color: '#64748B', textAlign: 'center', marginBottom: 25, lineHeight: 20 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderWidth: 2, borderColor: '#FFD700', borderRadius: 12, paddingHorizontal: 15, height: 55, width: '100%', marginBottom: 20 },
  icon: { marginRight: 10 },
  input: { flex: 1, fontSize: 15, color: '#1E293B' },
  buttonWrapper: { width: '100%', marginBottom: 10 },
  primaryButton: { borderRadius: 12, paddingVertical: 16, alignItems: 'center' },
  primaryButtonText: { color: '#1A0B2E', fontSize: 17, fontWeight: '800' },
  errorBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FEE2E2', padding: 10, borderRadius: 10, marginTop: 15, gap: 8 },
  errorText: { fontSize: 12, fontWeight: '700', color: '#DC2626', flex: 1 },
});