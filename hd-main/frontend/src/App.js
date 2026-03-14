import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '@/App.css';
import { Search, ShoppingCart, Menu, X, ChevronDown, Star, Heart, MapPin, Package, CreditCard, Truck, User } from 'lucide-react';
import JsBarcode from 'jsbarcode';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Barcode Component
const Barcode = ({ value, width = 2, height = 60, displayValue = false }) => {
  const canvasRef = React.useRef(null);

  React.useEffect(() => {
    if (canvasRef.current && value) {
      try {
        JsBarcode(canvasRef.current, value, {
          format: "CODE128",
          width: width,
          height: height,
          displayValue: displayValue,
          margin: 0,
          background: "transparent",
        });
      } catch (error) {
        console.error('Barcode generation error:', error);
      }
    }
  }, [value, width, height, displayValue]);

  return <canvas ref={canvasRef} />;
};

function App() {
  const [searchQuery, setSearchQuery] = useState('drill');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [sortBy, setSortBy] = useState('best_match');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cart, setCart] = useState([]);
  const [view, setView] = useState('products');
  const [orderDetails, setOrderDetails] = useState(null);
  const [purchaseHistory, setPurchaseHistory] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [storeLocation, setStoreLocation] = useState('');
  const [stores, setStores] = useState([]);
  const [loadingStores, setLoadingStores] = useState(false);
  const [selectedStore, setSelectedStore] = useState(null);
  const [showUPCScanner, setShowUPCScanner] = useState(false);
  const [manualUPC, setManualUPC] = useState('');
  const [scanningUPC, setScanningUPC] = useState(false);

  const sortOptions = [
    { value: 'best_match', label: 'Best Match' },
    { value: 'price_low_to_high', label: 'Price: Low to High' },
    { value: 'price_high_to_low', label: 'Price: High to Low' },
    { value: 'top_rated', label: 'Top Rated' },
    { value: 'top_sellers', label: 'Top Sellers' },
  ];

  useEffect(() => {
    fetchCategories();
    handleSearch(); // Initial search with default query
  }, []);

  useEffect(() => {
    if (searchQuery && view === 'products') {
      handleSearch();
    }
  }, [sortBy, currentPage]);

  const fetchCategories = async () => {
    try {
      const response = await axios.get(`${API}/categories`);
      setCategories(response.data.categories);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchStores = async (location) => {
    setLoadingStores(true);
    try {
      const response = await axios.get(`${API}/stores`, {
        params: {
          location: location || storeLocation || 'New York, NY',
          limit: 10
        }
      });

      if (response.data.success) {
        setStores(response.data.stores);
        
        // Auto-select first store if none selected
        if (!selectedStore && response.data.stores.length > 0) {
          setSelectedStore(response.data.stores[0]);
        }
      }
    } catch (error) {
      console.error('Error fetching stores:', error);
      setStores([]);
    } finally {
      setLoadingStores(false);
    }
  };

  const searchByUPC = async (upc) => {
    if (!upc || upc.length < 8) {
      alert('Please enter a valid UPC (at least 8 digits)');
      return;
    }

    setScanningUPC(true);
    try {
      const response = await axios.get(`${API}/search/upc/${upc}`);

      if (response.data.success) {
        const product = response.data.product;
        // Add UPC to product data
        product.upc = upc;
        
        // Add to cart
        addToCart(product);
        
        // Show success message
        alert(`Added ${product.title} to cart!`);
        
        // Close scanner and reset
        setShowUPCScanner(false);
        setManualUPC('');
      } else {
        alert(response.data.message || 'Product not found for this UPC');
      }
    } catch (error) {
      console.error('Error searching UPC:', error);
      alert('Failed to search product. Please try again.');
    } finally {
      setScanningUPC(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;

    setLoading(true);
    try {
      const response = await axios.post(`${API}/search`, {
        query: searchQuery,
        sort_by: sortBy,
        page: currentPage,
        page_size: 24,
      });

      setProducts(response.data.products || []);
      setTotalResults(response.data.total_results || 0);
    } catch (error) {
      console.error('Error searching products:', error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    handleSearch();
  };

  const handleCategoryClick = (categoryName) => {
    setSearchQuery(categoryName);
    setCurrentPage(1);
    setMobileMenuOpen(false);
  };

  const addToCart = (product) => {
    const existing = cart.find(item => item.product_id === product.product_id);
    if (existing) {
      setCart(cart.map(item =>
        item.product_id === product.product_id ? { ...item, quantity: item.quantity + 1 } : item
      ));
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
  };

  const removeFromCart = (productId) => {
    setCart(cart.filter(item => item.product_id !== productId));
  };

  const updateQuantity = (productId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(productId);
    } else {
      setCart(cart.map(item =>
        item.product_id === productId ? { ...item, quantity: newQuantity } : item
      ));
    }
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Function to abbreviate product names like real receipts
  const abbreviateProductName = (title, brand, maxLength = 20) => {
    if (!title) return 'PRODUCT';
    
    // Common abbreviations
    const abbrevMap = {
      'CORDLESS': 'CRDLS',
      'DRILL': 'DRL',
      'DRIVER': 'DRVR',
      'IMPACT': 'IMPCT',
      'LITHIUM': 'LITH',
      'BATTERY': 'BTRY',
      'CHARGER': 'CHRGR',
      'TRIMMER': 'TRMR',
      'STRING': 'STRNG',
      'ELECTRIC': 'ELEC',
      'POWERED': 'PWR',
      'HAMMER': 'HMMR',
      'SCREWDRIVER': 'SCRWDRVR',
      'WRENCH': 'WRNCH',
      'SOCKET': 'SCKT',
      'RATCHET': 'RTCHT',
      'PLIERS': 'PLRS',
      'CUTTING': 'CTTNG',
      'SANDING': 'SNDNG',
      'PAINTING': 'PNTNG',
      'GALLON': 'GAL',
      'QUART': 'QT',
      'PACKAGE': 'PK',
      'PACK': 'PK',
      'PIECE': 'PC',
      'PIECES': 'PC',
      'INCHES': 'IN',
      'INCH': 'IN',
      'FEET': 'FT',
      'FOOT': 'FT',
      'WITH': 'W/',
      'AND': '&',
      'BRUSHLESS': 'BRSHLSS',
      'STAINLESS': 'STNLSS',
      'PRESSURE': 'PRSSR',
      'WASHABLE': 'WSHABL',
      'PREMIUM': 'PRMM',
      'PROFESSIONAL': 'PRO',
      'HEAVY': 'HVY',
      'DUTY': 'DTY',
      'EXTENSION': 'EXT',
      'FLEXIBLE': 'FLEX'
    };
    
    let abbreviated = title.toUpperCase();
    
    // Remove brand name if present
    if (brand) {
      abbreviated = abbreviated.replace(new RegExp(brand.toUpperCase(), 'g'), '').trim();
    }
    
    // Apply common abbreviations first
    Object.keys(abbrevMap).forEach(word => {
      abbreviated = abbreviated.replace(new RegExp(`\\b${word}\\b`, 'g'), abbrevMap[word]);
    });
    
    // Split into words
    let words = abbreviated.split(/\s+/);
    
    // Process each word - aggressive for short descriptions
    words = words.map(word => {
      // Keep numbers, short words, and units as-is
      if (/^\d+/.test(word) || word.length <= 3) return word;
      
      // If already abbreviated, keep it
      if (Object.values(abbrevMap).includes(word)) return word;
      
      // Aggressive vowel removal for longer words
      const firstChar = word[0];
      let rest = word.slice(1);
      
      // Remove all vowels
      rest = rest.replace(/[AEIOU]/g, '');
      
      // If too short after vowel removal, use original truncated
      if (rest.length < 2) return word.substring(0, 6);
      
      return (firstChar + rest).substring(0, 7);
    });
    
    // Join and ensure under max length
    abbreviated = words.join(' ');
    
    // If still too long, remove spaces and truncate
    if (abbreviated.length > maxLength) {
      abbreviated = abbreviated.replace(/\s+/g, '');
      abbreviated = abbreviated.substring(0, maxLength);
    }
    
    return abbreviated.trim();
  };

  // Function for fuller description (line 2)
  const getFullerDescription = (title, brand, maxLength = 35) => {
    if (!title) return '';
    
    let description = title.toUpperCase();
    
    // Keep brand if it's short
    if (brand && brand.length <= 10) {
      // Brand stays
    } else if (brand) {
      // Remove longer brand names
      description = description.replace(new RegExp(brand.toUpperCase(), 'g'), '').trim();
    }
    
    // Only apply essential abbreviations for fuller description
    const essentialAbbrev = {
      'CORDLESS': 'CRDLSS',
      'INCHES': 'IN',
      'INCH': 'IN',
      'GALLON': 'GAL',
      'PACKAGE': 'PKG',
      'PIECES': 'PCS'
    };
    
    Object.keys(essentialAbbrev).forEach(word => {
      description = description.replace(new RegExp(`\\b${word}\\b`, 'g'), essentialAbbrev[word]);
    });
    
    // Truncate to max length
    if (description.length > maxLength) {
      description = description.substring(0, maxLength).trim();
    }
    
    return description;
  };

  const processCheckout = () => {
    const receiptNumber = Math.floor(Math.random() * 900000) + 100000;
    const orderDate = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    const orderTime = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    const newOrder = {
      receiptNumber: `00052-${receiptNumber}`,
      orderDate,
      orderTime,
      items: [...cart],
      subtotal: cartTotal,
      savings: cartTotal * 0.1, // 10% savings
      tax: cartTotal * 0.0825,
      total: cartTotal * 1.0825,
      store: selectedStore || {
        name: 'The Home Depot',
        address: '123 Main St, New York, NY 10001',
        phone: '(555) 123-4567',
        store_number: '0000'
      },
      paymentMethod: 'XXXXXXXXXXXX8842 DEBIT',
      paymentType: 'DEBIT'
    };

    setOrderDetails(newOrder);
    
    // Add to purchase history
    setPurchaseHistory([newOrder, ...purchaseHistory]);
    
    setCart([]);
    setView('confirmation');
  };

  const totalPages = Math.ceil(totalResults / 24);

  // Purchase History View
  if (view === 'history') {
    return (
      <div className="min-h-screen bg-gray-50" data-testid="purchase-history-view">
        <header className="bg-orange-600 text-white p-4">
          <div className="flex items-center justify-between mb-3">
            <button onClick={() => setView('products')} className="text-white hover:underline" data-testid="history-back">
              ← Back
            </button>
            <h1 className="text-xl font-bold">Purchase History</h1>
            <div className="w-12"></div>
          </div>
        </header>

        <div className="p-4">
          <div className="flex gap-2 mb-4">
            <button className="flex-1 bg-orange-600 text-white py-2 px-4 rounded-lg font-semibold hover:bg-orange-700 transition-colors">
              Sort & Search
            </button>
            <button className="flex-1 bg-white border-2 border-orange-600 text-orange-600 py-2 px-4 rounded-lg font-semibold hover:bg-orange-50 transition-colors">
              Add Receipt
            </button>
          </div>

          {purchaseHistory.length === 0 ? (
            <div className="text-center py-12">
              <Package size={64} className="mx-auto text-gray-300 mb-4" />
              <p className="text-gray-600 text-lg">No purchase history yet</p>
              <p className="text-gray-500 text-sm mt-2">Your completed orders will appear here</p>
            </div>
          ) : (
            <div className="space-y-3">
              {purchaseHistory.map((order, index) => (
                <div
                  key={index}
                  onClick={() => {
                    setSelectedOrder(order);
                    setView('orderDetail');
                  }}
                  className="bg-white rounded-lg p-4 shadow-sm cursor-pointer hover:shadow-md transition-shadow"
                  data-testid={`history-order-${index}`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-bold text-lg">Receipt # {order.receiptNumber}</h3>
                      <p className="text-sm text-gray-600">{order.orderDate} | Total: ${order.total.toFixed(2)}</p>
                    </div>
                    <span className="text-gray-400">›</span>
                  </div>
                  
                  {order.items.length > 0 && order.items[0].thumbnails && order.items[0].thumbnails[0] && order.items[0].thumbnails[0][2] && (
                    <div className="mt-3">
                      <img 
                        src={order.items[0].thumbnails[0][2]} 
                        alt={order.items[0].title}
                        className="w-20 h-20 object-contain rounded"
                      />
                    </div>
                  )}
                  
                  <p className="text-sm text-gray-500 mt-2">Purchased {order.orderDate}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Order Detail View
  if (view === 'orderDetail' && selectedOrder) {
    return (
      <div className="min-h-screen bg-gray-50" data-testid="order-detail-view">
        <header className="bg-gray-800 text-white p-4">
          <div className="flex items-center justify-between">
            <button onClick={() => setView('history')} className="text-white hover:underline flex items-center gap-2" data-testid="order-detail-back">
              <span>←</span> Back
            </button>
            <h1 className="text-lg font-semibold">Purchase History</h1>
            <div className="w-12"></div>
          </div>
        </header>

        <div className="p-4">
          {/* Feedback Banner */}
          <div className="bg-teal-50 border-l-4 border-teal-500 p-4 mb-4 rounded">
            <div className="flex items-start gap-3">
              <svg className="w-5 h-5 text-teal-600 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              <div>
                <p className="text-gray-800 text-sm">
                  <strong>We would love to hear from you!</strong><br />
                  Take a <span className="text-teal-700 underline cursor-pointer">quick survey</span>
                </p>
              </div>
            </div>
          </div>

          {/* Order Header */}
          <div className="mb-4">
            <h2 className="text-2xl font-bold mb-2">ORDER DETAILS</h2>
          </div>

          {/* Receipt Section */}
          <div className="bg-white rounded-lg p-4 mb-4">
            <h3 className="text-xl font-bold mb-2">RECEIPT # {selectedOrder.receiptNumber}</h3>
            <button
              onClick={() => setView('receipt')}
              className="text-blue-600 underline mb-4"
              data-testid="view-receipt-button"
            >
              View Receipt
            </button>

            {/* Barcode */}
            <div className="bg-gray-100 p-4 rounded mb-4 flex flex-col items-center">
              <Barcode value={selectedOrder.receiptNumber.replace('-', '')} width={2} height={60} displayValue={false} />
              <p className="text-center text-sm text-gray-600 mt-2">Show barcode for returns or pickups.</p>
            </div>

            {/* Order Details */}
            <div className="space-y-3 text-sm mb-4">
              <div className="flex justify-between">
                <span className="font-bold">Date Ordered:</span>
                <span>{selectedOrder.orderDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-bold">PO/Job Name:</span>
                <button className="text-blue-600">Add PO/Job Name <span className="underline">Edit</span></button>
              </div>
              <div className="flex justify-between">
                <span className="font-bold">Order Total:</span>
                <span className="font-bold text-lg">${selectedOrder.total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-bold">Payment:</span>
                <div className="flex items-center gap-2">
                  <CreditCard size={20} className="text-gray-600" />
                  <span>- {selectedOrder.paymentMethod.split('X').pop()}</span>
                </div>
              </div>
              <div className="flex justify-between">
                <span className="font-bold">Order Origin:</span>
                <span>#{selectedOrder.store.store_number || selectedOrder.store.storeNumber || '0000'}, {selectedOrder.store.name.includes(' - ') ? selectedOrder.store.name.split(' - ')[1] : selectedOrder.store.name.split(',')[0]}</span>
              </div>
            </div>
          </div>

          {/* Purchased Items Section */}
          <div className="mb-4">
            <h3 className="text-xl font-bold mb-4">Purchased {selectedOrder.orderDate}</h3>
            
            {selectedOrder.items.map((item, index) => (
              <div key={index} className="bg-white rounded-lg p-4 mb-4">
                <div className="flex gap-4">
                  {/* Product Image */}
                  <div className="w-24 h-24 flex-shrink-0">
                    {item.thumbnails && item.thumbnails[0] && item.thumbnails[0][4] ? (
                      <img 
                        src={item.thumbnails[0][4]} 
                        alt={item.title}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                        <Package size={32} className="text-gray-400" />
                      </div>
                    )}
                  </div>

                  {/* Product Details */}
                  <div className="flex-1">
                    <h4 className="font-bold text-base mb-2">{item.brand ? item.brand.toUpperCase() + ' ' : ''}{item.title.substring(0, 50)}</h4>
                    
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm">Qty: {item.quantity}</span>
                      <div className="text-right">
                        <div className="font-bold text-xl">${(item.price * item.quantity).toFixed(2)}</div>
                        {item.price_was && (
                          <div className="text-sm text-gray-500">(${item.price.toFixed(2)}/item)</div>
                        )}
                      </div>
                    </div>
                    
                    {item.price_was && (
                      <div className="text-sm text-red-600 font-semibold mb-2">
                        Save {item.percentage_off || Math.round(((item.price_was - item.price) / item.price_was) * 100)}%
                      </div>
                    )}
                    
                    <button className="text-blue-600 text-sm underline">
                      Info & Guides
                    </button>
                  </div>
                </div>

                {/* Buy Again Button */}
                <button className="w-full mt-4 border-2 border-orange-600 text-orange-600 py-3 rounded-lg font-bold hover:bg-orange-50 transition-colors">
                  Buy Again
                </button>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="bg-white rounded-lg p-4 mb-4">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span className="font-semibold">${selectedOrder.subtotal.toFixed(2)}</span>
              </div>
              {selectedOrder.savings > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>ProXtra Savings:</span>
                  <span className="font-semibold">-${selectedOrder.savings.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Sales Tax:</span>
                <span className="font-semibold">${selectedOrder.tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold border-t pt-2 mt-2">
                <span>Total:</span>
                <span>${selectedOrder.total.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <button onClick={() => setView('history')} className="text-blue-600 mb-20">
            ← Previous
          </button>
        </div>
      </div>
    );
  }

  // Receipt View (Printed Receipt Style)
  if (view === 'receipt' && selectedOrder) {
    // Extract real store data
    const storeAddress = selectedOrder.store.address || '123 Main St, New York, NY 10001';
    const storePhone = selectedOrder.store.phone || '(555) 123-4567';
    const storeNumber = selectedOrder.store.store_number || selectedOrder.store.storeNumber || '6549';
    
    // Format date for receipt (MM/DD/YY)
    const receiptDate = new Date().toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: '2-digit' });
    const receiptDateFull = new Date().toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' });
    const receiptTime = selectedOrder.orderTime || new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    
    return (
      <div className="min-h-screen bg-gray-100" data-testid="receipt-view">
        <header className="bg-orange-600 text-white p-4">
          <div className="flex items-center justify-between">
            <button onClick={() => setView('orderDetail')} className="text-white hover:underline" data-testid="receipt-back">
              ← Back
            </button>
            <h1 className="text-xl font-bold">Receipt</h1>
            <div className="w-12"></div>
          </div>
        </header>

        <div className="flex justify-center p-5">
          <div className="bg-white w-full max-w-md p-5 shadow-lg font-mono text-sm leading-tight uppercase text-black">
            {/* Home Depot Logo */}
            <div className="flex justify-center mb-5">
              <img 
                src="https://www.makemyreceipt.com/logos/homedepot_logo.png" 
                alt="The Home Depot"
                className="w-5/6 object-contain"
                style={{ height: 'auto', maxWidth: '90%' }}
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
            </div>

            {/* Store Address */}
            <div className="text-center mb-5">
              {storeAddress.split(',')[0]}<br />
              {storeAddress.split(',').slice(1).join(',')} {storePhone}
            </div>

            {/* Transaction Header */}
            <div className="flex justify-between mb-1">
              <span>{storeNumber} {selectedOrder.receiptNumber.replace('-', ' ').replace('00052-', '00062 ')}</span>
              <span>{receiptDate} {receiptTime}</span>
            </div>
            <div className="mb-4">SALE SELF CHECKOUT</div>

            {/* Items */}
            <div className="mb-4">
              {selectedOrder.items.map((item, index) => {
                // Use actual UPC from product if available, otherwise generate
                let sku = '';
                if (item.upc) {
                  // Use the UPC that was scanned or associated with product
                  sku = String(item.upc).padStart(12, '0').substring(0, 12);
                } else if (item.model_number && /^\d+$/.test(item.model_number)) {
                  // If model_number is all digits, use it
                  sku = item.model_number.padStart(12, '0').substring(0, 12);
                } else {
                  // Generate sequential UPC
                  sku = `04639605${String(1042 + index).padStart(4, '0')}`;
                }
                
                const abbreviatedName = abbreviateProductName(item.title, item.brand);
                
                return (
                  <div key={index} className="mb-4">
                    {/* Line 1: UPC + Abbreviated Name + Tags + Price */}
                    <div className="flex justify-between">
                      <span>{sku} {abbreviatedName} &lt;A,S&gt;</span>
                      <span>{item.price.toFixed(2)}</span>
                    </div>
                    {/* Line 2: Full Description (indented) */}
                    <span className="block pl-5">
                      {item.brand ? item.brand.toUpperCase() + ' ' : ''}{item.title.substring(0, 35).toUpperCase()}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Financials */}
            <div className="flex flex-col items-end mb-2">
              <div className="flex justify-between w-44">
                <span>SUBTOTAL</span>
                <span>{selectedOrder.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between w-44">
                <span>SALES TAX</span>
                <span>{selectedOrder.tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between w-44">
                <span>TOTAL</span>
                <span>${selectedOrder.total.toFixed(2)}</span>
              </div>
            </div>

            {/* Payment Info */}
            <div className="mb-2">
              <div>{selectedOrder.paymentMethod}</div>
              <div className="text-right">USD$ {selectedOrder.total.toFixed(2)}</div>
            </div>

            {/* Metadata Block */}
            <div className="flex justify-between mb-2">
              <div>
                AUTH CODE {String(Math.floor(Math.random() * 900000 + 100000)).padStart(6, '0')}<br />
                CHIP READ<br />
                AID A0000000980840
              </div>
              <div className="text-right">
                <br />
                VERIFIED BY PIN<br />
                US DEBIT
              </div>
            </div>

            {/* Barcode Section */}
            <div className="text-center mt-2">
              <span className="block text-lg font-bold mb-1">
                {storeNumber} {receiptDate}  {receiptTime}
              </span>
              
              {/* Barcode */}
              <div className="flex justify-center my-2">
                <Barcode 
                  value={storeNumber + selectedOrder.receiptNumber.replace('-', '')} 
                  width={1.3} 
                  height={50} 
                  displayValue={false}
                />
              </div>
              
              <div className="text-xs">
                {storeNumber} {selectedOrder.receiptNumber.split('-')[1]} {selectedOrder.receiptNumber.replace('-', ' ').replace('00052', '00062')} {receiptDateFull} {Math.floor(Math.random() * 10000)}
              </div>
            </div>

            {/* Return Policy */}
            <div className="mt-4 text-center border-t border-dashed border-black pt-2">
              <div>RETURN POLICY DEFINITIONS</div>
              <div className="grid grid-cols-3 text-left mt-2" style={{ gridTemplateColumns: '1.2fr 0.8fr 2fr' }}>
                <span>&nbsp;&nbsp;POLICY ID</span>
                <span>&nbsp;DAYS</span>
                <span>&nbsp;POLICY EXPIRES ON</span>
              </div>
              <div className="grid grid-cols-3 text-left" style={{ gridTemplateColumns: '1.2fr 0.8fr 2fr' }}>
                <span>A&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;1</span>
                <span>&nbsp;90</span>
                <span>&nbsp;&nbsp;&nbsp;&nbsp;{new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' })}</span>
              </div>
            </div>

            {/* Survey Section */}
            <div className="mt-4 text-center">
              <div className="tracking-wider overflow-hidden whitespace-nowrap my-1">******************************************</div>
              <div className="text-base font-bold">DID WE NAIL IT?</div>
              <div className="normal-case my-2">
                Take a short survey for a chance TO WIN<br />
                A $5,000 HOME DEPOT GIFT CARD<br /><br />
                Opine en español<br /><br />
                www.homedepot.com/survey<br /><br />
                User ID: H88 {Math.floor(Math.random() * 900000 + 100000)} {Math.floor(Math.random() * 900000 + 100000)}<br />
                PASSWORD: {Math.floor(Math.random() * 90000 + 10000)} {Math.floor(Math.random() * 900000 + 100000)}<br /><br />
                <span className="text-xs">
                  Entries must be completed within 14 days of purchase. Entrants must be 18 or older to enter. See website for rules. No purchase necessary.
                </span>
              </div>
            </div>
            <div className="text-center mt-2"></div>
          </div>
        </div>
      </div>
    );
  }

  // Store Locator View
  if (view === 'stores') {
    return (
      <div className="min-h-screen bg-gray-50" data-testid="stores-view">
        <header className="bg-orange-600 text-white p-4">
          <div className="flex items-center justify-between mb-3">
            <button onClick={() => setView('products')} className="text-white hover:underline" data-testid="back-to-products">
              ← Back
            </button>
            <h1 className="text-xl font-bold">Find a Store</h1>
            <div className="w-12"></div>
          </div>
        </header>

        <div className="p-4">
          <form onSubmit={(e) => {
            e.preventDefault();
            fetchStores(storeLocation);
          }} className="mb-4">
            <div className="flex gap-2">
              <input
                type="text"
                value={storeLocation}
                onChange={(e) => setStoreLocation(e.target.value)}
                placeholder="Enter ZIP code or city (e.g., New York, NY)"
                className="flex-1 px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-orange-500"
                data-testid="store-search-input"
              />
              <button
                type="submit"
                className="bg-orange-600 text-white px-6 py-2 rounded font-semibold hover:bg-orange-700 transition-colors"
                data-testid="search-stores-button"
              >
                Search
              </button>
            </div>
          </form>

          {loadingStores && (
            <div className="flex justify-center items-center py-12" data-testid="loading-stores">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
            </div>
          )}

          {!loadingStores && stores.length === 0 && (
            <div className="text-center py-12">
              <MapPin size={64} className="mx-auto text-gray-300 mb-4" />
              <p className="text-gray-600 text-lg">No stores found</p>
              <p className="text-gray-500 text-sm mt-2">Try searching with a different location</p>
            </div>
          )}

          {!loadingStores && stores.length > 0 && (
            <div className="space-y-3">
              <p className="text-sm text-gray-600 mb-2">{stores.length} stores found</p>
              {stores.map((store, idx) => (
                <div
                  key={idx}
                  className="bg-white border rounded-lg p-4 shadow-sm"
                  data-testid={`store-card-${idx}`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h3 className="font-bold text-lg">{store.name}</h3>
                      {store.store_number && (
                        <p className="text-sm text-gray-600">Store #{store.store_number}</p>
                      )}
                      {store.rating && (
                        <div className="flex items-center gap-1 mt-1">
                          <div className="flex">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                size={14}
                                className={i < Math.floor(store.rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}
                              />
                            ))}
                          </div>
                          <span className="text-xs text-gray-600">({store.reviews || 0})</span>
                        </div>
                      )}
                    </div>
                    <span className="text-sm font-semibold text-orange-600">{store.distance}</span>
                  </div>
                  <p className="text-sm text-gray-700 mb-1">{store.address}</p>
                  {store.phone && (
                    <p className="text-sm text-gray-600 mb-2">{store.phone}</p>
                  )}
                  {store.open_state && (
                    <p className="text-sm text-green-600 mb-3">{store.open_state}</p>
                  )}
                  <button
                    onClick={() => {
                      setSelectedStore(store);
                      setView('products');
                    }}
                    className="w-full bg-orange-600 text-white py-2 rounded font-semibold hover:bg-orange-700 transition-colors"
                    data-testid={`select-store-${idx}`}
                  >
                    Select This Store
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Checkout View
  if (view === 'checkout') {
    return (
      <div className="min-h-screen bg-gray-50" data-testid="checkout-view">
        <header className="bg-orange-600 text-white p-4">
          <div className="flex items-center justify-between">
            <button onClick={() => setView('products')} className="text-white hover:underline" data-testid="checkout-back">
              ← Back
            </button>
            <h1 className="text-xl font-bold">Checkout</h1>
            <div className="w-12"></div>
          </div>
        </header>

        <div className="p-4">
          {/* Order Summary */}
          <div className="bg-white rounded-lg p-4 mb-4 shadow-sm">
            <h3 className="font-bold mb-3 flex items-center gap-2">
              <Package size={20} />
              Order Summary
            </h3>
            <div className="space-y-3">
              {cart.map(item => (
                <div key={item.product_id} className="flex items-center gap-3 pb-3 border-b" data-testid={`checkout-item-${item.product_id}`}>
                  <div className="w-16 h-16 bg-gray-100 rounded flex items-center justify-center">
                    {item.thumbnails && item.thumbnails[0] && item.thumbnails[0][3] ? (
                      <img src={item.thumbnails[0][3]} alt={item.title} className="w-full h-full object-contain" />
                    ) : (
                      <span className="text-2xl">🔧</span>
                    )}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-sm">{item.title}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      <button
                        onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                        className="w-6 h-6 bg-gray-200 rounded flex items-center justify-center hover:bg-gray-300"
                      >
                        -
                      </button>
                      <span className="text-sm font-medium">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                        className="w-6 h-6 bg-gray-200 rounded flex items-center justify-center hover:bg-gray-300"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold">${(item.price * item.quantity).toFixed(2)}</div>
                    <button
                      onClick={() => removeFromCart(item.product_id)}
                      className="text-xs text-red-600 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Pickup Location */}
          <div className="bg-white rounded-lg p-4 mb-4 shadow-sm">
            <h3 className="font-bold mb-3 flex items-center gap-2">
              <Truck size={20} />
              Pickup Location
            </h3>
            {selectedStore ? (
              <div>
                <p className="font-semibold">{selectedStore.name}</p>
                <p className="text-sm text-gray-600">{selectedStore.address}</p>
                <p className="text-sm text-gray-600">{selectedStore.phone}</p>
                <button
                  onClick={() => setView('stores')}
                  className="mt-2 text-orange-600 text-sm font-semibold hover:underline"
                  data-testid="change-store-button"
                >
                  Change Store
                </button>
              </div>
            ) : (
              <div>
                <p className="text-gray-600 mb-2">No store selected</p>
                <button
                  onClick={() => {
                    setView('stores');
                    fetchStores('New York, NY');
                  }}
                  className="text-orange-600 text-sm font-semibold hover:underline"
                  data-testid="select-store-button"
                >
                  Select a Store
                </button>
              </div>
            )}
          </div>

          {/* Payment Method */}
          <div className="bg-white rounded-lg p-4 mb-4 shadow-sm">
            <h3 className="font-bold mb-3 flex items-center gap-2">
              <CreditCard size={20} />
              Payment Method
            </h3>
            <p className="font-semibold">Credit Card - XXXX</p>
            <p className="text-sm text-gray-600">Default payment method</p>
          </div>

          {/* Order Total */}
          <div className="bg-white rounded-lg p-4 mb-4 shadow-sm">
            <div className="flex justify-between mb-2">
              <span>Subtotal:</span>
              <span className="font-semibold">${cartTotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between mb-2">
              <span>Sales Tax (8.25%):</span>
              <span className="font-semibold">${(cartTotal * 0.0825).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold pt-2 border-t">
              <span>Total:</span>
              <span>${(cartTotal * 1.0825).toFixed(2)}</span>
            </div>
          </div>

          <button
            onClick={processCheckout}
            className="w-full bg-orange-600 text-white py-3 rounded-lg font-bold text-lg hover:bg-orange-700 transition-colors"
            data-testid="complete-purchase-button"
          >
            Complete Purchase
          </button>
        </div>
      </div>
    );
  }

  // Order Confirmation View
  if (view === 'confirmation' && orderDetails) {
    return (
      <div className="min-h-screen bg-gray-50" data-testid="confirmation-view">
        <header className="bg-orange-600 text-white p-4">
          <h1 className="text-xl font-bold text-center">Order Confirmation</h1>
        </header>

        <div className="p-4">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold mb-2" data-testid="order-success-title">Order Placed!</h3>
            <p className="text-gray-600">Thank you for your purchase</p>
          </div>

          {/* Order Details */}
          <div className="bg-white rounded-lg p-4 mb-4 shadow-sm">
            <h4 className="font-bold mb-3">ORDER DETAILS</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="font-semibold">Receipt #</span>
                <span data-testid="receipt-number">{orderDetails.receiptNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold">Date:</span>
                <span>{orderDetails.orderDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold">Total:</span>
                <span className="font-bold" data-testid="order-total">${orderDetails.total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold">Payment:</span>
                <span>{orderDetails.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold">Store:</span>
                <span>#{orderDetails.store.storeNumber}</span>
              </div>
            </div>
          </div>

          {/* Purchased Items */}
          <div className="bg-white rounded-lg p-4 mb-4 shadow-sm">
            <h4 className="font-bold mb-3">Purchased Items</h4>
            <div className="space-y-2">
              {orderDetails.items.map(item => (
                <div key={item.product_id} className="flex items-center gap-3 p-2 bg-gray-50 rounded">
                  <div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center">
                    {item.thumbnails && item.thumbnails[0] && item.thumbnails[0][2] ? (
                      <img src={item.thumbnails[0][2]} alt={item.title} className="w-full h-full object-contain" />
                    ) : (
                      <span className="text-xl">🔧</span>
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-sm">{item.title}</p>
                    <p className="text-xs text-gray-600">Qty: {item.quantity}</p>
                  </div>
                  <div className="font-semibold">${(item.price * item.quantity).toFixed(2)}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Pickup Info */}
          <div className="bg-blue-50 border border-blue-200 rounded p-4 mb-4">
            <p className="text-sm text-blue-800">
              <strong>Pickup:</strong> Ready in 2 hours at {orderDetails.store.name}
            </p>
          </div>

          <button
            onClick={() => {
              setView('products');
              setOrderDetails(null);
            }}
            className="w-full bg-orange-600 text-white py-3 rounded-lg font-bold hover:bg-orange-700 transition-colors"
            data-testid="continue-shopping-button"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  // Main Products View
  return (
    <div className="min-h-screen bg-gray-50" data-testid="home-depot-app">
      {/* UPC Scanner Modal */}
      {showUPCScanner && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6 shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-gray-900">Scan UPC Barcode</h2>
              <button
                onClick={() => {
                  setShowUPCScanner(false);
                  setManualUPC('');
                }}
                className="text-gray-500 hover:text-gray-700"
                data-testid="close-scanner"
              >
                <X size={24} />
              </button>
            </div>

            <div className="space-y-4">
              {/* Manual UPC Input */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Enter UPC/Barcode Number
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={manualUPC}
                    onChange={(e) => setManualUPC(e.target.value.replace(/\D/g, ''))}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        searchByUPC(manualUPC);
                      }
                    }}
                    placeholder="Enter 8-13 digit UPC code"
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                    maxLength="13"
                    data-testid="manual-upc-input"
                  />
                  <button
                    onClick={() => searchByUPC(manualUPC)}
                    disabled={scanningUPC || manualUPC.length < 8}
                    className="bg-orange-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    data-testid="search-upc-button"
                  >
                    {scanningUPC ? 'Searching...' : 'Search'}
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Enter the barcode number from the product (usually 8-13 digits)
                </p>
              </div>

              {/* Example UPCs */}
              <div className="border-t pt-4">
                <p className="text-sm font-medium text-gray-700 mb-2">Try these example UPCs:</p>
                <div className="space-y-2">
                  <button
                    onClick={() => {
                      setManualUPC('885911456104');
                      searchByUPC('885911456104');
                    }}
                    className="block w-full text-left px-3 py-2 bg-gray-50 hover:bg-gray-100 rounded text-sm"
                  >
                    <span className="font-mono text-orange-600">885911456104</span> - DEWALT Drill
                  </button>
                  <button
                    onClick={() => {
                      setManualUPC('046396051042');
                      searchByUPC('046396051042');
                    }}
                    className="block w-full text-left px-3 py-2 bg-gray-50 hover:bg-gray-100 rounded text-sm"
                  >
                    <span className="font-mono text-orange-600">046396051042</span> - RYOBI Trimmer
                  </button>
                  <button
                    onClick={() => {
                      setManualUPC('040113360042');
                      searchByUPC('040113360042');
                    }}
                    className="block w-full text-left px-3 py-2 bg-gray-50 hover:bg-gray-100 rounded text-sm"
                  >
                    <span className="font-mono text-orange-600">040113360042</span> - Paint Product
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="bg-[#f96302] text-white sticky top-0 z-50 shadow-lg">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between py-4">
            {/* Logo */}
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden text-white"
                data-testid="mobile-menu-button"
              >
                {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
              <h1 className="text-2xl font-bold" data-testid="app-logo">The Tool Depot</h1>
            </div>

            {/* Search Bar - Desktop */}
            <form
              onSubmit={handleSearchSubmit}
              className="hidden lg:flex flex-1 max-w-2xl mx-8"
              data-testid="search-form-desktop"
            >
              <div className="flex w-full">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for tools, materials, and more..."
                  className="flex-1 px-4 py-2 text-gray-900 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-orange-300"
                  data-testid="search-input-desktop"
                />
                <button
                  type="submit"
                  className="bg-orange-600 hover:bg-orange-700 px-6 py-2 rounded-r-lg transition-colors"
                  data-testid="search-button-desktop"
                >
                  <Search size={20} />
                </button>
              </div>
            </form>

            {/* Actions */}
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setShowUPCScanner(true)}
                className="hover:bg-orange-600 p-2 rounded-lg transition-colors"
                data-testid="upc-scanner-button"
                title="Scan UPC"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 5v14"/>
                  <path d="M8 5v14"/>
                  <path d="M12 5v14"/>
                  <path d="M17 5v14"/>
                  <path d="M21 5v14"/>
                </svg>
              </button>
              <button
                onClick={() => setView('history')}
                className="hover:bg-orange-600 p-2 rounded-lg transition-colors"
                data-testid="purchase-history-button"
                title="Purchase History"
              >
                <Package size={24} />
              </button>
              <button
                onClick={() => {
                  setView('stores');
                  // Fetch stores with default location if not already loaded
                  if (stores.length === 0) {
                    fetchStores('New York, NY');
                  }
                }}
                className="hover:bg-orange-600 p-2 rounded-lg transition-colors"
                data-testid="store-locator-button"
              >
                <MapPin size={24} />
              </button>
              <button
                onClick={() => cart.length > 0 && setView('checkout')}
                className="relative hover:bg-orange-600 p-2 rounded-lg transition-colors"
                data-testid="cart-button"
              >
                <ShoppingCart size={24} />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-white text-orange-600 text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center" data-testid="cart-count">
                    {cartCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Mobile Search Bar */}
          <form onSubmit={handleSearchSubmit} className="lg:hidden pb-4" data-testid="search-form-mobile">
            <div className="flex w-full">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search..."
                className="flex-1 px-4 py-2 text-gray-900 rounded-l-lg focus:outline-none"
                data-testid="search-input-mobile"
              />
              <button
                type="submit"
                className="bg-orange-600 hover:bg-orange-700 px-6 py-2 rounded-r-lg"
                data-testid="search-button-mobile"
              >
                <Search size={20} />
              </button>
            </div>
          </form>
        </div>
      </header>

      {/* Categories Bar */}
      <div className="bg-white border-b sticky top-[88px] lg:top-[72px] z-40 shadow-sm">
        <div className="container mx-auto px-4">
          <div className="hidden lg:flex items-center space-x-6 py-3 overflow-x-auto" data-testid="categories-desktop">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => handleCategoryClick(category.name)}
                className="flex items-center space-x-2 text-gray-700 hover:text-orange-600 whitespace-nowrap transition-colors font-medium"
                data-testid={`category-${category.id}`}
              >
                <span className="text-xl">{category.icon}</span>
                <span>{category.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b shadow-lg" data-testid="mobile-categories-menu">
          <div className="container mx-auto px-4 py-4">
            <div className="space-y-3">
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => handleCategoryClick(category.name)}
                  className="flex items-center space-x-3 text-gray-700 hover:text-orange-600 w-full p-2 hover:bg-gray-50 rounded-lg transition-colors"
                  data-testid={`mobile-category-${category.id}`}
                >
                  <span className="text-2xl">{category.icon}</span>
                  <span className="font-medium">{category.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="container mx-auto px-4 py-6">
        {/* Controls Bar */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 space-y-4 sm:space-y-0">
          <div>
            <h2 className="text-2xl font-bold text-gray-900" data-testid="search-results-title">
              {searchQuery ? `Results for "${searchQuery}"` : 'Products'}
            </h2>
            <p className="text-gray-600 mt-1" data-testid="total-results">
              {totalResults.toLocaleString()} products found
            </p>
            {selectedStore && (
              <p className="text-sm text-gray-500 mt-1">
                Pickup at: <span className="font-semibold text-orange-600">{selectedStore.name}</span>
              </p>
            )}
            {!selectedStore && (
              <p className="text-sm text-gray-500 mt-1">
                <button
                  onClick={() => {
                    setView('stores');
                    fetchStores('New York, NY');
                  }}
                  className="text-orange-600 hover:underline font-semibold"
                >
                  Select a store for pickup
                </button>
              </p>
            )}
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center space-x-2">
            <label className="text-gray-700 font-medium">Sort by:</label>
            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setCurrentPage(1);
              }}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white"
              data-testid="sort-select"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-20" data-testid="loading-indicator">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-orange-600"></div>
          </div>
        )}

        {/* Products Grid */}
        {!loading && products.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" data-testid="products-grid">
            {products.map((product, index) => (
              <div
                key={product.product_id || index}
                className="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300 overflow-hidden group"
                data-testid={`product-card-${product.product_id}`}
              >
                {/* Product Image */}
                <div className="relative overflow-hidden bg-gray-100 aspect-square">
                  {product.thumbnails && product.thumbnails[0] && product.thumbnails[0][3] ? (
                    <img
                      src={product.thumbnails[0][3]}
                      alt={product.title}
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                      data-testid={`product-image-${product.product_id}`}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      No Image
                    </div>
                  )}

                  {/* Badges */}
                  {product.price_badge && (
                    <div className="absolute top-2 left-2 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded" data-testid={`product-badge-${product.product_id}`}>
                      {product.price_badge}
                    </div>
                  )}

                  {/* Favorite */}
                  <button className="absolute top-2 right-2 bg-white p-2 rounded-full shadow-md hover:bg-gray-100 transition-colors">
                    <Heart size={18} className="text-gray-600" />
                  </button>
                </div>

                {/* Product Info */}
                <div className="p-4">
                  {/* Brand */}
                  {product.brand && (
                    <p className="text-sm text-orange-600 font-semibold mb-1" data-testid={`product-brand-${product.product_id}`}>
                      {product.brand}
                    </p>
                  )}

                  {/* Title */}
                  <h3 className="text-sm font-medium text-gray-900 mb-2 line-clamp-2 h-10" data-testid={`product-title-${product.product_id}`}>
                    {product.title}
                  </h3>

                  {/* Model Number */}
                  {product.model_number && (
                    <p className="text-xs text-gray-500 mb-2">
                      Model # {product.model_number}
                    </p>
                  )}

                  {/* Rating */}
                  {product.rating && (
                    <div className="flex items-center space-x-2 mb-3">
                      <div className="flex items-center" data-testid={`product-rating-${product.product_id}`}>
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            size={14}
                            className={i < Math.floor(product.rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}
                          />
                        ))}
                      </div>
                      <span className="text-xs text-gray-600">
                        ({product.reviews?.toLocaleString() || 0})
                      </span>
                    </div>
                  )}

                  {/* Price */}
                  <div className="mb-3">
                    {product.price_was && (
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="text-xs text-gray-500 line-through">
                          ${product.price_was.toFixed(2)}
                        </span>
                        {product.percentage_off && (
                          <span className="text-xs text-red-600 font-bold">
                            SAVE {product.percentage_off}%
                          </span>
                        )}
                      </div>
                    )}
                    <p className="text-2xl font-bold text-gray-900" data-testid={`product-price-${product.product_id}`}>
                      ${product.price?.toFixed(2) || 'N/A'}
                    </p>
                  </div>

                  {/* Add to Cart Button */}
                  <button
                    onClick={() => addToCart(product)}
                    className="w-full bg-orange-600 hover:bg-orange-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
                    data-testid={`add-to-cart-${product.product_id}`}
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* No Results */}
        {!loading && products.length === 0 && (
          <div className="text-center py-20" data-testid="no-results">
            <p className="text-2xl text-gray-600">No products found</p>
            <p className="text-gray-500 mt-2">Try a different search term</p>
          </div>
        )}

        {/* Pagination */}
        {!loading && products.length > 0 && totalPages > 1 && (
          <div className="flex justify-center items-center space-x-2 mt-8" data-testid="pagination">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="px-4 py-2 bg-white border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
              data-testid="pagination-prev"
            >
              Previous
            </button>

            <div className="flex items-center space-x-1">
              {[...Array(Math.min(5, totalPages))].map((_, i) => {
                let pageNum;
                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (currentPage <= 3) {
                  pageNum = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = currentPage - 2 + i;
                }

                return (
                  <button
                    key={i}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`px-4 py-2 rounded-lg transition-colors ${
                      currentPage === pageNum
                        ? 'bg-orange-600 text-white'
                        : 'bg-white border border-gray-300 hover:bg-gray-50'
                    }`}
                    data-testid={`pagination-page-${pageNum}`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="px-4 py-2 bg-white border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
              data-testid="pagination-next"
            >
              Next
            </button>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white mt-12">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <h3 className="text-xl font-bold mb-2">The Tool Depot</h3>
            <p className="text-gray-400">Your one-stop shop for tools and materials</p>
            <p className="text-gray-500 text-sm mt-4">Powered by SerpAPI • Real Home Depot Products</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
