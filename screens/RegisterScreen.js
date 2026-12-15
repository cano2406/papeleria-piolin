import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, SafeAreaView, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Picker } from '@react-native-picker/picker';

const API_URL = 'https://papeleria-piolin-production.up.railway.app';

export default function RegisterScreen({ navigation }) {
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');
  const [regRole, setRegRole] = useState('empleado');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleRegister = async () => {
    if (!regName || !regEmail || !regPassword || !regConfirm) {
      alert('Completa todos los campos');
      return;
    }
    if (regPassword !== regConfirm) {
      alert('Las contraseñas no coinciden');
      return;
    }
    try {
      const response = await fetch(`${API_URL}/usuarios`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: regName.trim(),
          correo: regEmail.trim(),
          contraseña_hash: regPassword,
          rol: regRole.toLowerCase(),
        }),
      });
      const data = await response.json();
      if (response.ok && data.success) {
        alert('¡Cuenta creada correctamente!');
        navigation.navigate('Login');
      } else {
        alert(data.mensaje || 'No se pudo crear la cuenta.');
      }
    } catch (error) {
      alert('Verifica que api.py esté corriendo.');
    }
  };

  return (
    <LinearGradient colors={['#1A0B2E', '#0F0518']} style={styles.container}>
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={styles.scrollContainer}>
            <View style={styles.registerContainer}>
              <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
                <Text style={styles.backButtonText}>Volver al login</Text>
              </TouchableOpacity>

              <View style={styles.card}>
                <Text style={styles.cardTitle}>Crear Cuenta</Text>
                <Text style={styles.cardSubtitle}>Regístrate para comenzar</Text>

                <View style={styles.inputContainer}>
                  <Ionicons name="person-outline" size={20} color="#FF4500" style={styles.icon} />
                  <TextInput style={styles.input} placeholder="Nombre completo" placeholderTextColor="#94A3B8" value={regName} onChangeText={setRegName} />
                </View>

                <View style={styles.inputContainer}>
                  <Ionicons name="mail-outline" size={20} color="#FF4500" style={styles.icon} />
                  <TextInput style={styles.input} placeholder="Correo electrónico" placeholderTextColor="#94A3B8" value={regEmail} onChangeText={setRegEmail} autoCapitalize="none" />
                </View>

                <View style={styles.inputContainer}>
                  <Ionicons name="lock-closed-outline" size={20} color="#FF4500" style={styles.icon} />
                  <TextInput style={styles.input} placeholder="Contraseña" placeholderTextColor="#94A3B8" secureTextEntry={!showPassword} value={regPassword} onChangeText={setRegPassword} />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                    <Ionicons name={showPassword ? 'eye-outline' : 'eye-off-outline'} size={20} color="#FF4500" />
                  </TouchableOpacity>
                </View>

                <View style={styles.inputContainer}>
                  <Ionicons name="lock-closed-outline" size={20} color="#FF4500" style={styles.icon} />
                  <TextInput style={styles.input} placeholder="Confirmar contraseña" placeholderTextColor="#94A3B8" secureTextEntry={!showConfirm} value={regConfirm} onChangeText={setRegConfirm} />
                  <TouchableOpacity onPress={() => setShowConfirm(!showConfirm)}>
                    <Ionicons name={showConfirm ? 'eye-outline' : 'eye-off-outline'} size={20} color="#FF4500" />
                  </TouchableOpacity>
                </View>

                <Text style={styles.labelRol}>Rol:</Text>
                <View style={styles.pickerContainer}>
                  <Picker selectedValue={regRole} onValueChange={(v) => setRegRole(v)} style={styles.picker}>
                    <Picker.Item label="Empleado" value="empleado" color="#1E293B" />
                    <Picker.Item label="Administrador" value="administrador" color="#1E293B" />
                  </Picker>
                </View>

                <TouchableOpacity style={styles.registerButton} onPress={handleRegister}>
                  <LinearGradient colors={['#FF8C00', '#FF4500']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.gradientButton}>
                    <Text style={styles.registerButtonText}>Registrarse</Text>
                  </LinearGradient>
                </TouchableOpacity>

                <TouchableOpacity style={styles.footerLink} onPress={() => navigation.navigate('Login')}>
                  <Text style={styles.footerLinkText}>¿Ya tienes cuenta? <Text style={styles.footerLinkBold}>Iniciar sesión</Text></Text>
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
  card: { backgroundColor: '#FFFFFF', borderRadius: 30, padding: 25, elevation: 8 },
  cardTitle: { fontSize: 28, fontWeight: '800', color: '#FF4500', textAlign: 'center', marginBottom: 5 },
  cardSubtitle: { fontSize: 15, color: '#64748B', textAlign: 'center', marginBottom: 25 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderWidth: 2, borderColor: '#FFD700', borderRadius: 12, paddingHorizontal: 15, height: 55, marginBottom: 15 },
  icon: { marginRight: 10 },
  input: { flex: 1, fontSize: 15, color: '#1E293B' },
  labelRol: { fontSize: 15, fontWeight: '700', color: '#1E293B', marginBottom: 8, marginLeft: 5 },
  pickerContainer: { borderWidth: 2, borderColor: '#FFD700', borderRadius: 12, marginBottom: 20, backgroundColor: '#FFFFFF', height: 55, justifyContent: 'center', overflow: 'hidden' },
  picker: { height: 55, width: '100%', color: '#1E293B', backgroundColor: '#FFFFFF' },
  registerButton: { borderRadius: 12, overflow: 'hidden', marginBottom: 20 },
  gradientButton: { paddingVertical: 16, alignItems: 'center' },
  registerButtonText: { color: '#1A0B2E', fontSize: 17, fontWeight: '800' },
  footerLink: { alignItems: 'center', paddingVertical: 5 },
  footerLinkText: { color: '#64748B', fontSize: 14 },
  footerLinkBold: { color: '#1A0B2E', fontWeight: '700' },
});