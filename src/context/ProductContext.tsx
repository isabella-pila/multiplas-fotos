import React, { createContext, useState, useContext, ReactNode } from 'react';

// 1. Defina o tipo do Produto
export type Product = {
  id: string;
  name: string;
  price: string;
  description: string;
  imageUris: string[];
  user: string; // O usuário que cadastrou
};

// 2. Defina o que o Contexto fornece
interface IProductContext {
  products: Product[];
  addProduct: (newProductData: Omit<Product, 'id'>) => void;
  
  // Funções para múltiplas imagens (Seleção Múltipla)
  tempImages: string[];
  addTempImage: (uri: string) => void; // Para a Câmera
  removeTempImage: (uri: string) => void; // Para a lista no cadastro
  setTempImages: (uris: string[]) => void; // Para a Galeria (multi-select)
  clearTempImages: () => void; // Para limpar o formulário
  
  // Função para imagem única (legado ou uso específico)
  setTempImageUri: (uri: string | null) => void;
}

const ProductContext = createContext<IProductContext | undefined>(undefined);

export const ProductProvider = ({ children }: { children: ReactNode }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [tempImages, setTempImages_Internal] = useState<string[]>([]); // Array de URIs

  const addProduct = (newProductData: Omit<Product, 'id'>) => {
    const newProduct: Product = {
      id: new Date().toISOString(), // Usando timestamp como ID
      ...newProductData,
    };
    setProducts(prev => [newProduct, ...prev]); // Adiciona no início da lista
  };

  // --- Implementação das Funções de Imagem Múltipla ---
  const addTempImage = (uri: string) => {
    setTempImages_Internal(prevUris => [...prevUris, uri]);
  };

  const removeTempImage = (uri: string) => {
    setTempImages_Internal(prevUris => prevUris.filter(item => item !== uri));
  };
  
  const setTempImages = (uris: string[]) => {
    setTempImages_Internal(uris);
  };

  const clearTempImages = () => {
    setTempImages_Internal([]);
  };

  // --- Implementação da Função de Imagem Única ---
  // (Esta função define o array com apenas um item,
  // mantendo a compatibilidade com a seleção múltipla)
  const setTempImageUri = (uri: string | null) => {
    if (uri) {
      setTempImages_Internal([uri]);
    } else {
      setTempImages_Internal([]);
    }
  };

  // 3. Monta o objeto de valor que será fornecido
  const value: IProductContext = {
    products,
    addProduct,
    tempImages,
    addTempImage,
    removeTempImage,
    setTempImages,
    clearTempImages,
    setTempImageUri,
  };

  // 4. Retorna o Provider
  return (
    <ProductContext.Provider value={value}>
      {children}
    </ProductContext.Provider>
  );
};

// 5. Hook customizado (correto)
export const useProducts = () => {
  const context = useContext(ProductContext);
  if (!context) {
    throw new Error('useProducts deve ser usado dentro de um ProductProvider');
  }
  return context;
};