import React from 'react';
import { ProductProvider } from './src/context/ProductContext';
import AppNavigator from './src/navigations/AppNavigator';
import { ActionSheetProvider } from '@expo/react-native-action-sheet'; // <-- 1. Importe

export default function App() {
  return (

    <ProductProvider>
   
      <ActionSheetProvider>
        <AppNavigator />
      </ActionSheetProvider>
    </ProductProvider>
  );
}