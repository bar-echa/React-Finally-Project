
import { useMemo, useState } from "react";
import "../styles/menu.css";
import { createFeedback } from "../services/api";
import { translations } from "../services/translations";
import LanguagePicker from "../Components/LanguagePicker";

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
  language,
  setLanguage,
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [message, setMessage] = useState("");
  const [feedback, setFeedback] = useState("");
  const [feedbackState, setFeedbackState] = useState("idle");
  const text = translations[language];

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

  const filteredItems = useMemo(() => {
    return menu.filter((item) => {
      const query = search.toLowerCase();

      const matchesSearch =
        (item.name || "").toLowerCase().includes(query) ||
        (item.description || "").toLowerCase().includes(query);

      const matchesCategory =
        category === "All" || item.category === category;

      return (
        isAvailable(item.available) &&
        matchesSearch &&
        matchesCategory
      );
    });
  }, [menu, search, category]);

  const addItem = (item) => {
    if (!isAvailable(item.available)) {
      setMessage(text.unavailable);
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

    setMessage(`${item.name} ${text.addedToBasket}`);

    window.setTimeout(() => {
      setMessage("");
    }, 2500);
  };

  const handleFeedbackSubmit = async (event) => {
    event.preventDefault();
    const comment = feedback.trim();

    if (comment.length < 10) {
      setFeedbackState("tooShort");
      return;
    }

    setFeedbackState("submitting");

    try {
      await createFeedback({ comment, language });
      setFeedback("");
      setFeedbackState("success");
    } catch (error) {
      console.error("Feedback submission error:", error);
      setFeedbackState("error");
    }
  };

  return (
    <div className="menu-page" lang={language}>

      {/* HEADER */}
      <header className="menu-header">

        <div className="menu-logo">
          <span className="logo-icon">U.</span>

          <div>
            <h2>urban<span>taste</span></h2>
            <p>{text.diningExperience}</p>
          </div>
        </div>

        <nav className="menu-navigation">

          <LanguagePicker language={language} onChange={setLanguage} />

          <button
            className="nav-link active"
            onClick={() => setPage("menu")}
          >
            {text.discover}
          </button>

          <button
            className="nav-link"
            onClick={() => setPage("reservation")}
          >
            {text.reservations}
          </button>

          <button
            className="nav-link"
            onClick={() => setPage("admin")}
          >
            {text.admin}
          </button>

          <button
            className="cart-button"
            onClick={() => setPage("order")}
          >
            {text.basket}
            <span className="cart-count">{cartCount}</span>
          </button>

        </nav>
      </header>

      {/* HERO */}
      <section className="menu-hero">

        <div className="hero-content">

          <span className="hero-label">
            {text.heroLabel}
          </span>

          <h1>
            {text.heroTitle[0]}
            <br />
            <span>{text.heroTitle[1]}</span>
            <br />
            {text.heroTitle[2]}
          </h1>

          <p>
            {text.heroDescription}
          </p>

          <button
            className="hero-button"
            onClick={() =>
              document
                .getElementById("restaurant-menu")
                ?.scrollIntoView({ behavior: "smooth" })
            }
          >
            {text.explore} <span>↗</span>
          </button>

          <div className="hero-note">
            <span className="hero-dot"></span>
            {text.freshlyPrepared}
          </div>

        </div>

        <div className="hero-image-area">
          <div className="hero-image">
            <img
              src="https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1200&q=85"
              alt="Fresh restaurant food"
            />
          </div>

          <div className="hero-image-label">
            <span>01 / 03</span>
            <strong>{text.madeEnjoyed}</strong>
          </div>

          <div className="hero-stamp">
            <span>URBAN</span>
            <strong>TASTE</strong>
            <small>EST. WITH PASSION</small>
          </div>
        </div>

      </section>

      {/* MESSAGE */}
      {message && (
        <div className="menu-toast">
          ✓ {message}
        </div>
      )}

      {/* INTRO STRIP */}
      <section className="menu-intro-strip">
        <span>{text.intro[0]}</span>
        <span>✳</span>
        <span>{text.intro[1]}</span>
        <span>✳</span>
        <span>{text.intro[2]}</span>
        <span>✳</span>
        <span>{text.intro[3]}</span>
      </section>

      {/* MENU */}
      <main className="menu-content" id="restaurant-menu">

        <div className="menu-heading">

          <div>
            <span className="section-label">
              {text.collection}
            </span>

            <h2>
              {text.findFavourite[0]}
              <br />
              <span>{text.findFavourite[1]}</span>
            </h2>

            <p>
              {text.menuDescription}
            </p>
          </div>

          <button
            className="view-order-button"
            onClick={() => setPage("order")}
          >
            {text.viewBasket} <span>↗</span>
            <strong>{cartCount}</strong>
          </button>

        </div>

        {/* SEARCH */}
        <div className="menu-toolbar">

          <div className="search-wrapper">
            <span>⌕</span>

            <input
              type="search"
              placeholder={text.searchPlaceholder}
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />
          </div>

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
                {text.categories[item] || item}
              </button>
            ))}

          </div>
        </div>

        {/* FOOD COUNT */}
        <div className="food-grid-heading">
          <span>{text.ourMenu}</span>
          <span>{filteredItems.length} {text.dishesAvailable}</span>
        </div>

        {/* FOOD CARDS */}
        <div className="food-grid">

          {filteredItems.map((item, index) => (
            <article
              className="food-card"
              key={item.id}
            >

              <div className="food-image-container">

                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.name}
                    className="food-image"
                  />
                ) : (
                  <div className="food-image-placeholder">
                    {(item.name || "U").charAt(0)}
                  </div>
                )}

                <span className="food-number">
                  {String(index + 1).padStart(2, "0")}
                </span>

              </div>

              <div className="food-card-content">

                <div className="food-card-top">
                  <span className="food-category">
                    {item.category}
                  </span>

                  <span className="food-price">
                    ${Number(item.price || 0).toFixed(2)}
                  </span>
                </div>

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

                  <span>{text.preparedFresh}</span>

                  <button
                    onClick={() => addItem(item)}
                    className="add-food-button"
                  >
                    {text.addToBasket} <span>+</span>
                  </button>

                </div>

              </div>
            </article>
          ))}

        </div>

        {/* EMPTY MENU */}
        {filteredItems.length === 0 && (
          <div className="empty-menu">

            <span>✳</span>

            <h3>{text.emptyTitle}</h3>

            <p>
              {text.emptyDescription}
            </p>

            {(search || category !== "All") && (
              <button
                onClick={() => {
                  setSearch("");
                  setCategory("All");
                }}
              >
                {text.resetFilters} ↗
              </button>
            )}

          </div>
        )}

      </main>

      <section className="feedback-section" aria-labelledby="feedback-title">
        <div className="feedback-content">
          <span className="section-label">{text.feedbackEyebrow}</span>
          <h2 id="feedback-title">{text.feedbackTitle}</h2>
          <p>{text.feedbackDescription}</p>
          <form onSubmit={handleFeedbackSubmit}>
            <label className="sr-only" htmlFor="customer-feedback">
              {text.feedbackPlaceholder}
            </label>
            <textarea
              id="customer-feedback"
              value={feedback}
              maxLength={1000}
              placeholder={text.feedbackPlaceholder}
              onChange={(event) => {
                setFeedback(event.target.value);
                if (feedbackState !== "submitting") setFeedbackState("idle");
              }}
              required
            />
            <div className="feedback-form-footer">
              <span>{feedback.length}/1000</span>
              <button
                className="feedback-submit-button"
                type="submit"
                disabled={feedbackState === "submitting"}
              >
                {feedbackState === "submitting"
                  ? text.submittingFeedback
                  : text.submitFeedback}
              </button>
            </div>
          </form>
          {feedbackState === "success" && (
            <p className="feedback-message success" role="status">
              {text.feedbackThanks}
            </p>
          )}
          {feedbackState === "tooShort" && (
            <p className="feedback-message error" role="alert">
              {text.feedbackTooShort}
            </p>
          )}
          {feedbackState === "error" && (
            <p className="feedback-message error" role="alert">
              {text.feedbackError}
            </p>
          )}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="menu-footer">

        <div className="footer-main">

          <div className="footer-brand">
            <h2>urban<span>taste.</span></h2>

            <p>
              {text.footerDescription}
            </p>
          </div>

          <div className="footer-description">
            <span>{text.philosophy}</span>

            <h3>
              {text.footerTagline[0]}
              <br />
              {text.footerTagline[1]}
            </h3>
          </div>

        </div>

        <div className="footer-bottom">

          <span>
            © {new Date().getFullYear()} Urban Taste.
            {text.copyright}
          </span>

          <span>{text.madeForFood}</span>

        </div>

      </footer>

    </div>
  );
}

export default MenuPage;
