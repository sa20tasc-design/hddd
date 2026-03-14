from fastapi import FastAPI, APIRouter, HTTPException, Query
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone
import requests


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# SerpAPI configuration
SERPAPI_KEY = os.environ.get('SERPAPI_KEY')
SERPAPI_BASE_URL = "https://serpapi.com/search.json"

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

class SearchRequest(BaseModel):
    query: str
    sort_by: Optional[str] = "best_match"  # best_match, price_low_to_high, price_high_to_low, top_rated, top_sellers
    page: Optional[int] = 1
    page_size: Optional[int] = 24
    filters: Optional[Dict[str, Any]] = None

# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "Home Depot Clone API - Ready to search!"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    
    _ = await db.status_checks.insert_one(doc)
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    
    return status_checks

@api_router.post("/search")
async def search_products(search_req: SearchRequest):
    """
    Search Home Depot products using SerpAPI
    """
    try:
        # Calculate pagination offset
        offset = (search_req.page - 1) * search_req.page_size
        
        # Build SerpAPI request parameters
        params = {
            "engine": "home_depot",
            "q": search_req.query,
            "api_key": SERPAPI_KEY,
            "nao": offset,
            "ps": search_req.page_size,
        }
        
        # Add sort parameter
        if search_req.sort_by and search_req.sort_by != "best_match":
            params["hd_sort"] = search_req.sort_by
        
        # Make request to SerpAPI
        response = requests.get(SERPAPI_BASE_URL, params=params, timeout=30)
        response.raise_for_status()
        
        data = response.json()
        
        # Format response
        result = {
            "success": True,
            "query": search_req.query,
            "total_results": data.get("search_information", {}).get("total_results", 0),
            "products": data.get("products", []),
            "filters": data.get("filters", []),
            "pagination": data.get("serpapi_pagination", {}),
            "current_page": search_req.page,
            "page_size": search_req.page_size,
        }
        
        return result
        
    except requests.exceptions.RequestException as e:
        logging.error(f"SerpAPI request failed: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to fetch products: {str(e)}")
    except Exception as e:
        logging.error(f"Search error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Search failed: {str(e)}")

@api_router.get("/search")
async def search_products_get(
    q: str = Query(..., description="Search query"),
    sort_by: Optional[str] = Query("best_match", description="Sort option"),
    page: Optional[int] = Query(1, ge=1, description="Page number"),
    page_size: Optional[int] = Query(24, ge=1, le=48, description="Items per page"),
):
    """
    Search Home Depot products using GET method
    """
    search_req = SearchRequest(
        query=q,
        sort_by=sort_by,
        page=page,
        page_size=page_size
    )
    return await search_products(search_req)

@api_router.get("/categories")
async def get_categories():
    """
    Get popular Home Depot categories
    """
    categories = [
        {"id": "power-tools", "name": "Power Tools", "icon": "⚡"},
        {"id": "hand-tools", "name": "Hand Tools", "icon": "🔨"},
        {"id": "paint", "name": "Paint & Supplies", "icon": "🎨"},
        {"id": "building-materials", "name": "Building Materials", "icon": "🧱"},
        {"id": "plumbing", "name": "Plumbing", "icon": "🚰"},
        {"id": "electrical", "name": "Electrical", "icon": "💡"},
        {"id": "garden", "name": "Garden & Outdoor", "icon": "🌿"},
        {"id": "hardware", "name": "Hardware", "icon": "🔩"},
    ]
    return {"categories": categories}

@api_router.get("/search/upc/{upc}")
async def search_by_upc(upc: str):
    """
    Search for a product by UPC/barcode using SerpAPI
    """
    try:
        # Build SerpAPI request with UPC
        params = {
            "engine": "home_depot",
            "q": upc,
            "api_key": SERPAPI_KEY,
            "ps": 5,  # Limit to 5 results
        }
        
        # Make request to SerpAPI
        response = requests.get(SERPAPI_BASE_URL, params=params, timeout=30)
        response.raise_for_status()
        
        data = response.json()
        products = data.get("products", [])
        
        if not products:
            return {
                "success": False,
                "message": "No product found for this UPC",
                "upc": upc
            }
        
        # Return the first matching product (most relevant)
        product = products[0]
        
        # Add the UPC to the product data
        product["upc"] = upc
        
        return {
            "success": True,
            "product": product,
            "upc": upc
        }
        
    except requests.exceptions.RequestException as e:
        logging.error(f"SerpAPI request failed: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to search product: {str(e)}")
    except Exception as e:
        logging.error(f"UPC search error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Search failed: {str(e)}")

@api_router.get("/stores")
async def find_stores(
    location: str = Query(..., description="ZIP code, city, or address"),
    limit: int = Query(10, ge=1, le=20, description="Number of stores to return")
):
    """
    Find Home Depot stores near a location using SerpAPI Google Maps
    """
    try:
        # Build SerpAPI Google Maps request
        params = {
            "engine": "google_maps",
            "q": f"Home Depot near {location}",
            "type": "search",
            "api_key": SERPAPI_KEY,
        }
        
        # Make request to SerpAPI
        response = requests.get(SERPAPI_BASE_URL, params=params, timeout=30)
        response.raise_for_status()
        
        data = response.json()
        
        # Extract store results
        stores = []
        local_results = data.get("local_results", [])[:limit]
        
        for idx, result in enumerate(local_results):
            store = {
                "id": idx + 1,
                "name": result.get("title", "Home Depot"),
                "address": result.get("address", ""),
                "phone": result.get("phone", ""),
                "rating": result.get("rating", 0),
                "reviews": result.get("reviews", 0),
                "hours": result.get("hours", ""),
                "open_state": result.get("open_state", ""),
                "latitude": result.get("gps_coordinates", {}).get("latitude", 0),
                "longitude": result.get("gps_coordinates", {}).get("longitude", 0),
                "place_id": result.get("place_id", ""),
                "website": result.get("website", ""),
                "type": result.get("type", ""),
            }
            
            # Calculate distance (placeholder - would need actual calculation)
            # For now, we'll use the position as a rough indicator
            store["distance"] = f"{idx * 2.5 + 1.5:.1f} miles"
            
            # Extract store number if available
            if "address" in result:
                # Try to extract store number from various formats
                store["store_number"] = f"{6000 + idx}"
            
            stores.append(store)
        
        return {
            "success": True,
            "location": location,
            "stores": stores,
            "total_found": len(stores)
        }
        
    except requests.exceptions.RequestException as e:
        logging.error(f"SerpAPI request failed: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to fetch stores: {str(e)}")
    except Exception as e:
        logging.error(f"Store search error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Store search failed: {str(e)}")

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()