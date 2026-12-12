
import { useMemo, useState } from "react";
import "../styles/order.css";
import { createOrder } from "../services/api";
import { translations } from "../services/translations";
import LanguagePicker from "../Components/LanguagePicker";

function OrderPage({
  setPage,
  cart = [],
  setCart,
  setOrders,
  language,
  setLanguage,
}) {
  const [deliveryType, setDeliveryType] = useState("Pickup");
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const text = translations[language].order;
  const sharedText = translations[language];

  // Calculate displayed cart subtotal
  const subtotal = useMemo(
    () =>
      cart.reduce(
        (sum, item) =>
          sum + Number(item.price) * (item.quantity || 1),
        0
      ),
    [cart]
  );

  const tax = subtotal * 0.05;
  const total = subtotal + tax;

  // Update quantity
  const updateQuantity = (id, change) => {
    setCart((previousCart) =>
      previousCart
        .map((item) => {
          if (item.id !== id) return item;

          const newQuantity = (item.quantity || 1) + change;

          return {
            ...item,
            quantity: newQuantity,
          };
        })
        .filter((item) => (item.quantity || 1) > 0)
    );
  };

  // Remove cart item
  const removeItem = (id) => {
    setCart((previousCart) =>
      previousCart.filter((item) => item.id !== id)
    );
  };

  // Submit order to MySQL through backend
  const confirmOrder = async (event) => {
    event.preventDefault();

    setError("");
    setMessage("");

    if (cart.length === 0) {
      setError(text.cartEmptyError);
      return;
    }

    if (!customerName.trim() || !phone.trim()) {
      setError(text.customerRequired);
      return;
    }

    if (deliveryType === "Delivery" && !address.trim()) {
      setError(text.addressRequired);
      return;
    }

    // Ensure every cart item has a valid database ID
    const validItems = cart.every(
      (item) =>
        Number.isInteger(Number(item.id)) &&
        Number(item.id) > 0 &&
        Number.isInteger(Number(item.quantity || 1)) &&
        Number(item.quantity || 1) > 0
    );

    if (!validItems) {
      setError(text.invalidItems);
      return;
    }

    try {
      setSubmitting(true);

      const orderData = {
        customer_name: customerName.trim(),
        phone: phone.trim(),
        order_type: deliveryType,
        address:
          deliveryType === "Delivery" ? address.trim() : null,
        items: cart.map((item) => ({
          menu_item_id: Number(item.id),
          quantity: Number(item.quantity || 1),
        })),
      };

      const response = await createOrder(orderData);

      if (!response.data.success) {
        throw new Error(
          response.data.message || "Order could not be placed."
        );
      }

      const savedOrder = response.data.order;

      // Keep local admin dashboard state compatible for now
      const localOrder = {
        id: savedOrder.id,
        customer: savedOrder.customer_name,
        phone: phone.trim(),
        address:
          deliveryType === "Delivery" ? address.trim() : "",
        items: savedOrder.items
          .map((item) => `${item.item_name} x${item.quantity}`)
          .join(", "),
        type: deliveryType,
        subtotal: Number(savedOrder.subtotal),
        tax: Number(savedOrder.tax),
        total: Number(savedOrder.total),
        status: savedOrder.status,
        createdAt: new Date().toISOString(),
      };

      if (setOrders) {
        setOrders((previousOrders) => [
          localOrder,
          ...previousOrders,
        ]);
      }

      // Clear cart only after successful database save
      setCart([]);
      setCustomerName("");
      setPhone("");
      setAddress("");

      setMessage(
        `${text.saved} #${savedOrder.id}. ${text.orderTotal} $${Number(savedOrder.total).toFixed(2)}`
      );

    } catch (err) {
      console.error("Order submission error:", err);

      setError(
        err.response?.data?.message ||
        err.message ||
        text.submitError
      );

    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="order-page" lang={language}>

      {/* HEADER */}
      <header className="order-header">
        <button
          className="back-button"
          onClick={() => setPage("menu")}
        >
          {text.backToMenu}
        </button>

        <div className="order-logo">🍽️ Urban Taste</div>

        <LanguagePicker
          language={language}
          onChange={setLanguage}
          className="order-language-picker"
        />

        <button
          className="order-admin-button"
          onClick={() => setPage("admin")}
        >
          {sharedText.admin}
        </button>
      </header>

      {/* PAGE CONTENT */}
      <main className="order-container">

        <div className="order-title">
          <span>{text.titleEyebrow}</span>
          <h1>{text.title}</h1>
          <p>{text.description}</p>
        </div>

        {/* SUCCESS */}
        {message && (
          <div className="order-success">
            <h3>{text.confirmed}</h3>
            <p>{message}</p>

            <button onClick={() => setPage("menu")}>
              {text.continueShopping}
            </button>
          </div>
        )}

        {/* ERROR */}
        {error && (
          <div className="order-error">
            {error}
          </div>
        )}

        {!message && (
          <div className="order-layout">

            {/* CART ITEMS */}
            <section className="cart-section">
              <div className="checkout-section-heading">
                <h2>{text.yourItems}</h2>
                <span>{cart.length} {text.differentItems}</span>
              </div>

              {cart.length === 0 ? (
                <div className="empty-cart">
                  <div>🛒</div>
                  <h3>{text.emptyCart}</h3>
                  <p>{text.emptyCartDescription}</p>

                  <button onClick={() => setPage("menu")}>
                    {text.browseMenu}
                  </button>
                </div>
              ) : (
                <div className="cart-items">
                  {cart.map((item) => (
                    <article className="cart-item" key={item.id}>
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="cart-item-image"
                        />
                      ) : (
                        <div className="cart-item-image-placeholder">
                          {item.name.charAt(0)}
                        </div>
                      )}

                      <div className="cart-item-details">
                        <h3>{item.name}</h3>

                        <p>
                          ${Number(item.price).toFixed(2)} {text.each}
                        </p>

                        <div className="quantity-control">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, -1)}
                            aria-label={`${text.decrease} ${item.name}`}
                          >
                            −
                          </button>

                          <span>{item.quantity || 1}</span>

                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, 1)}
                            aria-label={`${text.increase} ${item.name}`}
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <div className="cart-item-actions">
                        <strong>
                          $
                          {(
                            Number(item.price) *
                            (item.quantity || 1)
                          ).toFixed(2)}
                        </strong>

                        <button
                          type="button"
                          className="remove-item"
                          onClick={() => removeItem(item.id)}
                        >
                          {text.remove}
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            {/* CHECKOUT */}
            <aside className="checkout-section">
              <h2>{text.summary}</h2>

              <div className="summary-row">
                <span>{text.subtotal}</span>
                <strong>${subtotal.toFixed(2)}</strong>
              </div>

              <div className="summary-row">
                <span>{text.tax}</span>
                <strong>${tax.toFixed(2)}</strong>
              </div>

              <div className="summary-divider"></div>

              <div className="summary-total">
                <span>{text.total}</span>
                <strong>${total.toFixed(2)}</strong>
              </div>

              <form
                className="checkout-form"
                onSubmit={confirmOrder}
              >
                <h3>{text.customerInformation}</h3>

                <label htmlFor="customerName">
                  {text.fullName}
                </label>

                <input
                  id="customerName"
                  type="text"
                  placeholder={text.namePlaceholder}
                  value={customerName}
                  onChange={(event) =>
                    setCustomerName(event.target.value)
                  }
                  required
                />

                <label htmlFor="customerPhone">
                  {text.phone}
                </label>

                <input
                  id="customerPhone"
                  type="tel"
                  placeholder={text.phonePlaceholder}
                  value={phone}
                  onChange={(event) =>
                    setPhone(event.target.value)
                  }
                  required
                />

                <h3>{text.orderType}</h3>

                <div className="delivery-options">
                  <button
                    type="button"
                    className={
                      deliveryType === "Pickup"
                        ? "delivery-option selected"
                        : "delivery-option"
                    }
                    onClick={() => setDeliveryType("Pickup")}
                  >
                    🛍️ {text.pickup}
                  </button>

                  <button
                    type="button"
                    className={
                      deliveryType === "Delivery"
                        ? "delivery-option selected"
                        : "delivery-option"
                    }
                    onClick={() => setDeliveryType("Delivery")}
                  >
                    🚗 {text.delivery}
                  </button>
                </div>

                {deliveryType === "Delivery" && (
                  <>
                    <label htmlFor="deliveryAddress">
                      {text.deliveryAddress}
                    </label>

                    <textarea
                      id="deliveryAddress"
                      placeholder={text.addressPlaceholder}
                      value={address}
                      onChange={(event) =>
                        setAddress(event.target.value)
                      }
                      required
                    />
                  </>
                )}

                <button
                  type="submit"
                  className="place-order-button"
                  disabled={cart.length === 0 || submitting}
                >
                  {submitting
                    ? text.placingOrder
                    : `${text.placeOrder} · $${total.toFixed(2)}`}
                </button>

                <p className="checkout-note">
                  {text.checkoutNote}
                </p>
              </form>
            </aside>

          </div>
        )}
      </main>

      <footer className="order-footer">
        © {new Date().getFullYear()} Urban Taste
      </footer>
    </div>
  );
}

export default OrderPage;
