import { useState } from "react";
import "../styles/order.css";

function OrderPage({ orders, setOrders, setPage }) {
  const [deliveryType, setDeliveryType] = useState("Pickup");
  const [message, setMessage] = useState("");

  const total = orders.reduce(
    (sum, item) => sum + item.price,
    0
  );

  const removeItem = (index) => {
    const updatedOrders = orders.filter(
      (_, i) => i !== index
    );
    setOrders(updatedOrders);
  };

  const confirmOrder = () => {
    setMessage(
      `Order Confirmed! (${deliveryType})`
    );
  };

  return (
    <div className="order-page">
      <h1>Your Order</h1>

      {orders.length === 0 ? (
        <p>No items in your order.</p>
      ) : (
        <>
          {orders.map((item, index) => (
            <div className="order-card" key={index}>
              <h3>{item.name}</h3>
              <p>${item.price}</p>

              <button
                onClick={() => removeItem(index)}
              >
                Remove
              </button>
            </div>
          ))}

          <h2>Total: ${total}</h2>

          <div className="delivery-section">
            <label>
              <input
                type="radio"
                value="Pickup"
                checked={deliveryType === "Pickup"}
                onChange={(e) =>
                  setDeliveryType(e.target.value)
                }
              />
              Pickup
            </label>

            <label>
              <input
                type="radio"
                value="Delivery"
                checked={deliveryType === "Delivery"}
                onChange={(e) =>
                  setDeliveryType(e.target.value)
                }
              />
              Delivery
            </label>
          </div>

          <button onClick={confirmOrder}>
            Confirm Order
          </button>

          <p>{message}</p>
        </>
      )}

      <button onClick={() => setPage("menu")}>
        Back To Menu
      </button>
    </div>
  );
}

export default OrderPage;