import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { CatalogStackParamList } from './NavigationTypes';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../styles/colors';
import { DrawerActions } from '@react-navigation/native'; // <-- 1. IMPORTE AQUI

// Telas
import CatalogScreen from '../screens/CatalogScreen';
import ProductDetailScreen from '../screens/ProductDetailScreen';


const CatalogStack = createStackNavigator<CatalogStackParamList>();

export function CatalogNavigator() {
 return (
 <CatalogStack.Navigator
 screenOptions={{
 headerStyle: { backgroundColor: colors.primary },
 headerTintColor: colors.white,
 }}>
<CatalogStack.Screen
 name="CatalogList"
 component={CatalogScreen}
 options={({ navigation }) => ({
 title: 'Catálogo',
 
 })}
 />
  <CatalogStack.Screen
 name="ProductDetail"
 component={ProductDetailScreen}
 options={{ title: 'Detalhe do Produto' }}
 />

 </CatalogStack.Navigator> );
}