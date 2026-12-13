
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";

import api from "../services/api";

const StoreContext = createContext();

export const StoreProvider = ({ children }) => {
  const [products, setProducts] = useState([]);

  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("cart")) || [];
    } catch {
      return [];
    }
  });

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || null;
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  const fetchProducts = async (params = {}) => {
    setLoading(true);

    try {
      const response = await api.get("/products", { params });
      setProducts(response.data);
      return response.data;
    } catch (error) {
      console.error("Product loading failed:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const addToCart = (product) => {
    if (product.stock <= 0) {
      alert("This product is out of stock.");
      return;
    }

    setCart((currentCart) => {
      const existing = currentCart.find(
        (item) => item._id === product._id
      );

      if (existing) {
        if (existing.quantity >= product.stock) {
          alert("Maximum available stock reached.");
          return currentCart;
        }

        return currentCart.map((item) =>
          item._id === product._id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...currentCart, { ...product, quantity: 1 }];
    });
  };

  const updateQuantity = (productId, quantity) => {
    const item = cart.find(
      (product) => product._id === productId
    );

    if (!item) return;

    const safeQuantity = Math.max(
      1,
      Math.min(Number(quantity), item.stock)
    );

    setCart((currentCart) =>
      currentCart.map((product) =>
        product._id === productId
          ? { ...product, quantity: safeQuantity }
          : product
      )
    );
  };

  const removeFromCart = (productId) => {
    setCart((currentCart) =>
      currentCart.filter((item) => item._id !== productId)
    );
  };

  const clearCart = () => setCart([]);

  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const cartTotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  // Save login information
  const login = (tokenOrData, userData) => {
    const token =
      typeof tokenOrData === "string"
        ? tokenOrData
        : tokenOrData?.token;

    const loggedInUser =
      typeof tokenOrData === "string"
        ? userData
        : tokenOrData?.user;

    if (!token || !loggedInUser) {
      throw new Error("Login information is missing.");
    }

    localStorage.setItem("token", token);
    localStorage.setItem(
      "user",
      JSON.stringify(loggedInUser)
    );

    setUser(loggedInUser);
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  const value = useMemo(
    () => ({
      products,
      cart,
      user,
      loading,
      cartCount,
      cartTotal,
      fetchProducts,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      login,
      logout
    }),
    [products, cart, user, loading, cartCount, cartTotal]
  );

  return (
    <StoreContext.Provider value={value}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => useContext(StoreContext);
