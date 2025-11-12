import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Alert, TouchableOpacity, StyleSheet, ImageBackground, Platform } from 'react-native';
import Slider from '@react-native-community/slider'; 
import { 
  CameraView, 
  CameraType, 
  useCameraPermissions, 
  CameraCapturedPicture, 
  FocusMode
} from 'expo-camera';
import { useNavigation } from '@react-navigation/native';
import { useProducts } from '../context/ProductContext'; // Ajuste o caminho
import { Ionicons, AntDesign } from '@expo/vector-icons';
import * as MediaLibrary from 'expo-media-library';

type CustomFlashMode = 'on' | 'off' | 'auto' | 'torch';

export default function medialibraryCameraScreen_WithSave() {
  const navigation = useNavigation();
  
  // 1. Pegar a função 'setTempImages' (plural) do Contexto
  const { setTempImages } = useProducts();

  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<CameraType>('back');
  const [photo, setPhoto] = useState<CameraCapturedPicture | null>(null);
  const cameraRef = useRef<CameraView>(null);

  // States dos Controles
  const [zoom, setZoom] = useState(0);
  const [flashMode, setFlashMode] = useState<CustomFlashMode>('off');
  const [autoFocus, setAutoFocus] = useState<FocusMode>('on');
  
  // Permissão da Galeria
  const [galleryPermission, requestGalleryPermission] = MediaLibrary.usePermissions();
  const [isSaved, setIsSaved] = useState(false);

  // --- 2. NOVO STATE: Array local para as fotos tiradas ---
  const [takenPhotos, setTakenPhotos] = useState<string[]>([]);

  // Pedir permissão da CÂMERA (sem mudança)
  useEffect(() => {
    (async () => {
      const { status } = await requestPermission();
      if (status !== 'granted') {
        Alert.alert('Permissão necessária', 'Precisamos da permissão para usar sua câmera.');
        navigation.goBack();
      }
    })();
  }, [requestPermission, navigation]);

  // Função para Salvar a Foto (sem mudança)
  const savePhoto = async () => {
    if (!photo) return;
    if (!galleryPermission?.granted) {
      const { status } = await requestGalleryPermission();
      if (status !== 'granted') {
        Alert.alert('Permissão necessária', 'Precisamos da permissão para salvar na sua galeria.');
        return;
      }
    }
    try {
      await MediaLibrary.saveToLibraryAsync(photo.uri);
      Alert.alert('Salvo!', 'A foto foi salva no seu rolo da câmera.');
      setIsSaved(true);
    } catch (error) {
      console.error(error);
      Alert.alert('Erro', 'Não foi possível salvar a foto.');
    }
  };

  // Funções dos Controles (sem mudança)
  const toggleFlash = () => {
    if (flashMode === 'off') setFlashMode('on');
    else if (flashMode === 'on') setFlashMode('auto');
    else if (flashMode === 'auto') setFlashMode('torch');
    else setFlashMode('off'); 
  };
  const toggleFocus = () => {
    setAutoFocus(current => (current === 'on' ? 'off' : 'on'));
  };
  const flashIcon = flashMode === 'off' ? 'flash-off' : flashMode === 'on' ? 'flash' : flashMode === 'auto' ? 'flash-outline' : 'flashlight';
  const focusIcon = autoFocus === 'on' ? 'aperture' : 'aperture-outline';


  // --- 3. FUNÇÕES DE FLUXO ATUALIZADAS ---

  async function takePicture() {
    if (cameraRef.current) {
      const pic = await cameraRef.current.takePictureAsync({ quality: 0.5 });
      setPhoto(pic);
      setIsSaved(false); // Reseta o 'isSaved' para a nova foto
    }
  }

  function retry() { 
    setPhoto(null); // Volta para a câmera
  }

  // "Usar Foto" agora significa "Adicionar à Lista e voltar para Câmera"
  function addPhotoToList() {
    if (photo) {
      // Adiciona a foto ao array local
      setTakenPhotos(prev => [...prev, photo.uri]); 
      // Volta para a tela da câmera
      setPhoto(null); 
    }
  }

  // 4. NOVA FUNÇÃO: Confirmar e enviar todas as fotos para o Contexto
  const handleConfirm = () => {
    if (takenPhotos.length === 0) {
      return navigation.goBack(); // Se não tirou, só fecha
    }
    setTempImages(takenPhotos); // Envia o array para o Contexto
    navigation.goBack(); // Fecha a câmera
  };


  if (!permission?.granted) {
    return <View style={styles.loadingContainer}><Text style={styles.loadingText}>Solicitando permissão...</Text></View>;
  }


  if (photo) {
    return (
      <ImageBackground source={{ uri: photo.uri }} style={styles.previewContainer}>
        <View style={styles.previewButtonContainer}>
          {/* Botão Repetir */}
          <TouchableOpacity onPress={retry} style={styles.previewButton}>
            <Ionicons name="refresh" size={30} color="white" />
            <Text style={styles.previewButtonText}>Repetir</Text>
          </TouchableOpacity>

          {/* Botão Salvar (igual) */}
          <TouchableOpacity 
            onPress={savePhoto} 
            style={[styles.previewButton, isSaved && styles.disabledButton]}
            disabled={isSaved}
          >
            <Ionicons name={isSaved ? "checkmark-done" : "download"} size={30} color="white" />
            <Text style={styles.previewButtonText}>{isSaved ? "Salvo" : "Salvar"}</Text>
          </TouchableOpacity>

          {/* 5. MUDANÇA: Botão "Usar Foto" virou "Adicionar à Lista" */}
          <TouchableOpacity onPress={addPhotoToList} style={styles.previewButton}>
            <Ionicons name="add-circle" size={30} color="white" />
            <Text style={styles.previewButtonText}>Adicionar à Lista</Text>
          </TouchableOpacity>
        </View>
      </ImageBackground>
    );
  }

  // Tela da CÂMERA (com botão de confirmar)
  return (
    <View style={styles.container}>
      <CameraView 
        ref={cameraRef} 
        facing={facing} 
        style={StyleSheet.absoluteFill} 
        zoom={zoom}
        flash={flashMode as any}
        autofocus={autoFocus} 
      />

      {/* Controles do TOPO */}
      <View style={styles.topControls}>
        <TouchableOpacity style={styles.iconButton} onPress={() => navigation.goBack()}>
          <AntDesign name="close" size={30} color="white" />
        </TouchableOpacity>
        <View style={styles.rightControls}>
          <TouchableOpacity style={styles.iconButton} onPress={toggleFlash}>
            <Ionicons name={flashIcon} size={30} color="white" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconButton} onPress={toggleFocus}>
            <Ionicons name={focusIcon} size={30} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Controles de BAIXO */}
      <View style={styles.bottomControls}>
        <View style={styles.zoomContainer}>
          {/* ... (Slider de Zoom sem mudança) ... */}
        </View>
        <View style={styles.shutterContainer}>
          <TouchableOpacity style={styles.iconButton} onPress={() => setFacing(c => (c === 'back' ? 'front' : 'back'))}>
            <Ionicons name="camera-reverse" size={35} color="white" />
          </TouchableOpacity>
          
          <TouchableOpacity onPress={takePicture} style={styles.shutterButton} />
          
          {/* 6. MUDANÇA: Placeholder virou Botão "Confirmar" */}
          <TouchableOpacity 
            style={[styles.iconButton, styles.confirmButton, takenPhotos.length === 0 && styles.disabledButton]} 
            disabled={takenPhotos.length === 0}
            onPress={handleConfirm}
          >
            <Ionicons name="checkmark-done" size={35} color="white" />
            {/* Contador de fotos */}
            {takenPhotos.length > 0 && (
              <View style={styles.confirmBadge}>
                <Text style={styles.confirmText}>{takenPhotos.length}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

// --- ESTILOS (Adicionado 'disabledButton', 'confirmButton', etc.) ---
const styles = StyleSheet.create({
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'black' },
  loadingText: { color: 'white', fontSize: 18 },
  container: { flex: 1, backgroundColor: 'black' },
  topControls: { position: 'absolute', top: 50, left: 20, right: 20, flexDirection: 'row', justifyContent: 'space-between' },
  rightControls: { flexDirection: 'row' },
  iconButton: { padding: 10, backgroundColor: 'rgba(0,0,0,0.4)', borderRadius: 50, marginHorizontal: 5, width: 55, height: 55, justifyContent: 'center', alignItems: 'center' },
  bottomControls: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingTop: 10, backgroundColor: 'rgba(0,0,0,0.3)' },
  zoomContainer: { paddingHorizontal: 30, paddingBottom: 10 },
  zoomText: { color: 'white', textAlign: 'center', fontSize: 12 },
  slider: { width: '100%', height: 40 },
  shutterContainer: { height: 120, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 30 },
  shutterButton: { width: 70, height: 70, borderRadius: 35, backgroundColor: 'white', borderWidth: 4, borderColor: 'grey' },
  
  // --- 7. NOVOS ESTILOS ---
  confirmButton: {
    backgroundColor: 'rgba(0,122,255,0.7)', // Azul
  },
  confirmBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#007AFF',
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'white',
  },
  confirmText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 12,
  },
  disabledButton: {
    opacity: 0.5
  },
  
  // Preview
  previewContainer: { flex: 1, justifyContent: 'flex-end' },
  previewButtonContainer: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', height: 120, backgroundColor: 'rgba(0,0,0,0.5)' },
  previewButton: { alignItems: 'center', flex: 1 }, // 'flex: 1' para espaçar igualmente
  previewButtonText: { color: 'white', fontSize: 16, marginTop: 5, fontWeight: 'bold' },
});