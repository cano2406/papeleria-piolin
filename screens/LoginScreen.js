import React, { useState, useEffect } from 'react';
import {
  StyleSheet, Text, View, TextInput, TouchableOpacity,
  SafeAreaView, KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

export default function LoginScreen({ navigation }) {
  const [loginUser, setLoginUser] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const styleId = 'fix-autofill-piolin-login';
      if (!document.getElementById(styleId)) {
        const style = document.createElement('style');
        style.id = styleId;
        style.innerHTML = `
          input, input:focus, input:active,
          input:-webkit-autofill,
          input:-webkit-autofill:hover,
          input:-webkit-autofill:focus,
          input:-webkit-autofill:active {
            background-color: #FFFFFF !important;
            background: #FFFFFF !important;
            color: #1E293B !important;
            -webkit-text-fill-color: #1E293B !important;
            -webkit-box-shadow: 0 0 0 1000px #FFFFFF inset !important;
            box-shadow: none !important;
            outline: none !important;
            border: none !important;
            opacity: 1 !important;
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

  const handleLogin = async () => {
    if (!loginUser.trim() || !loginPassword.trim()) {
      alert('Por favor ingresa tu usuario y contraseña.');
      return;
    }

    try {
      setLoading(true);
      const response = await fetch('http://localhost:5000/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          correo: loginUser.trim(),
          contraseña_hash: loginPassword,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        navigation.navigate('Main', { usuario: data.usuario });
      } else {
        alert(data.mensaje || 'Usuario o contraseña incorrectos.');
      }
    } catch (error) {
      console.log('Error en login:', error);
      alert('No se pudo conectar con el servidor. Verifica que api.py esté corriendo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={['#1A0B2E', '#0F0518']} style={styles.container}>
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={styles.scrollContainer}>

            {/* Anillos Decorativos */}
            <View style={styles.ringTopRight}>
              <View style={styles.ringInnerOrange}>
                <View style={styles.ringCenterRed} />
              </View>
            </View>

            <View style={styles.ringBottomLeft}>
              <View style={styles.ringInnerOrange}>
                <View style={styles.ringCenterRed} />
              </View>
            </View>

            {/* Contenido Principal */}
            <View style={styles.formWrapper}>
              <Text style={styles.title}>Papelería{'\n'}<Text style={styles.highlight}>Piolín</Text></Text>
              <Text style={styles.subtitle}>Organiza. Controla. Crece.</Text>

              {/* Input Usuario */}
              <View style={styles.inputContainer}>
                <Ionicons name="person-outline" size={18} color="#FF4500" style={styles.icon} />
                <TextInput
                  style={[styles.input, webNoOutline]}
                  placeholder="Usuario"
                  placeholderTextColor="#94A3B8"
                  value={loginUser}
                  onChangeText={setLoginUser}
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="off"
                />
              </View>

              {/* Input Contraseña */}
              <View style={styles.inputContainer}>
                <Ionicons name="lock-closed-outline" size={18} color="#FF4500" style={styles.icon} />
                <TextInput
                  style={[styles.input, webNoOutline]}
                  placeholder="Contraseña"
                  placeholderTextColor="#94A3B8"
                  secureTextEntry={!showPassword}
                  value={loginPassword}
                  onChangeText={setLoginPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="off"
                />
                <TouchableOpacity
                  style={webNoOutline}
                  onPress={() => setShowPassword(!showPassword)}
                  activeOpacity={0.7}
                >
                  <Ionicons name={showPassword ? "eye-outline" : "eye-off-outline"} size={18} color="#1E293B" />
                </TouchableOpacity>
              </View>

              {/* Botón Naranja */}
              <TouchableOpacity
                onPress={handleLogin}
                style={[styles.buttonWrapper, webNoOutline]}
                disabled={loading}
                activeOpacity={0.85}
              >
                <LinearGradient
                  colors={['#FF8C00', '#FF4500']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.primaryButton}
                >
                  {loading ? (
                    <ActivityIndicator color="#1A0B2E" />
                  ) : (
                    <Text style={styles.primaryButtonText}>Iniciar Sesión</Text>
                  )}
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity style={[styles.textLink, webNoOutline]} onPress={() => navigation.navigate('Recovery')}>
                <Text style={styles.textLinkText}>Recuperar Contraseña</Text>
              </TouchableOpacity>

              <TouchableOpacity style={[styles.textLink, webNoOutline]} onPress={() => navigation.navigate('Register')}>
                <Text style={styles.textLinkText}>Crear Cuenta</Text>
              </TouchableOpacity>
            </View>

          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContainer: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 25, overflow: 'hidden' },
  ringTopRight: { position: 'absolute', top: -80, right: -80, width: 260, height: 260, borderRadius: 130, borderWidth: 40, borderColor: '#E63E00', justifyContent: 'center', alignItems: 'center' },
  ringInnerOrange: { width: 130, height: 130, borderRadius: 65, borderWidth: 30, borderColor: '#FF6600', justifyContent: 'center', alignItems: 'center' },
  ringCenterRed: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#E63E00' },
  ringBottomLeft: { position: 'absolute', bottom: -100, left: -100, width: 320, height: 320, borderRadius: 160, borderWidth: 50, borderColor: '#FF6600', justifyContent: 'center', alignItems: 'center' },
  formWrapper: { width: '100%', maxWidth: 400, alignSelf: 'center', zIndex: 1, alignItems: 'center' },
  title: { fontSize: 48, fontWeight: '800', color: '#FFFFFF', lineHeight: 55, marginBottom: 10, textAlign: 'center' },
  highlight: { color: '#FFD700' },
  subtitle: { fontSize: 16, color: '#E2E8F0', marginBottom: 40, textAlign: 'center' },
  inputContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 0,
    marginBottom: 16,
    paddingHorizontal: 15,
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    overflow: 'hidden',
  },
  icon: { marginRight: 14 },
  input: {
    flex: 1,
    fontSize: 15,
    color: '#1E293B',
    fontWeight: '400',
    backgroundColor: 'transparent',
    borderWidth: 0,
  },
  buttonWrapper: { marginTop: 10, marginBottom: 20, width: '100%' },
  primaryButton: {
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: '#FF4500', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 5, elevation: 5
  },
  primaryButtonText: { color: '#1A0B2E', fontSize: 18, fontWeight: '800' },
  textLink: { alignItems: 'center', paddingVertical: 10 },
  textLinkText: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
});