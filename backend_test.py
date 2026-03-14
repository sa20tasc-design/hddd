#!/usr/bin/env python3
"""
Backend API Testing for Home Depot Clone
Tests all backend endpoints to verify functionality
"""

import requests
import json
import sys
import uuid
from datetime import datetime
from typing import Dict, Any

# Backend API URL
API_BASE_URL = "https://replica-forge-11.preview.emergentagent.com/api"

class BackendTester:
    def __init__(self):
        self.session = requests.Session()
        self.session.headers.update({
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        })
        self.results = []

    def log_test(self, test_name: str, success: bool, details: str = ""):
        result = {
            'test': test_name,
            'success': success,
            'details': details,
            'timestamp': datetime.now().isoformat()
        }
        self.results.append(result)
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}: {details}")

    def test_api_root(self):
        """Test API root endpoint"""
        try:
            response = self.session.get(f"{API_BASE_URL}/")
            success = response.status_code == 200
            
            if success:
                data = response.json()
                message = data.get('message', '')
                expected_message = "Home Depot Clone API - Ready to search!"
                success = expected_message in message
                details = f"Status: {response.status_code}, Message: {message}"
            else:
                details = f"Status: {response.status_code}, Error: {response.text}"
            
            self.log_test("API Root", success, details)
            return success
        except Exception as e:
            self.log_test("API Root", False, f"Exception: {str(e)}")
            return False

    def test_categories(self):
        """Test categories endpoint"""
        try:
            response = self.session.get(f"{API_BASE_URL}/categories")
            success = response.status_code == 200
            
            if success:
                data = response.json()
                categories = data.get('categories', [])
                success = len(categories) == 8
                details = f"Status: {response.status_code}, Categories count: {len(categories)}"
                if success:
                    category_names = [cat.get('name') for cat in categories]
                    details += f", Names: {', '.join(category_names[:3])}..."
            else:
                details = f"Status: {response.status_code}, Error: {response.text}"
            
            self.log_test("Categories", success, details)
            return success
        except Exception as e:
            self.log_test("Categories", False, f"Exception: {str(e)}")
            return False

    def test_product_search(self):
        """Test product search endpoint"""
        try:
            search_data = {
                "query": "drill",
                "sort_by": "best_match",
                "page": 1,
                "page_size": 24
            }
            
            response = self.session.post(f"{API_BASE_URL}/search", json=search_data)
            success = response.status_code == 200
            
            if success:
                data = response.json()
                success = data.get('success', False) and len(data.get('products', [])) > 0
                details = f"Status: {response.status_code}, Success: {data.get('success')}, Products: {len(data.get('products', []))}"
            else:
                details = f"Status: {response.status_code}, Error: {response.text}"
            
            self.log_test("Product Search", success, details)
            return success
        except Exception as e:
            self.log_test("Product Search", False, f"Exception: {str(e)}")
            return False

    def test_upc_search(self):
        """Test UPC search endpoint"""
        try:
            upc_code = "885911456104"  # DEWALT product UPC
            response = self.session.get(f"{API_BASE_URL}/search/upc/{upc_code}")
            success = response.status_code == 200
            
            if success:
                data = response.json()
                success = data.get('success', False)
                product = data.get('product', {})
                details = f"Status: {response.status_code}, Success: {data.get('success')}, UPC: {data.get('upc')}"
                if product:
                    details += f", Product: {product.get('title', 'Unknown')[:50]}"
            else:
                details = f"Status: {response.status_code}, Error: {response.text}"
            
            self.log_test("UPC Search", success, details)
            return success
        except Exception as e:
            self.log_test("UPC Search", False, f"Exception: {str(e)}")
            return False

    def test_store_locator(self):
        """Test store locator endpoint"""
        try:
            params = {
                "location": "New York, NY",
                "limit": 10
            }
            
            response = self.session.get(f"{API_BASE_URL}/stores", params=params)
            success = response.status_code == 200
            
            if success:
                data = response.json()
                success = data.get('success', False) and len(data.get('stores', [])) > 0
                details = f"Status: {response.status_code}, Success: {data.get('success')}, Stores: {len(data.get('stores', []))}"
            else:
                details = f"Status: {response.status_code}, Error: {response.text}"
            
            self.log_test("Store Locator", success, details)
            return success
        except Exception as e:
            self.log_test("Store Locator", False, f"Exception: {str(e)}")
            return False

    def test_create_order(self):
        """Test order creation endpoint"""
        try:
            # Sample order data
            order_data = {
                "receipt_number": f"R{uuid.uuid4().hex[:8].upper()}",
                "order_date": "2024-12-20",
                "order_time": "14:30:00",
                "items": [
                    {
                        "product_id": "12345",
                        "title": "DEWALT 20V MAX Cordless Drill",
                        "brand": "DEWALT",
                        "price": 149.99,
                        "quantity": 1,
                        "model_number": "DCD771C2",
                        "upc": "885911456104"
                    },
                    {
                        "product_id": "67890",
                        "title": "Milwaukee 18V Impact Driver",
                        "brand": "Milwaukee",
                        "price": 179.99,
                        "quantity": 1,
                        "model_number": "2853-20"
                    }
                ],
                "subtotal": 329.98,
                "savings": 30.00,
                "tax": 26.40,
                "total": 326.38,
                "store": {
                    "id": "6001",
                    "name": "Home Depot - Manhattan",
                    "address": "40 W 23rd St, New York, NY 10010",
                    "phone": "(212) 929-9571"
                },
                "payment_method": "Credit Card",
                "payment_type": "Visa"
            }
            
            response = self.session.post(f"{API_BASE_URL}/orders", json=order_data)
            success = response.status_code == 200
            
            if success:
                data = response.json()
                order_id = data.get('id')
                receipt_number = data.get('receipt_number')
                details = f"Status: {response.status_code}, Order ID: {order_id}, Receipt: {receipt_number}"
                # Store order ID for later retrieval test
                self.test_order_id = order_id
            else:
                details = f"Status: {response.status_code}, Error: {response.text}"
            
            self.log_test("Create Order", success, details)
            return success
        except Exception as e:
            self.log_test("Create Order", False, f"Exception: {str(e)}")
            return False

    def test_get_orders(self):
        """Test get orders endpoint"""
        try:
            response = self.session.get(f"{API_BASE_URL}/orders")
            success = response.status_code == 200
            
            if success:
                orders = response.json()
                success = isinstance(orders, list) and len(orders) >= 0
                details = f"Status: {response.status_code}, Orders count: {len(orders)}"
            else:
                details = f"Status: {response.status_code}, Error: {response.text}"
            
            self.log_test("Get Orders", success, details)
            return success
        except Exception as e:
            self.log_test("Get Orders", False, f"Exception: {str(e)}")
            return False

    def test_get_specific_order(self):
        """Test get specific order by ID"""
        if not hasattr(self, 'test_order_id'):
            self.log_test("Get Specific Order", False, "No order ID available from create test")
            return False
        
        try:
            response = self.session.get(f"{API_BASE_URL}/orders/{self.test_order_id}")
            success = response.status_code == 200
            
            if success:
                order = response.json()
                success = order.get('id') == self.test_order_id
                details = f"Status: {response.status_code}, Order ID: {order.get('id')}"
            else:
                details = f"Status: {response.status_code}, Error: {response.text}"
            
            self.log_test("Get Specific Order", success, details)
            return success
        except Exception as e:
            self.log_test("Get Specific Order", False, f"Exception: {str(e)}")
            return False

    def run_all_tests(self):
        """Run all backend tests"""
        print("🏠 Starting Home Depot Clone Backend API Tests")
        print(f"📡 API Base URL: {API_BASE_URL}")
        print("-" * 60)
        
        # Run tests in logical order
        tests = [
            self.test_api_root,
            self.test_categories,
            self.test_product_search,
            self.test_upc_search,
            self.test_store_locator,
            self.test_create_order,
            self.test_get_orders,
            self.test_get_specific_order
        ]
        
        passed = 0
        total = len(tests)
        
        for test_func in tests:
            if test_func():
                passed += 1
            print()  # Add spacing between tests
        
        print("-" * 60)
        print(f"📊 Test Results: {passed}/{total} tests passed")
        
        if passed == total:
            print("🎉 All tests passed! Backend API is working correctly.")
            return True
        else:
            print("⚠️  Some tests failed. Check the details above.")
            return False

    def print_summary(self):
        """Print a detailed summary of all test results"""
        print("\n📋 Detailed Test Summary:")
        print("-" * 60)
        
        for result in self.results:
            status = "✅" if result['success'] else "❌"
            print(f"{status} {result['test']}")
            if result['details']:
                print(f"   Details: {result['details']}")
            print()

if __name__ == "__main__":
    tester = BackendTester()
    success = tester.run_all_tests()
    tester.print_summary()
    
    # Exit with appropriate code
    sys.exit(0 if success else 1)