const request = require("supertest");
const mongoose = require("mongoose");
const app = require("../testApp");
const Customer = require("../models/customer.model");

describe("Auth API", () => {
  beforeAll(async () => {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGO_URI);
    }
  });

  afterAll(async () => {
    await Customer.deleteMany({});
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    await Customer.deleteMany({});
  });

  describe("POST /customers/register", () => {
    it("should register a new customer", async () => {
      const res = await request(app).post("/customers/register").send({
        fullName: "Test User",
        email: "test@example.com",
        password: "password123",
        phone: "1234567890",
      });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.customer.email).toBe("test@example.com");
      expect(res.body.customer.password).toBeUndefined();
    });

    it("should reject duplicate email", async () => {
      await request(app).post("/customers/register").send({
        fullName: "Test User",
        email: "test@example.com",
        password: "password123",
        phone: "1234567890",
      });

      const res = await request(app).post("/customers/register").send({
        fullName: "Test User 2",
        email: "test@example.com",
        password: "password456",
        phone: "0987654321",
      });

      expect(res.statusCode).toBe(409);
      expect(res.body.success).toBe(false);
    });

    it("should reject short password", async () => {
      const res = await request(app).post("/customers/register").send({
        fullName: "Test User",
        email: "test@example.com",
        password: "123",
        phone: "1234567890",
      });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it("should reject missing fields", async () => {
      const res = await request(app).post("/customers/register").send({
        fullName: "Test User",
        email: "test@example.com",
      });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe("POST /customers/login", () => {
    beforeEach(async () => {
      await request(app).post("/customers/register").send({
        fullName: "Test User",
        email: "test@example.com",
        password: "password123",
        phone: "1234567890",
      });
    });

    it("should login with correct credentials", async () => {
      const res = await request(app).post("/customers/login").send({
        email: "test@example.com",
        password: "password123",
      });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.customer.email).toBe("test@example.com");
      expect(res.headers["set-cookie"]).toBeDefined();
    });

    it("should reject incorrect password", async () => {
      const res = await request(app).post("/customers/login").send({
        email: "test@example.com",
        password: "wrongpassword",
      });

      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it("should reject non-existent email", async () => {
      const res = await request(app).post("/customers/login").send({
        email: "nonexistent@example.com",
        password: "password123",
      });

      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  describe("GET /customers/me", () => {
    let token;

    beforeEach(async () => {
      await request(app).post("/customers/register").send({
        fullName: "Test User",
        email: "test@example.com",
        password: "password123",
        phone: "1234567890",
      });

      const loginRes = await request(app).post("/customers/login").send({
        email: "test@example.com",
        password: "password123",
      });

      const cookies = loginRes.headers["set-cookie"];
      token = cookies[0].split(";")[0].split("=")[1];
    });

    it("should get current user profile", async () => {
      const res = await request(app)
        .get("/customers/me")
        .set("Cookie", [`token=${token}`]);

      expect(res.statusCode).toBe(200);
      expect(res.body.email).toBe("test@example.com");
    });

    it("should reject unauthorized access", async () => {
      const res = await request(app).get("/customers/me");

      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });
});
