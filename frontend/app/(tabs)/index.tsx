import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  ScrollView,
  SafeAreaView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import { API_URL } from '../../constants/api';
import { useCart } from '../../hooks/useCart';
import { router } from 'expo-router';

const CATEGORIES = [
  { id: 'purchase-history', name: 'Purchase History', icon: 'receipt-outline' },
  { id: 'lists', name: 'Lists', icon: 'list-outline' },
  { id: 'projects', name: 'Projects', icon: 'hammer-outline' },
  { id: 'quotes', name: 'Quotes', icon: 'document-text-outline' },
  { id: 'rewards', name: 'Rewards Hub', icon: 'gift-outline' },
];

const SHOP_CATEGORIES = [
  { id: 'power-tools', name: 'Power Tools' },
  { id: 'hand-tools', name: 'Hand Tools' },
  { id: 'paint', name: 'Paint' },
  { id: 'building-materials', name: 'Building Materials' },
  { id: 'plumbing', name: 'Plumbing' },
  { id: 'electrical', name: 'Electrical' },
  { id: 'garden', name: 'Garden' },
  { id: 'hardware', name: 'Hardware' },
];

export default function HomeScreen() {
  const [searchQuery, setSearchQuery] = useState('drill');
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [totalResults, setTotalResults] = useState(0);

  const { addToCart, selectedStore, loadCart } = useCart();

  useEffect(() => {
    loadCart();
    handleSearch();
  }, []);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;

    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/search`, {
        query: searchQuery,
        sort_by: 'best_match',
        page: 1,
        page_size: 24,
      });

      setProducts(response.data.products || []);
      setTotalResults(response.data.total_results || 0);
    } catch (error) {
      console.error('Error searching products:', error);
      Alert.alert('Error', 'Failed to search products. Please try again.');
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = (product: any) => {
    addToCart(product);
    Alert.alert('Added to Cart', `${product.title.substring(0, 30)}... has been added to your cart!`);
  };

  const renderProduct = ({ item }: { item: any }) => {
    const imageUrl = item.thumbnails?.[0]?.[3] || item.thumbnails?.[0]?.[2];
    
    return (
      <View style={styles.productCard}>
        <View style={styles.productImageContainer}>
          {imageUrl ? (
            <Image source={{ uri: imageUrl }} style={styles.productImage} resizeMode=\"contain\" />
          ) : (
            <View style={styles.noImage}>
              <Ionicons name=\"image-outline\" size={40} color=\"#ccc\" />
            </View>
          )}
        </View>

        <View style={styles.productInfo}>
          {item.brand && (
            <Text style={styles.productBrand}>{item.brand}</Text>
          )}
          <Text style={styles.productTitle} numberOfLines={2}>
            {item.title}
          </Text>

          {item.rating && (
            <View style={styles.ratingContainer}>
              <View style={styles.stars}>
                {[...Array(5)].map((_, i) => (
                  <Ionicons
                    key={i}
                    name={i < Math.floor(item.rating) ? 'star' : 'star-outline'}
                    size={12}
                    color=\"#fbbf24\"
                  />
                ))}
              </View>
              <Text style={styles.reviewCount}>({item.reviews || 0})</Text>
            </View>
          )}

          <Text style={styles.price}>${item.price?.toFixed(2) || 'N/A'}</Text>

          <TouchableOpacity
            style={styles.addToCartButton}
            onPress={() => handleAddToCart(item)}
          >
            <Ionicons name=\"cart\" size={18} color=\"#fff\" />
            <Text style={styles.addToCartText}>Add</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Dark Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Image
            source={{ uri: 'https://www.makemyreceipt.com/logos/homedepot_logo.png' }}
            style={styles.logo}
            resizeMode=\"contain\"
          />
        </View>
        
        {/* Store Selector */}
        <TouchableOpacity 
          style={styles.storeSelector}
          onPress={() => router.push('/stores')}
        >
          <Ionicons name=\"location\" size={16} color=\"#fff\" />
          <Text style={styles.storeText}>
            {selectedStore ? selectedStore.name : 'Select Store'}
          </Text>
          <Ionicons name=\"chevron-down\" size={16} color=\"#fff\" />
        </TouchableOpacity>
        
        {selectedStore && (
          <Text style={styles.storeHours}>Open Until 10:00 pm</Text>
        )}

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Ionicons name=\"search\" size={20} color=\"#666\" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder=\"Search\"
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
            returnKeyType=\"search\"
          />
          <TouchableOpacity onPress={() => router.push('/(tabs)/scanner')}>
            <Ionicons name=\"barcode-outline\" size={24} color=\"#333\" style={styles.iconButton} />
          </TouchableOpacity>
          <TouchableOpacity>
            <Ionicons name=\"camera-outline\" size={24} color=\"#333\" style={styles.iconButton} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Horizontal Category Pills */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.categoryPills}
        contentContainerStyle={styles.categoryPillsContent}
      >
        {CATEGORIES.map((category) => (
          <TouchableOpacity
            key={category.id}
            style={styles.pill}
            onPress={() => category.id === 'purchase-history' && router.push('/(tabs)/history')}
          >
            <Text style={styles.pillText}>{category.name}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Pro Xtra Member Banner */}
      <View style={styles.memberBanner}>
        <Text style={styles.memberText}>Pro Xtra <Text style={styles.memberBold}>MEMBER</Text></Text>
        <View style={styles.memberX}>
          <Text style={styles.memberXText}>X</Text>
        </View>
      </View>

      {/* Products Section */}
      <View style={styles.productsHeader}>
        <Text style={styles.productsTitle}>Shop by Category</Text>
      </View>

      {/* Shop Categories */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.shopCategories}
        contentContainerStyle={styles.shopCategoriesContent}
      >
        {SHOP_CATEGORIES.map((category) => (
          <TouchableOpacity
            key={category.id}
            style={styles.shopCategoryCard}
            onPress={() => {
              setSearchQuery(category.name);
              setTimeout(() => handleSearch(), 100);
            }}
          >
            <View style={styles.shopCategoryIcon}>
              <Ionicons name=\"hammer\" size={24} color=\"#f96302\" />
            </View>
            <Text style={styles.shopCategoryName}>{category.name}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Products Grid */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size=\"large\" color=\"#f96302\" />
          <Text style={styles.loadingText}>Searching products...</Text>
        </View>
      ) : products.length > 0 ? (
        <FlatList
          data={products}
          renderItem={renderProduct}
          keyExtractor={(item, index) => item.product_id || index.toString()}
          numColumns={2}
          contentContainerStyle={styles.productsList}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <Text style={styles.resultsCount}>{totalResults.toLocaleString()} results for \"{searchQuery}\"</Text>
          }
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Ionicons name=\"search-outline\" size={64} color=\"#ccc\" />
          <Text style={styles.emptyText}>Start searching for products</Text>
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
    backgroundColor: '#2c2c2c',
    paddingTop: 50,
    paddingBottom: 16,
    paddingHorizontal: 16,
  },
  headerTop: {
    alignItems: 'center',
    marginBottom: 12,
  },
  logo: {
    width: 120,
    height: 40,
  },
  storeSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignSelf: 'center',
    gap: 6,
    marginBottom: 4,
  },
  storeText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  storeHours: {
    color: '#fff',
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 12,
    opacity: 0.8,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 44,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  iconButton: {
    marginLeft: 12,
  },
  categoryPills: {
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e5e5',
  },
  categoryPillsContent: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 8,
  },
  pill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#fff',
    marginRight: 8,
  },
  pillText: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },
  memberBanner: {
    backgroundColor: '#f96302',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  memberText: {
    color: '#fff',
    fontSize: 16,
  },
  memberBold: {
    fontWeight: 'bold',
    fontSize: 18,
  },
  memberX: {
    width: 40,
    height: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    transform: [{ rotate: '45deg' }],
  },
  memberXText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
    transform: [{ rotate: '-45deg' }],
  },
  productsHeader: {
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e5e5',
  },
  productsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  shopCategories: {
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e5e5',
  },
  shopCategoriesContent: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 12,
  },
  shopCategoryCard: {
    alignItems: 'center',
    width: 90,
    marginRight: 8,
  },
  shopCategoryIcon: {
    width: 60,
    height: 60,
    backgroundColor: '#fff5f0',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#f96302',
  },
  shopCategoryName: {
    fontSize: 11,
    color: '#333',
    textAlign: 'center',
    fontWeight: '500',
  },
  resultsCount: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    paddingHorizontal: 8,
  },
  productsList: {
    padding: 8,
  },
  productCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 8,
    margin: 6,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  productImageContainer: {
    width: '100%',
    height: 150,
    backgroundColor: '#f5f5f5',
  },
  productImage: {
    width: '100%',
    height: '100%',
  },
  noImage: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  productInfo: {
    padding: 12,
  },
  productBrand: {
    fontSize: 12,
    color: '#f96302',
    fontWeight: '600',
    marginBottom: 4,
  },
  productTitle: {
    fontSize: 13,
    color: '#333',
    fontWeight: '500',
    marginBottom: 8,
    height: 34,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  stars: {
    flexDirection: 'row',
    gap: 2,
  },
  reviewCount: {
    fontSize: 11,
    color: '#666',
    marginLeft: 6,
  },
  price: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  addToCartButton: {
    backgroundColor: '#f96302',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
    borderRadius: 6,
    gap: 6,
  },
  addToCartText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 13,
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
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 16,
  },
});
