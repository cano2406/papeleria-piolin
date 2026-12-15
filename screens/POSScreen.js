import React, { useState, useMemo, useEffect, useContext, useCallback } from 'react';
import {
  View,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Platform,
  Alert,
  useWindowDimensions,
  Text,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import { UserContext } from '../App';
import { useStore } from '../context/StoreContext';
import { POS_THEME } from '../constants/posTheme';
import DecorativeRings from '../components/pos/DecorativeRings';
import PosHeader from '../components/pos/PosHeader';
import ProductCatalog from '../components/pos/ProductCatalog';
import CartPanel from '../components/pos/CartPanel';
import { TicketModal } from '../components/pos/PosModals';

function showAlert(title, message) {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    window.alert(`${title}\n\n${message}`);
  } else {
    Alert.alert(title, message);
  }
}

export default function POSScreen({ navigation, route }) {
  const { usuario: contextUsuario, setUsuario } = useContext(UserContext);
  const {
    products,
    categories,
    loadingProducts,
    productsError,
    refreshProducts,
    recordSale,
  } = useStore();

  const usuario = route?.params?.usuario || contextUsuario || global.currentUser || {
    id_usuario: 1,
    nombre: 'Saydi',
    rol: 'administrador',
  };

  const { width } = useWindowDimensions();
  const isDesktopLayout = width >= 960;

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [cartItems, setCartItems] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('Efectivo');
  const [processingSale, setProcessingSale] = useState(false);
  const [activeTicket, setActiveTicket] = useState(null);
  const [ticketModalVisible, setTicketModalVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  useFocusEffect(
    useCallback(() => {
      refreshProducts();
    }, [refreshProducts])
  );

  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const styleId = 'piolin-pos-web-styles';
      if (!document.getElementById(styleId)) {
        const style = document.createElement('style');
        style.id = styleId;
        style.innerHTML = `
          ::-webkit-scrollbar { width: 7px; height: 7px; }
          ::-webkit-scrollbar-track { background: rgba(13, 10, 26, 0.5); border-radius: 8px; }
          ::-webkit-scrollbar-thumb { background: rgba(255, 149, 0, 0.35); border-radius: 8px; }
          ::-webkit-scrollbar-thumb:hover { background: rgba(255, 149, 0, 0.65); }
        `;
        document.head.appendChild(style);
      }
    }
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(''), 2200);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const productsMap = useMemo(() => {
    const map = {};
    products.forEach((p) => {
      map[p.id] = p;
    });
    return map;
  }, [products]);

  useEffect(() => {
    setCartItems((prev) =>
      prev
        .filter((item) => productsMap[item.id] && productsMap[item.id].stock > 0)
        .map((item) => {
          const fresh = productsMap[item.id];
          return {
            ...item,
            nombre: fresh.nombre,
            precio: fresh.precio,
            cantidad: Math.min(item.cantidad, fresh.stock),
          };
        })
    );
  }, [productsMap]);

  const cartMap = useMemo(() => {
    const map = {};
    cartItems.forEach((item) => {
      map[item.id] = item.cantidad;
    });
    return map;
  }, [cartItems]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCat =
        selectedCategory === 'Todos' ||
        p.categoria.toLowerCase() === selectedCategory.toLowerCase();
      const matchesQuery =
        !q ||
        p.nombre.toLowerCase().includes(q) ||
        p.categoria.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [products, searchQuery, selectedCategory]);

  const total = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.precio * item.cantidad, 0),
    [cartItems]
  );

  const handleAddProduct = (product) => {
    const currentQty = cartMap[product.id] || 0;
    if (currentQty >= product.stock) {
      setToastMessage(`Stock máximo alcanzado para ${product.nombre}`);
      return;
    }

    setCartItems((prev) => {
      const exists = prev.find((item) => item.id === product.id);
      if (exists) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, cantidad: item.cantidad + 1 } : item
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          nombre: product.nombre,
          precio: product.precio,
          cantidad: 1,
        },
      ];
    });
  };

  const handleIncrement = (id) => {
    const product = productsMap[id];
    const currentQty = cartMap[id] || 0;
    if (product && currentQty >= product.stock) return;
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, cantidad: item.cantidad + 1 } : item
      )
    );
  };

  const handleDecrement = (id) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, cantidad: item.cantidad - 1 } : item
        )
        .filter((item) => item.cantidad > 0)
    );
  };

  const handleRemove = (id) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const handleCheckout = async () => {
    if (cartItems.length === 0) {
      showAlert('Ticket vacío', 'Agrega al menos un producto para cobrar.');
      return;
    }

    try {
      setProcessingSale(true);
      const res = await recordSale({
        items: cartItems,
        total,
        metodoPago: paymentMethod,
        id_usuario: usuario?.id_usuario || 1,
        cajero: usuario?.nombre || 'Saydi',
      });

      if (res.success && res.sale) {
        setActiveTicket(res.sale);
        setTicketModalVisible(true);
        setCartItems([]);
        setToastMessage(`Venta ${res.sale.folio} cobrada`);
      } else {
        showAlert('Error al cobrar', res.mensaje || 'No se pudo completar la venta.');
      }
    } catch {
      showAlert(
        'Error de conexión',
        'No se pudo conectar con https://papeleria-piolin-production.up.railway.app. Verifica que api.py esté corriendo.'
      );
    } finally {
      setProcessingSale(false);
    }
  };

  const handleBrowserPrint = () => {
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.print) {
      window.print();
    } else {
      showAlert('Impresión', 'Ticket enviado a impresora.');
    }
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
          sectionLabel="Punto de Venta"
          onOpenDrawer={() => navigation?.openDrawer?.()}
          onLogout={handleLogout}
        />

        {toastMessage ? (
          <View style={styles.toastBanner} pointerEvents="none">
            <Text style={styles.toastText}>{toastMessage}</Text>
          </View>
        ) : null}

        <View
          style={[
            styles.workspace,
            isDesktopLayout ? styles.workspaceRow : styles.workspaceCol,
          ]}
        >
          {/* Columna izquierda: 60% catálogo desde MySQL */}
          <View style={isDesktopLayout ? styles.leftColDesktop : styles.colMobile}>
            <ProductCatalog
              products={filteredProducts}
              categories={categories}
              loading={loadingProducts && products.length === 0}
              errorMsg={productsError}
              onRefresh={refreshProducts}
              searchQuery={searchQuery}
              onChangeSearch={setSearchQuery}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              cartMap={cartMap}
              onAddProduct={handleAddProduct}
            />
          </View>

          {/* Columna derecha: 40% carrito simplificado */}
          <View style={isDesktopLayout ? styles.rightColDesktop : styles.colMobile}>
            <CartPanel
              cartItems={cartItems}
              productsMap={productsMap}
              onIncrement={handleIncrement}
              onDecrement={handleDecrement}
              onRemove={handleRemove}
              onClearCart={handleClearCart}
              total={total}
              paymentMethod={paymentMethod}
              onSelectPaymentMethod={setPaymentMethod}
              onCheckout={handleCheckout}
              processing={processingSale}
            />
          </View>
        </View>
      </SafeAreaView>

      <TicketModal
        visible={ticketModalVisible}
        ticket={activeTicket}
        onClose={() => setTicketModalVisible(false)}
        onPrint={handleBrowserPrint}
      />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    ...(Platform.OS === 'web' ? { height: '100vh', overflow: 'hidden' } : {}),
  },
  safeArea: { flex: 1, minHeight: 0, zIndex: 1 },
  workspace: {
    flex: 1,
    minHeight: 0,
    paddingHorizontal: 18,
    paddingVertical: 14,
    gap: 16,
  },
  workspaceRow: { flexDirection: 'row' },
  workspaceCol: { flexDirection: 'column' },
  leftColDesktop: { flex: 6, minWidth: 0, minHeight: 0 },
  rightColDesktop: { flex: 4, minWidth: 340, minHeight: 0 },
  colMobile: { flex: 1, minHeight: 320 },
  toastBanner: {
    position: 'absolute',
    top: 74,
    alignSelf: 'center',
    backgroundColor: 'rgba(255, 149, 0, 0.96)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
    zIndex: 50,
  },
  toastText: { color: POS_THEME.darkText, fontSize: 13, fontWeight: '800' },
});
