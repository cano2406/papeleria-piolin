import '@expo/metro-runtime';
import React, { useState, useEffect, createContext, useContext } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createDrawerNavigator, DrawerContentScrollView, DrawerItemList } from '@react-navigation/drawer';
import { Ionicons } from '@expo/vector-icons';

import { StoreProvider } from './context/StoreContext';
import { POS_THEME } from './constants/posTheme';
import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import RecoveryScreen from './screens/RecoveryScreen';
import POSScreen from './screens/POSScreen';
import DashboardScreen from './screens/DashboardScreen';
import CatalogScreen from './screens/CatalogScreen';
import ProductDetailScreen from './screens/ProductDetailScreen';
import ProductFormScreen from './screens/ProductFormScreen';
import AlertsScreen from './screens/AlertsScreen';
import ProfileScreen from './screens/ProfileScreen';

const Stack = createNativeStackNavigator();
const Drawer = createDrawerNavigator();

// CONTEXTO GLOBAL DEL USUARIO
export const UserContext = createContext({
  usuario: null,
  setUsuario: () => {},
});

function CustomDrawerContent(props) {
  return (
    <DrawerContentScrollView
      {...props}
      contentContainerStyle={{ flex: 1, backgroundColor: POS_THEME.bgPrimary }}
    >
      <View style={styles.drawerHeader}>
        <Text style={styles.drawerTitle}>Papelería</Text>
        <Text style={styles.drawerSubtitle}>Piolín</Text>
        <Text style={styles.drawerTagline}>Punto de Venta e Inventario</Text>
      </View>
      <View style={{ flex: 1, paddingTop: 10 }}>
        <DrawerItemList {...props} />
      </View>
    </DrawerContentScrollView>
  );
}

function MainDrawer({ route }) {
  const { setUsuario } = useContext(UserContext);
  const usuarioParam = route?.params?.usuario;

  useEffect(() => {
    if (usuarioParam) {
      setUsuario(usuarioParam);
    }
  }, [usuarioParam, setUsuario]);

  return (
    <Drawer.Navigator
      initialRouteName="POS"
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={({ route: drawerRoute }) => ({
        headerShown: false,
        drawerActiveTintColor: POS_THEME.yellow,
        drawerActiveBackgroundColor: 'rgba(255, 149, 0, 0.16)',
        drawerInactiveTintColor: POS_THEME.textSecondary,
        drawerStyle: { backgroundColor: POS_THEME.bgPrimary, width: 260 },
        drawerItemStyle: { marginVertical: 4, borderRadius: 12, paddingHorizontal: 4 },
        drawerLabelStyle: { fontSize: 15, fontWeight: '700' },
        drawerIcon: ({ focused, color, size }) => {
          let iconName = 'ellipse-outline';
          if (drawerRoute.name === 'POS') iconName = focused ? 'cash' : 'cash-outline';
          else if (drawerRoute.name === 'Productos') iconName = focused ? 'cube' : 'cube-outline';
          else if (drawerRoute.name === 'Inicio') iconName = focused ? 'home' : 'home-outline';
          else if (drawerRoute.name === 'Alertas') iconName = focused ? 'warning' : 'warning-outline';
          else if (drawerRoute.name === 'Perfil') iconName = focused ? 'person' : 'person-outline';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Drawer.Screen
        name="POS"
        component={POSScreen}
        initialParams={{ usuario: usuarioParam }}
        options={{ title: 'Punto de Venta' }}
      />
      <Drawer.Screen name="Productos" component={CatalogScreen} />
      <Drawer.Screen name="Inicio" component={DashboardScreen} />
      <Drawer.Screen name="Alertas" component={AlertsScreen} />
      <Drawer.Screen name="Perfil" component={ProfileScreen} />
      <Drawer.Screen
        name="ProductDetail"
        component={ProductDetailScreen}
        options={{ drawerItemStyle: { display: 'none' } }}
      />
      <Drawer.Screen
        name="ProductForm"
        component={ProductFormScreen}
        options={{ drawerItemStyle: { display: 'none' } }}
      />
    </Drawer.Navigator>
  );
}

export default function App() {
  const [usuario, setUsuario] = useState(null);

  return (
    <SafeAreaProvider>
      <UserContext.Provider value={{ usuario, setUsuario }}>
        <StoreProvider>
          <NavigationContainer>
            <Stack.Navigator initialRouteName="Login" screenOptions={{ headerShown: false }}>
              <Stack.Screen name="Login" component={LoginScreen} />
              <Stack.Screen name="Register" component={RegisterScreen} />
              <Stack.Screen name="Recovery" component={RecoveryScreen} />
              <Stack.Screen name="Main" component={MainDrawer} />
            </Stack.Navigator>
          </NavigationContainer>
        </StoreProvider>
      </UserContext.Provider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  drawerHeader: {
    paddingVertical: 26,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 149, 0, 0.2)',
    marginBottom: 8,
  },
  drawerTitle: { fontSize: 18, fontWeight: '700', color: POS_THEME.textPrimary },
  drawerSubtitle: { fontSize: 30, fontWeight: '900', color: POS_THEME.yellow, marginTop: -2 },
  drawerTagline: { fontSize: 11.5, color: POS_THEME.textSecondary, marginTop: 4 },
});
