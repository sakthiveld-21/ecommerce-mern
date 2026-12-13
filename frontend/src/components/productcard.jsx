
import { Link } from "react-router-dom";
import { ShoppingCart, ArrowUpRight } from "lucide-react";
import { useStore } from "../context/storecontext";

export default function ProductCard({ product }) {
  const { addToCart } = useStore();

  const imageUrl =
    product.image || "https://placehold.co/600x450?text=Product";

  const inStock = Number(product.stock) > 0;

  return (
    <article className="product-card">

      <Link
        to={`/product/${product._id}`}
        className="product-image"
      >
        <img
          src={imageUrl}
          alt={product.name}
          onError={(event) => {
            event.currentTarget.src =
              "https://placehold.co/600x450?text=Image+Unavailable";
          }}
        />

        {product.featured && (
          <span className="featured-badge">
            Featured
          </span>
        )}

        <span className="view-product">
          <ArrowUpRight size={18} />
        </span>
      </Link>

      <div className="product-info">

        <span className="product-category">
          {product.category || "General"}
        </span>

        <Link to={`/product/${product._id}`}>
          <h3>{product.name}</h3>
        </Link>

        <div className="product-bottom">

          <div className="product-price-area">
            <strong className="product-price">
              ₹{Number(product.price).toLocaleString("en-IN")}
            </strong>

            <p className={inStock ? "stock-text" : "stock-text out-of-stock"}>
              {inStock
                ? `${product.stock} available`
                : "Out of stock"}
            </p>
          </div>

          <button
            className="icon-cart-button"
            onClick={() => addToCart(product)}
            disabled={!inStock}
            aria-label={`Add ${product.name} to cart`}
            title="Add to cart"
          >
            <ShoppingCart size={19} />
          </button>

        </div>
      </div>
    </article>
  );
}
