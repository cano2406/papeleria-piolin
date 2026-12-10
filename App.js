import '@expo/metro-runtime';
import React from 'react';
import { View } from 'react-native'; 
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import RecoveryScreen from './screens/RecoveryScreen';
import DashboardScreen from './screens/DashboardScreen';
import CatalogScreen from './screens/CatalogScreen';
import ProductDetailScreen from './screens/ProductDetailScreen';
import ProductFormScreen from './screens/ProductFormScreen';
import AlertsScreen from './screens/AlertsScreen';
import ProfileScreen from './screens/ProfileScreen';
import MovementsScreen from './screens/MovementsScreen';
import UsersScreen from './screens/UsersScreen';
import HistoryScreen from './screens/HistoryScreen';
import NotificationsScreen from './screens/NotificationsScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  return (
    <Tab.Navigator
      detachInactiveScreens={false}
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: { 
          backgroundColor: '#120524',
          borderTopWidth: 0,
          height: 70, 
          paddingBottom: 8, 
          paddingTop: 0,
        },
        tabBarActiveTintColor: '#FFD700',
        tabBarInactiveTintColor: '#94A3B8',
        tabBarIcon: ({ size, focused }) => {
          let iconName;
          if (route.name === 'Inicio') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Productos') {
            iconName = focused ? 'cube' : 'cube-outline';
          } else if (route.name === 'Alertas') {
            iconName = focused ? 'notifications' : 'notifications-outline'; 
          } else if (route.name === 'Perfil') {
            iconName = focused ? 'person' : 'person-outline';
          }

          const iconColor = focused ? '#FF6B00' : '#FF8C00';

          return (
            <View style={{ alignItems: 'center', justifyContent: 'center', width: '100%' }}>
              <View style={{ 
                height: 4, 
                width: 48, 
                backgroundColor: focused ? '#FFD700' : 'transparent', 
                borderRadius: 2,
                marginBottom: 6, 
              }} />
              <Ionicons name={iconName} size={size} color={iconColor} />
            </View>
          );
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
          marginTop: 2,
        },
      })}
    >
      <Tab.Screen name="Inicio" component={DashboardScreen} />
      <Tab.Screen name="Productos" component={CatalogScreen} />
      <Tab.Screen name="Alertas" component={AlertsScreen} />
      <Tab.Screen name="Perfil" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login" screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="Recovery" component={RecoveryScreen} />
        <Stack.Screen name="Main" component={MainTabs} />
        <Stack.Screen name="ProductDetail" component={ProductDetailScreen} />
        <Stack.Screen name="ProductForm" component={ProductFormScreen} />
        <Stack.Screen name="Movements" component={MovementsScreen} />
        <Stack.Screen name="Users" component={UsersScreen} />
        <Stack.Screen name="History" component={HistoryScreen} />
        <Stack.Screen name="Notificaciones" component={NotificationsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}