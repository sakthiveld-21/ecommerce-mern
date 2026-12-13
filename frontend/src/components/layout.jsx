
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";

import {
  ShoppingCart,
  User,
  LogOut,
  Package,
  Menu,
  X,
  Store
} from "lucide-react";

import { useState } from "react";
import { useStore } from "../context/storecontext";

export default function Layout() {
  const { user, logout, cartCount } = useStore();

  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate("/");
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <header className="navbar">
        <div className="navbar-inner">

          <Link to="/" className="logo" onClick={closeMenu}>
            <Store size={25} />
            Shop<span>Ease</span>
          </Link>

          <button
            className="mobile-menu"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation menu"
          >
            {menuOpen ? <X size={25} /> : <Menu size={25} />}
          </button>

          <nav className={menuOpen ? "nav-links open" : "nav-links"}>

            <NavLink to="/" onClick={closeMenu}>
              Home
            </NavLink>

            <NavLink
              to="/cart"
              onClick={closeMenu}
              className="cart-link"
            >
              <ShoppingCart size={18} />
              Cart
              <span className="cart-count">{cartCount}</span>
            </NavLink>

            {user ? (
              <>
                <NavLink to="/profile" onClick={closeMenu}>
                  <User size={18} />
                  My Profile
                </NavLink>

                <NavLink to="/orders" onClick={closeMenu}>
                  <Package size={18} />
                  My Orders
                </NavLink>

                {user.role === "admin" && (
                  <NavLink to="/admin" onClick={closeMenu}>
                    Admin Dashboard
                  </NavLink>
                )}

                <span className="welcome-user">
                  <User size={17} />
                  {user.name}
                </span>

                <button
                  className="nav-logout"
                  onClick={handleLogout}
                >
                  <LogOut size={17} />
                  Logout
                </button>
              </>
            ) : (
              <NavLink
                to="/login"
                className="login-link"
                onClick={closeMenu}
              >
                Login / Register
              </NavLink>
            )}

          </nav>
        </div>
      </header>

      <main className="main-content">
        <Outlet />
      </main>

      <footer className="footer">
        <div className="container footer-content">

          <div>
            <Link to="/" className="footer-logo">
              ShopEase
            </Link>
            <p>Your everyday shopping destination.</p>
          </div>

          <div className="footer-links">
            <Link to="/">Home</Link>
            <Link to="/cart">Shopping Cart</Link>

            {user && (
              <>
                <Link to="/profile">My Profile</Link>
                <Link to="/orders">My Orders</Link>
              </>
            )}
          </div>

          <p className="copyright">
            © {new Date().getFullYear()} ShopEase. All rights reserved.
          </p>

        </div>
      </footer>
    </>
  );
}
  