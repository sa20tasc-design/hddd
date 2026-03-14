import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '@/App.css';
import { Search, ShoppingCart, Menu, X, ChevronDown, Star, Heart } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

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
    if (searchQuery) {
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
    setCart([...cart, product]);
  };

  const totalPages = Math.ceil(totalResults / 24);

  return (
    <div className="min-h-screen bg-gray-50" data-testid="home-depot-app">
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

            {/* Cart */}
            <div className="flex items-center space-x-4">
              <button className="relative hover:bg-orange-600 p-2 rounded-lg transition-colors" data-testid="cart-button">
                <ShoppingCart size={24} />
                {cart.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-white text-orange-600 text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center" data-testid="cart-count">
                    {cart.length}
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
            <p className="text-gray-500 text-sm mt-4">Powered by SerpAPI</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;