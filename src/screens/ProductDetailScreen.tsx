import React from 'react';
import { 
  View, Text, Image, StyleSheet, ScrollView, 
  FlatList, Dimensions // 1. Importar FlatList e Dimensions
} from 'react-native';
import { useRoute, RouteProp } from '@react-navigation/native';
import { useProducts } from '../context/ProductContext';
import { CatalogStackParamList } from '../navigations/NavigationTypes';

type ProductDetailRouteProp = RouteProp<CatalogStackParamList, 'ProductDetail'>;

// 2. Pegar a largura da tela para o carrossel
const { width } = Dimensions.get('window');

export default function ProductDetailScreen() {
  const route = useRoute<ProductDetailRouteProp>();
  const { products } = useProducts();
  const product = products.find(p => p.id === route.params.productId);

  if (!product) {
    return <View><Text>Produto não encontrado!</Text></View>;
  }

  // 3. Função para renderizar cada foto no carrossel
  const renderImage = ({ item }: { item: string }) => {
    return (
      <Image source={{ uri: item }} style={styles.image} />
    );
  };

  return (
    <ScrollView style={styles.container}>
      
      {/* 4. Substituir a <Image> por uma <FlatList> horizontal */}
      <FlatList
        data={product.imageUris} // Usar o array de URIs
        renderItem={renderImage}
        keyExtractor={(item, index) => `${item}-${index}`}
        horizontal // Define o carrossel
        pagingEnabled // Faz a lista "parar" em cada foto
        showsHorizontalScrollIndicator={false}
        style={styles.carouselContainer}
      />
      
      <View style={styles.content}>
        <Text style={styles.title}>{product.name}</Text>
        <Text style={styles.price}>{product.price}</Text>
        {/* Adicionei o campo 'user' que estava no seu estilo */}
        <Text style={styles.user}>Vendido por: {product.user}</Text>
        <Text style={styles.description}>{product.description}</Text>
      </View>
    </ScrollView>
  );
}


const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  carouselContainer: {
    height: 300, // Definir altura fixa para o container do carrossel
  },
  image: { 
    width: width, // 5. Fazer a imagem ocupar a largura total da tela
    height: 300, 
    resizeMode: 'cover' // 'cover' ou 'contain'
  },
  content: { padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 8 },
  price: { fontSize: 22, color: 'green', fontWeight: 'bold', marginBottom: 16 },
  user: { fontSize: 16, color: '#555', marginBottom: 8, fontStyle: 'italic' },
  description: { fontSize: 16, lineHeight: 24 }
});