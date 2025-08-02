const redis = require('../utils/redisClient');

// ✅ Create a new pool using Redis Hash
exports.createPool = async (matchedPool) => {
  try {
    const {
      poolId,
      latitude,
      longitude,
      item_category,
      userId,
      delivery_time_preference,
      ttl
    } = matchedPool;

    if (!poolId || !latitude || !longitude || !item_category || !userId || !delivery_time_preference) {
      throw new Error('Missing required pool fields');
    }

    const poolKey = `pool:${poolId}`;
    const ttlSeconds = ttl || 3600;
    const createdAt = new Date().toISOString();
    const expiresAt = new Date(Date.now() + ttlSeconds * 1000).toISOString();

    // Set Redis Hash fields (must be strings)
    await redis.hSet(poolKey, {
      poolId,
      latitude: latitude.toString(),
      longitude: longitude.toString(),
      item_category,
      delivery_time_preference,
      createdAt,
      expiresAt,
      cart_items: JSON.stringify([]),
      members: "1",
      maxCapacity: "10"
    });

    // Set expiration time
    await redis.expire(poolKey, ttlSeconds);

    // Geo add for spatial matching
    await redis.geoAdd('active_pools', {
      longitude,
      latitude,
      member: poolKey
    });

    return {
      message: 'New pool created',
      pool: {
        poolId,
        latitude,
        longitude,
        item_category,
        delivery_time_preference,
        createdAt,
        expiresAt,
        members: 1,
        maxCapacity: 10,
        cart_items: [],
        users: [userId] // not stored in Redis, for reference
      }
    };
  } catch (error) {
    console.error('Error creating pool:', error);
    throw error;
  }
};

// ✅ Update an existing pool (increment members)
exports.updatePool = async (matchedPool) => {
  try {
    const { poolId, userId, ttl } = matchedPool;
    const poolKey = `pool:${poolId}`;

    const poolExists = await redis.exists(poolKey);
    if (!poolExists) {
      throw new Error('Pool not found');
    }

    // Get existing members count
    const members = await redis.hGet(poolKey, 'members');
    const newMembers = (parseInt(members || '0') + 1).toString();

    // Update members count
    await redis.hSet(poolKey, {
      members: newMembers
    });

    // Refresh TTL if provided
    if (ttl) {
      await redis.expire(poolKey, ttl);
    }

    return {
      message: 'Pool updated',
      poolId,
      updatedFields: {
        members: newMembers
      },
      addedUser: userId // not stored, for tracking externally
    };
  } catch (error) {
    console.error('Error updating pool:', error);
    throw error;
  }
};
