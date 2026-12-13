import { Link, useNavigate } from "react-router-dom";
import { ShoppingCart, Trash2, Minus, Plus } from "lucide-react";
import { useStore } from "../context/storecontext";

function Cart() {
  const {
    cart,
    updateQuantity,
    removeFromCart,
    cartTotal,
    clearCart,
    user,
  } = useStore();

  const navigate = useNavigate();

  if (cart.length === 0) {
    return (
      <div className="empty-state">
        <ShoppingCart size={60} />
        <h2>Your cart is empty</h2>
        <p>Add some products to your cart to continue shopping.</p>
        <Link to="/" className="primary-button">
          Continue Shopping
        </Link>
      </div>
    );
  }

  const handleCheckout = () => {
    if (!user) {
      navigate("/login", { state: { from: "/checkout" } });
    } else {
      navigate("/checkout");
    }
  };

  return (
    <div className="container cart-page">
      <h1>Shopping Cart</h1>

      <div className="cart-layout">
        <div className="cart-items">
          {cart.map((item) => (
            <div className="cart-item" key={item._id}>
              <img
                src={item.image || "https://placehold.co/120x120"}
                alt={item.name}
              />

              <div className="cart-item-info">
                <h3>{item.name}</h3>
                <p>₹{Number(item.price).toLocaleString("en-IN")}</p>

                <div className="quantity-control">
                  <button
                    onClick={() =>
                      updateQuantity(item._id, item.quantity - 1)
                    }
                    disabled={item.quantity <= 1}
                  >
                    <Minus size={16} />
                  </button>

                  <span>{item.quantity}</span>

                  <button
                    onClick={() =>
                      updateQuantity(item._id, item.quantity + 1)
                    }
                    disabled={item.quantity >= item.stock}
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>

              <div className="cart-item-actions">
                <strong>
                  ₹
                  {(item.price * item.quantity).toLocaleString("en-IN")}
                </strong>

                <button
                  className="remove-button"
                  onClick={() => removeFromCart(item._id)}
                  title="Remove product"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="cart-summary">
          <h2>Order Summary</h2>

          <div className="summary-row">
            <span>Subtotal</span>
            <strong>₹{cartTotal.toLocaleString("en-IN")}</strong>
          </div>

          <div className="summary-row">
            <span>Shipping</span>
            <strong>Free</strong>
          </div>

          <div className="summary-total">
            <span>Total</span>
            <strong>₹{cartTotal.toLocaleString("en-IN")}</strong>
          </div>

          <button
            className="primary-button checkout-button"
            onClick={handleCheckout}
          >
            Proceed to Checkout
          </button>

          <button
            className="clear-cart-button"
            onClick={clearCart}
          >
            Clear Cart
          </button>

          <Link to="/" className="continue-link">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Cart;