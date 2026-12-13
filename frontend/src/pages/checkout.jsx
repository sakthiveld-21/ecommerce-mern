
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../services/api";
import { useStore } from "../context/storecontext";

function Checkout() {
  const { cart, cartTotal, clearCart } = useStore();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    postalCode: ""
  });

  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const shippingFee = 0;
  const finalTotal = cartTotal + shippingFee;

  const formatPrice = (price) =>
    Number(price || 0).toLocaleString("en-IN");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (cart.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    if (!/^[0-9]{10}$/.test(form.phone.trim())) {
      setError("Enter a valid 10-digit phone number.");
      return;
    }

    if (!/^[0-9]{6}$/.test(form.postalCode.trim())) {
      setError("Enter a valid 6-digit postal code.");
      return;
    }

    if (paymentMethod !== "COD") {
      setError("Online payment is not available yet. Please select COD.");
      return;
    }

    setLoading(true);

    try {
      const orderData = {
        items: cart.map((item) => ({
          product: item._id,
          quantity: item.quantity
        })),
        shippingAddress: form,
        paymentMethod
      };

      await api.post("/orders", orderData);

      clearCart();

      navigate("/orders", {
        state: {
          orderSuccess: true
        }
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to place your order. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="empty-state">
        <h2>Your cart is empty</h2>
        <p>Add products before proceeding to checkout.</p>

        <Link to="/" className="primary-button">
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="container checkout-page">
      <h1>Secure Checkout</h1>
      <p>Complete your delivery information and place your order.</p>

      <div className="checkout-layout">

        <form className="checkout-form" onSubmit={handleSubmit}>
          <h2>Shipping Information</h2>

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              name="fullName"
              value={form.fullName}
              onChange={handleChange}
              placeholder="Enter your full name"
              maxLength={80}
              required
            />
          </div>

          <div className="form-group">
            <label>Phone Number</label>
            <input
              type="tel"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              placeholder="10-digit mobile number"
              maxLength={10}
              inputMode="numeric"
              required
            />
          </div>

          <div className="form-group">
            <label>Address</label>
            <textarea
              name="address"
              value={form.address}
              onChange={handleChange}
              placeholder="House number, street, area"
              maxLength={300}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>City</label>
              <input
                type="text"
                name="city"
                value={form.city}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>State</label>
              <input
                type="text"
                name="state"
                value={form.state}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Postal Code</label>
            <input
              type="text"
              name="postalCode"
              value={form.postalCode}
              onChange={handleChange}
              placeholder="6-digit PIN code"
              maxLength={6}
              inputMode="numeric"
              required
            />
          </div>

          <h2>Payment Method</h2>

          <label className="payment-option">
            <input
              type="radio"
              name="paymentMethod"
              value="COD"
              checked={paymentMethod === "COD"}
              onChange={(e) => setPaymentMethod(e.target.value)}
            />
            <span>
              <strong>Cash on Delivery</strong>
              <small>Pay when your order arrives.</small>
            </span>
          </label>

          <label className="payment-option">
            <input
              type="radio"
              name="paymentMethod"
              value="ONLINE"
              checked={paymentMethod === "ONLINE"}
              onChange={(e) => setPaymentMethod(e.target.value)}
            />
            <span>
              <strong>Online Payment</strong>
              <small>Coming soon — not available yet.</small>
            </span>
          </label>

          <button
            type="submit"
            className="primary-button checkout-button"
            disabled={loading}
          >
            {loading ? "Placing Order..." : "Place Order"}
          </button>
        </form>

        <div className="cart-summary">
          <h2>Order Summary</h2>

          {cart.map((item) => (
            <div className="summary-row" key={item._id}>
              <span>
                {item.name} × {item.quantity}
              </span>

              <strong>
                ₹{formatPrice(item.price * item.quantity)}
              </strong>
            </div>
          ))}

          <div className="summary-row">
            <span>Subtotal</span>
            <strong>₹{formatPrice(cartTotal)}</strong>
          </div>

          <div className="summary-row">
            <span>Shipping</span>
            <strong>Free</strong>
          </div>

          <div className="summary-total">
            <span>Total Amount</span>
            <strong>₹{formatPrice(finalTotal)}</strong>
          </div>

          <p className="checkout-note">
            Your order will be processed after confirmation.
          </p>
        </div>

      </div>
    </div>
  );
}

export default Checkout;
