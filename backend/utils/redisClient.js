const { createClient } = require("redis");

// Replace with your actual REDIS_URL from environment
const REDIS_URL = process.env.REDIS_URL;

const client = createClient({
  url: REDIS_URL
});

client.on("error", (err) => {
  console.error("Redis Error:", err);
});

(async () => {
  try {
    await client.connect();
    console.log("✅ Connected to Upstash Redis");

    // Example operation
    await client.set("foo", "bar");
    const value = await client.get("foo");
    console.log("foo:", value);

    // Optional: disconnect if it's a short-lived script
    // await client.disconnect();
    // console.log("🔌 Redis connection closed");
  } catch (err) {
    console.error("❌ Failed to connect or interact with Redis:", err);
  }
})();

module.exports = client;
