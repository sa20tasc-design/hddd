import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import axios from 'axios';
import { API_URL } from '../constants/api';
import ReceiptModal from '../components/ReceiptModal';

export default function OrderDetailScreen() {
  const params = useLocalSearchParams();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showReceipt, setShowReceipt] = useState(false);

  useEffect(() => {
    if (params.orderId) {
      fetchOrder(params.orderId as string);
    }
  }, [params.orderId]);

  const fetchOrder = async (orderId: string) => {
    try {
      const response = await axios.get(`${API_URL}/orders/${orderId}`);
      setOrder(response.data);
    } catch (error) {
      console.error('Error fetching order:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#f96302" />
          <Text style={styles.loadingText}>Loading order details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!order) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle" size={64} color="#dc2626" />
          <Text style={styles.errorText}>Order not found</Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const orderDate = new Date(order.order_date);
  const formattedDate = orderDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerBackButton}>
          <Ionicons name="arrow-back" size={28} color="#fff" />
        </TouchableOpacity>
      </View>
      
      <View style={styles.titleContainer}>
        <Text style={styles.title}>ORDER DETAILS</Text>
      </View>

      <ScrollView style={styles.content}>
        {/* Receipt Header */}
        <View style={styles.section}>
          <Text style={styles.receiptNumber}>RECEIPT # {order.receipt_number}</Text>
          <TouchableOpacity onPress={() => setShowReceipt(true)}>
            <Text style={styles.viewReceiptLink}>View Receipt</Text>
          </TouchableOpacity>
        </View>

        {/* Order Info */}
        <View style={styles.section}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Date Ordered:</Text>
            <Text style={styles.detailValue}>{formattedDate}</Text>
          </View>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>PO/Job Name:</Text>
            <Text style={styles.detailValue}>Add PO/Job Name  <Text style={styles.editLink}>Edit</Text></Text>
          </View>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Order Total:</Text>
            <Text style={styles.detailValue}>${order.total.toFixed(2)}</Text>
          </View>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Payment:</Text>
            <View style={styles.paymentRow}>
              <Ionicons name="card" size={20} color="#000" />
              <Text style={styles.detailValue}> - XXXX</Text>
            </View>
          </View>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Order Origin:</Text>
            <Text style={styles.detailValue}>{order.store.store_number}, {order.store.name}</Text>
          </View>
        </View>

        {/* Purchased Items */}
        <View style={styles.purchasedSection}>
          <Text style={styles.purchasedTitle}>Purchased {formattedDate.split(',')[0]}</Text>
          
          {order.items.map((item: any, index: number) => {
            const imageUrl = item.thumbnails?.[0]?.[2];
            return (
              <View key={index} style={styles.itemCard}>
                <Image source={{ uri: imageUrl }} style={styles.itemImage} resizeMode="contain" />
                
                <View style={styles.itemDetails}>
                  <Text style={styles.itemBrand}>{item.brand?.toUpperCase()}</Text>
                  <Text style={styles.itemTitle} numberOfLines={2}>{item.title}</Text>
                  <Text style={styles.itemQty}>Qty: {item.quantity}</Text>
                  <Text style={styles.itemPrice}>${(item.price * item.quantity).toFixed(2)}</Text>
                  <TouchableOpacity style={styles.infoGuides}>
                    <Text style={styles.infoGuidesText}>Info & Guides</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}

          <TouchableOpacity style={styles.buyAgainButton}>
            <Text style={styles.buyAgainText}>Buy Again</Text>
          </TouchableOpacity>
        </View>

        {/* Price Summary */}
        <View style={styles.summarySection}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal:</Text>
            <Text style={styles.summaryValue}>${order.subtotal.toFixed(2)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Sales Tax:</Text>
            <Text style={styles.summaryValue}>${order.tax.toFixed(2)}</Text>
          </View>
          {order.savings > 0 && (
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Refund Total:</Text>
              <Text style={styles.summaryValue}>${order.savings.toFixed(2)}</Text>
            </View>
          )}
          <View style={styles.summaryRow}>
            <Text style={styles.totalLabel}>Total:</Text>
            <Text style={styles.totalValue}>${order.total.toFixed(2)}</Text>
          </View>
        </View>

        {/* Next Button */}
        <TouchableOpacity style={styles.nextButton}>
          <Text style={styles.nextButtonText}>Next</Text>
          <Ionicons name="chevron-forward" size={20} color="#000" />
        </TouchableOpacity>
      </ScrollView>

      {/* Receipt Modal */}
      <ReceiptModal
        visible={showReceipt}
        order={order}
        onClose={() => setShowReceipt(false)}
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
    paddingBottom: 16,
    paddingHorizontal: 20,
  },
  headerBackButton: {
    width: 40,
  },
  titleContainer: {
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
    letterSpacing: 0.5,
  },
  content: {
    flex: 1,
  },
  section: {
    backgroundColor: '#fff',
    padding: 20,
    marginBottom: 8,
  },
  receiptNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 8,
  },
  viewReceiptLink: {
    fontSize: 16,
    color: '#000',
    textDecorationLine: 'underline',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e5e5',
  },
  detailLabel: {
    fontSize: 16,
    color: '#000',
    fontWeight: '600',
  },
  detailValue: {
    fontSize: 16,
    color: '#000',
    flex: 1,
    textAlign: 'right',
  },
  editLink: {
    color: '#0066cc',
    textDecorationLine: 'underline',
  },
  paymentRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  purchasedSection: {
    backgroundColor: '#fff',
    padding: 20,
    marginBottom: 8,
  },
  purchasedTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 16,
  },
  itemCard: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  itemImage: {
    width: 100,
    height: 100,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    marginRight: 16,
  },
  itemDetails: {
    flex: 1,
  },
  itemBrand: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 4,
  },
  itemTitle: {
    fontSize: 14,
    color: '#000',
    marginBottom: 8,
  },
  itemQty: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  itemPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 8,
  },
  infoGuides: {
    alignSelf: 'flex-start',
  },
  infoGuidesText: {
    fontSize: 14,
    color: '#000',
    textDecorationLine: 'underline',
  },
  buyAgainButton: {
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#f96302',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  buyAgainText: {
    color: '#f96302',
    fontSize: 16,
    fontWeight: '600',
  },
  summarySection: {
    backgroundColor: '#fff',
    padding: 20,
    marginBottom: 8,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  summaryLabel: {
    fontSize: 16,
    color: '#000',
  },
  summaryValue: {
    fontSize: 16,
    color: '#000',
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    paddingVertical: 16,
    marginHorizontal: 20,
    marginVertical: 20,
    borderRadius: 8,
    gap: 8,
  },
  nextButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  errorText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 16,
    marginBottom: 24,
  },
  backButton: {
    backgroundColor: '#f96302',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
