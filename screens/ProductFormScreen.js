
import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Image,
  ActivityIndicator,
  SafeAreaView,
  StatusBar,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { UserContext } from '../App';
import { useStore } from '../context/StoreContext';
import { POS_THEME } from '../constants/posTheme';
import DecorativeRings from '../components/pos/DecorativeRings';
import PosHeader from '../components/pos/PosHeader';

// API pública desplegada en Render
const API_URL = 'https://papeleria-piolin.onrender.com';

const webNoOutline =
  Platform.OS === 'web'
    ? { outlineStyle: 'none', outlineWidth: 0, boxShadow: 'none' }
    : {};

function showMessage(title, msg) {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    window.alert(`${title}\n\n${msg}`);
  } else {
    Alert.alert(title, msg);
  }
}

function obtenerIdInicialCategoria(producto, categoriasLista) {
  if (!producto) return categoriasLista[0]?.id_categoria || 1;
  if (producto.id_categoria) return Number(producto.id_categoria);

  const num = Number(producto.categoria);

  if (
    !Number.isNaN(num) &&
    categoriasLista.some((c) => Number(c.id_categoria) === num)
  ) {
    return num;
  }

  const nombre = String(producto.categoria || '').trim().toLowerCase();
  const encontrada = categoriasLista.find(
    (c) => c.nombre.toLowerCase() === nombre
  );

  return encontrada
    ? Number(encontrada.id_categoria)
    : categoriasLista[0]?.id_categoria || 1;
}

