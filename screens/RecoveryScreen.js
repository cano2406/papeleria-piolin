import React, { useState } from 'react';
import { 
  StyleSheet, Text, View, TextInput, TouchableOpacity, 
  SafeAreaView, KeyboardAvoidingView, Platform, ScrollView 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

export default function RecoveryScreen({ navigation }) {
  const [email, setEmail] = useState('');

  const handleRecovery = () => {
    if (!email) {
      console.log('Error: Ingresa tu correo');
      return;
    }
    console.log('Correo de recuperación enviado');
    navigation.navigate('Login');
  };

  return (
    <LinearGradient colors={['#1A0B2E', '#0F0518']} style={styles.container}>
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={styles.scrollContainer}>
            
            <View style={styles.recoveryContainer}>
              
              {/* Botón Volver alineado arriba */}
              <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
                <Text style={styles.backButtonText}>Volver al login</Text>
              </TouchableOpacity>

              {/* Tarjeta Blanca Expandida */}
              <View style={styles.card}>
                
                {/* Icono central (Candado) */}
                <View style={styles.iconContainer}>
                  <View style={styles.circleBackground}>
                    <Ionicons name="lock-closed" size={60} color="#1A0B2E" />
                  </View>
                  {/* Decoración de puntos amarillos */}
                  <View style={styles.decorDot1} />
                  <View style={styles.decorDot2} />
                </View>

                <Text style={styles.cardTitle}>Recuperar Contraseña</Text>
                <Text style={styles.cardSubtitle}>
                  Ingresa tu correo y te enviaremos un enlace para restablecer tu contraseña.
                </Text>

                {/* Input Correo con borde amarillo */}
                <View style={styles.inputContainer}>
                  <Ionicons name="mail-outline" size={22} color="#FF4500" style={styles.icon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Correo electrónico"
                    placeholderTextColor="#94A3B8"
                    value={email}
                    onChangeText={setEmail}
                    autoCapitalize="none"
                    keyboardType="email-address"
                  />
                </View>

                {/* Botón Naranja con Degradado y Texto Oscuro */}
                <TouchableOpacity style={styles.buttonWrapper} onPress={handleRecovery}>
                  <LinearGradient 
                    colors={['#FF8C00', '#FF4500']} 
                    start={{ x: 0, y: 0 }} 
                    end={{ x: 1, y: 0 }} 
                    style={styles.primaryButton}
                  >
                    <Text style={styles.primaryButtonText}>Enviar enlace</Text>
                  </LinearGradient>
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
  
  // Ajuste: Quitamos el 'justifyContent: center' para que la tarjeta suba y ocupe el espacio
  scrollContainer: { 
    flexGrow: 1, 
    paddingHorizontal: 15, 
    paddingTop: 20, // Espacio desde la barra de estado
    paddingBottom: 40 // Espacio al final
  },
  
  recoveryContainer: { width: '100%', maxWidth: 450, alignSelf: 'center' },
  
  // Botón de volver: quitamos el marginBottom grande para que quede pegado arriba
  backButton: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginBottom: 10, 
    paddingVertical: 5,
    marginLeft: 10 
  },
  backButtonText: { 
    color: '#FFFFFF', 
    fontSize: 16, 
    fontWeight: '600', 
    marginLeft: 10 
  },
  
  // Tarjeta blanca: aumentamos el padding vertical para hacerla más alta
  card: { 
    backgroundColor: '#FFFFFF', 
    borderRadius: 30, 
    paddingVertical: 50, // <--- AUMENTADO para que la tarjeta sea más alta
    paddingHorizontal: 25, 
    alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 10, elevation: 8 
  },
  
  iconContainer: { marginBottom: 20, position: 'relative' },
  circleBackground: { 
    width: 130, 
    height: 130, 
    borderRadius: 65, 
    backgroundColor: '#EEF2FF', 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  decorDot1: { position: 'absolute', top: 10, right: 15, width: 12, height: 12, borderRadius: 6, backgroundColor: '#FFD700', transform: [{ rotate: '45deg' }] },
  decorDot2: { position: 'absolute', bottom: 20, right: 5, width: 8, height: 8, borderRadius: 4, backgroundColor: '#FF8C00' },
  
  cardTitle: { fontSize: 26, fontWeight: '800', color: '#1A0B2E', textAlign: 'center', marginBottom: 10 },
  cardSubtitle: { fontSize: 15, color: '#64748B', textAlign: 'center', marginBottom: 25, lineHeight: 22 },
  
  inputContainer: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#FFFFFF', 
    borderWidth: 2, 
    borderColor: '#FFD700', 
    borderRadius: 12, 
    paddingHorizontal: 15, 
    height: 55, 
    width: '100%',
    marginBottom: 25 // Un poco más de espacio antes del botón
  },
  icon: { marginRight: 10 },
  input: { flex: 1, fontSize: 15, color: '#1E293B' },
  
  buttonWrapper: { width: '100%', marginBottom: 10 },
  primaryButton: { borderRadius: 12, paddingVertical: 16, alignItems: 'center' },
  primaryButtonText: { color: '#1A0B2E', fontSize: 17, fontWeight: '800' },
});