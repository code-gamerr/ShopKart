import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import ProductCard from "../components/ProductCard";

const mockProduct = {
  _id: "123",
  name: "Test Product",
  price: 99.99,
  category: "Electronics",
  image: "https://example.com/image.jpg",
  stock: 10,
};

const MockedProductCard = ({ product }) => (
  <BrowserRouter>
    <ProductCard product={product} />
  </BrowserRouter>
);

describe("ProductCard Component", () => {
  it("renders product information", () => {
    render(<MockedProductCard product={mockProduct} />);
    
    expect(screen.getByText("Test Product")).toBeInTheDocument();
    expect(screen.getByText("$99.99")).toBeInTheDocument();
    expect(screen.getByText("Electronics")).toBeInTheDocument();
  });

  it("displays out of stock badge when stock is 0", () => {
    const outOfStockProduct = { ...mockProduct, stock: 0 };
    render(<MockedProductCard product={outOfStockProduct} />);
    
    expect(screen.getByText(/out of stock/i)).toBeInTheDocument();
  });

  it("displays low stock badge when stock is below 5", () => {
    const lowStockProduct = { ...mockProduct, stock: 3 };
    render(<MockedProductCard product={lowStockProduct} />);
    
    expect(screen.getByText(/only 3 left/i)).toBeInTheDocument();
  });

  it("displays in stock badge when stock is sufficient", () => {
    render(<MockedProductCard product={mockProduct} />);
    
    expect(screen.getByText(/in stock/i)).toBeInTheDocument();
  });
});
