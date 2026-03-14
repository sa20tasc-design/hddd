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
  { id: 'power-tools', name: 'Power Tools', icon: 'flash' },
  { id: 'hand-tools', name: 'Hand Tools', icon: 'hammer' },
  { id: 'paint', name: 'Paint', icon: 'color-palette' },
  { id: 'building-materials', name: 'Building', icon: 'business' },
  { id: 'plumbing', name: 'Plumbing', icon: 'water' },
  { id: 'electrical', name: 'Electrical', icon: 'bulb' },
  { id: 'garden', name: 'Garden', icon: 'leaf' },
  { id: 'hardware', name: 'Hardware', icon: 'construct' },
];

const SORT_OPTIONS = [
  { value: 'best_match', label: 'Best Match' },
  { value: 'price_low_to_high', label: 'Price: Low to High' },
  { value: 'price_high_to_low', label: 'Price: High to Low' },
  { value: 'top_rated', label: 'Top Rated' },
  { value: 'top_sellers', label: 'Top Sellers' },
];

export default function HomeScreen() {
  const [searchQuery, setSearchQuery] = useState('drill');
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [sortBy, setSortBy] = useState('best_match');
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [totalResults, setTotalResults] = useState(0);

  const { addToCart, selectedStore, loadCart } = useCart();

  useEffect(() => {
    loadCart();
    handleSearch();
  }, []);

  useEffect(() => {
    if (searchQuery) {
      handleSearch();
    }
  }, [sortBy]);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;

    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/search`, {
        query: searchQuery,
        sort_by: sortBy,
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

  const handleCategoryClick = (categoryName: string) => {
    setSearchQuery(categoryName);
    setProducts([]);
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
            <Image source={{ uri: imageUrl }} style={styles.productImage} resizeMode="contain" />
          ) : (
            <View style={styles.noImage}>
              <Ionicons name="image-outline" size={40} color="#ccc" />
            </View>
          )}
          {item.price_badge && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{item.price_badge}</Text>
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
                    color="#fbbf24"
                  />
                ))}
              </View>
              <Text style={styles.reviewCount}>({item.reviews || 0})</Text>
            </View>
          )}

          <View style={styles.priceContainer}>
            {item.price_was && (
              <View style={styles.priceWasContainer}>
                <Text style={styles.priceWas}>${item.price_was.toFixed(2)}</Text>
                {item.percentage_off && (
                  <Text style={styles.saveBadge}>SAVE {item.percentage_off}%</Text>
                )}
              </View>
            )}
            <Text style={styles.price}>${item.price?.toFixed(2) || 'N/A'}</Text>
          </View>

          <TouchableOpacity
            style={styles.addToCartButton}
            onPress={() => handleAddToCart(item)}
          >
            <Ionicons name="cart" size={18} color="#fff" />
            <Text style={styles.addToCartText}>Add to Cart</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>The Tool Depot</Text>
        <TouchableOpacity onPress={() => router.push('/stores')} style={styles.headerIcon}>
          <Ionicons name="location" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search for tools, materials..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color="#666" />
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
          <Text style={styles.searchButtonText}>Search</Text>
        </TouchableOpacity>
      </View>

      {/* Categories */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesContainer}>
        {CATEGORIES.map((category) => (
          <TouchableOpacity
            key={category.id}
            style={styles.categoryCard}
            onPress={() => {
              handleCategoryClick(category.name);
              setTimeout(() => handleSearch(), 100);
            }}
          >
            <Ionicons name={category.icon as any} size={24} color="#f96302" />
            <Text style={styles.categoryName}>{category.name}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Store Info */}
      {selectedStore && (
        <View style={styles.storeInfo}>
          <Ionicons name="location" size={16} color="#f96302" />
          <Text style={styles.storeText} numberOfLines={1}>
            Pickup at: {selectedStore.name}
          </Text>
        </View>
      )}
      {!selectedStore && (
        <TouchableOpacity style={styles.storeInfo} onPress={() => router.push('/stores')}>
          <Ionicons name="location-outline" size={16} color="#666" />
          <Text style={styles.selectStoreText}>Select a store for pickup</Text>
        </TouchableOpacity>
      )}

      {/* Results Header */}
      <View style={styles.resultsHeader}>
        <View>
          <Text style={styles.resultsTitle}>
            {searchQuery ? `"${searchQuery}"` : 'Products'}
          </Text>
          <Text style={styles.resultsCount}>{totalResults.toLocaleString()} results</Text>
        </View>
        
        <TouchableOpacity
          style={styles.sortButton}
          onPress={() => setShowSortMenu(!showSortMenu)}
        >
          <Ionicons name="funnel" size={18} color="#f96302" />
          <Text style={styles.sortButtonText}>Sort</Text>
        </TouchableOpacity>
      </View>

      {/* Sort Menu */}
      {showSortMenu && (
        <View style={styles.sortMenu}>
          {SORT_OPTIONS.map((option) => (
            <TouchableOpacity
              key={option.value}
              style={[
                styles.sortOption,
                sortBy === option.value && styles.sortOptionActive,
              ]}
              onPress={() => {
                setSortBy(option.value);
                setShowSortMenu(false);
              }}
            >
              <Text
                style={[
                  styles.sortOptionText,
                  sortBy === option.value && styles.sortOptionTextActive,
                ]}
              >
                {option.label}
              </Text>
              {sortBy === option.value && (
                <Ionicons name="checkmark" size={20} color="#f96302" />
              )}
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Products Grid */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#f96302" />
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
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Ionicons name="search-outline" size={64} color="#ccc" />
          <Text style={styles.emptyText}>No products found</Text>
          <Text style={styles.emptySubtext}>Try a different search term</Text>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerIcon: {
    padding: 4,
  },
  searchContainer: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#fff',
    gap: 8,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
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
  searchButton: {
    backgroundColor: '#f96302',
    paddingHorizontal: 20,
    borderRadius: 8,
    justifyContent: 'center',
  },
  searchButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  categoriesContainer: {
    backgroundColor: '#fff',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e5e5',
  },
  categoryCard: {
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  categoryName: {
    fontSize: 12,
    color: '#333',
    marginTop: 4,
  },
  storeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 12,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e5e5',
  },
  storeText: {
    fontSize: 13,
    color: '#333',
    fontWeight: '500',
    flex: 1,
  },
  selectStoreText: {
    fontSize: 13,
    color: '#666',
    flex: 1,
  },
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e5e5',
  },
  resultsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  resultsCount: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#f96302',
    borderRadius: 6,
  },
  sortButtonText: {
    color: '#f96302',
    fontWeight: '600',
  },
  sortMenu: {
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e5e5',
  },
  sortOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  sortOptionActive: {
    backgroundColor: '#fff5f0',
  },
  sortOptionText: {
    fontSize: 15,
    color: '#333',
  },
  sortOptionTextActive: {
    color: '#f96302',
    fontWeight: '600',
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
    position: 'relative',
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
  badge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: '#dc2626',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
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
  priceContainer: {
    marginBottom: 10,
  },
  priceWasContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  priceWas: {
    fontSize: 11,
    color: '#999',
    textDecorationLine: 'line-through',
  },
  saveBadge: {
    fontSize: 10,
    color: '#dc2626',
    fontWeight: 'bold',
  },
  price: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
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
    fontSize: 18,
    color: '#999',
    marginTop: 16,
    fontWeight: '600',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#ccc',
    marginTop: 8,
  },
});
