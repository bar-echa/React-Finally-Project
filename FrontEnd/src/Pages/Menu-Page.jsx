
import { useMemo, useState } from "react";
import "../styles/menu.css";

function isAvailable(value) {
  return (
    value === true ||
    value === 1 ||
    value === "1" ||
    value === "true"
  );
}

function MenuPage({
  orders = [],
  setOrders,
  setPage,
  menu = [],
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [message, setMessage] = useState("");

  const categories = [
    "All",
    "Starters",
    "Mains",
    "Desserts",
    "Beverages",
    "Pizza",
    "Burgers",
    "Pasta",
    "Drinks",
    "Appetizers",
  ];

  const cartCount = orders.reduce(
    (total, item) => total + (Number(item.quantity) || 1),
    0
  );

  // Only display available menu items
  const filteredItems = useMemo(() => {
    return menu.filter((item) => {
      const matchesSearch =
        (item.name || "")
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        (item.description || "")
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesCategory =
        category === "All" || item.category === category;

      return (
        isAvailable(item.available) &&
        matchesSearch &&
        matchesCategory
      );
    });
  }, [menu, search, category]);

  // Add available food to cart
  const addItem = (item) => {
    if (!isAvailable(item.available)) {
      setMessage("Sorry, this item is currently unavailable.");
      return;
    }

    if (!setOrders) return;

    setOrders((previousOrders) => {
      const existingItem = previousOrders.find(
        (cartItem) => cartItem.id === item.id
      );

      if (existingItem) {
        return previousOrders.map((cartItem) =>
          cartItem.id === item.id
            ? {
                ...cartItem,
                quantity: (Number(cartItem.quantity) || 1) + 1,
              }
            : cartItem
        );
      }

      return [
        ...previousOrders,
        {
          ...item,
          quantity: 1,
        },
      ];
    });

    setMessage(`${item.name} added to your order!`);

    window.setTimeout(() => {
      setMessage("");
    }, 2500);
  };

  return (
    <div className="menu-page">

      {/* NAVIGATION */}
      <header className="menu-header">
        <div className="menu-logo">
          <span className="logo-icon">🍽️</span>

          <div>
            <h2>Urban Taste</h2>
            <span>Restaurant & Cafe</span>
          </div>
        </div>

        <nav className="menu-navigation">
          <button
            className="nav-link active"
            onClick={() => setPage("menu")}
          >
            Home
          </button>

          <button
            className="nav-link"
            onClick={() => setPage("reservation")}
          >
            Reservations
          </button>

          <button
            className="nav-link"
            onClick={() => setPage("admin")}
          >
            Admin
          </button>

          <button
            className="cart-button"
            onClick={() => setPage("order")}
          >
            🛒 My Order
            <span className="cart-count">{cartCount}</span>
          </button>
        </nav>
      </header>

      {/* HERO */}
      <section className="menu-hero">
        <div className="hero-content">
          <span className="hero-label">
            FRESH FOOD. GREAT MOMENTS.
          </span>

          <h1>
            Delicious Food,
            <br />
            Made With Passion.
          </h1>

          <p>
            Discover fresh ingredients, unforgettable flavours,
            and your new favourite meals.
          </p>

          <button
            className="hero-button"
            onClick={() =>
              document
                .getElementById("restaurant-menu")
                ?.scrollIntoView({ behavior: "smooth" })
            }
          >
            Explore Our Menu
          </button>
        </div>
      </section>

      {/* MESSAGE */}
      {message && (
        <div className="menu-toast">
          ✓ {message}
        </div>
      )}

      {/* MENU */}
      <main className="menu-content" id="restaurant-menu">

        <div className="menu-heading">
          <div>
            <span className="section-label">OUR SELECTION</span>

            <h2>Explore Our Menu</h2>

            <p>
              Freshly prepared favourites, made just for you.
            </p>
          </div>

          <button
            className="view-order-button"
            onClick={() => setPage("order")}
          >
            View Order ({cartCount})
          </button>
        </div>

        {/* SEARCH AND CATEGORIES */}
        <div className="menu-toolbar">
          <input
            type="search"
            placeholder="Search food..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />

          <div className="category-filters">
            {categories.map((item) => (
              <button
                key={item}
                className={
                  category === item
                    ? "category-button selected"
                    : "category-button"
                }
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {/* FOOD CARDS */}
        <div className="food-grid">
          {filteredItems.map((item) => (
            <article className="food-card" key={item.id}>

              {item.image ? (
                <img
                  src={item.image}
                  alt={item.name}
                  className="food-image"
                />
              ) : (
                <div className="food-image-placeholder">
                  {(item.name || "F").charAt(0)}
                </div>
              )}

              <div className="food-card-content">

                <span className="food-category">
                  {item.category}
                </span>

                <h3>{item.name}</h3>

                <p className="food-description">
                  {item.description}
                </p>

                {item.ingredients && (
                  <p className="food-ingredients">
                    {item.ingredients}
                  </p>
                )}

                <div className="food-card-footer">
                  <strong>
                    ${Number(item.price || 0).toFixed(2)}
                  </strong>

                  <button
                    onClick={() => addItem(item)}
                    className="add-food-button"
                  >
                    + Add
                  </button>
                </div>

              </div>
            </article>
          ))}
        </div>

        {/* EMPTY MENU */}
        {filteredItems.length === 0 && (
          <div className="empty-menu">
            <h3>No available items found</h3>

            <p>
              Try another search or category. Please check back
              later for more delicious options.
            </p>

            {(search || category !== "All") && (
              <button
                onClick={() => {
                  setSearch("");
                  setCategory("All");
                }}
              >
                Clear Filters
              </button>
            )}
          </div>
        )}

      </main>

      {/* FOOTER */}
      <footer className="menu-footer">
        <h2>Urban Taste</h2>

        <p>
          Good food. Good people. Great experiences.
        </p>

        <span>
          © {new Date().getFullYear()} Urban Taste.
          All rights reserved.
        </span>
      </footer>

    </div>
  );
}

export default MenuPage;
