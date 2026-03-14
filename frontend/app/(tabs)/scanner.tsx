import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { CameraView, Camera } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import { API_URL } from '../../constants/api';
import { useCart } from '../../hooks/useCart';

export default function ScannerScreen() {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [scanned, setScanned] = useState(false);
  const [manualUPC, setManualUPC] = useState('');
  const [scanning, setScanning] = useState(false);
  const [showCamera, setShowCamera] = useState(false);

  const { addToCart } = useCart();

  useEffect(() => {
    requestPermission();
  }, []);

  const requestPermission = async () => {
    const { status } = await Camera.requestCameraPermissionsAsync();
    setHasPermission(status === 'granted');
  };

  const handleBarCodeScanned = async ({ type, data }: { type: string; data: string }) => {
    if (scanned) return;
    
    setScanned(true);
    setShowCamera(false);
    await searchByUPC(data);
  };

  const searchByUPC = async (upc: string) => {
    if (!upc || upc.length < 8) {
      Alert.alert('Invalid UPC', 'Please enter a valid UPC (at least 8 digits)');
      setScanned(false);
      return;
    }

    setScanning(true);
    try {
      const response = await axios.get(`${API_URL}/search/upc/${upc}`);

      if (response.data.success) {
        const product = response.data.product;
        product.upc = upc;
        
        addToCart(product);
        
        Alert.alert(
          'Added to Cart!',
          `${product.title} has been added to your cart.`,
          [
            {
              text: 'OK',
              onPress: () => {
                setScanned(false);
                setManualUPC('');
              },
            },
          ]
        );
      } else {
        Alert.alert(
          'Product Not Found',
          response.data.message || 'No product found for this UPC',
          [
            {
              text: 'OK',
              onPress: () => {
                setScanned(false);
                setManualUPC('');
              },
            },
          ]
        );
      }
    } catch (error) {
      console.error('Error searching UPC:', error);
      Alert.alert(
        'Error',
        'Failed to search product. Please try again.',
        [
          {
            text: 'OK',
            onPress: () => {
              setScanned(false);
              setManualUPC('');
            },
          },
        ]
      );
    } finally {
      setScanning(false);
    }
  };

  const handleManualSearch = () => {
    searchByUPC(manualUPC);
  };

  if (hasPermission === null) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#f96302" />
        <Text style={styles.message}>Requesting camera permission...</Text>
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Barcode Scanner</Text>
        </View>
        <View style={styles.content}>
          <Ionicons name="camera-off" size={64} color="#ccc" />
          <Text style={styles.permissionText}>No access to camera</Text>
          <Text style={styles.permissionSubtext}>
            Please enable camera permission in settings to scan barcodes
          </Text>
          <TouchableOpacity style={styles.permissionButton} onPress={requestPermission}>
            <Text style={styles.permissionButtonText}>Request Permission</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Barcode Scanner</Text>
      </View>

      {showCamera ? (
        <View style={styles.cameraContainer}>
          <CameraView
            style={styles.camera}
            facing="back"
            onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
            barcodeScannerSettings={{
              barcodeTypes: ['upc_a', 'upc_e', 'ean13', 'ean8', 'code128', 'code39'],
            }}
          >
            <View style={styles.overlay}>
              <View style={styles.scanArea}>
                <View style={[styles.corner, styles.topLeft]} />
                <View style={[styles.corner, styles.topRight]} />
                <View style={[styles.corner, styles.bottomLeft]} />
                <View style={[styles.corner, styles.bottomRight]} />
              </View>
              <Text style={styles.scanText}>Position barcode within frame</Text>
            </View>
          </CameraView>
          
          <TouchableOpacity
            style={styles.closeCameraButton}
            onPress={() => {
              setShowCamera(false);
              setScanned(false);
            }}
          >
            <Ionicons name="close" size={32} color="#fff" />
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.content}>
          {scanning && (
            <View style={styles.loadingOverlay}>
              <ActivityIndicator size="large" color="#f96302" />
              <Text style={styles.loadingText}>Searching product...</Text>
            </View>
          )}

          <View style={styles.scanSection}>
            <Ionicons name="barcode-outline" size={80} color="#f96302" />
            <Text style={styles.title}>Scan Product Barcode</Text>
            <Text style={styles.subtitle}>
              Quickly add products to your cart by scanning their UPC barcode
            </Text>
            
            <TouchableOpacity
              style={styles.scanButton}
              onPress={() => {
                setShowCamera(true);
                setScanned(false);
              }}
            >
              <Ionicons name="camera" size={24} color="#fff" />
              <Text style={styles.scanButtonText}>Open Camera Scanner</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>OR</Text>
            <View style={styles.dividerLine} />
          </View>

          <View style={styles.manualSection}>
            <Text style={styles.manualTitle}>Enter UPC Manually</Text>
            <Text style={styles.manualSubtitle}>
              Type in the barcode number (8-13 digits)
            </Text>
            
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Enter UPC code"
                value={manualUPC}
                onChangeText={(text) => setManualUPC(text.replace(/\D/g, ''))}
                keyboardType="numeric"
                maxLength={13}
                returnKeyType="search"
                onSubmitEditing={handleManualSearch}
              />
              <TouchableOpacity
                style={[
                  styles.searchButton,
                  (!manualUPC || manualUPC.length < 8) && styles.searchButtonDisabled,
                ]}
                onPress={handleManualSearch}
                disabled={!manualUPC || manualUPC.length < 8}
              >
                <Text style={styles.searchButtonText}>Search</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.examplesSection}>
            <Text style={styles.examplesTitle}>Try these example UPCs:</Text>
            
            <TouchableOpacity
              style={styles.exampleCard}
              onPress={() => {
                setManualUPC('885911456104');
                searchByUPC('885911456104');
              }}
            >
              <Text style={styles.exampleUPC}>885911456104</Text>
              <Text style={styles.exampleDescription}>DEWALT Drill</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.exampleCard}
              onPress={() => {
                setManualUPC('046396051042');
                searchByUPC('046396051042');
              }}
            >
              <Text style={styles.exampleUPC}>046396051042</Text>
              <Text style={styles.exampleDescription}>RYOBI Trimmer</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#f96302',
    padding: 16,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
    fontWeight: '600',
  },
  scanSection: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  scanButton: {
    backgroundColor: '#f96302',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
    gap: 12,
  },
  scanButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#ddd',
  },
  dividerText: {
    paddingHorizontal: 16,
    color: '#999',
    fontWeight: '600',
  },
  manualSection: {
    marginBottom: 24,
  },
  manualTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 6,
  },
  manualSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  inputContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  input: {
    flex: 1,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
  },
  searchButton: {
    backgroundColor: '#f96302',
    paddingHorizontal: 24,
    borderRadius: 8,
    justifyContent: 'center',
  },
  searchButtonDisabled: {
    backgroundColor: '#ccc',
  },
  searchButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  examplesSection: {
    marginTop: 8,
  },
  examplesTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#666',
    marginBottom: 12,
  },
  exampleCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e5e5e5',
  },
  exampleUPC: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#f96302',
    fontFamily: 'monospace',
    marginBottom: 4,
  },
  exampleDescription: {
    fontSize: 14,
    color: '#666',
  },
  cameraContainer: {
    flex: 1,
    position: 'relative',
  },
  camera: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanArea: {
    width: 280,
    height: 200,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderColor: '#f96302',
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
  },
  scanText: {
    marginTop: 240,
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  closeCameraButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  message: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  permissionText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 16,
  },
  permissionSubtext: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
    marginTop: 8,
    paddingHorizontal: 40,
  },
  permissionButton: {
    backgroundColor: '#f96302',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 8,
    marginTop: 24,
  },
  permissionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
