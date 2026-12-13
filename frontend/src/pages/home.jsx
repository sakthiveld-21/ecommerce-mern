
import { useEffect, useState } from "react";
import {
  Search,
  ShoppingBag,
  ArrowRight,
  Sparkles,
  Truck,
  ShieldCheck,
  Headphones,
  Star,
  Zap,
  SlidersHorizontal
} from "lucide-react";

import { useStore } from "../context/storecontext";
import ProductCard from "../components/productcard";

export default function Home() {
  const { products, fetchProducts, loading } = useStore();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("newest");
  const [error, setError] = useState("");

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async (filters = {}) => {
    try {
      setError("");
      await fetchProducts(filters);
    } catch {
      setError("Unable to load products. Please try again.");
    }
  };

  const handleSearch = (event) => {
    event.preventDefault();
    loadProducts({ search, category, sort });
  };

  const handleCategory = (value) => {
    setCategory(value);
    loadProducts({ search, category: value, sort });
  };

  const handleSort = (value) => {
    setSort(value);
    loadProducts({ search, category, sort: value });
  };

  const categories = [
    ...new Set(
      products.map((item) => item.category).filter(Boolean)
    )
  ];

  return (
    <main className="home-page">

      {/* PREMIUM 3D HERO */}

      <section className="premium-hero">
        <div className="hero-glow hero-glow-one"></div>
        <div className="hero-glow hero-glow-two"></div>

        <div className="hero-inner container">

          <div className="hero-content">

            <div className="hero-label">
              <Sparkles size={15} />
              <span>THE FUTURE OF SHOPPING</span>
            </div>

            <h1>
              Shopping Made
              <br />
              <span>Extraordinary.</span>
            </h1>

            <p>
              Discover amazing products, explore new styles,
              and experience a smarter way to shop.
              Everything you love, all in one place.
            </p>

            <div className="hero-actions">
              <a href="#products" className="hero-shop-button">
                Explore Collection
                <ArrowRight size={19} />
              </a>

              <div className="hero-trust">
                <ShieldCheck size={19} />
                <span>Easy & Secure Shopping</span>
              </div>
            </div>

            <div className="hero-mini-stats">
              <div>
                <strong>01</strong>
                <span>Discover</span>
              </div>

              <div>
                <strong>02</strong>
                <span>Choose</span>
              </div>

              <div>
                <strong>03</strong>
                <span>Enjoy</span>
              </div>
            </div>

          </div>

          {/* 3D SHOPPING VISUAL */}

          <div className="hero-visual">

            <div className="hero-orbit orbit-one"></div>
            <div className="hero-orbit orbit-two"></div>

            <div className="hero-3d-platform">
              <div className="platform-top"></div>
              <div className="platform-side"></div>
            </div>

            <div className="hero-shopping-object">
              <div className="shopping-object-glow"></div>
              <ShoppingBag size={115} strokeWidth={1.1} />
              <div className="object-sparkle">
                <Sparkles size={28} />
              </div>
            </div>

            <div className="floating-card floating-card-top">
              <div className="floating-icon">
                <Zap size={20} />
              </div>
              <div>
                <strong>Smart Shopping</strong>
                <span>Discover more</span>
              </div>
            </div>

            <div className="floating-card floating-card-bottom">
              <div className="floating-stars">
                <Star size={15} fill="currentColor" />
                <Star size={15} fill="currentColor" />
                <Star size={15} fill="currentColor" />
                <Star size={15} fill="currentColor" />
                <Star size={15} fill="currentColor" />
              </div>
              <strong>A better way to shop</strong>
              <span>Welcome to ShopEase</span>
            </div>

          </div>

        </div>
      </section>

      {/* BENEFITS */}

      <section className="benefits-section container">

        <div className="benefit-item">
          <div className="benefit-icon">
            <Truck size={23} />
          </div>
          <div>
            <h3>Easy Shopping</h3>
            <p>Simple ordering experience</p>
          </div>
        </div>

        <div className="benefit-item">
          <div className="benefit-icon">
            <ShieldCheck size={23} />
          </div>
          <div>
            <h3>Secure Orders</h3>
            <p>Your shopping matters</p>
          </div>
        </div>

        <div className="benefit-item">
          <div className="benefit-icon">
            <Headphones size={23} />
          </div>
          <div>
            <h3>Customer Care</h3>
            <p>We're here to help</p>
          </div>
        </div>

      </section>

      {/* PRODUCT COLLECTION */}

      <section className="collection-section container" id="products">

        <div className="collection-heading">

          <div>
            <span className="collection-eyebrow">
              <Sparkles size={15} />
              CURATED FOR YOU
            </span>

            <h2>
              Explore Our
              <span> Collection.</span>
            </h2>

            <p>
              Find your next favourite product from our collection.
            </p>
          </div>

          <div className="collection-count">
            <ShoppingBag size={20} />
            <span>{products.length} Products</span>
          </div>

        </div>

        {/* CATEGORY FILTERS */}

        <div className="category-chips">

          <button
            type="button"
            className={category === "All" ? "category-chip active" : "category-chip"}
            onClick={() => handleCategory("All")}
          >
            All Products
          </button>

          {categories.map((item) => (
            <button
              type="button"
              key={item}
              className={
                category === item
                  ? "category-chip active"
                  : "category-chip"
              }
              onClick={() => handleCategory(item)}
            >
              {item}
            </button>
          ))}

        </div>

        {/* SEARCH AND SORT */}

        <form className="premium-filters" onSubmit={handleSearch}>

          <div className="premium-search">
            <Search size={20} />

            <input
              type="text"
              placeholder="Search for your favourite products..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

          </div>

          <div className="premium-sort">
            <SlidersHorizontal size={18} />

            <select
              value={sort}
              onChange={(event) => handleSort(event.target.value)}
            >
              <option value="newest">Newest First</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>

          <button type="submit" className="premium-search-button">
            Search
          </button>

        </form>

        {error && (
          <div className="error-message">{error}</div>
        )}

        {/* PRODUCTS */}

        {loading ? (
          <div className="loading">
            Discovering products...
          </div>
        ) : products.length === 0 ? (
          <div className="premium-empty-state">
            <div className="empty-shopping-icon">
              <ShoppingBag size={42} />
            </div>

            <h3>No products found</h3>
            <p>Try another search or explore a different category.</p>

            <button
              className="premium-search-button"
              onClick={() => {
                setSearch("");
                setCategory("All");
                setSort("newest");
                loadProducts();
              }}
            >
              View All Products
            </button>
          </div>
        ) : (
          <div className="product-grid">
            {products.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
              />
            ))}
          </div>
        )}

      </section>

    </main>
  );
}
