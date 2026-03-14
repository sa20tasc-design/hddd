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

    return (
      <View style={styles.orderCard}>
        <TouchableOpacity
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
              <Text style={styles.orderDate}>{item.order_date}</Text>
              <Text style={styles.orderTotal}>Total: ${item.total.toFixed(2)}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#666" />
          </View>

          {imageUrl && (
            <View style={styles.orderImageContainer}>
              <Image source={{ uri: imageUrl }} style={styles.orderImage} resizeMode="contain" />
            </View>
          )}

          <View style={styles.orderFooter}>
            <Ionicons name="bag-check" size={16} color="#10b981" />
            <Text style={styles.orderStatus}>Completed</Text>
            <Text style={styles.itemCount}> • {item.items.length} item(s)</Text>
          </View>
        </TouchableOpacity>

        {/* Receipt Button */}
        <TouchableOpacity
          style={styles.receiptButton}
          onPress={(e) => {
            e.stopPropagation();
            setSelectedOrder(item);
            setShowReceipt(true);
          }}
        >
          <Ionicons name="receipt-outline" size={18} color="#f96302" />
          <Text style={styles.receiptButtonText}>View Receipt</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Purchase History</Text>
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
        <FlatList
          data={orders}
          renderItem={renderOrder}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.ordersList}
          showsVerticalScrollIndicator={false}
          refreshing={loading}
          onRefresh={fetchOrders}
        />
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
    backgroundColor: '#f96302',
    padding: 16,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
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
    padding: 12,
  },
  orderCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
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
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  orderDate: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  orderTotal: {
    fontSize: 16,
    fontWeight: '600',
    color: '#f96302',
  },
  orderImageContainer: {
    width: 80,
    height: 80,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    marginBottom: 12,
  },
  orderImage: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
  },
  orderFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  orderStatus: {
    fontSize: 14,
    color: '#10b981',
    fontWeight: '600',
    marginLeft: 6,
  },
  itemCount: {
    fontSize: 14,
    color: '#666',
  },
  receiptButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff5f0',
    borderWidth: 1,
    borderColor: '#f96302',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 6,
    gap: 8,
  },
  receiptButtonText: {
    color: '#f96302',
    fontSize: 14,
    fontWeight: '600',
  },
});
