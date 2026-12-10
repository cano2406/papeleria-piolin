import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  ScrollView, KeyboardAvoidingView, Platform, Image, ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';

const API_URL = 'http://localhost:5000';

const OPCIONES_CATEGORIA = [
  { label: 'Cuadernos', id: 1 },
  { label: 'Plumas', id: 2 },
  { label: 'Oficina', id: 3 },
  { label: 'Juguetes', id: 4 },
  { label: 'Otros', id: 5 },
];

function obtenerIdInicialCategoria(cat) {
  if (typeof cat === 'number') return cat;
  const num = Number(cat);
  if (!Number.isNaN(num) && OPCIONES_CATEGORIA.some((o) => o.id === num)) {
    return num;
  }
  const limpio = String(cat || '').trim().toLowerCase();
  if (limpio === 'juegos') return 4;
  const encontrada = OPCIONES_CATEGORIA.find((o) => o.label.toLowerCase() === limpio);
  return encontrada ? encontrada.id : 5;
}

export default function ProductFormScreen({ route, navigation }) {
  const params = route?.params || {};
  const productoExistente = params.producto || null;
  const esEdicion = productoExistente !== null;

  const precioInicial = productoExistente
    ? String(productoExistente.precio || '').replace('$', '').trim()
    : '';

  const [nombre, setNombre] = useState(productoExistente ? productoExistente.nombre || '' : '');
  const [precio, setPrecio] = useState(precioInicial);
  const [stockInicial, setStockInicial] = useState(
    productoExistente && productoExistente.stock !== undefined
      ? String(productoExistente.stock)
      : ''
  );
  const [stockMinimo, setStockMinimo] = useState(
    productoExistente && productoExistente.stock_minimo !== undefined
      ? String(productoExistente.stock_minimo)
      : '5'
  );
  const [categoriaId, setCategoriaId] = useState(
    productoExistente ? obtenerIdInicialCategoria(productoExistente.categoria) : 1
  );
  const [descripcion, setDescripcion] = useState(
    productoExistente ? productoExistente.descripcion || '' : ''
  );
  const [imagenUri, setImagenUri] = useState(
    productoExistente ? productoExistente.imagen || null : null
  );

  const [errorMsg, setErrorMsg] = useState('');
  const [guardando, setGuardando] = useState(false);

  const seleccionarImagen = async () => {
    const permiso = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permiso.granted) {
      alert('Se necesitan permisos para acceder a la galería de fotos.');
      return;
    }

    const resultado = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
      base64: true,
    });

    if (!resultado.canceled && resultado.assets?.length > 0) {
      const asset = resultado.assets[0];
      const uriFinal = asset.base64
        ? `data:image/jpeg;base64,${asset.base64}`
        : asset.uri;
      setImagenUri(uriFinal);
    }
  };

  const handleGuardar = async () => {
    const precioNum = parseFloat(precio);
    const stockNum = parseInt(stockInicial, 10);
    const minimoNum = parseInt(stockMinimo, 10);

    if (!nombre.trim() || Number.isNaN(precioNum) || Number.isNaN(stockNum)) {
      setErrorMsg('Por favor llena los campos obligatorios: Nombre, Precio y Stock válidos.');
      return;
    }

    setErrorMsg('');
    const payload = {
      nombre: nombre.trim(),
      precio: precioNum,
      stock: stockNum,
      stock_minimo: Number.isNaN(minimoNum) ? 5 : minimoNum,
      categoria: categoriaId,
      descripcion: descripcion.trim(),
      imagen: imagenUri,
    };

    try {
      setGuardando(true);
      const url = esEdicion
        ? `${API_URL}/productos/${productoExistente.id}`
        : `${API_URL}/productos`;
      const method = esEdicion ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        alert(data.mensaje || (esEdicion ? 'Producto actualizado' : 'Producto registrado'));
        navigation.goBack();
      } else {
        setErrorMsg(data.mensaje || 'No se pudo guardar el producto en el servidor.');
      }
    } catch (error) {
      console.log('Error al guardar producto:', error);
      setErrorMsg('No se pudo conectar con el servidor. Verifica que api.py esté corriendo.');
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
        <Text style={styles.headerTitle}>{esEdicion ? 'Editar Producto' : 'Nuevo Producto'}</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.bodyWrapper}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>

            <Text style={styles.sectionTitle}>Fotografía del Producto</Text>
            <View style={styles.previewContainer}>
              <TouchableOpacity style={styles.imagePreviewBox} onPress={seleccionarImagen}>
                {imagenUri ? (
                  <Image source={{ uri: imagenUri }} style={styles.uploadedImage} />
                ) : (
                  <View style={styles.placeholderContent}>
                    <Ionicons name="camera-outline" size={32} color="#FF9500" />
                    <Text style={styles.uploadText}>Subir foto</Text>
                  </View>
                )}
              </TouchableOpacity>
              <Text style={styles.previewSubtext}>Toca para elegir una imagen de la galería</Text>
            </View>

            <Text style={styles.label}>Nombre del Producto *</Text>
            <TextInput
              style={styles.input}
              placeholder="Ej. Cuaderno Profesional Raya 100 Hojas"
              placeholderTextColor="#94A3B8"
              value={nombre}
              onChangeText={setNombre}
            />

            <View style={styles.rowContainer}>
              <View style={{ flex: 1, marginRight: 8 }}>
                <Text style={styles.label}>Precio ($) *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="0.00"
                  placeholderTextColor="#94A3B8"
                  keyboardType="numeric"
                  value={precio}
                  onChangeText={setPrecio}
                />
              </View>

              <View style={{ flex: 1, marginLeft: 4, marginRight: 4 }}>
                <Text style={styles.label}>{esEdicion ? 'Stock Actual' : 'Stock Inicial'} *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="0"
                  placeholderTextColor="#94A3B8"
                  keyboardType="numeric"
                  value={stockInicial}
                  onChangeText={setStockInicial}
                />
              </View>

              <View style={{ flex: 1, marginLeft: 8 }}>
                <Text style={styles.label}>Stock Mínimo</Text>
                <TextInput
                  style={styles.input}
                  placeholder="5"
                  placeholderTextColor="#94A3B8"
                  keyboardType="numeric"
                  value={stockMinimo}
                  onChangeText={setStockMinimo}
                />
              </View>
            </View>

            <Text style={styles.label}>Categoría</Text>
            <View style={styles.categoryChipsRow}>
              {OPCIONES_CATEGORIA.map((opcion) => {
                const seleccionada = categoriaId === opcion.id;
                return (
                  <TouchableOpacity
                    key={opcion.id}
                    style={[styles.categoryChip, seleccionada && styles.categoryChipActive]}
                    onPress={() => setCategoriaId(opcion.id)}
                  >
                    <Text
                      style={[
                        styles.categoryChipText,
                        seleccionada && styles.categoryChipTextActive,
                      ]}
                    >
                      {opcion.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.label}>Descripción (opcional)</Text>
            <TextInput
              style={styles.commentInput}
              placeholder="Detalles, marca o características..."
              placeholderTextColor="#94A3B8"
              value={descripcion}
              onChangeText={setDescripcion}
              multiline
            />

            {errorMsg !== '' && (
              <View style={styles.errorBanner}>
                <Ionicons name="alert-circle" size={18} color="#DC2626" />
                <Text style={styles.errorText}>{errorMsg}</Text>
              </View>
            )}

            <TouchableOpacity
              style={styles.registerButton}
              onPress={handleGuardar}
              disabled={guardando}
            >
              <LinearGradient
                colors={['#FFB800', '#FF5500']}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={styles.gradientButton}
              >
                {guardando ? (
                  <ActivityIndicator color="#1A0B2E" />
                ) : (
                  <Text style={styles.registerButtonText}>
                    {esEdicion ? 'Guardar Cambios' : 'Crear Producto'}
                  </Text>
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
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#FFFFFF', letterSpacing: 0.2 },
  bodyWrapper: { flex: 1, backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, overflow: 'hidden' },
  content: { flex: 1, paddingHorizontal: 20, paddingTop: 20 },
  sectionTitle: { fontSize: 13, fontWeight: '800', color: '#1A0B2E', marginBottom: 10 },
  previewContainer: { alignItems: 'center', marginBottom: 20 },
  imagePreviewBox: { width: 90, height: 90, borderRadius: 20, backgroundColor: '#F8FAFC', borderWidth: 2, borderColor: '#FACC15', justifyContent: 'center', alignItems: 'center', overflow: 'hidden', marginBottom: 6, elevation: 2 },
  uploadedImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  placeholderContent: { alignItems: 'center', justifyContent: 'center' },
  uploadText: { fontSize: 10, fontWeight: '800', color: '#FF9500', marginTop: 4 },
  previewSubtext: { fontSize: 11, fontWeight: '600', color: '#64748B' },
  label: { fontSize: 13, fontWeight: '700', color: '#1A0B2E', marginBottom: 6 },
  input: { backgroundColor: '#F8FAFC', borderRadius: 14, borderWidth: 1.5, borderColor: '#E2E8F0', paddingHorizontal: 14, height: 46, fontSize: 13, fontWeight: '600', color: '#1E293B', marginBottom: 16, outlineStyle: 'none' },
  rowContainer: { flexDirection: 'row', justifyContent: 'space-between' },
  categoryChipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  categoryChip: { backgroundColor: '#F1F5F9', paddingVertical: 8, paddingHorizontal: 14, borderRadius: 20, borderWidth: 1.5, borderColor: '#E2E8F0' },
  categoryChipActive: { backgroundColor: '#FFF7ED', borderColor: '#FF5500' },
  categoryChipText: { fontSize: 12, fontWeight: '700', color: '#475569' },
  categoryChipTextActive: { color: '#FF5500', fontWeight: '800' },
  commentInput: { backgroundColor: '#F8FAFC', borderRadius: 14, borderWidth: 1.5, borderColor: '#E2E8F0', paddingHorizontal: 14, paddingVertical: 12, fontSize: 13, fontWeight: '500', color: '#1E293B', marginBottom: 20, minHeight: 75, textAlignVertical: 'top', outlineStyle: 'none' },
  errorBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FEE2E2', padding: 10, borderRadius: 10, marginBottom: 16, gap: 8 },
  errorText: { fontSize: 12, fontWeight: '700', color: '#DC2626', flex: 1 },
  registerButton: { borderRadius: 14, overflow: 'hidden', marginBottom: 40, elevation: 4 },
  gradientButton: { paddingVertical: 15, alignItems: 'center', justifyContent: 'center' },
  registerButtonText: { color: '#1A0B2E', fontSize: 14, fontWeight: '900' },
});