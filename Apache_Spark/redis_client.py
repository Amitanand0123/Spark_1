import os
import redis

REDIS_URL= "rediss://default:ATurAAIjcDFiYzg5NzEzYTlhMDg0MGNhOTMyODE0YjA5ZjFlZThhM3AxMA@pretty-tomcat-15275.upstash.io:6379"

try:
    redis_client = redis.from_url(REDIS_URL, decode_responses=True)

    # Test connection
    redis_client.ping()
    print("✅ Connected to Upstash Redis")

    # Example operation
    redis_client.set("foo", "bar")
    value = redis_client.get("foo")
    print("foo:", value)

except Exception as err:
    print("❌ Failed to connect or interact with Upstash Redis:", err)
