import React, { useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  SafeAreaView,
  StatusBar,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { UserContext } from '../App';
import { POS_THEME, formatCurrency } from '../constants/posTheme';
import DecorativeRings from '../components/pos/DecorativeRings';
import PosHeader from '../components/pos/PosHeader';

export default function ProductDetailScreen({ route, navigation }) {
  const { usuario: contextUsuario, setUsuario } = useContext(UserContext);
  const params = route?.params || {};
  const producto = params.producto || {
    id: 1,
    nombre: 'Producto',
    precio: 0,
    stock: 0,
    stock_minimo: 5,
    categoria: 'General',
    descripcion: 'Sin descripción.',
    imagen: null,
    icon: 'cube-outline',
    color: POS_THEME.orangeStart,
  };

  const usuario = params.usuario || contextUsuario || global.currentUser || {
    nombre: 'Saydi',
    rol: 'administrador',
  };

  const accent = producto.color || POS_THEME.orangeStart;
  const isEmpty = Number(producto.stock || 0) <= 0;
  const isLow = !isEmpty && Number(producto.stock || 0) <= Number(producto.stock_minimo || 5);

  const handleEditar = () => {
    navigation.navigate('ProductForm', {
      producto,
      usuario,
    });
  };

  const handleLogout = () => {
    global.currentUser = null;
    if (setUsuario) setUsuario(null);
    const parentNav = navigation.getParent?.();
    if (parentNav) {
      parentNav.reset({ index: 0, routes: [{ name: 'Login' }] });
    } else {
      navigation.navigate('Login');
    }
  };

  return (
    <LinearGradient colors={POS_THEME.bgGradient} style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={POS_THEME.bgPrimary} />
      <DecorativeRings />

      <SafeAreaView style={styles.safeArea}>
        <PosHeader
          usuario={usuario}
          sectionLabel="Detalle de Producto"
          onOpenDrawer={() => navigation?.openDrawer?.()}
          onLogout={handleLogout}
        />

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
                <Ionicons name="arrow-back" size={18} color={POS_THEME.yellow} />
                <Text style={styles.backBtnText}>Volver a Productos</Text>
              </TouchableOpacity>
            </View>

            <View
              style={[
                styles.imageBox,
                { backgroundColor: `${accent}20`, borderColor: `${accent}44` },
              ]}
            >
              {producto.imagen ? (
                <Image source={{ uri: producto.imagen }} style={styles.productImage} />
              ) : (
                <Ionicons
                  name={producto.icon || 'cube-outline'}
                  size={84}
                  color={accent}
                />
              )}
            </View>

            <View style={styles.categoryPill}>
              <Text style={styles.categoryPillText}>{producto.categoria || 'General'}</Text>
            </View>

            <Text style={styles.productName}>{producto.nombre}</Text>
            <Text style={styles.productPrice}>{formatCurrency(producto.precio)}</Text>

            <View
              style={[
                styles.stockBadge,
                isEmpty
                  ? styles.stockEmpty
                  : isLow
                  ? styles.stockLow
                  : styles.stockOk,
              ]}
            >
              <Text
                style={[
                  styles.stockText,
                  isEmpty
                    ? styles.stockTextEmpty
                    : isLow
                    ? styles.stockTextLow
                    : styles.stockTextOk,
                ]}
              >
                {isEmpty
                  ? 'Sin existencias (0)'
                  : `Stock disponible: ${producto.stock} unidades`}
              </Text>
            </View>

            <View style={styles.infoBox}>
              <Text style={styles.sectionLabel}>Descripción</Text>
              <Text style={styles.descriptionText}>
                {producto.descripcion || 'Sin descripción adicional registrada.'}
              </Text>
            </View>

            <TouchableOpacity
              onPress={handleEditar}
              activeOpacity={0.9}
              style={styles.editWrap}
            >
              <LinearGradient
                colors={POS_THEME.orangeGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.editBtn}
              >
                <Ionicons name="create-outline" size={20} color={POS_THEME.darkText} />
                <Text style={styles.editBtnText}>Editar Producto</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  safeArea: { flex: 1, zIndex: 1 },
  scroll: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    width: '100%',
    maxWidth: 540,
    backgroundColor: POS_THEME.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: POS_THEME.borderAccent,
    padding: 24,
    alignItems: 'center',
    gap: 12,
  },
  topRow: { width: '100%', flexDirection: 'row', justifyContent: 'flex-start' },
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
  backBtnText: { color: POS_THEME.textPrimary, fontSize: 12.5, fontWeight: '700' },
  imageBox: {
    width: 170,
    height: 170,
    borderRadius: 22,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    marginTop: 6,
  },
  productImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  categoryPill: {
    backgroundColor: 'rgba(255, 149, 0, 0.14)',
    borderWidth: 1,
    borderColor: POS_THEME.borderAccent,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  categoryPillText: { color: POS_THEME.yellow, fontSize: 12, fontWeight: '800' },
  productName: {
    color: POS_THEME.textPrimary,
    fontSize: 22,
    fontWeight: '900',
    textAlign: 'center',
  },
  productPrice: {
    color: POS_THEME.yellow,
    fontSize: 28,
    fontWeight: '900',
  },
  stockBadge: {
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
  },
  stockOk: { backgroundColor: 'rgba(34, 197, 94, 0.12)', borderColor: 'rgba(34, 197, 94, 0.35)' },
  stockLow: { backgroundColor: 'rgba(245, 158, 11, 0.14)', borderColor: 'rgba(245, 158, 11, 0.45)' },
  stockEmpty: { backgroundColor: 'rgba(239, 68, 68, 0.14)', borderColor: 'rgba(239, 68, 68, 0.45)' },
  stockText: { fontSize: 13, fontWeight: '700' },
  stockTextOk: { color: '#4ADE80' },
  stockTextLow: { color: '#FBBF24' },
  stockTextEmpty: { color: '#F87171' },
  infoBox: {
    width: '100%',
    backgroundColor: POS_THEME.bgPrimary,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: POS_THEME.border,
    padding: 14,
    gap: 4,
    marginTop: 4,
  },
  sectionLabel: { color: POS_THEME.textSecondary, fontSize: 12, fontWeight: '700' },
  descriptionText: { color: POS_THEME.textPrimary, fontSize: 14, lineHeight: 20 },
  editWrap: {
    width: '100%',
    borderRadius: 14,
    overflow: 'hidden',
    marginTop: 6,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } : {}),
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
  },
  editBtnText: { color: POS_THEME.darkText, fontSize: 15, fontWeight: '900' },
});
