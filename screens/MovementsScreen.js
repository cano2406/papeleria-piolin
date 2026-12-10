import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  ScrollView, KeyboardAvoidingView, Platform, ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const API_URL = 'http://localhost:5000';

export default function MovementsScreen({ route, navigation }) {
  const params = route?.params || {};
  const productoInicial = params.producto || {
    id: 1,
    nombre: 'Producto',
    stock: 0,
    stock_minimo: 5,
    icon: 'cube-outline',
    color: '#3B82F6',
  };

  const [stockActual, setStockActual] = useState(Number(productoInicial.stock || 0));
  const [tipo, setTipo] = useState('salida'); // 'entrada' | 'salida'
  const [cantidad, setCantidad] = useState(Number(params.cantidad || 1));
  const [comentario, setComentario] = useState('');
  const [guardando, setGuardando] = useState(false);

  const stockMinimo = Number(productoInicial.stock_minimo ?? 5);
  const excedeStock = tipo === 'salida' && cantidad > stockActual;
  const stockFinal =
    tipo === 'entrada'
      ? stockActual + cantidad
      : Math.max(0, stockActual - cantidad);
  const quedaraBajoMinimo = stockFinal <= stockMinimo;

  const handleRegistrarMovimiento = async () => {
    if (!productoInicial.id) {
      alert('No se identificó el ID del producto.');
      return;
    }
    if (cantidad <= 0) {
      alert('La cantidad debe ser mayor a 0.');
      return;
    }
    if (excedeStock) {
      alert(`No hay suficiente stock. Stock actual: ${stockActual}`);
      return;
    }

    try {
      setGuardando(true);
      const response = await fetch(`${API_URL}/movimientos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_producto: productoInicial.id,
          tipo,
          cantidad,
          motivo: comentario.trim(),
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        const nuevoStock = data.stock_nuevo ?? stockFinal;
        setStockActual(nuevoStock);
        const msgAlerta = data.alerta_activa
          ? '\n⚠️ Se generó/actualizó una alerta de stock bajo.'
          : '';
        alert(`${data.mensaje || `Movimiento registrado. Nuevo stock: ${nuevoStock}`}${msgAlerta}`);
        navigation.navigate('Catalog');
      } else {
        alert(data.mensaje || 'No se pudo registrar el movimiento.');
      }
    } catch (error) {
      console.log('Error al registrar movimiento:', error);
      alert('No se pudo conectar con el servidor. Verifica que api.py esté corriendo.');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Registrar Movimiento</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.bodyWrapper}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>

            <View style={styles.productSummaryCard}>
              <View style={[styles.iconBox, { backgroundColor: (productoInicial.color || '#3B82F6') + '15' }]}>
                <Ionicons name={productoInicial.icon || 'cube-outline'} size={28} color={productoInicial.color || '#3B82F6'} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.productName}>{productoInicial.nombre}</Text>
                <View style={styles.stockPill}>
                  <Text style={styles.stockPillText}>Stock Actual: {stockActual}</Text>
                </View>
              </View>
            </View>

            <Text style={styles.label}>Tipo de Movimiento:</Text>
            <View style={styles.typeRow}>
              <TouchableOpacity
                style={[styles.typeBtn, tipo === 'entrada' && styles.typeBtnEntradaActive]}
                onPress={() => setTipo('entrada')}
              >
                <Text style={[styles.typeBtnText, tipo === 'entrada' && styles.typeBtnTextActive]}>
                  Entrada
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.typeBtn, tipo === 'salida' && styles.typeBtnSalidaActive]}
                onPress={() => setTipo('salida')}
              >
                <Text style={[styles.typeBtnText, tipo === 'salida' && styles.typeBtnTextActive]}>
                  Salida
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.qtyHeaderRow}>
              <Text style={styles.label}>Cantidad:</Text>
              <Text style={styles.stockFinalLabel}>Stock final: {stockFinal}</Text>
            </View>

            <View style={styles.qtyBox}>
              <TouchableOpacity
                style={styles.qtyBtn}
                onPress={() => setCantidad((c) => Math.max(1, c - 1))}
              >
                <Text style={styles.qtyBtnText}>−</Text>
              </TouchableOpacity>
              <Text style={styles.qtyValue}>{cantidad}</Text>
              <TouchableOpacity
                style={styles.qtyBtn}
                onPress={() => setCantidad((c) => c + 1)}
              >
                <Text style={styles.qtyBtnText}>+</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Comentario (opcional):</Text>
            <TextInput
              style={styles.commentInput}
              placeholder={tipo === 'entrada' ? 'Ej. Compra a proveedor' : 'Ej. Venta en mostrador'}
              placeholderTextColor="#94A3B8"
              value={comentario}
              onChangeText={setComentario}
              multiline
            />

            {excedeStock && (
              <View style={styles.warningBannerDanger}>
                <Ionicons name="alert-circle" size={18} color="#DC2626" />
                <Text style={styles.warningTextDanger}>
                  La salida ({cantidad}) supera el stock actual ({stockActual}). Ajusta la cantidad para continuar.
                </Text>
              </View>
            )}

            {!excedeStock && quedaraBajoMinimo && (
              <View style={styles.warningBannerAmber}>
                <Ionicons name="warning" size={18} color="#D97706" />
                <Text style={styles.warningTextAmber}>
                  ¡Alerta de stock bajo! El stock final ({stockFinal}) quedará igual o menor al mínimo ({stockMinimo}).
                </Text>
              </View>
            )}

            <TouchableOpacity
              style={[styles.submitBtn, excedeStock && { opacity: 0.6 }]}
              onPress={handleRegistrarMovimiento}
              disabled={guardando || excedeStock}
            >
              <LinearGradient
                colors={['#FFB800', '#FF5500']}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={styles.gradientBtn}
              >
                {guardando ? (
                  <ActivityIndicator color="#1A0B2E" />
                ) : (
                  <Text style={styles.submitBtnText}>Registrar Movimiento</Text>
                )}
              </LinearGradient>
            </TouchableOpacity>

          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#120524' },
  header: { backgroundColor: '#120524', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 24 },
  backButton: { marginTop: 4 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#FFFFFF' },
  bodyWrapper: { flex: 1, backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, overflow: 'hidden' },
  content: { flex: 1, padding: 20 },
  productSummaryCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 16, padding: 14, borderWidth: 1.5, borderColor: '#F1F5F9', marginBottom: 20, elevation: 2 },
  iconBox: { width: 52, height: 52, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  productName: { fontSize: 15, fontWeight: '800', color: '#1A0B2E', marginBottom: 6 },
  stockPill: { backgroundColor: '#D1FAE5', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, alignSelf: 'flex-start' },
  stockPillText: { fontSize: 12, fontWeight: '700', color: '#059669' },
  label: { fontSize: 14, fontWeight: '800', color: '#1A0B2E', marginBottom: 8 },
  typeRow: { flexDirection: 'row', backgroundColor: '#F8FAFC', borderRadius: 14, padding: 4, borderWidth: 1.5, borderColor: '#E2E8F0', marginBottom: 20 },
  typeBtn: { flex: 1, paddingVertical: 11, borderRadius: 10, alignItems: 'center' },
  typeBtnEntradaActive: { backgroundColor: '#FF7A00' },
  typeBtnSalidaActive: { backgroundColor: '#7C3AED' },
  typeBtnText: { fontSize: 13, fontWeight: '700', color: '#64748B' },
  typeBtnTextActive: { color: '#FFFFFF', fontWeight: '800' },
  qtyHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  stockFinalLabel: { fontSize: 12, fontWeight: '800', color: '#7C3AED' },
  qtyBox: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#F8FAFC', borderRadius: 14, borderWidth: 1.5, borderColor: '#E2E8F0', paddingHorizontal: 18, height: 52, marginBottom: 20 },
  qtyBtn: { paddingHorizontal: 10 },
  qtyBtnText: { fontSize: 22, fontWeight: '700', color: '#1A0B2E' },
  qtyValue: { fontSize: 16, fontWeight: '800', color: '#1A0B2E' },
  commentInput: { backgroundColor: '#F8FAFC', borderRadius: 14, borderWidth: 1.5, borderColor: '#E2E8F0', padding: 14, minHeight: 85, fontSize: 13, color: '#1E293B', textAlignVertical: 'top', marginBottom: 20 },
  warningBannerAmber: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#F59E0B',
    padding: 10,
    borderRadius: 12,
    marginBottom: 16,
    gap: 8,
  },
  warningTextAmber: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
    color: '#92400E',
  },
  warningBannerDanger: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#EF4444',
    padding: 10,
    borderRadius: 12,
    marginBottom: 16,
    gap: 8,
  },
  warningTextDanger: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
    color: '#991B1B',
  },
  submitBtn: { borderRadius: 14, overflow: 'hidden', marginBottom: 30, elevation: 4 },
  gradientBtn: { paddingVertical: 15, alignItems: 'center' },
  submitBtnText: { color: '#1A0B2E', fontSize: 14, fontWeight: '900' },
});