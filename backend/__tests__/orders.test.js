const request = require("supertest");
const mongoose = require("mongoose");
const app = require("../testApp");
const Customer = require("../models/customer.model");
const Product = require("../models/product.model");
const Order = require("../models/order.model");

describe("Orders API", () => {
  let userToken;
  let adminToken;
  let productId1;
  let productId2;

  beforeAll(async () => {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGO_URI);
    }

    await Customer.deleteMany({});
    await Product.deleteMany({});
    await Order.deleteMany({});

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
    userToken = cookies[0].split(";")[0].split("=")[1];

    const adminRes = await request(app).post("/customers/register").send({
      fullName: "Admin User",
      email: "admin@example.com",
      password: "password123",
      phone: "0987654321",
    });
    await Customer.findByIdAndUpdate(adminRes.body.customer._id, { isAdmin: true });

    const adminLogin = await request(app).post("/customers/login").send({
      email: "admin@example.com",
      password: "password123",
    });
    const adminCookies = adminLogin.headers["set-cookie"];
    adminToken = adminCookies[0].split(";")[0].split("=")[1];

    const product1 = await Product.create({
      name: "Product 1",
      description: "Description 1",
      price: 50.0,
      category: "Electronics",
      image: "https://example.com/image1.jpg",
      stock: 10,
    });
    productId1 = product1._id;

    const product2 = await Product.create({
      name: "Product 2",
      description: "Description 2",
      price: 30.0,
      category: "Electronics",
      image: "https://example.com/image2.jpg",
      stock: 5,
    });
    productId2 = product2._id;
  });

  afterAll(async () => {
    await Customer.deleteMany({});
    await Product.deleteMany({});
    await Order.deleteMany({});
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    await Order.deleteMany({});
    await Product.updateOne({ _id: productId1 }, { $set: { stock: 10 } });
    await Product.updateOne({ _id: productId2 }, { $set: { stock: 5 } });
  });

  describe("POST /orders", () => {
    it("should create an order with price validation from DB", async () => {
      const res = await request(app)
        .post("/orders")
        .set("Cookie", [`token=${userToken}`])
        .send({
          items: [
            { productId: productId1.toString(), quantity: 2 },
            { productId: productId2.toString(), quantity: 1 },
          ],
          shippingAddress: {
            fullName: "Test User",
            phone: "1234567890",
            addressLine1: "123 Main St",
            city: "New York",
            state: "NY",
            postalCode: "10001",
            country: "USA",
          },
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.order.totalAmount).toBe(130.0);
      expect(res.body.order.items).toHaveLength(2);
      expect(res.body.order.items[0].price).toBe(50.0);
      expect(res.body.order.items[1].price).toBe(30.0);
    });

    it("should reject order exceeding stock", async () => {
      const res = await request(app)
        .post("/orders")
        .set("Cookie", [`token=${userToken}`])
        .send({
          items: [{ productId: productId1.toString(), quantity: 100 }],
          shippingAddress: {
            fullName: "Test User",
            phone: "1234567890",
            addressLine1: "123 Main St",
            city: "New York",
            state: "NY",
            postalCode: "10001",
            country: "USA",
          },
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it("should decrement stock after order", async () => {
      await request(app)
        .post("/orders")
        .set("Cookie", [`token=${userToken}`])
        .send({
          items: [{ productId: productId1.toString(), quantity: 3 }],
          shippingAddress: {
            fullName: "Test User",
            phone: "1234567890",
            addressLine1: "123 Main St",
            city: "New York",
            state: "NY",
            postalCode: "10001",
            country: "USA",
          },
        });

      const product = await Product.findById(productId1);
      expect(product.stock).toBe(7);
    });

    it("should clear cart after order", async () => {
      await Customer.updateOne(
        { email: "test@example.com" },
        { $set: { cart: [{ product: productId1, quantity: 2 }] } }
      );

      await request(app)
        .post("/orders")
        .set("Cookie", [`token=${userToken}`])
        .send({
          items: [{ productId: productId1.toString(), quantity: 2 }],
          shippingAddress: {
            fullName: "Test User",
            phone: "1234567890",
            addressLine1: "123 Main St",
            city: "New York",
            state: "NY",
            postalCode: "10001",
            country: "USA",
          },
        });

      const customer = await Customer.findOne({ email: "test@example.com" });
      expect(customer.cart).toHaveLength(0);
    });

    it("should reject missing shipping address", async () => {
      const res = await request(app)
        .post("/orders")
        .set("Cookie", [`token=${userToken}`])
        .send({
          items: [{ productId: productId1.toString(), quantity: 1 }],
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe("GET /orders", () => {
    beforeEach(async () => {
      await request(app)
        .post("/orders")
        .set("Cookie", [`token=${userToken}`])
        .send({
          items: [{ productId: productId1.toString(), quantity: 1 }],
          shippingAddress: {
            fullName: "Test User",
            phone: "1234567890",
            addressLine1: "123 Main St",
            city: "New York",
            state: "NY",
            postalCode: "10001",
            country: "USA",
          },
        });
    });

    it("should get user orders", async () => {
      const res = await request(app)
        .get("/orders")
        .set("Cookie", [`token=${userToken}`]);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.count).toBe(1);
    });

    it("should require authentication", async () => {
      const res = await request(app).get("/orders");

      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  describe("GET /orders/:id", () => {
    let orderId;

    beforeEach(async () => {
      const orderRes = await request(app)
        .post("/orders")
        .set("Cookie", [`token=${userToken}`])
        .send({
          items: [{ productId: productId1.toString(), quantity: 1 }],
          shippingAddress: {
            fullName: "Test User",
            phone: "1234567890",
            addressLine1: "123 Main St",
            city: "New York",
            state: "NY",
            postalCode: "10001",
            country: "USA",
          },
        });
      orderId = orderRes.body.order._id;
    });

    it("should get order by id for owner", async () => {
      const res = await request(app)
        .get(`/orders/${orderId}`)
        .set("Cookie", [`token=${userToken}`]);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.order._id).toBe(orderId);
    });

    it("should allow admin to view any order", async () => {
      const res = await request(app)
        .get(`/orders/${orderId}`)
        .set("Cookie", [`token=${adminToken}`]);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  describe("PATCH /orders/:id/status", () => {
    let orderId;

    beforeEach(async () => {
      const orderRes = await request(app)
        .post("/orders")
        .set("Cookie", [`token=${userToken}`])
        .send({
          items: [{ productId: productId1.toString(), quantity: 1 }],
          shippingAddress: {
            fullName: "Test User",
            phone: "1234567890",
            addressLine1: "123 Main St",
            city: "New York",
            state: "NY",
            postalCode: "10001",
            country: "USA",
          },
        });
      orderId = orderRes.body.order._id;
    });

    it("should allow admin to update order status", async () => {
      const res = await request(app)
        .patch(`/orders/${orderId}/status`)
        .set("Cookie", [`token=${adminToken}`])
        .send({ status: "shipped" });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.order.status).toBe("shipped");
    });

    it("should reject non-admin user", async () => {
      const res = await request(app)
        .patch(`/orders/${orderId}/status`)
        .set("Cookie", [`token=${userToken}`])
        .send({ status: "shipped" });

      expect(res.statusCode).toBe(403);
      expect(res.body.success).toBe(false);
    });

    it("should reject invalid status", async () => {
      const res = await request(app)
        .patch(`/orders/${orderId}/status`)
        .set("Cookie", [`token=${adminToken}`])
        .send({ status: "invalid_status" });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });
});
