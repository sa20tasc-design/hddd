import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface ReceiptModalProps {
  visible: boolean;
  order: any;
  onClose: () => void;
}

const ReceiptModal: React.FC<ReceiptModalProps> = ({ visible, order, onClose }) => {
  if (!order) return null;

  // Format date and time
  const receiptDate = new Date().toLocaleDateString('en-US', {
    month: '2-digit',
    day: '2-digit',
    year: '2-digit',
  });
  const receiptDateFull = new Date().toLocaleDateString('en-US', {
    month: '2-digit',
    day: '2-digit',
    year: 'numeric',
  });

  // Extract store info
  const storeAddress = order.store.address || '123 Main St, New York, NY 10001';
  const storePhone = order.store.phone || '(555) 123-4567';
  const storeNumber = order.store.store_number || '6549';

  // Product name abbreviation function
  const abbreviateProductName = (title: string, brand?: string) => {
    if (!title) return 'PRODUCT';
    
    const abbrevMap: { [key: string]: string } = {
      'CORDLESS': 'CRDLS',
      'DRILL': 'DRL',
      'DRIVER': 'DRVR',
      'IMPACT': 'IMPCT',
      'LITHIUM': 'LITH',
      'BATTERY': 'BTRY',
      'CHARGER': 'CHRGR',
      'HAMMER': 'HMMR',
      'WITH': 'W/',
      'AND': '&',
      'INCHES': 'IN',
      'PIECE': 'PC',
    };
    
    let abbreviated = title.toUpperCase();
    if (brand) {
      abbreviated = abbreviated.replace(new RegExp(brand.toUpperCase(), 'g'), '').trim();
    }
    
    Object.keys(abbrevMap).forEach(word => {
      abbreviated = abbreviated.replace(new RegExp(`\\b${word}\\b`, 'g'), abbrevMap[word]);
    });
    
    return abbreviated.substring(0, 20);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Receipt</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={28} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Receipt Content */}
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.receiptContainer}>
          <View style={styles.receipt}>
            {/* Home Depot Logo */}
            <View style={styles.logoContainer}>
              <Image
                source={{ uri: 'https://www.makemyreceipt.com/logos/homedepot_logo.png' }}
                style={styles.logoImage}
                resizeMode="contain"
              />
            </View>

            {/* Store Address */}
            <View style={styles.storeInfo}>
              <Text style={styles.receiptText}>{storeAddress.split(',')[0]}</Text>
              <Text style={styles.receiptText}>
                {storeAddress.split(',').slice(1).join(',').trim()}
              </Text>
              <Text style={styles.receiptText}>{storePhone}</Text>
            </View>

            {/* Transaction Header */}
            <View style={styles.section}>
              <View style={styles.row}>
                <Text style={styles.receiptText}>
                  {storeNumber} {order.receipt_number.replace('-', ' ')}
                </Text>
                <Text style={styles.receiptText}>
                  {receiptDate} {order.order_time}
                </Text>
              </View>
              <Text style={styles.receiptText}>SALE SELF CHECKOUT</Text>
            </View>

            {/* Items */}
            <View style={styles.section}>
              {order.items.map((item: any, index: number) => {
                const sku = item.upc || `04639605${String(1042 + index).padStart(4, '0')}`;
                const abbreviatedName = abbreviateProductName(item.title, item.brand);
                
                return (
                  <View key={index} style={styles.itemSection}>
                    <View style={styles.row}>
                      <Text style={styles.receiptText}>
                        {sku} {abbreviatedName}
                      </Text>
                      <Text style={styles.receiptText}>{item.price.toFixed(2)}</Text>
                    </View>
                    <Text style={[styles.receiptText, styles.itemDescription]}>
                      {item.brand ? item.brand.toUpperCase() + ' ' : ''}
                      {item.title.substring(0, 35).toUpperCase()}
                    </Text>
                  </View>
                );
              })}
            </View>

            {/* Totals */}
            <View style={styles.section}>
              <View style={styles.totalsContainer}>
                <View style={styles.row}>
                  <Text style={styles.receiptText}>SUBTOTAL</Text>
                  <Text style={styles.receiptText}>{order.subtotal.toFixed(2)}</Text>
                </View>
                <View style={styles.row}>
                  <Text style={styles.receiptText}>SALES TAX</Text>
                  <Text style={styles.receiptText}>{order.tax.toFixed(2)}</Text>
                </View>
                <View style={styles.row}>
                  <Text style={[styles.receiptText, styles.bold]}>TOTAL</Text>
                  <Text style={[styles.receiptText, styles.bold]}>
                    ${order.total.toFixed(2)}
                  </Text>
                </View>
              </View>
            </View>

            {/* Payment Info */}
            <View style={styles.section}>
              <Text style={styles.receiptText}>{order.payment_method}</Text>
              <Text style={[styles.receiptText, styles.alignRight]}>
                USD$ {order.total.toFixed(2)}
              </Text>
            </View>

            {/* Auth Info */}
            <View style={styles.section}>
              <View style={styles.row}>
                <View>
                  <Text style={styles.receiptText}>
                    AUTH CODE {Math.floor(Math.random() * 900000 + 100000)}
                  </Text>
                  <Text style={styles.receiptText}>CHIP READ</Text>
                  <Text style={styles.receiptText}>AID A0000000980840</Text>
                </View>
                <View>
                  <Text style={[styles.receiptText, styles.alignRight]}>
                    {'\n'}VERIFIED BY PIN
                  </Text>
                  <Text style={[styles.receiptText, styles.alignRight]}>US DEBIT</Text>
                </View>
              </View>
            </View>

            {/* Barcode */}
            <View style={styles.barcodeSection}>
              <Text style={[styles.receiptText, styles.bold, styles.center]}>
                {storeNumber} {receiptDate} {order.order_time}
              </Text>
              
              <View style={styles.barcodeContainer}>
                {/* Barcode visual representation */}
                <View style={styles.barcodeLines}>
                  {[...Array(40)].map((_, i) => (
                    <View
                      key={i}
                      style={[
                        styles.barcodeLine,
                        { width: Math.random() > 0.5 ? 3 : 2 },
                      ]}
                    />
                  ))}
                </View>
                <Text style={[styles.receiptText, styles.center, styles.barcodeNumber]}>
                  *{storeNumber}{order.receipt_number.replace('-', '')}*
                </Text>
              </View>
              
              <Text style={[styles.receiptText, styles.center, styles.small]}>
                {storeNumber} {order.receipt_number.split('-')[1]}{' '}
                {order.receipt_number.replace('-', ' ')} {receiptDateFull}{' '}
                {Math.floor(Math.random() * 10000)}
              </Text>
            </View>

            {/* Return Policy */}
            <View style={[styles.section, styles.dashedTop]}>
              <Text style={[styles.receiptText, styles.center]}>RETURN POLICY DEFINITIONS</Text>
              <View style={styles.policyHeader}>
                <Text style={[styles.receiptText, { flex: 1 }]}>POLICY ID</Text>
                <Text style={[styles.receiptText, { flex: 1 }]}>DAYS</Text>
                <Text style={[styles.receiptText, { flex: 2 }]}>POLICY EXPIRES</Text>
              </View>
              <View style={styles.policyHeader}>
                <Text style={[styles.receiptText, { flex: 1 }]}>A    1</Text>
                <Text style={[styles.receiptText, { flex: 1 }]}>90</Text>
                <Text style={[styles.receiptText, { flex: 2 }]}>
                  {new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', {
                    month: '2-digit',
                    day: '2-digit',
                    year: 'numeric',
                  })}
                </Text>
              </View>
            </View>

            {/* Survey */}
            <View style={styles.section}>
              <Text style={styles.divider}>{'*'.repeat(40)}</Text>
              <Text style={[styles.receiptText, styles.bold, styles.center, styles.surveyTitle]}>
                DID WE NAIL IT?
              </Text>
              <Text style={[styles.receiptText, styles.center, styles.surveyText]}>
                Take a short survey for a chance{'\n'}
                TO WIN A $5,000 HOME DEPOT{'\n'}
                GIFT CARD{'\n\n'}
                www.homedepot.com/survey{'\n\n'}
                User ID: H88 {Math.floor(Math.random() * 900000 + 100000)}{'\n'}
                PASSWORD: {Math.floor(Math.random() * 90000 + 10000)}
              </Text>
              <Text style={[styles.receiptText, styles.center, styles.disclaimer]}>
                Entries must be completed within 14 days{'\n'}
                of purchase. See website for rules.
              </Text>
            </View>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#f96302',
    padding: 16,
    paddingTop: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  closeButton: {
    position: 'absolute',
    right: 16,
    top: 50,
  },
  scrollView: {
    flex: 1,
  },
  receiptContainer: {
    padding: 20,
    alignItems: 'center',
  },
  receipt: {
    backgroundColor: '#fff',
    width: '100%',
    maxWidth: 400,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 15,
    paddingBottom: 10,
  },
  logoImage: {
    width: 200,
    height: 60,
  },
  storeInfo: {
    alignItems: 'center',
    marginBottom: 20,
  },
  section: {
    marginBottom: 15,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  receiptText: {
    fontFamily: 'monospace',
    fontSize: 11,
    color: '#000',
    letterSpacing: 0.5,
  },
  itemSection: {
    marginBottom: 12,
  },
  itemDescription: {
    paddingLeft: 10,
    fontSize: 10,
  },
  totalsContainer: {
    alignItems: 'flex-end',
  },
  bold: {
    fontWeight: 'bold',
  },
  alignRight: {
    textAlign: 'right',
  },
  center: {
    textAlign: 'center',
  },
  small: {
    fontSize: 9,
  },
  barcodeSection: {
    marginVertical: 20,
    alignItems: 'center',
  },
  barcodeContainer: {
    marginVertical: 10,
    alignItems: 'center',
  },
  barcodeLines: {
    flexDirection: 'row',
    height: 50,
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: 1,
  },
  barcodeLine: {
    backgroundColor: '#000',
    height: '100%',
  },
  barcodeNumber: {
    marginTop: 4,
    fontSize: 12,
    letterSpacing: 1,
  },
  dashedTop: {
    borderTopWidth: 1,
    borderTopColor: '#000',
    borderStyle: 'dashed',
    paddingTop: 15,
  },
  policyHeader: {
    flexDirection: 'row',
    marginBottom: 5,
  },
  divider: {
    textAlign: 'center',
    marginVertical: 10,
    fontSize: 10,
    color: '#666',
  },
  surveyTitle: {
    fontSize: 14,
    marginVertical: 10,
  },
  surveyText: {
    fontSize: 10,
    lineHeight: 16,
  },
  disclaimer: {
    fontSize: 8,
    marginTop: 10,
    color: '#666',
  },
});

export default ReceiptModal;
