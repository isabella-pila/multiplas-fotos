import React, { useState, useEffect, useLayoutEffect } from 'react'; // 1. Importar useLayoutEffect
import { 
  View, Text, StyleSheet, FlatList, Image, Alert, 
  TouchableOpacity, Dimensions, ActivityIndicator, Button // 2. Importar Button
} from 'react-native';
import * as MediaLibrary from 'expo-media-library';
import { useNavigation } from '@react-navigation/native';
import { useProducts } from '../context/ProductContext'; // (Ajuste o caminho se necessário)
import { Ionicons } from '@expo/vector-icons';

// --- Configuração do Grid ---
const { width } = Dimensions.get('window');
const imageSize = width / 3; // 3 colunas
const albumImageSize = width / 2; // 2 colunas para álbuns

export default function AdvancedGalleryScreen() {
  const navigation = useNavigation<any>();
  
  // 3. Pegar a nova função do Contexto
  const { setTempImages } = useProducts();

  // --- States de Controle ---
  const [permission, requestPermission] = MediaLibrary.usePermissions();
  const [albums, setAlbums] = useState<MediaLibrary.Album[]>([]);
  const [assets, setAssets] = useState<MediaLibrary.Asset[]>([]);
  const [selectedAlbum, setSelectedAlbum] = useState<MediaLibrary.Album | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // 4. NOVO STATE: Para a seleção múltipla
  const [selectedUris, setSelectedUris] = useState<string[]>([]);

  // 5. useEffect para carregar Álbuns (sem mudanças)
  useEffect(() => {
    const loadAlbums = async () => {
      setIsLoading(true);
      const { status } = await requestPermission();
      if (status !== 'granted') {
        Alert.alert('Permissão necessária', 'Precisamos de acesso à sua galeria.');
        setIsLoading(false);
        return;
      }
      try {
        const fetchedAlbums = await MediaLibrary.getAlbumsAsync({
          includeSmartAlbums: true,
        });
        setAlbums(fetchedAlbums.filter(album => album.assetCount > 0));
      } catch (error) {
        console.error(error);
        Alert.alert('Erro', 'Não foi possível carregar os álbuns.');
      }
      setIsLoading(false);
    };
    loadAlbums();
  }, [requestPermission]);

  // 6. Função para carregar FOTOS (sem mudanças)
  const loadAssetsFromAlbum = async (album: MediaLibrary.Album) => {
    setIsLoading(true);
    setSelectedAlbum(album);
    try {
      const fetchedAssets = await MediaLibrary.getAssetsAsync({
        album: album.id,
        first: 30,
        mediaType: 'photo',
        sortBy: 'creationTime',
      });
      setAssets(fetchedAssets.assets);
    } catch (error) {
      console.error(error);
      Alert.alert('Erro', 'Não foi possível carregar as fotos deste álbum.');
    }
    setIsLoading(false);
  };

  // 7. NOVA FUNÇÃO: Adicionar/Remover da seleção
  const toggleSelectImage = (uri: string) => {
    if (selectedUris.includes(uri)) {
      // Se já está, remove
      setSelectedUris(prev => prev.filter(item => item !== uri));
    } else {
      // Se não está, adiciona
      setSelectedUris(prev => [...prev, uri]);
    }
  };
  
  // 8. NOVA FUNÇÃO: Confirmar seleção e voltar
  const handleConfirmSelection = () => {
    setTempImages(selectedUris); // Envia o array de URIs para o Contexto
    navigation.goBack(); // Volta para a tela de cadastro
  };

  // 9. Função para voltar aos álbuns (com limpeza)
  const goBackToAlbums = () => {
    setSelectedAlbum(null);
    setAssets([]);
    setSelectedUris([]); // Limpa a seleção ao voltar
  };

  // 10. EFEITO PARA ADICIONAR O BOTÃO "CONFIRMAR" NO CABEÇALHO
  useLayoutEffect(() => {
    // Só mostra o botão se estivermos na tela de fotos
    if (selectedAlbum) {
      navigation.setOptions({
        headerRight: () => (
          <Button 
            onPress={handleConfirmSelection} 
            title={`Confirmar (${selectedUris.length})`} // Mostra o contador
            disabled={selectedUris.length === 0} // Desabilita se 0
          />
        ),
        // Adiciona um botão "Voltar" customizado que limpa o estado
        headerLeft: () => (
          <TouchableOpacity onPress={goBackToAlbums} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#007AFF" />
          </TouchableOpacity>
        ),
        title: selectedAlbum.title, // Mostra o título do álbum
      });
    } else {
      // Na tela de álbuns, limpa os botões
      navigation.setOptions({
        headerRight: undefined,
        headerLeft: undefined,
        title: 'Escolher da Galeria', // Título padrão
      });
    }
    // Re-roda o efeito quando a seleção (contador) mudar
  }, [navigation, selectedAlbum, selectedUris]); 


  // --- RENDERIZAÇÃO ---
  if (isLoading) {
    return <View style={styles.container}><ActivityIndicator size="large" /></View>;
  }
  if (!permission?.granted) {
    return <View style={styles.container}><Text style={styles.message}>Permissão à galeria negada.</Text></View>;
  }

  // Se um álbum foi selecionado, mostra a GRADE DE FOTOS
  if (selectedAlbum) {
    return (
      <View style={styles.container}>
        {/* O cabeçalho agora é controlado pelo useLayoutEffect */}
        <FlatList
          data={assets}
          keyExtractor={(item) => item.id}
          numColumns={3}
          renderItem={({ item }) => {
            // 11. Verifica se a imagem está selecionada
            const isSelected = selectedUris.includes(item.uri);
            return (
              // 12. Chama a função toggle
              <TouchableOpacity onPress={() => toggleSelectImage(item.uri)} style={styles.imageContainer}>
                <Image source={{ uri: item.uri }} style={styles.imageGrid} />
                
                {/* 13. Mostra o overlay de seleção */}
                {isSelected && (
                  <View style={styles.selectedOverlay}>
                    <Ionicons name="checkmark-circle" size={30} color="white" />
                  </View>
                )}
              </TouchableOpacity>
            );
          }}
          ListEmptyComponent={<Text style={styles.message}>Nenhuma foto neste álbum.</Text>}
        />
      </View>
    );
  }

  // Se NENHUM álbum foi selecionado, mostra a LISTA DE ÁLBUNS
  return (
    <View style={styles.container}>
      <FlatList
        data={albums}
        keyExtractor={(item) => item.id}
        numColumns={2}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => loadAssetsFromAlbum(item)} style={styles.albumItem}>
            <View style={styles.albumThumbnail}>
              <Ionicons name="images" size={50} color="#ccc" />
            </View>
            <Text style={styles.albumTitle} numberOfLines={1}>{item.title}</Text>
            <Text style={styles.albumCount}>{item.assetCount}</Text>
          </TouchableOpacity>
        )}
        ListHeaderComponent={<Text style={styles.mainTitle}>Álbuns</Text>}
      />
    </View>
  );
}

