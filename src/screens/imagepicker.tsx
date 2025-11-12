import React, { useEffect } from 'react';
import { View, Text, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useNavigation } from '@react-navigation/native';
import { useProducts } from '../context/ProductContext'; // Importe seu contexto

export default function ImagePickerGalleryScreen() {
  const navigation = useNavigation();
  
  // 1. Pegue a função 'setTempImages' (plural) do contexto
  const { setTempImages } = useProducts();

  useEffect(() => {
    (async () => {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permissão necessária', 'Precisamos da permissão para acessar sua galeria.');
        navigation.goBack();
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 1,
        
        // 2. A MUDANÇA PRINCIPAL:
        allowsMultipleSelection: true, // Permite selecionar várias
        
        // 'allowsEditing' e 'aspect' foram removidos
        // (Eles não funcionam com 'allowsMultipleSelection')
      });

      // 3. Lidar com o resultado (que agora é um array)
      if (!result.canceled) {
        // 'result.assets' é um array de fotos selecionadas
        // Mapeamos o array para pegar apenas as URIs
        const uris = result.assets.map(asset => asset.uri);
        
        // Enviamos o array de URIs para o contexto
        setTempImages(uris);
        
      } else {
        // Usuário cancelou. Não fazemos nada.
        // Não chamamos setTempImages([]) para não limpar seleções anteriores.
      }
      
      navigation.goBack(); // Volta para a tela de cadastro
    })();
  }, []); // [] garante que isso rode apenas uma vez

  return <View><Text>Abrindo galeria...</Text></View>;
}