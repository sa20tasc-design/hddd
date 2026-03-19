import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import { API_URL } from '../../constants/api';
import { router } from 'expo-router';
import ReceiptModal from '../../components/ReceiptModal';

export default function HistoryScreen() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [showReceipt, setShowReceipt] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/orders`);
      setOrders(response.data || []);
    } catch (error) {
      console.error('Error fetching orders:', error);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const renderOrder = ({ item }: { item: any }) => {
    const firstItem = item.items?.[0];
    const imageUrl = firstItem?.thumbnails?.[0]?.[2];
    const orderDate = new Date(item.order_date);
    const formattedDate = orderDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

    return (
      <TouchableOpacity
        style={styles.orderCard}
        onPress={() => {
          router.push({
            pathname: '/order-detail',
            params: { orderId: item.id },
          });
        }}
      >
        <View style={styles.orderHeader}>
          <View style={styles.orderInfo}>
            <Text style={styles.receiptNumber}>Receipt # {item.receipt_number}</Text>
            <Text style={styles.orderDate}>
              {formattedDate} | Total: ${item.total.toFixed(2)}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color="#666" />
        </View>

        <Text style={styles.purchasedLabel}>Purchased {formattedDate.split(',')[0]}</Text>

        {imageUrl && (
          <View style={styles.orderImageContainer}>
            <Image source={{ uri: imageUrl }} style={styles.orderImage} resizeMode="contain" />
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>PURCHASE HISTORY</Text>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#f96302" />
          <Text style={styles.loadingText}>Loading orders...</Text>
        </View>
      ) : orders.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="receipt-outline" size={80} color="#ccc" />
          <Text style={styles.emptyText}>No purchase history</Text>
          <Text style={styles.emptySubtext}>Your completed orders will appear here</Text>
        </View>
      ) : (
        <>
          {/* Action Buttons */}
          <View style={styles.actionsContainer}>
            <TouchableOpacity style={styles.sortButton}>
              <Text style={styles.sortButtonText}>Sort & Search</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.addReceiptButton}>
              <Text style={styles.addReceiptButtonText}>Add Receipt</Text>
            </TouchableOpacity>
          </View>

          <FlatList
            data={orders}
            renderItem={renderOrder}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.ordersList}
            showsVerticalScrollIndicator={false}
            refreshing={loading}
            onRefresh={fetchOrders}
          />
        </>
      )}

      {/* Receipt Modal */}
      <ReceiptModal
        visible={showReceipt}
        order={selectedOrder}
        onClose={() => {
          setShowReceipt(false);
          setSelectedOrder(null);
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#23262c',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    letterSpacing: 0.5,
  },
  actionsContainer: {
    padding: 16,
    backgroundColor: '#fff',
    gap: 12,
  },
  sortButton: {
    backgroundColor: '#f96302',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  sortButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  addReceiptButton: {
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#f96302',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  addReceiptButtonText: {
    color: '#f96302',
    fontSize: 16,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 15,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
  },
  ordersList: {
    padding: 16,
  },
  orderCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e5e5e5',
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  orderInfo: {
    flex: 1,
  },
  receiptNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 4,
  },
  orderDate: {
    fontSize: 14,
    color: '#666',
  },
  purchasedLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 12,
  },
  orderImageContainer: {
    width: 80,
    height: 80,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
  },
  orderImage: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
  },
});
