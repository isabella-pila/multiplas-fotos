import React, { useState } from 'react';
import { 
  View, Text, TextInput, Button, Image, StyleSheet, 
  ScrollView, Platform, KeyboardAvoidingView, 
  FlatList, TouchableOpacity, Alert
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useProducts } from '../context/ProductContext';
import { useActionSheet } from '@expo/react-native-action-sheet'; // 1. Importar o Action Sheet
import { Ionicons } from '@expo/vector-icons'; // Para os ícones

// (Opcional: Mantenha seus tipos de navegação se precisar)
// import { StackNavigationProp } from '@react-navigation/stack';
// import { RootStackParamList } from '../navigations/AppNavigator';
// type NavProp = StackNavigationProp<RootStackParamList, 'MainTabs'>;

export default function RegisterProductScreen() {
  const navigation = useNavigation<any>(); // Usando 'any' para simplificar
  const { showActionSheetWithOptions } = useActionSheet(); // 2. Pegar o hook do Action Sheet

  // 3. Pegar as NOVAS funções e states do Contexto
  const { addProduct, tempImages, removeTempImage, clearTempImages } = useProducts();

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [user, setUser] = useState('');

  const clearForm = () => {
    setName('');
    setPrice('');
    setDescription('');
    setUser('');
    clearTempImages(); // 4. Limpar o ARRAY de imagens
  };

  // 5. Função que abre o menu "Câmera ou Galeria"
  const handleAddPhoto = () => {
    const options = ['Tirar Foto', 'Escolher da Galeria', 'escolher galeria 2','Cancelar'];
    const cancelButtonIndex = 2;

    showActionSheetWithOptions(
      {
        options,
        cancelButtonIndex,
      },
      (selectedIndex?: number) => {
        if (selectedIndex === 0) {
          // "Tirar Foto"
          // (Use o nome da sua tela de câmera no AppNavigator)
          navigation.navigate('midiaLibraryGallery'); 
        } else if (selectedIndex === 1) {
          // "Escolher da Galeria"
          // (Use o nome da sua galeria avançada no AppNavigator)
          navigation.navigate('AdvancedGallery');
         
        } else if (selectedIndex === 2){
          navigation.navigate('imagepicker')
        }
        // Se for 'Cancelar', não faz nada
      }
    );
  };

  const handleRegister = () => {
    // 6. Validar o array
    if (!name || !description || tempImages.length === 0) {
      Alert.alert('Por favor, preencha todos os campos e adicione pelo menos uma foto.');
      return;
    }
    
    addProduct({
      name,
      price,
      description,
      user,
      imageUris: tempImages, // 7. Passar o ARRAY de imagens
    });
    
    Alert.alert('Produto cadastrado com sucesso!');
    clearForm();
    // Navega para a lista de catálogo
    navigation.navigate('Catalog', { screen: 'CatalogList' });
  };

  // 8. Renderiza cada item na lista horizontal
  const renderImageItem = ({ item }: { item: string }) => (
    <View style={styles.imagePreviewContainer}>
      <Image source={{ uri: item }} style={styles.imagePreview} />
      <TouchableOpacity 
        style={styles.removeImageButton} 
        onPress={() => removeTempImage(item)} // <-- Botão "X" para remover
      >
        <Ionicons name="close-circle" size={24} color="#e63946" />
      </TouchableOpacity>
    </View>
  );

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scroll}>
        
        <Text style={styles.label}>Fotos do Produto</Text>
        
        {/* 9. A Lista Horizontal de Fotos */}
        <FlatList
          horizontal
          data={tempImages}
          renderItem={renderImageItem}
          keyExtractor={(uri) => uri}
          style={styles.imageFlatList}
          ListEmptyComponent={
            <View style={styles.imagePlaceholderContainer}>
              <Text style={styles.imagePlaceholder}>Nenhuma foto selecionada</Text>
            </View>
          }
        />

        {/* 10. O Botão ÚNICO para adicionar fotos */}
        <TouchableOpacity style={styles.addButton} onPress={handleAddPhoto}>
          <Ionicons name="camera" size={24} color="#007AFF" />
          <Text style={styles.addButtonText}>Adicionar Foto</Text>
        </TouchableOpacity>

        {/* REMOVEMOS O 'buttonRow' antigo daqui */}

        <Text style={styles.label}>Nome</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} />

        <Text style={styles.label}>Preço</Text>
        <TextInput style={styles.input} value={price} onChangeText={setPrice} keyboardType="numeric" />

        <Text style={styles.label}>Descrição</Text>
        <TextInput style={styles.inputMulti} value={description} onChangeText={setDescription} multiline />

        <Text style={styles.label}>Usuário</Text>
        <TextInput style={styles.input} value={user} onChangeText={setUser} />
        
        <View style={styles.registerButton}>
          <Button title="Cadastrar Produto" onPress={handleRegister} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// --- ESTILOS ATUALIZADOS ---
const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: 20 },
  label: { fontSize: 16, fontWeight: 'bold', marginTop: 15, marginBottom: 5 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 5, padding: 10, fontSize: 16 },
  inputMulti: { borderWidth: 1, borderColor: '#ccc', borderRadius: 5, padding: 10, fontSize: 16, height: 100, textAlignVertical: 'top' },
  
  // Estilo para o botão "Adicionar Foto"
  addButton: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center',
    padding: 15, 
    backgroundColor: '#f0f0f0', 
    borderRadius: 5, 
    marginVertical: 10 
  },
  addButtonText: { 
    marginLeft: 10, 
    fontSize: 16, 
    color: '#007AFF',
    fontWeight: 'bold'
  },
  
  // Estilos para a lista horizontal
  imageFlatList: {
    height: 120, // Altura fixa para a lista
    marginTop: 5,
  },
  imagePreviewContainer: {
    position: 'relative',
    marginRight: 10,
    width: 100,
    height: 100,
  },
  imagePreview: {
    width: '100%',
    height: '100%',
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#ddd'
  },
  removeImageButton: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: 'white',
    borderRadius: 12,
  },
  imagePlaceholderContainer: {
    width: 200, // Dê um tamanho para o placeholder
    height: 100,
    backgroundColor: '#f0f0f0', 
    justifyContent: 'center', 
    alignItems: 'center', 
    borderRadius: 5
  },
  imagePlaceholder: { 
    color: '#888' 
  },
  registerButton: {
    marginTop: 20,
  }
});