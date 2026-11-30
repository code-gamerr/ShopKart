const express = require("express");

const {
  createProduct,
  getProducts,
  getProductById,
} = require("../controllers/product.controller");
const { authMiddleware } = require("../middlewares/auth.middleware");
const { adminMiddleware } = require("../middlewares/admin.middleware");

const router = express.Router();

router.post("/", authMiddleware, adminMiddleware, createProduct);

router.get("/", getProducts);

router.get("/:id", getProductById);

module.exports = router;
