
import { useEffect, useState } from "react";
import api from "../services/api";

const emptyProduct = {
  name: "",
  description: "",
  price: "",
  image: "",
  category: "",
  stock: "",
  featured: false,
};

function Admin() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalCustomers: 0,
    totalOrders: 0,
    pendingOrders: 0,
    totalRevenue: 0,
    recentOrders: [],
  });

  const [form, setForm] = useState(emptyProduct);
  const [selectedImage, setSelectedImage] = useState(null);
  const [previewImage, setPreviewImage] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [activeTab, setActiveTab] = useState("products");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchData = async () => {
    setLoading(true);

    try {
      const [productResponse, orderResponse, statsResponse] =
        await Promise.all([
          api.get("/products"),
          api.get("/orders"),
          api.get("/orders/stats"),
        ]);

      setProducts(productResponse.data);
      setOrders(orderResponse.data);
      setStats(statsResponse.data);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load admin data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select an image file.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be smaller than 5 MB.");
      e.target.value = "";
      return;
    }

    setSelectedImage(file);
    setPreviewImage(URL.createObjectURL(file));
    setError("");
  };

  const resetForm = () => {
    setForm(emptyProduct);
    setSelectedImage(null);
    setPreviewImage("");
    setEditingId(null);
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      const productData = new FormData();

      productData.append("name", form.name);
      productData.append("description", form.description);
      productData.append("price", Number(form.price));
      productData.append("category", form.category);
      productData.append("stock", Number(form.stock));
      productData.append("featured", String(form.featured));

      if (selectedImage) {
        productData.append("image", selectedImage);
      } else if (form.image) {
        productData.append("image", form.image);
      }

      if (editingId) {
        await api.put(`/products/${editingId}`, productData);
        setMessage("Product updated successfully.");
      } else {
        await api.post("/products", productData);
        setMessage("Product added successfully.");
      }

      resetForm();
      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save product."
      );
    }
  };

  const handleEdit = (product) => {
    setForm({
      name: product.name || "",
      description: product.description || "",
      price: product.price || "",
      image: product.image || "",
      category: product.category || "",
      stock: product.stock ?? "",
      featured: product.featured || false,
    });

    setSelectedImage(null);
    setPreviewImage(product.image || "");
    setEditingId(product._id);
    setMessage("");
    setError("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/products/${id}`);
      setMessage("Product deleted successfully.");
      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete product."
      );
    }
  };

  const handleStatusChange = async (orderId, orderStatus) => {
    try {
      await api.put(`/orders/${orderId}/status`, { orderStatus });
      setMessage("Order status updated successfully.");
      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update order."
      );
    }
  };

  if (loading) {
    return <div className="loading">Loading admin dashboard...</div>;
  }

  return (
    <div className="container admin-page">
      <h1>Admin Dashboard</h1>

      {message && <div className="success-message">{message}</div>}
      {error && <div className="error-message">{error}</div>}

      <h2>Business Overview</h2>

      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <h3>Total Revenue</h3>
          <p>₹{Number(stats.totalRevenue).toLocaleString("en-IN")}</p>
        </div>

        <div className="admin-stat-card">
          <h3>Total Orders</h3>
          <p>{stats.totalOrders}</p>
        </div>

        <div className="admin-stat-card">
          <h3>Total Products</h3>
          <p>{stats.totalProducts}</p>
        </div>

        <div className="admin-stat-card">
          <h3>Total Customers</h3>
          <p>{stats.totalCustomers}</p>
        </div>

        <div className="admin-stat-card">
          <h3>Pending Orders</h3>
          <p>{stats.pendingOrders}</p>
        </div>
      </div>

      <h2>Recent Orders</h2>

      <div className="admin-orders">
        {stats.recentOrders.length === 0 ? (
          <p>No recent orders yet.</p>
        ) : (
          stats.recentOrders.map((order) => (
            <div className="order-card" key={order._id}>
              <h3>
                Order #{order._id.slice(-8).toUpperCase()}
              </h3>

              <p>
                Customer: {order.user?.name || "Customer"}
              </p>

              <p>
                Total: ₹
                {Number(order.totalAmount).toLocaleString("en-IN")}
              </p>

              <p>Status: {order.orderStatus}</p>
            </div>
          ))
        )}
      </div>

      <div className="admin-tabs">
        <button
          className={activeTab === "products" ? "active" : ""}
          onClick={() => setActiveTab("products")}
        >
          Manage Products
        </button>

        <button
          className={activeTab === "orders" ? "active" : ""}
          onClick={() => setActiveTab("orders")}
        >
          Manage Orders
        </button>
      </div>

      {activeTab === "products" && (
        <>
          <form className="admin-form" onSubmit={handleProductSubmit}>
            <h2>{editingId ? "Edit Product" : "Add New Product"}</h2>

            <div className="form-group">
              <label>Product Name</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Price (₹)</label>
                <input
                  type="number"
                  name="price"
                  min="0"
                  value={form.price}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Stock</label>
                <input
                  type="number"
                  name="stock"
                  min="0"
                  value={form.stock}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Category</label>
              <input
                name="category"
                value={form.category}
                onChange={handleChange}
                placeholder="Example: Electronics"
                required
              />
            </div>

            <div className="form-group">
              <label>Upload Product Image</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
              />
              <small>Choose an image smaller than 5 MB.</small>
            </div>

            {previewImage && (
              <div className="form-group">
                <label>Image Preview</label>
                <img
                  src={previewImage}
                  alt="Product preview"
                  style={{
                    width: "180px",
                    height: "180px",
                    objectFit: "contain",
                    borderRadius: "10px",
                    border: "1px solid #ddd",
                    padding: "8px",
                  }}
                />
              </div>
            )}

            <label className="checkbox-label">
              <input
                type="checkbox"
                name="featured"
                checked={form.featured}
                onChange={handleChange}
              />
              Featured Product
            </label>

            <div className="admin-form-actions">
              <button type="submit" className="primary-button">
                {editingId ? "Update Product" : "Add Product"}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="secondary-button"
                  onClick={resetForm}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <h2>All Products ({products.length})</h2>

          <div className="admin-product-list">
            {products.map((product) => (
              <div className="admin-product" key={product._id}>
                <img
                  src={product.image || "https://placehold.co/100x100"}
                  alt={product.name}
                />

                <div className="admin-product-info">
                  <h3>{product.name}</h3>
                  <p>₹{Number(product.price).toLocaleString("en-IN")}</p>
                  <p>Stock: {product.stock}</p>
                </div>

                <div className="admin-product-actions">
                  <button
                    className="secondary-button"
                    onClick={() => handleEdit(product)}
                  >
                    Edit
                  </button>

                  <button
                    className="danger-button"
                    onClick={() => handleDelete(product._id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {activeTab === "orders" && (
        <>
          <h2>Customer Orders ({orders.length})</h2>

          <div className="admin-orders">
            {orders.length === 0 ? (
              <p>No customer orders found.</p>
            ) : (
              orders.map((order) => (
                <div className="order-card" key={order._id}>
                  <h3>
                    Order #{order._id.slice(-8).toUpperCase()}
                  </h3>

                  <p>Customer: {order.user?.name || "Customer"}</p>
                  <p>Email: {order.user?.email || "Not available"}</p>

                  <p>
                    Total: ₹
                    {Number(order.totalAmount).toLocaleString("en-IN")}
                  </p>

                  <p>Payment: {order.paymentMethod}</p>

                  <label>Order Status</label>

                  <select
                    value={order.orderStatus}
                    onChange={(e) =>
                      handleStatusChange(order._id, e.target.value)
                    }
                  >
                    <option value="Processing">Processing</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default Admin;
