# Tool Depot - Home Depot Clone Mobile App

A fully-featured mobile e-commerce application built with Expo (React Native) that clones Home Depot's shopping experience. Search for tools and building materials, scan product barcodes, manage your cart, and track purchase history.

## 🚀 Features

### ✅ Product Search & Discovery
- Real-time product search using SerpAPI (Home Depot products)
- 8 product categories (Power Tools, Hand Tools, Paint, Building Materials, etc.)
- Sort by: Best Match, Price (Low to High/High to Low), Top Rated, Top Sellers
- Product details with images, ratings, reviews, and pricing
- 24 products per search with full pagination support

### ✅ Barcode Scanner
- **Camera-based UPC/barcode scanning** using expo-barcode-scanner
- Manual UPC entry with validation (8-13 digits)
- Instant product lookup and add to cart
- Support for multiple barcode formats (UPC-A, UPC-E, EAN-13, EAN-8, Code128, Code39)
- Example UPCs provided for testing

### ✅ Shopping Cart
- Add/remove products with quantity management
- Real-time cart total calculation with tax (8.25%)
- Cart persistence using AsyncStorage
- Cart badge showing item count
- Empty cart state with call-to-action

### ✅ Store Locator
- Find nearby Home Depot stores using your location
- Location permission handling (GPS)
- Search by ZIP code, city, or address
- Store details: name, address, phone, rating, reviews, distance
- Select store for pickup location
- Powered by SerpAPI Google Maps integration

### ✅ Checkout Flow
- Order summary with all cart items
- Store pickup location selection
- Payment method display
- Tax calculation and total
- Order confirmation screen
- Receipt generation

### ✅ Purchase History
- View all completed orders from MongoDB
- Order details with receipt numbers
- Order date, time, and total
- Product list with images
- Order summary and pricing breakdown

## 🛠️ Technical Stack

### Frontend (Mobile)
- **Expo** - React Native framework
- **expo-router** - File-based routing
- **Zustand** - State management
- **AsyncStorage** - Local data persistence
- **expo-barcode-scanner** - Camera barcode scanning
- **expo-camera** - Camera access
- **expo-location** - GPS and location services
- **Axios** - HTTP client
- **React Native SVG** - Vector graphics

### Backend
- **FastAPI** - Python web framework
- **MongoDB** - NoSQL database (via Motor async driver)
- **SerpAPI** - Home Depot product search & Google Maps store locator
- **Pydantic** - Data validation
- **CORS** - Cross-origin support

## 📱 App Structure

```
app/
├── (tabs)/              # Bottom tab navigation
│   ├── index.tsx       # Home - Product Search
│   ├── scanner.tsx     # Barcode Scanner
│   ├── cart.tsx        # Shopping Cart
│   └── history.tsx     # Purchase History
├── stores.tsx          # Store Locator
├── checkout.tsx        # Checkout Flow
├── confirmation.tsx    # Order Confirmation
├── order-detail.tsx    # Order Details
└── _layout.tsx         # Root Layout
```

## 🔑 Environment Variables

### Backend (.env)
```
MONGO_URL=mongodb://localhost:27017
DB_NAME=test_database
SERPAPI_KEY=6544ca23bc19b24d4800c17752ace8cb947c2a4ba6e421dd50173b766da8a9a8
```

### Frontend (.env)
```
EXPO_PUBLIC_BACKEND_URL=https://your-app.preview.emergentagent.com
```

## 🚦 API Endpoints

### Product APIs
- `GET /api/` - API status
- `GET /api/categories` - Get product categories
- `POST /api/search` - Search products (query, sort_by, page, page_size)
- `GET /api/search?q=drill` - Search products (GET method)
- `GET /api/search/upc/{upc}` - Search by UPC/barcode

### Store APIs
- `GET /api/stores?location=New York, NY&limit=10` - Find nearby stores

### Order APIs
- `POST /api/orders` - Create new order
- `GET /api/orders` - Get all orders
- `GET /api/orders/{order_id}` - Get specific order

## 📲 Permissions Required

### iOS
- **Camera**: "Scan product barcodes quickly"
- **Location**: "Find nearby stores"

### Android
- CAMERA
- ACCESS_FINE_LOCATION
- ACCESS_COARSE_LOCATION

## 🎨 Design Features

- Orange theme (#f96302) matching Home Depot branding
- Bottom tab navigation for easy access
- Card-based product grid layout
- Touch-optimized UI (44px+ touch targets)
- Loading states and error handling
- Empty states with helpful CTAs
- Smooth animations and transitions

## 🧪 Testing

All backend APIs have been tested and verified:
- ✅ Product search with SerpAPI integration
- ✅ Store locator with Google Maps API
- ✅ UPC barcode product lookup
- ✅ Order creation and retrieval from MongoDB
- ✅ Category listing
- ✅ All CRUD operations

## 📦 Key Features Implemented

1. **Real-time Search**: Live product search with 24,000+ Home Depot products
2. **Camera Scanning**: Native barcode scanning for quick product lookup
3. **Location Services**: GPS-powered store finder
4. **Persistent Cart**: Cart saved across app sessions
5. **Order History**: MongoDB-powered purchase tracking
6. **Multi-platform**: Works on iOS, Android, and Web

## 🚀 Getting Started

1. Backend is running on port 8001
2. Frontend Expo app is accessible via:
   - **Web**: Open the preview URL
   - **Mobile**: Scan QR code with Expo Go app

## 🎯 User Flow

1. **Browse** → Search or browse categories
2. **Scan** → Use barcode scanner for quick add
3. **Cart** → Review items and quantities
4. **Store** → Select pickup location
5. **Checkout** → Complete purchase
6. **History** → View past orders

---

**Built with ❤️ using Expo & FastAPI**
