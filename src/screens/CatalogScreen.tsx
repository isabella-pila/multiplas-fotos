import React from 'react';
import { View, Text, FlatList, Image, StyleSheet, Dimensions } from 'react-native';
import { useProducts } from '../context/ProductContext';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { CatalogStackParamList } from '../navigations/NavigationTypes';

type NavProp = StackNavigationProp<CatalogStackParamList, 'CatalogList'>;

const { width } = Dimensions.get('window');
const carouselImageWidth = width - 32;
const carouselImageHeight = 150;

export default function CatalogScreen() {
  const { products } = useProducts();
  const navigation = useNavigation<NavProp>();

  const renderProductImage = ({ item: imageUri }: { item: string }) => (
    <Image 
      source={{ uri: imageUri }} 
      style={styles.carouselImage} 
    />
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
        // <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('ProductDetail', { productId: item.id })} >
          <View style={styles.card}>
            <FlatList
              data={item.imageUris}
              renderItem={renderProductImage}
              keyExtractor={(imageUri, index) => `${item.id}-${index}`}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              ListEmptyComponent={
                <View style={styles.noImageContainer}>
                  <Text style={styles.noImageText}>Sem imagem</Text>
                </View>
              }
              style={styles.carouselContainer}
            />
            <View style={styles.cardContent}>
              <Text style={styles.cardTitle}>{item.name}</Text>
              <Text style={styles.cardPrice}>{item.price}</Text>
            </View>
         
          </View>
             // </TouchableOpacity> 
        )}
        ListEmptyComponent={<Text style={styles.emptyText}>Nenhum produto cadastrado.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  emptyText: { textAlign: 'center', marginTop: 50, fontSize: 16, color: '#888' },
  card: { backgroundColor: '#fff', marginVertical: 8, marginHorizontal: 16, borderRadius: 8, elevation: 2, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 3 },
  cardContent: { padding: 12 },
  cardTitle: { fontSize: 18, fontWeight: 'bold' },
  cardPrice: { fontSize: 16, color: 'green', marginTop: 4 },
  carouselContainer: {
    height: carouselImageHeight,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    overflow: 'hidden',
  },
  carouselImage: { 
    width: carouselImageWidth,
    height: carouselImageHeight, 
    resizeMode: 'cover',
  },
  noImageContainer: {
    width: carouselImageWidth,
    height: carouselImageHeight,
    backgroundColor: '#e0e0e0',
    justifyContent: 'center',
    alignItems: 'center',
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  noImageText: { color: '#888' },
});
