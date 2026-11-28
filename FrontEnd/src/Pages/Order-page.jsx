
import { useMemo, useState } from "react";
import "../styles/order.css";
import { createOrder } from "../services/api";

function OrderPage({
  setPage,
  cart = [],
  setCart,
  orders = [],
  setOrders,
}) {
  const [deliveryType, setDeliveryType] = useState("Pickup");
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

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
      setError("Your cart is empty.");
      return;
    }

    if (!customerName.trim() || !phone.trim()) {
      setError("Please enter your name and phone number.");
      return;
    }

    if (deliveryType === "Delivery" && !address.trim()) {
      setError("Please enter your delivery address.");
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
      setError("One or more cart items have invalid IDs or quantities.");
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
        `Your order has been saved successfully! Order ID: #${savedOrder.id}. Total: $${Number(savedOrder.total).toFixed(2)}`
      );

    } catch (err) {
      console.error("Order submission error:", err);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to place your order. Please try again."
      );

    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="order-page">

      {/* HEADER */}
      <header className="order-header">
        <button
          className="back-button"
          onClick={() => setPage("menu")}
        >
          ← Back to Menu
        </button>

        <div className="order-logo">
          🍽️ Urban Taste
        </div>

        <button
          className="order-admin-button"
          onClick={() => setPage("admin")}
        >
          Admin
        </button>
      </header>

      {/* PAGE CONTENT */}
      <main className="order-container">

        <div className="order-title">
          <span>YOUR ORDER</span>
          <h1>Shopping Cart & Checkout</h1>
          <p>Review your items before placing your order.</p>
        </div>

        {/* SUCCESS */}
        {message && (
          <div className="order-success">
            <h3>✓ Order Confirmed!</h3>
            <p>{message}</p>

            <button onClick={() => setPage("menu")}>
              Continue Shopping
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
                <h2>Your Items</h2>
                <span>{cart.length} different items</span>
              </div>

              {cart.length === 0 ? (
                <div className="empty-cart">
                  <div>🛒</div>
                  <h3>Your cart is empty</h3>
                  <p>Add something delicious from our menu.</p>

                  <button onClick={() => setPage("menu")}>
                    Browse Menu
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
                          ${Number(item.price).toFixed(2)} each
                        </p>

                        <div className="quantity-control">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, -1)}
                            aria-label={`Decrease ${item.name} quantity`}
                          >
                            −
                          </button>

                          <span>{item.quantity || 1}</span>

                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, 1)}
                            aria-label={`Increase ${item.name} quantity`}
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
                          Remove
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            {/* CHECKOUT */}
            <aside className="checkout-section">
              <h2>Order Summary</h2>

              <div className="summary-row">
                <span>Subtotal</span>
                <strong>${subtotal.toFixed(2)}</strong>
              </div>

              <div className="summary-row">
                <span>GST (5%)</span>
                <strong>${tax.toFixed(2)}</strong>
              </div>

              <div className="summary-divider"></div>

              <div className="summary-total">
                <span>Total</span>
                <strong>${total.toFixed(2)}</strong>
              </div>

              <form
                className="checkout-form"
                onSubmit={confirmOrder}
              >
                <h3>Customer Information</h3>

                <label htmlFor="customerName">
                  Full Name
                </label>

                <input
                  id="customerName"
                  type="text"
                  placeholder="Enter your full name"
                  value={customerName}
                  onChange={(event) =>
                    setCustomerName(event.target.value)
                  }
                  required
                />

                <label htmlFor="customerPhone">
                  Phone Number
                </label>

                <input
                  id="customerPhone"
                  type="tel"
                  placeholder="Enter your phone number"
                  value={phone}
                  onChange={(event) =>
                    setPhone(event.target.value)
                  }
                  required
                />

                <h3>Order Type</h3>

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
                    🛍️ Pickup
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
                    🚗 Delivery
                  </button>
                </div>

                {deliveryType === "Delivery" && (
                  <>
                    <label htmlFor="deliveryAddress">
                      Delivery Address
                    </label>

                    <textarea
                      id="deliveryAddress"
                      placeholder="Enter your full delivery address"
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
                    ? "Placing Order..."
                    : `Place Order · $${total.toFixed(2)}`}
                </button>

                <p className="checkout-note">
                  Payment is not processed online in this demo.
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
