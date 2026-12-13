
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import api from "../services/api";

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const location = useLocation();
  const orderSuccess = location.state?.orderSuccess;

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await api.get("/orders/myorders");

        setOrders(
          Array.isArray(response.data) ? response.data : []
        );
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load your orders."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const formatPrice = (price) =>
    Number(price || 0).toLocaleString("en-IN");

  const formatDate = (date) =>
    new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });

  if (loading) {
    return <div className="loading">Loading your orders...</div>;
  }

  return (
    <div className="container orders-page">
      <h1>My Orders</h1>
      <p>View and track your shopping orders.</p>

      {orderSuccess && (
        <div className="success-message">
          Your order has been placed successfully!
          Thank you for shopping with ShopEase.
        </div>
      )}

      {error ? (
        <div className="empty-state">
          <h2>Unable to load orders</h2>
          <p>{error}</p>
          <Link to="/" className="primary-button">
            Go Home
          </Link>
        </div>
      ) : orders.length === 0 ? (
        <div className="empty-state">
          <h2>No orders yet</h2>
          <p>Your placed orders will appear here.</p>

          <Link to="/" className="primary-button">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div className="order-card" key={order._id}>
              <div className="order-header">
                <div>
                  <h3>
                    Order #{order._id.slice(-8).toUpperCase()}
                  </h3>
                  <p>Placed on {formatDate(order.createdAt)}</p>
                </div>

                <span
                  className={`order-status ${
                    (order.orderStatus || "Processing").toLowerCase()
                  }`}
                >
                  {order.orderStatus || "Processing"}
                </span>
              </div>

              <div className="order-products">
                {order.items?.map((item, index) => (
                  <div className="order-product" key={index}>
                    <img
                      src={
                        item.image ||
                        "https://placehold.co/80x80"
                      }
                      alt={item.name}
                    />

                    <div>
                      <h4>{item.name}</h4>
                      <p>Quantity: {item.quantity}</p>
                      <p>
                        Unit Price: ₹{formatPrice(item.price)}
                      </p>
                      <strong>
                        Subtotal: ₹
                        {formatPrice(item.price * item.quantity)}
                      </strong>
                    </div>
                  </div>
                ))}
              </div>

              <div className="order-footer">
                <div>
                  <span>Payment Method: </span>
                  <strong>{order.paymentMethod || "COD"}</strong>
                </div>

                <div>
                  <span>Total Amount: </span>
                  <strong>
                    ₹{formatPrice(order.totalAmount)}
                  </strong>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Orders;
