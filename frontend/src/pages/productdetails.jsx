
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ShoppingCart, ArrowLeft, Package } from "lucide-react";
import api from "../services/api";
import { useStore } from "../context/storecontext";

export default function ProductDetails() {
  const { id } = useParams();
  const { addToCart } = useStore();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const getProduct = async () => {
      try {
        const response = await api.get(`/products/${id}`);
        setProduct(response.data);
      } catch {
        setError("Product not found.");
      } finally {
        setLoading(false);
      }
    };

    getProduct();
  }, [id]);

  if (loading) {
    return <div className="loading-message">Loading product...</div>;
  }

  if (error || !product) {
    return (
      <div className="container empty-state">
        <h2>{error || "Product not found."}</h2>
        <Link to="/" className="primary-button">
          <ArrowLeft size={18} /> Back to Shop
        </Link>
      </div>
    );
  }

  return (
    <section className="container detail-section">
      <Link to="/" className="back-link">
        <ArrowLeft size={18} /> Back to products
      </Link>

      <div className="detail-grid">
        <div className="detail-image">
          <img
            src={
              product.image ||
              "https://placehold.co/700x600?text=Product"
            }
            alt={product.name}
          />
        </div>

        <div className="detail-info">
          <span className="section-label">{product.category}</span>

          <h1>{product.name}</h1>

          <h2 className="detail-price">
            ₹{Number(product.price).toLocaleString("en-IN")}
          </h2>

          <p className="detail-description">
            {product.description}
          </p>

          <div className="detail-stock">
            <Package size={19} />
            {product.stock > 0
              ? `${product.stock} items available`
              : "Currently out of stock"}
          </div>

          <button
            className="primary-button detail-add-button"
            disabled={product.stock <= 0}
            onClick={() => addToCart(product)}
          >
            <ShoppingCart size={19} />
            {product.stock > 0 ? "Add to Cart" : "Out of Stock"}
          </button>

          <div className="delivery-note">
            <strong>Shopping with confidence</strong>
            <p>Secure ordering and Cash on Delivery available.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