export default function ProductFormScreen({ route, navigation }) {
  const { usuario: contextUsuario, setUsuario } = useContext(UserContext);
  const { categories, refreshProducts } = useStore();

  const params = route?.params || {};
  const productoExistente = params.producto || null;
  const esEdicion = productoExistente !== null;

  const usuario = params.usuario || contextUsuario || global.currentUser || {
    nombre: 'Saydi',
    rol: 'administrador',
  };

  const categoriasOpciones =
    categories && categories.length > 0
      ? categories
      : [
          { id_categoria: 1, nombre: 'Escritura' },
          { id_categoria: 2, nombre: 'Papelería' },
          { id_categoria: 3, nombre: 'Manualidades' },
          { id_categoria: 4, nombre: 'Oficina' },
        ];

  const [nombre, setNombre] = useState('');
  const [precio, setPrecio] = useState('');
  const [stockInicial, setStockInicial] = useState('');
  const [stockMinimo, setStockMinimo] = useState('5');

  const [categoriaId, setCategoriaId] = useState(
    obtenerIdInicialCategoria(productoExistente, categoriasOpciones)
  );

  const [descripcion, setDescripcion] = useState('');
  const [imagenUri, setImagenUri] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (productoExistente) {
      setNombre(productoExistente.nombre || '');

      const precioVal =
        productoExistente.precio_num !== undefined
          ? String(productoExistente.precio_num)
          : String(productoExistente.precio || '').replace('$', '').trim();

      setPrecio(precioVal);

      setStockInicial(
        productoExistente.stock !== undefined
          ? String(productoExistente.stock)
          : ''
      );

      setStockMinimo(
        productoExistente.stock_minimo !== undefined
          ? String(productoExistente.stock_minimo)
          : '5'
      );

      setCategoriaId(
        obtenerIdInicialCategoria(productoExistente, categoriasOpciones)
      );

      setDescripcion(productoExistente.descripcion || '');
      setImagenUri(productoExistente.imagen || null);
    } else {
      setNombre('');
      setPrecio('');
      setStockInicial('');
      setStockMinimo('5');
      setCategoriaId(categoriasOpciones[0]?.id_categoria || 1);
      setDescripcion('');
      setImagenUri(null);
    }

    setErrorMsg('');
  }, [productoExistente]);

  const seleccionarImagen = async () => {
    try {
      if (Platform.OS !== 'web') {
        const permiso =
          await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (!permiso.granted) {
          showMessage(
            'Permiso requerido',
            'Se necesitan permisos para acceder a la galería de fotos.'
          );
          return;
        }
      }

      const resultado = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
        base64: true,
      });

      if (!resultado.canceled && resultado.assets?.length > 0) {
        const asset = resultado.assets[0];
        let uriFinal = null;

        if (asset.base64) {
          const mime = asset.mimeType || 'image/jpeg';

          uriFinal = asset.base64.startsWith('data:')
            ? asset.base64
            : `data:${mime};base64,${asset.base64}`;
        } else if (asset.uri) {
          uriFinal = asset.uri;
        }

        setImagenUri(uriFinal);
      }
    } catch (error) {
      console.log('Error al seleccionar imagen:', error);
      showMessage('Error', 'No se pudo abrir la galería de imágenes.');
    }
  };

  const handleGuardar = async () => {
    const precioNum = parseFloat(String(precio).replace(',', '.'));
    const stockNum = parseInt(stockInicial, 10);
    const minimoNum = parseInt(stockMinimo, 10);

    if (
      !nombre.trim() ||
      Number.isNaN(precioNum) ||
      precioNum < 0 ||
      Number.isNaN(stockNum) ||
      stockNum < 0
    ) {
      setErrorMsg('Por favor ingresa Nombre, Precio y Stock válidos.');
      return;
    }

    setErrorMsg('');

    const payload = {
      nombre: nombre.trim(),
      precio: precioNum,
      stock: stockNum,
      stock_minimo:
        Number.isNaN(minimoNum) || minimoNum < 0 ? 5 : minimoNum,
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
        await refreshProducts();

        showMessage(
          'Éxito',
          data.mensaje ||
            (esEdicion
              ? 'Producto actualizado'
              : 'Producto registrado')
        );

        navigation.navigate('Productos');
      } else {
        setErrorMsg(
          data.mensaje || 'No se pudo guardar el producto en el servidor.'
        );
      }
    } catch (error) {
      console.log('Error al guardar producto:', error);

      setErrorMsg(
        'No se pudo conectar con el servidor. Verifica tu conexión a internet e inténtalo de nuevo.'
      );
    } finally {
      setGuardando(false);
    }
  };

  const handleLogout = () => {
    global.currentUser = null;

    if (setUsuario) setUsuario(null);

    const parentNav = navigation.getParent?.();

    if (parentNav) {
      parentNav.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });
    } else {
      navigation.navigate('Login');
    }
  };

  return (
    <LinearGradient colors={POS_THEME.bgGradient} style={styles.root}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={POS_THEME.bgPrimary}
      />

      <DecorativeRings />

      <SafeAreaView style={styles.safeArea}>
        <PosHeader
          usuario={usuario}
          sectionLabel={esEdicion ? 'Editar Producto' : 'Nuevo Producto'}
          onOpenDrawer={() => navigation?.openDrawer?.()}
          onLogout={handleLogout}
        />

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.card}>
              <View style={styles.topRow}>
                <TouchableOpacity
                  onPress={() => navigation.navigate('Productos')}
                  style={styles.backBtn}
                >
                  <Ionicons
                    name="arrow-back"
                    size={18}
                    color={POS_THEME.yellow}
                  />
                  <Text style={styles.backBtnText}>
                    Volver a Productos
                  </Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.formTitle}>
                {esEdicion
                  ? 'Editar Producto'
                  : 'Registrar Nuevo Producto'}
              </Text>

              {/* Subir foto */}
              <View style={styles.previewContainer}>
                <TouchableOpacity
                  style={styles.imagePreviewBox}
                  onPress={seleccionarImagen}
                  activeOpacity={0.85}
                >
                  {imagenUri ? (
                    <Image
                      source={{ uri: imagenUri }}
                      style={styles.uploadedImage}
                    />
                  ) : (
                    <View style={styles.placeholderContent}>
                      <Ionicons
                        name="camera-outline"
                        size={34}
                        color={POS_THEME.orangeStart}
                      />
                      <Text style={styles.uploadText}>Subir foto</Text>
                    </View>
                  )}
                </TouchableOpacity>

                <View style={styles.photoActions}>
                  <TouchableOpacity
                    onPress={seleccionarImagen}
                    style={styles.photoBtn}
                  >
                    <Ionicons
                      name="image-outline"
                      size={15}
                      color={POS_THEME.yellow}
                    />
                    <Text style={styles.photoBtnText}>
                      {imagenUri ? 'Cambiar foto' : 'Elegir de galería'}
                    </Text>
                  </TouchableOpacity>

                  {imagenUri && (
                    <TouchableOpacity
                      onPress={() => setImagenUri(null)}
                      style={styles.removePhotoBtn}
                    >
                      <Ionicons
                        name="trash-outline"
                        size={15}
                        color="#FCA5A5"
                      />
                      <Text style={styles.removePhotoText}>Quitar</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>

              <Text style={styles.label}>Nombre del Producto *</Text>

              <View style={styles.whiteInputBox}>
                <Ionicons
                  name="pricetag-outline"
                  size={18}
                  color={POS_THEME.orangeEnd}
                  style={styles.fieldIcon}
                />

                <TextInput
                  style={[styles.whiteInput, webNoOutline]}
                  placeholder="Ej. Cuaderno Profesional Raya 100 Hojas"
                  placeholderTextColor={POS_THEME.inputPlaceholder}
                  value={nombre}
                  onChangeText={setNombre}
                />
              </View>

              <View style={styles.rowContainer}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Precio ($) *</Text>

                  <View style={styles.whiteInputBox}>
                    <Ionicons
                      name="cash-outline"
                      size={18}
                      color={POS_THEME.orangeEnd}
                      style={styles.fieldIcon}
                    />

                    <TextInput
                      style={[styles.whiteInput, webNoOutline]}
                      placeholder="0.00"
                      placeholderTextColor={POS_THEME.inputPlaceholder}
                      keyboardType="numeric"
                      value={precio}
                      onChangeText={setPrecio}
                    />
                  </View>
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>
                    {esEdicion ? 'Stock Actual' : 'Stock Inicial'} *
                  </Text>

                  <View style={styles.whiteInputBox}>
                    <Ionicons
                      name="layers-outline"
                      size={18}
                      color={POS_THEME.orangeEnd}
                      style={styles.fieldIcon}
                    />

                    <TextInput
                      style={[styles.whiteInput, webNoOutline]}
                      placeholder="0"
                      placeholderTextColor={POS_THEME.inputPlaceholder}
                      keyboardType="numeric"
                      value={stockInicial}
                      onChangeText={setStockInicial}
                    />
                  </View>
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Stock Mínimo</Text>

                  <View style={styles.whiteInputBox}>
                    <Ionicons
                      name="alert-circle-outline"
                      size={18}
                      color={POS_THEME.orangeEnd}
                      style={styles.fieldIcon}
                    />

                    <TextInput
                      style={[styles.whiteInput, webNoOutline]}
                      placeholder="5"
                      placeholderTextColor={POS_THEME.inputPlaceholder}
                      keyboardType="numeric"
                      value={stockMinimo}
                      onChangeText={setStockMinimo}
                    />
                  </View>
                </View>
              </View>

              <Text style={styles.label}>Categoría</Text>

              <View style={styles.categoryChipsRow}>
                {categoriasOpciones.map((opcion) => {
                  const optId = Number(opcion.id_categoria);
                  const seleccionada = Number(categoriaId) === optId;

                  return (
                    <TouchableOpacity
                      key={optId}
                      style={[
                        styles.categoryChip,
                        seleccionada && styles.categoryChipActive,
                      ]}
                      onPress={() => setCategoriaId(optId)}
                    >
                      <Text
                        style={[
                          styles.categoryChipText,
                          seleccionada && styles.categoryChipTextActive,
                        ]}
                      >
                        {opcion.nombre}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={styles.label}>Descripción (opcional)</Text>

              <View style={styles.commentWrapper}>
                <TextInput
                  style={[styles.commentInput, webNoOutline]}
                  placeholder="Detalles, marca o características..."
                  placeholderTextColor={POS_THEME.inputPlaceholder}
                  value={descripcion}
                  onChangeText={setDescripcion}
                  multiline
                />
              </View>

              {errorMsg !== '' && (
                <View style={styles.errorBanner}>
                  <Ionicons
                    name="alert-circle"
                    size={18}
                    color="#FCA5A5"
                  />
                  <Text style={styles.errorText}>{errorMsg}</Text>
                </View>
              )}

              <TouchableOpacity
                style={styles.submitWrap}
                onPress={handleGuardar}
                disabled={guardando}
                activeOpacity={0.9}
              >
                <LinearGradient
                  colors={POS_THEME.orangeGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.gradientButton}
                >
                  {guardando ? (
                    <ActivityIndicator color={POS_THEME.darkText} />
                  ) : (
                    <Text style={styles.submitText}>
                      {esEdicion
                        ? 'Guardar Cambios'
                        : 'Crear Producto'}
                    </Text>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  safeArea: { flex: 1, zIndex: 1 },
  scroll: { flex: 1 },

  scrollContent: {
    padding: 20,
    paddingBottom: 40,
    alignItems: 'center',
  },

  card: {
    width: '100%',
    maxWidth: 680,
    backgroundColor: POS_THEME.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: POS_THEME.borderAccent,
    padding: 22,
    gap: 10,
  },

  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },

  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 9,
    backgroundColor: POS_THEME.bgPrimary,
    borderWidth: 1,
    borderColor: POS_THEME.border,
  },

  backBtnText: {
    color: POS_THEME.textPrimary,
    fontSize: 12.5,
    fontWeight: '700',
  },

  formTitle: {
    color: POS_THEME.yellow,
    fontSize: 21,
    fontWeight: '900',
    marginBottom: 6,
  },

  previewContainer: {
    alignItems: 'center',
    marginBottom: 8,
    gap: 10,
  },

  imagePreviewBox: {
    width: 120,
    height: 120,
    borderRadius: 20,
    backgroundColor: POS_THEME.bgPrimary,
    borderWidth: 2,
    borderColor: POS_THEME.orangeStart,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } : {}),
  },

  uploadedImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },

  placeholderContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  uploadText: {
    fontSize: 12,
    fontWeight: '800',
    color: POS_THEME.orangeStart,
    marginTop: 4,
  },

  photoActions: {
    flexDirection: 'row',
    gap: 10,
  },

  photoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: POS_THEME.bgPrimary,
    borderWidth: 1,
    borderColor: POS_THEME.borderAccent,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 9,
  },

  photoBtnText: {
    color: POS_THEME.textPrimary,
    fontSize: 12,
    fontWeight: '700',
  },

  removePhotoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(239, 68, 68, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.35)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 9,
  },

  removePhotoText: {
    color: '#FCA5A5',
    fontSize: 12,
    fontWeight: '700',
  },

  label: {
    fontSize: 13,
    fontWeight: '700',
    color: POS_THEME.textSecondary,
    marginTop: 4,
  },

  whiteInputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: POS_THEME.inputBg,
    borderRadius: 12,
    height: 46,
    paddingHorizontal: 12,
  },

  fieldIcon: {
    marginRight: 8,
  },

  whiteInput: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: POS_THEME.inputText,
    backgroundColor: 'transparent',
    borderWidth: 0,
  },

  rowContainer: {
    flexDirection: 'row',
    gap: 10,
  },

  categoryChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 2,
  },

  categoryChip: {
    backgroundColor: POS_THEME.bgPrimary,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: POS_THEME.border,
  },

  categoryChipActive: {
    backgroundColor: 'rgba(255, 149, 0, 0.2)',
    borderColor: POS_THEME.orangeStart,
  },

  categoryChipText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: POS_THEME.textSecondary,
  },

  categoryChipTextActive: {
    color: POS_THEME.yellow,
    fontWeight: '800',
  },

  commentWrapper: {
    backgroundColor: POS_THEME.inputBg,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    minHeight: 84,
  },

  commentInput: {
    fontSize: 14,
    fontWeight: '500',
    color: POS_THEME.inputText,
    textAlignVertical: 'top',
    backgroundColor: 'transparent',
    borderWidth: 0,
    minHeight: 64,
  },

  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.4)',
    padding: 12,
    borderRadius: 10,
    gap: 8,
  },

  errorText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#FCA5A5',
    flex: 1,
  },

  submitWrap: {
    borderRadius: 14,
    overflow: 'hidden',
    marginTop: 8,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } : {}),
  },

  gradientButton: {
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },

  submitText: {
    color: POS_THEME.darkText,
    fontSize: 15.5,
    fontWeight: '900',
  },
});
