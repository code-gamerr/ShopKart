const request = require("supertest");
const mongoose = require("mongoose");
const app = require("../testApp");
const Customer = require("../models/customer.model");
const Product = require("../models/product.model");

describe("Cart API", () => {
  let userToken;
  let productId;

  beforeAll(async () => {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGO_URI);
    }

    await Customer.deleteMany({});
    await Product.deleteMany({});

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

    const product = await Product.create({
      name: "Test Product",
      description: "Test description",
      price: 99.99,
      category: "Electronics",
      image: "https://example.com/image.jpg",
      stock: 10,
    });
    productId = product._id;
  });

  afterAll(async () => {
    await Customer.deleteMany({});
    await Product.deleteMany({});
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    await Customer.updateOne({ email: "test@example.com" }, { $set: { cart: [] } });
  });

  describe("POST /cart/:productId", () => {
    it("should add product to cart", async () => {
      const res = await request(app)
        .post(`/cart/${productId}`)
        .set("Cookie", [`token=${userToken}`]);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.cart).toHaveLength(1);
      expect(res.body.cart[0].quantity).toBe(1);
    });

    it("should increment quantity if product already in cart", async () => {
      await request(app)
        .post(`/cart/${productId}`)
        .set("Cookie", [`token=${userToken}`]);

      const res = await request(app)
        .post(`/cart/${productId}`)
        .set("Cookie", [`token=${userToken}`]);

      expect(res.statusCode).toBe(200);
      expect(res.body.cart).toHaveLength(1);
      expect(res.body.cart[0].quantity).toBe(2);
    });

    it("should reject if exceeding stock", async () => {
      await Customer.updateOne(
        { email: "test@example.com" },
        { $set: { cart: [{ product: productId, quantity: 10 }] } }
      );

      const res = await request(app)
        .post(`/cart/${productId}`)
        .set("Cookie", [`token=${userToken}`]);

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe("GET /cart", () => {
    beforeEach(async () => {
      await request(app)
        .post(`/cart/${productId}`)
        .set("Cookie", [`token=${userToken}`]);
    });

    it("should get user cart", async () => {
      const res = await request(app)
        .get("/cart")
        .set("Cookie", [`token=${userToken}`]);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.cart).toHaveLength(1);
    });

    it("should require authentication", async () => {
      const res = await request(app).get("/cart");

      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  describe("PATCH /cart/:productId", () => {
    beforeEach(async () => {
      await request(app)
        .post(`/cart/${productId}`)
        .set("Cookie", [`token=${userToken}`]);
    });

    it("should update cart quantity", async () => {
      const res = await request(app)
        .patch(`/cart/${productId}`)
        .set("Cookie", [`token=${userToken}`])
        .send({ quantity: 5 });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.cart[0].quantity).toBe(5);
    });

    it("should reject quantity exceeding stock", async () => {
      const res = await request(app)
        .patch(`/cart/${productId}`)
        .set("Cookie", [`token=${userToken}`])
        .send({ quantity: 100 });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it("should reject invalid quantity", async () => {
      const res = await request(app)
        .patch(`/cart/${productId}`)
        .set("Cookie", [`token=${userToken}`])
        .send({ quantity: 0 });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe("DELETE /cart/:productId", () => {
    beforeEach(async () => {
      await request(app)
        .post(`/cart/${productId}`)
        .set("Cookie", [`token=${userToken}`]);
    });

    it("should remove product from cart", async () => {
      const res = await request(app)
        .delete(`/cart/${productId}`)
        .set("Cookie", [`token=${userToken}`]);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.cart).toHaveLength(0);
    });

    it("should return 404 if product not in cart", async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .delete(`/cart/${fakeId}`)
        .set("Cookie", [`token=${userToken}`]);

      expect(res.statusCode).toBe(404);
      expect(res.body.success).toBe(false);
    });
  });
});
