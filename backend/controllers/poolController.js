const axios = require('axios');
const dotenv = require('dotenv');
const redisController = require('./redisController');
const { uid } = require('uid');
dotenv.config();

exports.getPool = async (req, res) => {
  try {
    const {
      userId,
      item_category,
      cart_items,
      latitude,
      longitude,
      region_type,
      cart_value
    } = req.body;

    const delivery_time = new Date().toISOString();

    // Call FastAPI backend
    const matchRes = await axios.post("http://localhost:8000/match-order", {
      userId,
      item_category,
      cart_items,
      latitude,
      longitude,
      region_type,
      delivery_time
    });

    const result = matchRes.data;
    const now = new Date();
    const timeOfDay = now.getHours(); // returns 0–23
    const dayOfWeek = now.getDay();

    // Prepare data for getPoolExpiry regardless of action
    const expiryPayload = {
    "payload" : {
      action: result.action,
      poolId: result.matchedPoolId || "new_pool",
      userId,
      latitude,
      longitude,
      region_type,
      item_category,
      time_of_day: timeOfDay, 
      day_of_week: dayOfWeek,
      delivery_time_preference: "36",
      cart_size: cart_value
    }
  };

    const expiryResult = await axios.post("http://localhost:3000/api/pools/pool-expiry",expiryPayload);
    // Combine and return both responses
    return res.status(200).json({
      matchResult: result,
      expiryDetails: expiryResult.data
    });

  } catch (err) {
      console.error("Error in getPool:", err.message);

      if (err.response) {
        console.error("Response data:", err.response.data);
        console.error("Status code:", err.response.status);
        console.error("Headers:", err.response.headers);
      }

      return res.status(500).json({ message: "Internal server error", error: err.message });
  }
};

exports.getPoolExpiry = async (req, res) => {
  try {
    const { payload } = req.body;

    if (!payload) {
      return res.status(400).json({ message: 'Missing action or payload in request body' });
    }

    let { poolId } = payload;
    if ( poolId == "new_pool" || !poolId ) {
      poolId = uid(10);
    }

    // Build the matched pool data from payload or use defaults
    const matchedPool = {
      latitude: payload.latitude || 25.119949,
      longitude: payload.longitude || 75.851366,
      region_type: payload.region_type || "Suburban",
      item_category: payload.item_category || "Groceries",
      time_of_day: payload.time_of_day || 20,
      day_of_week: payload.day_of_week || 6,
      cart_size: payload.cart_size || 50,
      average_cart_value: payload.average_cart_value || 500,
      delivery_time_preference: payload.delivery_time_preference || 12,
      userId: payload.userId || "defaultUser",
      poolId,
    };
    // Contact ML model for expiry time
    const mlResponseExpiry = await axios.post(`${process.env.AI_MODEL_URL}/suggested_expiry_time`, matchedPool);
    const suggested_expiry_time = mlResponseExpiry.data.prediction;
    const suggested_expiry = (suggested_expiry_time * 60 * 60) || (24 * 60 * 60); // fallback 24 hrs
    const mlResponseViability = await axios.post(`${process.env.AI_MODEL_URL}/pool_viability`, matchedPool);
    const action = payload.action || "create_pool";
    matchedPool.ttl = Math.round(suggested_expiry);
    const pool_viability = mlResponseViability.data.prediction;
    const mlResponse = {
      data: {
        suggested_expiry_time,
        pool_viability
      }
    };
    // Redis actions
    let redisResult;
    if (action === 'create_pool') {
      redisResult = await redisController.createPool(matchedPool);
    } else if (action === 'join_pool') {
      redisResult = await redisController.updatePool(matchedPool);
    } else {
      return res.status(400).json({ message: 'Invalid action provided' });
    }

    return res.status(200).json({
      action,
      matchedPool,
      modelResponse: mlResponse.data,
      redisResponse: redisResult,
    });

  } catch (error) {
    console.error('ML model error or Redis error:', error);
    return res.status(500).json({ message: 'Error contacting ML model or Redis', error: error.message });
  }
};