// --- ESTILOS ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    justifyContent: 'center',
  },
  message: {
    padding: 20,
    fontSize: 16,
    textAlign: 'center',
    color: '#333'
  },
  mainTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    padding: 16,
  },
  // Botão de voltar (para o useLayoutEffect)
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 10, // Ajuste para o espaçamento do header do iOS/Android
  },
  // Estilos da Lista de Álbuns
  albumItem: {
    width: albumImageSize,
    padding: 10,
    alignItems: 'center',
  },
  albumThumbnail: {
    width: albumImageSize - 20,
    height: albumImageSize - 20,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  albumTitle: {
    marginTop: 8,
    fontSize: 16,
    fontWeight: '500',
  },
  albumCount: {
    fontSize: 14,
    color: '#888',
  },
  // Estilos da Grade de Fotos
  imageContainer: { // Container para a imagem e o overlay
    position: 'relative',
    width: imageSize,
    height: imageSize,
  },
  imageGrid: {
    width: imageSize,
    height: imageSize,
    borderWidth: 1,
    borderColor: '#fff',
  },
  // NOVO: Estilo para o overlay de seleção
  selectedOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: imageSize,
    height: imageSize,
    backgroundColor: 'rgba(0,122,255,0.6)', // Azul semi-transparente
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#007AFF', // Borda azul sólida
  },
});