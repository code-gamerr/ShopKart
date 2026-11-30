const request = require("supertest");
const mongoose = require("mongoose");
const app = require("../testApp");
const Customer = require("../models/customer.model");
const Product = require("../models/product.model");

describe("Products API", () => {
  let adminToken;
  let userToken;

  beforeAll(async () => {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGO_URI);
    }

    await Customer.deleteMany({});
    await Product.deleteMany({});

    const adminRes = await request(app).post("/customers/register").send({
      fullName: "Admin User",
      email: "admin@example.com",
      password: "password123",
      phone: "1234567890",
    });

    await Customer.findByIdAndUpdate(adminRes.body.customer._id, { isAdmin: true });

    const adminLogin = await request(app).post("/customers/login").send({
      email: "admin@example.com",
      password: "password123",
    });
    const adminCookies = adminLogin.headers["set-cookie"];
    adminToken = adminCookies[0].split(";")[0].split("=")[1];

    await request(app).post("/customers/register").send({
      fullName: "Regular User",
      email: "user@example.com",
      password: "password123",
      phone: "0987654321",
    });

    const userLogin = await request(app).post("/customers/login").send({
      email: "user@example.com",
      password: "password123",
    });
    const userCookies = userLogin.headers["set-cookie"];
    userToken = userCookies[0].split(";")[0].split("=")[1];
  });

  afterAll(async () => {
    await Customer.deleteMany({});
    await Product.deleteMany({});
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    await Product.deleteMany({});
  });

  describe("POST /products", () => {
    it("should allow admin to create product", async () => {
      const res = await request(app)
        .post("/products")
        .set("Cookie", [`token=${adminToken}`])
        .send({
          name: "Test Product",
          description: "Test description",
          price: 99.99,
          category: "Electronics",
          image: "https://example.com/image.jpg",
          stock: 10,
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.product.name).toBe("Test Product");
    });

    it("should reject non-admin user", async () => {
      const res = await request(app)
        .post("/products")
        .set("Cookie", [`token=${userToken}`])
        .send({
          name: "Test Product",
          description: "Test description",
          price: 99.99,
          category: "Electronics",
          image: "https://example.com/image.jpg",
          stock: 10,
        });

      expect(res.statusCode).toBe(403);
      expect(res.body.success).toBe(false);
    });

    it("should reject invalid price", async () => {
      const res = await request(app)
        .post("/products")
        .set("Cookie", [`token=${adminToken}`])
        .send({
          name: "Test Product",
          description: "Test description",
          price: -10,
          category: "Electronics",
          image: "https://example.com/image.jpg",
          stock: 10,
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe("GET /products", () => {
    beforeEach(async () => {
      await Product.create([
        {
          name: "Laptop",
          description: "High-performance laptop",
          price: 999.99,
          category: "Electronics",
          image: "https://example.com/laptop.jpg",
          stock: 5,
        },
        {
          name: "Phone",
          description: "Smartphone",
          price: 699.99,
          category: "Electronics",
          image: "https://example.com/phone.jpg",
          stock: 10,
        },
        {
          name: "Shirt",
          description: "Cotton shirt",
          price: 29.99,
          category: "Clothing",
          image: "https://example.com/shirt.jpg",
          stock: 20,
        },
      ]);
    });

    it("should get all products", async () => {
      const res = await request(app).get("/products");

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.count).toBe(3);
    });

    it("should filter by category", async () => {
      const res = await request(app).get("/products?category=Electronics");

      expect(res.statusCode).toBe(200);
      expect(res.body.count).toBe(2);
    });

    it("should search by name", async () => {
      const res = await request(app).get("/products?search=Laptop");

      expect(res.statusCode).toBe(200);
      expect(res.body.count).toBe(1);
      expect(res.body.products[0].name).toBe("Laptop");
    });

    it("should sort by price ascending", async () => {
      const res = await request(app).get("/products?sort=price_asc");

      expect(res.statusCode).toBe(200);
      expect(res.body.products[0].price).toBe(29.99);
    });
  });

  describe("GET /products/:id", () => {
    let productId;

    beforeEach(async () => {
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

    it("should get product by id", async () => {
      const res = await request(app).get(`/products/${productId}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.product.name).toBe("Test Product");
    });

    it("should return 404 for non-existent product", async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app).get(`/products/${fakeId}`);

      expect(res.statusCode).toBe(404);
      expect(res.body.success).toBe(false);
    });

    it("should return 400 for invalid id", async () => {
      const res = await request(app).get("/products/invalid-id");

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });
});
