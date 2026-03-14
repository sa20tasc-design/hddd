import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import { API_URL } from '../constants/api';
import { useCart } from '../hooks/useCart';
import { router } from 'expo-router';
import * as Location from 'expo-location';

export default function StoresScreen() {
  const [location, setLocation] = useState('');
  const [stores, setStores] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const { setSelectedStore } = useCart();

  useEffect(() => {
    requestLocationPermission();
  }, []);

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const currentLocation = await Location.getCurrentPositionAsync({});
        const address = await Location.reverseGeocodeAsync({
          latitude: currentLocation.coords.latitude,
          longitude: currentLocation.coords.longitude,
        });
        if (address[0]) {
          const locationString = `${address[0].city}, ${address[0].region}`;
          setLocation(locationString);
          fetchStores(locationString);
        }
      } else {
        setLocation('New York, NY');
        fetchStores('New York, NY');
      }
    } catch (error) {
      console.error('Error getting location:', error);
      setLocation('New York, NY');
      fetchStores('New York, NY');
    }
  };

  const fetchStores = async (searchLocation?: string) => {
    const searchQuery = searchLocation || location || 'New York, NY';
    
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/stores`, {
        params: {
          location: searchQuery,
          limit: 10,
        },
      });

      if (response.data.success) {
        setStores(response.data.stores);
      }
    } catch (error) {
      console.error('Error fetching stores:', error);
      Alert.alert('Error', 'Failed to fetch stores. Please try again.');
      setStores([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectStore = (store: any) => {
    setSelectedStore(store);
    Alert.alert(
      'Store Selected',
      `${store.name} has been set as your pickup location.`,
      [
        {
          text: 'OK',
          onPress: () => router.back(),
        },
      ]
    );
  };

  const renderStore = ({ item, index }: { item: any; index: number }) => {
    return (
      <View style={styles.storeCard}>
        <View style={styles.storeHeader}>
          <View style={styles.storeInfo}>
            <Text style={styles.storeName}>{item.name}</Text>
            {item.store_number && (
              <Text style={styles.storeNumber}>Store #{item.store_number}</Text>
            )}
          </View>
          {item.distance && (
            <Text style={styles.distance}>{item.distance}</Text>
          )}
        </View>

        {item.rating && (
          <View style={styles.ratingContainer}>
            <View style={styles.stars}>
              {[...Array(5)].map((_, i) => (
                <Ionicons
                  key={i}
                  name={i < Math.floor(item.rating) ? 'star' : 'star-outline'}
                  size={14}
                  color="#fbbf24"
                />
              ))}
            </View>
            <Text style={styles.reviews}>({item.reviews || 0})</Text>
          </View>
        )}

        <Text style={styles.address}>{item.address}</Text>
        {item.phone && (
          <Text style={styles.phone}>{item.phone}</Text>
        )}
        {item.open_state && (
          <Text style={styles.openState}>{item.open_state}</Text>
        )}

        <TouchableOpacity
          style={styles.selectButton}
          onPress={() => handleSelectStore(item)}
        >
          <Ionicons name="checkmark-circle" size={20} color="#fff" />
          <Text style={styles.selectButtonText}>Select This Store</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Find a Store</Text>
        <View style={styles.placeholder} />
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="location" size={20} color="#666" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Enter ZIP code or city"
            value={location}
            onChangeText={setLocation}
            onSubmitEditing={() => fetchStores()}
            returnKeyType="search"
          />
        </View>
        <TouchableOpacity style={styles.searchButton} onPress={() => fetchStores()}>
          <Text style={styles.searchButtonText}>Search</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#f96302" />
          <Text style={styles.loadingText}>Finding stores...</Text>
        </View>
      ) : stores.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="location-outline" size={64} color="#ccc" />
          <Text style={styles.emptyText}>No stores found</Text>
          <Text style={styles.emptySubtext}>Try searching with a different location</Text>
        </View>
      ) : (
        <>
          <Text style={styles.resultsText}>{stores.length} stores found</Text>
          <FlatList
            data={stores}
            renderItem={renderStore}
            keyExtractor={(item, index) => `${item.id}-${index}`}
            contentContainerStyle={styles.storesList}
            showsVerticalScrollIndicator={false}
          />
        </>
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
  searchContainer: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#fff',
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e5e5',
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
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
  resultsText: {
    padding: 16,
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  storesList: {
    padding: 12,
  },
  storeCard: {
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
  storeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  storeInfo: {
    flex: 1,
  },
  storeName: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  storeNumber: {
    fontSize: 13,
    color: '#666',
  },
  distance: {
    fontSize: 14,
    fontWeight: '600',
    color: '#f96302',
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
  reviews: {
    fontSize: 12,
    color: '#666',
    marginLeft: 6,
  },
  address: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  phone: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  openState: {
    fontSize: 14,
    color: '#10b981',
    fontWeight: '600',
    marginBottom: 12,
  },
  selectButton: {
    backgroundColor: '#f96302',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    gap: 8,
  },
  selectButtonText: {
    color: '#fff',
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
});
