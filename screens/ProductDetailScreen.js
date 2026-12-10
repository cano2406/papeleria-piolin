import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

export default function ProductDetailScreen({ route, navigation }) {
  const { producto } = route.params || {
    producto: {
      id: 1,
      nombre: 'Cuaderno Profesional',
      precio: '$35.00',
      stock: 50,
      stock_minimo: 5,
      categoria: 'Cuadernos',
      descripcion: 'Cuaderno de 100 hojas, rayado, ideal para la escuela.',
      imagen: null,
      icon: 'book-outline',
      color: '#3B82F6',
    },
  };

  const [cantidad, setCantidad] = useState(1);

  const handleRegistrar = () => {
    navigation.navigate('Movements', { producto, cantidad });
  };

  const handleEditar = () => {
    const productoParaEditar = {
      ...producto,
      precio: String(producto.precio || '').replace('$', '').trim(),
    };
    navigation.navigate('ProductForm', { producto: productoParaEditar });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Detalle del Producto</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.bodyWrapper}>
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>

          <View style={styles.imageContainer}>
            <View style={[styles.imagePlaceholder, { backgroundColor: (producto.color || '#3B82F6') + '15' }]}>
              {producto.imagen ? (
                <Image source={{ uri: producto.imagen }} style={styles.productImage} />
              ) : (
                <Ionicons name={producto.icon || 'book'} size={95} color={producto.color || '#3B82F6'} />
              )}
            </View>
          </View>

          <Text style={styles.productName}>{producto.nombre}</Text>
          <Text style={styles.productPrice}>{producto.precio}</Text>

          <View style={styles.stockBadge}>
            <View style={styles.stockDot} />
            <Text style={styles.stockText}>Stock disponible: {producto.stock}</Text>
          </View>

          <Text style={styles.sectionLabel}>Descripción:</Text>
          <Text style={styles.descriptionText}>
            {producto.descripcion || 'Sin descripción adicional registrada.'}
          </Text>

          <Text style={styles.sectionLabel}>
            Categoría: <Text style={styles.categoryText}>{producto.categoria || 'General'}</Text>
          </Text>

          <View style={styles.actionContainer}>
            <View style={styles.quantitySelector}>
              <TouchableOpacity onPress={() => setCantidad(cantidad > 1 ? cantidad - 1 : 1)}>
                <Text style={styles.quantityButton}>−</Text>
              </TouchableOpacity>
              <Text style={styles.quantityText}>{cantidad}</Text>
              <TouchableOpacity onPress={() => setCantidad(cantidad + 1)}>
                <Text style={styles.quantityButton}>+</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.registerButton} onPress={handleRegistrar}>
              <LinearGradient
                colors={['#FFB800', '#FF5500']}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={styles.gradientButton}
              >
                <Text style={styles.registerButtonText} numberOfLines={1}>
                  Registrar Movimiento
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.editProductButton} onPress={handleEditar}>
            <LinearGradient
              colors={['#FFB800', '#FF5500']}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={styles.gradientButton}
            >
              <Text style={styles.editProductButtonText}>Editar Producto</Text>
            </LinearGradient>
          </TouchableOpacity>

        </ScrollView>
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
  content: { flex: 1, paddingHorizontal: 20, paddingTop: 24 },
  imageContainer: { alignItems: 'center', marginBottom: 20 },
  imagePlaceholder: { width: 170, height: 170, borderRadius: 22, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  productImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  productName: { fontSize: 22, fontWeight: '800', color: '#1A0B2E', marginBottom: 4, letterSpacing: 0.1 },
  productPrice: { fontSize: 22, fontWeight: '900', color: '#1A0B2E', marginBottom: 12, letterSpacing: 0.2 },
  stockBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#D1FAE5', paddingVertical: 7, paddingHorizontal: 12, borderRadius: 20, alignSelf: 'flex-start', marginBottom: 20 },
  stockDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#10B981', marginRight: 8 },
  stockText: { fontSize: 12, fontWeight: '700', color: '#10B981' },
  sectionLabel: { fontSize: 14, fontWeight: '700', color: '#1A0B2E', marginBottom: 6 },
  descriptionText: { fontSize: 14, color: '#64748B', lineHeight: 20, marginBottom: 16, fontWeight: '500' },
  categoryText: { fontWeight: '500', color: '#64748B' },
  actionContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 20, marginBottom: 12 },
  quantitySelector: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 12, borderWidth: 1.5, borderColor: '#E2E8F0', paddingHorizontal: 6, paddingVertical: 10, marginRight: 8 },
  quantityButton: { fontSize: 18, fontWeight: '700', color: '#1A0B2E', paddingHorizontal: 6 },
  quantityText: { fontSize: 15, fontWeight: '700', color: '#1A0B2E', marginHorizontal: 4 },
  registerButton: { flex: 1, borderRadius: 12, overflow: 'hidden', shadowColor: '#FF5500', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.3, shadowRadius: 4, elevation: 4 },
  gradientButton: { paddingVertical: 14, paddingHorizontal: 8, alignItems: 'center', justifyContent: 'center' },
  registerButtonText: { color: '#1A0B2E', fontSize: 13, fontWeight: '800', textAlign: 'center' },
  editProductButton: { borderRadius: 12, overflow: 'hidden', marginBottom: 50, shadowColor: '#FF5500', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.3, shadowRadius: 4, elevation: 4 },
  editProductButtonText: { color: '#1A0B2E', fontSize: 13, fontWeight: '900', textAlign: 'center' },
});