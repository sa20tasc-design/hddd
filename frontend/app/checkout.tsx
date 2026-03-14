import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  SafeAreaView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useCart } from '../hooks/useCart';
import { router } from 'expo-router';
import axios from 'axios';
import { API_URL } from '../constants/api';

export default function CheckoutScreen() {
  const { cart, cartTotal, clearCart, selectedStore } = useCart();

  const handleCompletePurchase = async () => {
    if (!selectedStore) {
      Alert.alert('Store Required', 'Please select a store for pickup before checkout');
      return;
    }

    const receiptNumber = `00052-${Math.floor(Math.random() * 900000) + 100000}`;
    const orderDate = new Date().toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
    const orderTime = new Date().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const orderData = {
      receipt_number: receiptNumber,
      order_date: orderDate,
      order_time: orderTime,
      items: cart,
      subtotal: cartTotal,
      savings: cartTotal * 0.1,
      tax: cartTotal * 0.0825,
      total: cartTotal * 1.0825,
      store: selectedStore,
      payment_method: 'XXXXXXXXXXXX8842 DEBIT',
      payment_type: 'DEBIT',
    };

    try {
      await axios.post(`${API_URL}/orders`, orderData);
      
      clearCart();
      
      router.replace({
        pathname: '/confirmation',
        params: { orderData: JSON.stringify(orderData) },
      });
    } catch (error) {
      console.error('Error creating order:', error);
      Alert.alert('Error', 'Failed to complete purchase. Please try again.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name=\"arrow-back\" size={24} color=\"#fff\" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Checkout</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content}>
        {/* Order Summary */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name=\"bag-check\" size={20} color=\"#f96302\" />
            <Text style={styles.sectionTitle}>Order Summary</Text>
          </View>
          
          {cart.map((item) => {
            const imageUrl = item.thumbnails?.[0]?.[3] || item.thumbnails?.[0]?.[2];
            return (
              <View key={item.product_id} style={styles.itemRow}>
                <View style={styles.itemImageContainer}>
                  {imageUrl ? (
                    <Image source={{ uri: imageUrl }} style={styles.itemImage} resizeMode=\"contain\" />
                  ) : (
                    <View style={styles.noImage}>
                      <Ionicons name=\"image-outline\" size={20} color=\"#ccc\" />
                    </View>
                  )}
                </View>
                <View style={styles.itemInfo}>
                  <Text style={styles.itemTitle} numberOfLines={2}>
                    {item.title}
                  </Text>
                  <Text style={styles.itemQuantity}>Qty: {item.quantity}</Text>
                </View>
                <Text style={styles.itemPrice}>${(item.price * item.quantity).toFixed(2)}</Text>
              </View>
            );
          })}
        </View>

        {/* Pickup Location */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name=\"location\" size={20} color=\"#f96302\" />
            <Text style={styles.sectionTitle}>Pickup Location</Text>
          </View>
          
          {selectedStore ? (
            <View style={styles.storeCard}>
              <Text style={styles.storeName}>{selectedStore.name}</Text>
              <Text style={styles.storeAddress}>{selectedStore.address}</Text>\n              <Text style={styles.storePhone}>{selectedStore.phone}</Text>
              <TouchableOpacity
                style={styles.changeButton}
                onPress={() => router.push('/stores')}
              >
                <Text style={styles.changeButtonText}>Change Store</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.selectStoreButton}
              onPress={() => router.push('/stores')}
            >
              <Ionicons name=\"location-outline\" size={24} color=\"#f96302\" />
              <Text style={styles.selectStoreText}>Select a Store</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Payment Method */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name=\"card\" size={20} color=\"#f96302\" />
            <Text style={styles.sectionTitle}>Payment Method</Text>
          </View>
          
          <View style={styles.paymentCard}>
            <Ionicons name=\"card\" size={24} color=\"#666\" />
            <View style={styles.paymentInfo}>
              <Text style={styles.paymentLabel}>Debit Card</Text>
              <Text style={styles.paymentNumber}>•••• 8842</Text>
            </View>
          </View>
        </View>

        {/* Order Total */}
        <View style={styles.section}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Subtotal:</Text>
            <Text style={styles.totalValue}>${cartTotal.toFixed(2)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Tax (8.25%):</Text>
            <Text style={styles.totalValue}>${(cartTotal * 0.0825).toFixed(2)}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.totalRow}>
            <Text style={styles.grandTotalLabel}>Total:</Text>
            <Text style={styles.grandTotalValue}>${(cartTotal * 1.0825).toFixed(2)}</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.completeButton}
          onPress={handleCompletePurchase}
        >
          <Ionicons name=\"checkmark-circle\" size={24} color=\"#fff\" />
          <Text style={styles.completeButtonText}>Complete Purchase</Text>
        </TouchableOpacity>
      </View>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  placeholder: {
    width: 32,
  },
  content: {
    flex: 1,
  },
  section: {
    backgroundColor: '#fff',
    padding: 16,
    marginBottom: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  itemImageContainer: {
    width: 60,
    height: 60,
    backgroundColor: '#f5f5f5',
    borderRadius: 6,
    marginRight: 12,
  },
  itemImage: {
    width: '100%',
    height: '100%',
    borderRadius: 6,
  },
  noImage: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemInfo: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
    marginBottom: 4,
  },
  itemQuantity: {
    fontSize: 13,
    color: '#666',
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  storeCard: {
    backgroundColor: '#f9fafb',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e5e5',
  },
  storeName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 6,
  },
  storeAddress: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  storePhone: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  changeButton: {
    alignSelf: 'flex-start',
  },
  changeButtonText: {
    fontSize: 14,
    color: '#f96302',
    fontWeight: '600',
  },
  selectStoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 16,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#f96302',
    borderRadius: 8,
    borderStyle: 'dashed',
  },
  selectStoreText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#f96302',
  },
  paymentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e5e5',
  },
  paymentInfo: {
    flex: 1,
  },
  paymentLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  paymentNumber: {
    fontSize: 14,
    color: '#666',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  totalLabel: {
    fontSize: 15,
    color: '#666',
  },
  totalValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  divider: {
    height: 1,
    backgroundColor: '#e5e5e5',
    marginVertical: 8,
  },
  grandTotalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  grandTotalValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#f96302',
  },
  footer: {
    backgroundColor: '#fff',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e5e5',
  },
  completeButton: {
    backgroundColor: '#f96302',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 8,
    gap: 8,
  },
  completeButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
