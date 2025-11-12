import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

// O navegador de Abas
import { MainTabNavigator } from './MainTabNavigation';

import medialibraryCameraScreen_WithSave from '../screens/mediaLibraryTirarFotoScreen';
import AdvancedGalleryScreen from '../screens/AdvancedGalleryScreen';
import GalleryListScreen from '../screens/GalleryListScreen';
import ImagePickerGalleryScreen from '../screens/imagepicker';
export type RootStackParamList = {
  MainTabs: undefined;
  AdvancedGallery: undefined;
 midiaLibraryGallery: undefined;
 galery: undefined;
 imagepicker: undefined;


};

const Stack = createStackNavigator<RootStackParamList>();
export default function AppNavigator() {

  return (
    <NavigationContainer>
      <Stack.Navigator>
        {/* O fluxo principal de abas */}
        <Stack.Screen 
          name="MainTabs" 
          component={MainTabNavigator} // <-- Usando o TabNavigator importado
          options={{ headerShown: false }} 
        />
        
        {/* Telas Modais (acima de tudo) */}
        <Stack.Group screenOptions={{ presentation: 'modal' }}>
          
          <Stack.Screen 
            name="midiaLibraryGallery" 
            component={medialibraryCameraScreen_WithSave} 
            options={{ title: 'Escolher da Galeria' }} 
          />
    <Stack.Screen
            name="AdvancedGallery"
            component={AdvancedGalleryScreen}
            options={{ title: 'Galeria Avançada' }}
          />
<Stack.Screen
            name="galery" 
            component={GalleryListScreen}
            options={{ title: 'Lista de Galeria' }}
          />

          <Stack.Screen
          name='imagepicker'
          component={ImagePickerGalleryScreen}
          options={{title: 'lista de galeria imag'}}/>
        </Stack.Group>
        
      </Stack.Navigator>
    </NavigationContainer>
  );
}