from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from typing import List
import json
from geo_utils import haversine, region_radius
from pool_similarity import jaccard, time_compatible
from redis_client import redis_client

app = FastAPI()

class OrderPayload(BaseModel):
    userId: str
    latitude: float
    longitude: float
    item_category: str
    cart_items: List[str] = Field(default_factory=list)
    delivery_time: str
    region_type: str

@app.post("/match-order")
def match_order_api(payload: OrderPayload):
    try:
        # Matching logic (adapted from pooling_user.py)
        radius = region_radius(payload.region_type)
        best = {"score": 0}
        for key in redis_client.keys("pool:*"):
            key_type = redis_client.type(key)
            print(f"🔍 Key: {key}, Type: {key_type}")
            if key_type != "hash":
                continue
            p = redis_client.hgetall(key)
            if int(p.get("members", 0)) >= int(p.get("maxCapacity", 10)):
                continue
            d = haversine(payload.latitude, payload.longitude, float(p["latitude"]), float(p["longitude"]))
            if d > radius:
                continue
            geo = (radius - d) / radius
            cat = 1.0 if payload.item_category == p["item_category"] else 0.0
            itm = jaccard(payload.cart_items, json.loads(p["cart_items"]))
            expires_at = p.get("expiresAt")
            if expires_at and "T" in expires_at:
                tim = 1.0 if time_compatible(payload.delivery_time, expires_at) else 0.0
            else:
                tim = 0.0
            total = geo * 0.4 + cat * 0.3 + itm * 0.2 + tim * 0.1
            if total > best["score"] and total > 0.5:
                best = {"score": total, "key": key, "p": p}
        if best.get("key"):
            pool_id = best["key"].split(":", 1)[1]
            return {
                "action": "join_pool",
                "matchedPoolId": pool_id,
                "matchScore": round(best["score"], 2),
                "poolDetails": {
                    "latitude": float(best["p"]["latitude"]),
                    "longitude": float(best["p"]["longitude"]),
                    "item_category": best["p"]["item_category"],
                    "members": int(best["p"]["members"]),
                    "expiresAt": best["p"]["expiresAt"]
                }
            }
        dur = {"urban": "6h", "suburban": "8h"}.get(payload.region_type.lower(), "6h")
        return {
            "action": "create_pool",
            "suggestedDuration": dur,
            "reason": "No match in radius with same category or time window"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Matching error: {e}")

@app.get("/")
def health():
    return {"status": "ok"} 