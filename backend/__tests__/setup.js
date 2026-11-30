process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-jwt-secret-key-for-testing-only";
process.env.MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/shopkart-test";
process.env.CLIENT_URL = "http://localhost:5173";

afterAll(async () => {
  await new Promise((resolve) => setTimeout(resolve, 500));
});
