
import { useEffect, useMemo, useState } from "react";
import "./AdminDashboard.css";

import {
  getOrders,
  getReservations,
  updateOrderStatus,
  updateReservationStatus,
  addMenuItem,
  updateMenuItem,
  deleteMenuItem,
  getMenu,
  getFeedback,
} from "../services/api";

const money = (value) => `$${Number(value || 0).toFixed(2)}`;

const tabs = [
  "Overview",
  "Orders",
  "Menu",
  "Reservations",
  "Customers",
  "Feedback",
  "Events",
];

const orderStatuses = [
  "New",
  "Preparing",
  "Ready",
  "Completed",
  "Cancelled",
];

const reservationStatuses = [
  "Pending",
  "Confirmed",
  "Cancelled",
  "Completed",
];

const emptyMenuItem = {
  name: "",
  description: "",
  category: "Mains",
  price: "",
  image: "",
  available: true,
};

export default function AdminDashboard({
  menu = [],
  setMenu,
  orders = [],
  reservations = [],
  updateOrder,
  updateReservation,
  admin,
  onLogout,
}) {
  const [activeTab, setActiveTab] = useState("Overview");
  const [orderFilter, setOrderFilter] = useState("All");
  const [customerSearch, setCustomerSearch] = useState("");
  const [feedbackEntries, setFeedbackEntries] = useState([]);
  const [feedbackLoading, setFeedbackLoading] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [menuForm, setMenuForm] = useState(emptyMenuItem);

  const token = admin?.token;

  // Load real admin data from the backend
  const loadDashboard = async () => {
    if (!token) {
      setError("Admin authentication is missing. Please log in again.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const [ordersResponse, reservationsResponse, menuResponse] =
        await Promise.all([
          getOrders(token),
          getReservations(token),
          getMenu(),
        ]);

      const databaseOrders = (
        ordersResponse.data.orders || []
      ).map((order) => ({
        ...order,
        id: order.id,
        customer:
          order.customer_name || order.customer || "Guest",
        type: order.order_type || order.type || "Pickup",
        total: Number(order.total || 0),
        items: Array.isArray(order.items)
          ? order.items
              .map(
                (item) =>
                  `${item.item_name || item.name} x${item.quantity}`
              )
              .join(", ")
          : order.items || "—",
      }));

      const databaseReservations = (
        reservationsResponse.data.reservations || []
      ).map((reservation) => ({
        ...reservation,
        id: reservation.id,
        name:
          reservation.customer_name || reservation.name || "Guest",
        date: formatDate(reservation.reservation_date || reservation.date),
        time: formatTime(reservation.reservation_time || reservation.time),
        guests: reservation.guests,
        status: reservation.status || "Pending",
        event_type: reservation.event_type || "Regular",
      }));

      const databaseMenu = (menuResponse.data.menu || []).map(
        (item) => ({
          ...item,
          id: item.id,
          price: Number(item.price),
          available:
            item.available === true ||
            item.available === 1 ||
            item.available === "1",
        })
      );

      updateOrder(
        null,
        null,
        databaseOrders
      );

      updateReservation(
        null,
        null,
        databaseReservations
      );

      setMenu(databaseMenu);

    } catch (err) {
      console.error("Dashboard loading error:", err);

      if (err.response?.status === 401 || err.response?.status === 403) {
        setError("Your admin session has expired. Please log in again.");
      } else {
        setError(
          err.response?.data?.message ||
          "Unable to load dashboard information."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
    // Load when the authenticated admin changes.
  }, [token]);

  useEffect(() => {
    if (activeTab !== "Feedback" || !token) return;

    let active = true;

    Promise.resolve()
      .then(() => {
        if (active) {
          setFeedbackLoading(true);
          setError("");
        }
        return getFeedback(token);
      })
      .then((response) => {
        if (active) setFeedbackEntries(response.data.feedback || []);
      })
      .catch((err) => {
        console.error("Feedback loading error:", err);
        if (active) {
          setError(
            err.response?.data?.message ||
            "Unable to load customer feedback."
          );
        }
      })
      .finally(() => {
        if (active) setFeedbackLoading(false);
      });

    return () => {
      active = false;
    };
  }, [activeTab, token]);

  // Statistics
  const completedOrders = orders.filter(
    (order) => order.status === "Completed"
  );

  const revenue = completedOrders.reduce(
    (total, order) => total + Number(order.total || 0),
    0
  );

  const newOrders = orders.filter(
    (order) => order.status === "New"
  ).length;

  const activeReservations = reservations.filter(
    (reservation) =>
      reservation.status === "Pending" ||
      reservation.status === "Confirmed"
  ).length;

  // Build customer list from real order records
  const customers = useMemo(() => {
    const customerMap = new Map();

    orders.forEach((order) => {
      const name = order.customer_name || order.customer || "Guest";
      const phone = order.phone || "No phone provided";

      const key = `${name}-${phone}`;

      if (!customerMap.has(key)) {
        customerMap.set(key, {
          name,
          phone,
          orders: 0,
          totalSpent: 0,
        });
      }

      const customer = customerMap.get(key);

      customer.orders += 1;
      customer.totalSpent += Number(order.total || 0);
    });

    return Array.from(customerMap.values());
  }, [orders]);

  const filteredCustomers = customers.filter((customer) =>
    `${customer.name} ${customer.phone}`
      .toLowerCase()
      .includes(customerSearch.toLowerCase())
  );

  const feedbackSummary = feedbackEntries.reduce(
    (summary, entry) => {
      summary[entry.sentiment] = (summary[entry.sentiment] || 0) + 1;
      return summary;
    },
    {}
  );

  // Save order status to MySQL
  const handleOrderStatus = async (id, status) => {
    try {
      setUpdatingId(id);
      setError("");
      setNotice("");

      await updateOrderStatus(id, status, token);

      updateOrder(id, status);
      setNotice(`Order #${id} updated successfully.`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not update the order."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Save reservation status to MySQL
  const handleReservationStatus = async (id, status) => {
    try {
      setUpdatingId(id);
      setError("");
      setNotice("");

      await updateReservationStatus(id, status, token);

      updateReservation(id, status);
      setNotice(`Reservation #${id} updated successfully.`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not update the reservation."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Open menu editor
  const openMenuModal = (item = null) => {
    setEditingItem(item);

    setMenuForm(
      item
        ? {
            name: item.name || "",
            description: item.description || "",
            category: item.category || "Mains",
            price: item.price ?? "",
            image: item.imageFile || "",
            available: Boolean(item.available),
          }
        : { ...emptyMenuItem }
    );

    setModalOpen(true);
  };

  // Save menu item to MySQL
  const handleMenuSubmit = async (event) => {
    event.preventDefault();

    if (!menuForm.name.trim()) {
      setError("Please enter a menu item name.");
      return;
    }

    if (Number(menuForm.price) <= 0 || !Number.isFinite(Number(menuForm.price))) {
      setError("Please enter a valid price greater than zero.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setNotice("");

      const payload = {
        name: menuForm.name.trim(),
        description: menuForm.description.trim(),
        category: menuForm.category,
        price: Number(menuForm.price),
        image: menuForm.image.trim(),
        available: menuForm.available,
      };

      if (editingItem?.id) {
        await updateMenuItem(editingItem.id, payload, token);
        setNotice("Menu item updated successfully.");
      } else {
        await addMenuItem(payload, token);
        setNotice("New menu item added successfully.");
      }

      const response = await getMenu();

      const updatedMenu = (response.data.menu || []).map((item) => ({
        ...item,
        id: item.id,
        price: Number(item.price),
        available:
          item.available === true ||
          item.available === 1 ||
          item.available === "1",
      }));

      setMenu(updatedMenu);
      setModalOpen(false);
      setEditingItem(null);
      setMenuForm({ ...emptyMenuItem });

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not save the menu item."
      );
    } finally {
      setSaving(false);
    }
  };

  // Toggle menu availability in MySQL
  const handleAvailability = async (item) => {
    try {
      setUpdatingId(item.id);
      setError("");
      setNotice("");

      await updateMenuItem(
        item.id,
        {
          name: item.name,
          description: item.description || "",
          category: item.category,
          price: Number(item.price),
          image: item.imageFile || item.image || "",
          available: !item.available,
        },
        token
      );

      const response = await getMenu();

      setMenu(
        (response.data.menu || []).map((current) => ({
          ...current,
          price: Number(current.price),
          available:
            current.available === true ||
            current.available === 1 ||
            current.available === "1",
        }))
      );

      setNotice(`${item.name} availability updated.`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not update item availability."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Delete menu item from MySQL
  const handleDeleteMenuItem = async (item) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${item.name}?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(item.id);
      setError("");
      setNotice("");

      await deleteMenuItem(item.id, token);

      setMenu((previous) =>
        previous.filter((current) => current.id !== item.id)
      );

      setNotice(`${item.name} was deleted.`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not delete this menu item."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return (
      <div className="admin-loading-screen">
        <h2>Loading Urban Taste Dashboard...</h2>
        <p>Connecting to your restaurant database.</p>
      </div>
    );
  }

  return (
    <div className="admin-layout">

      {/* SIDEBAR */}
      <aside className="admin-sidebar">
        <div className="admin-logo">
          <span className="admin-logo-mark">U</span>
          <div>
            <h2>urban<span>table</span></h2>
            <small>MANAGEMENT</small>
          </div>
        </div>

        <p className="sidebar-label">WORKSPACE</p>

        <nav className="admin-navigation">
          {tabs.map((tab) => (
            <button
              key={tab}
              className={
                activeTab === tab
                  ? "admin-nav-link active"
                  : "admin-nav-link"
              }
              onClick={() => setActiveTab(tab)}
            >
              <span>{getTabIcon(tab)}</span>
              {tab}

              {tab === "Orders" && newOrders > 0 && (
                <i>{newOrders}</i>
              )}
            </button>
          ))}
        </nav>

        <div className="admin-profile">
          <div className="admin-avatar">
            {(admin?.user?.name || "Admin")
              .split(" ")
              .map((part) => part[0])
              .join("")
              .slice(0, 2)
              .toUpperCase()}
          </div>

          <div>
            {admin?.user?.name || admin?.name || "Administrator"}
            <small>Restaurant Admin</small>
          </div>
        </div>

        <button className="admin-logout-button" onClick={onLogout}>
          ↪ Sign out
        </button>
      </aside>

      {/* MAIN CONTENT */}
      <main className="admin-main">

        <header className="admin-header">
          <div>
            <p className="admin-eyebrow">URBAN TASTE MANAGEMENT</p>

            <h1>
              {activeTab === "Overview"
                ? "Dashboard Overview"
                : activeTab}
            </h1>

            <p>Manage your restaurant operations in one place.</p>
          </div>

          <button
            className="admin-outline-button"
            onClick={loadDashboard}
          >
            ↻ Refresh data
          </button>
        </header>

        {error && (
          <div className="admin-alert admin-alert-error">
            {error}
          </div>
        )}

        {notice && (
          <div className="admin-alert admin-alert-success">
            {notice}
          </div>
        )}

        {/* OVERVIEW */}
        {activeTab === "Overview" && (
          <>
            <section className="admin-metrics">
              <MetricCard
                title="Completed revenue"
                value={money(revenue)}
                icon="$"
              />

              <MetricCard
                title="Total orders"
                value={orders.length}
                icon="↗"
              />

              <MetricCard
                title="New orders"
                value={newOrders}
                icon="◷"
              />

              <MetricCard
                title="Active reservations"
                value={activeReservations}
                icon="▣"
              />
            </section>

            <section className="admin-panel">
              <div className="admin-panel-heading">
                <div>
                  <h2>Recent orders</h2>
                  <p>Latest activity from your restaurant.</p>
                </div>

                <button
                  className="admin-text-button"
                  onClick={() => setActiveTab("Orders")}
                >
                  View all →
                </button>
              </div>

              <OrdersTable
                orders={orders.slice(0, 5)}
                onStatusChange={handleOrderStatus}
                updatingId={updatingId}
              />
            </section>

            <section className="admin-panel">
              <div className="admin-panel-heading">
                <div>
                  <h2>Menu catalogue</h2>
                  <p>Your current menu items.</p>
                </div>

                <button
                  className="admin-text-button"
                  onClick={() => setActiveTab("Menu")}
                >
                  Manage menu →
                </button>
              </div>

              <div className="admin-popular-list">
                {menu.slice(0, 4).map((item) => (
                  <div className="admin-popular-item" key={item.id}>
                    {item.image && (
                      <img src={item.image} alt={item.name} />
                    )}

                    <div>
                      <strong>{item.name}</strong>
                      <small>{item.category}</small>
                    </div>

                    <b>{money(item.price)}</b>
                  </div>
                ))}

                {menu.length === 0 && (
                  <p className="admin-empty">No menu items found.</p>
                )}
              </div>
            </section>
          </>
        )}

        {/* ORDERS */}
        {activeTab === "Orders" && (
          <section className="admin-panel">
            <div className="admin-panel-heading">
              <div>
                <h2>Order management</h2>
                <p>Review orders and update their progress.</p>
              </div>

              <select
                value={orderFilter}
                onChange={(event) =>
                  setOrderFilter(event.target.value)
                }
              >
                <option>All</option>
                {orderStatuses.map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </select>
            </div>

            <OrdersTable
              orders={orders.filter(
                (order) =>
                  orderFilter === "All" ||
                  order.status === orderFilter
              )}
              onStatusChange={handleOrderStatus}
              updatingId={updatingId}
            />
          </section>
        )}

        {/* MENU */}
        {activeTab === "Menu" && (
          <section className="admin-panel">
            <div className="admin-panel-heading">
              <div>
                <h2>Menu catalogue</h2>
                <p>Add, edit, remove, and manage menu items.</p>
              </div>

              <button
                className="admin-primary-button"
                onClick={() => openMenuModal()}
              >
                + Add item
              </button>
            </div>

            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ITEM</th>
                    <th>CATEGORY</th>
                    <th>PRICE</th>
                    <th>AVAILABILITY</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>
                  {menu.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div className="admin-product">
                          {item.image && (
                            <img src={item.image} alt={item.name} />
                          )}
                          <strong>{item.name}</strong>
                        </div>
                      </td>

                      <td>{item.category}</td>
                      <td>{money(item.price)}</td>

                      <td>
                        <button
                          className={
                            item.available
                              ? "availability-button available"
                              : "availability-button unavailable"
                          }
                          disabled={updatingId === item.id}
                          onClick={() => handleAvailability(item)}
                        >
                          {updatingId === item.id
                            ? "Saving..."
                            : item.available
                              ? "Available"
                              : "Unavailable"}
                        </button>
                      </td>

                      <td>
                        <button
                          className="admin-row-action"
                          onClick={() => openMenuModal(item)}
                        >
                          Edit
                        </button>

                        <button
                          className="admin-row-action delete"
                          disabled={updatingId === item.id}
                          onClick={() => handleDeleteMenuItem(item)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {menu.length === 0 && (
                <p className="admin-empty">
                  No menu items have been added yet.
                </p>
              )}
            </div>
          </section>
        )}

        {/* RESERVATIONS */}
        {activeTab === "Reservations" && (
          <section className="admin-panel">
            <div className="admin-panel-heading">
              <div>
                <h2>Reservations</h2>
                <p>Manage customer table bookings.</p>
              </div>

              <span className="admin-count">
                {reservations.length} bookings
              </span>
            </div>

            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>GUEST</th>
                    <th>PHONE</th>
                    <th>DATE</th>
                    <th>TIME</th>
                    <th>GUESTS</th>
                    <th>STATUS</th>
                    <th>UPDATE</th>
                  </tr>
                </thead>

                <tbody>
                  {reservations.map((reservation) => (
                    <tr key={reservation.id}>
                      <td>{reservation.name}</td>
                      <td>{reservation.phone}</td>
                      <td>{reservation.date}</td>
                      <td>{reservation.time}</td>
                      <td>{reservation.guests}</td>

                      <td>
                        <StatusBadge status={reservation.status} />
                      </td>

                      <td>
                        <select
                          value={reservation.status}
                          disabled={updatingId === reservation.id}
                          onChange={(event) =>
                            handleReservationStatus(
                              reservation.id,
                              event.target.value
                            )
                          }
                        >
                          {reservationStatuses.map((status) => (
                            <option key={status}>{status}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {reservations.length === 0 && (
                <p className="admin-empty">
                  No reservations yet.
                </p>
              )}
            </div>
          </section>
        )}

        {/* CUSTOMERS */}
        {activeTab === "Customers" && (
          <section className="admin-panel">
            <div className="admin-panel-heading">
              <div>
                <h2>Customer directory</h2>
                <p>Customers who have placed orders.</p>
              </div>

              <span className="admin-count">
                {customers.length} customers
              </span>
            </div>

            <input
              className="admin-search"
              placeholder="Search customers by name or phone..."
              value={customerSearch}
              onChange={(event) =>
                setCustomerSearch(event.target.value)
              }
            />

            <div className="admin-customer-grid">
              {filteredCustomers.map((customer, index) => (
                <div
                  className="admin-customer-card"
                  key={`${customer.name}-${customer.phone}-${index}`}
                >
                  <div className="admin-avatar">
                    {customer.name
                      .split(" ")
                      .map((part) => part[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>

                  <div>
                    <strong>{customer.name}</strong>
                    <small>{customer.phone}</small>
                    <span>
                      {customer.orders} orders ·{" "}
                      {money(customer.totalSpent)} spent
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {filteredCustomers.length === 0 && (
              <p className="admin-empty">
                No matching customers found.
              </p>
            )}
          </section>
        )}

        {/* CUSTOMER FEEDBACK */}
        {activeTab === "Feedback" && (
          <section className="admin-panel">
            <div className="admin-panel-heading">
              <div>
                <h2>Customer sentiment</h2>
                <p>
                  An explainable, multilingual Naive Bayes model with
                  sentiment-rule corrections runs on this server; comments
                  are not sent to external AI services.
                </p>
              </div>
              <span className="admin-count">
                {feedbackEntries.length} responses
              </span>
            </div>

            <div className="feedback-summary" aria-label="Sentiment summary">
              {["Positive", "Neutral", "Negative"].map((sentiment) => (
                <div className={`feedback-summary-card ${sentiment.toLowerCase()}`} key={sentiment}>
                  <span>{sentiment}</span>
                  <strong>{feedbackSummary[sentiment] || 0}</strong>
                </div>
              ))}
            </div>

            {feedbackLoading ? (
              <p className="admin-empty">Loading customer feedback...</p>
            ) : feedbackEntries.length === 0 ? (
              <p className="admin-empty">No customer feedback yet.</p>
            ) : (
              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>FEEDBACK</th>
                      <th>LANGUAGE</th>
                      <th>SENTIMENT</th>
                      <th>RECEIVED</th>
                    </tr>
                  </thead>
                  <tbody>
                    {feedbackEntries.map((entry) => (
                      <tr key={entry.id}>
                        <td className="feedback-comment">{entry.comment}</td>
                        <td>{({ en: "English", es: "Spanish", fr: "French" })[entry.language] || entry.language}</td>
                        <td>
                          <span className={`feedback-sentiment ${entry.sentiment.toLowerCase()}`}>
                            {entry.sentiment} ({entry.sentiment_score > 0 ? "+" : ""}{entry.sentiment_score})
                          </span>
                        </td>
                        <td>
                          {new Date(entry.created_at).toLocaleString(
                            ({ en: "en", es: "es", fr: "fr" })[entry.language] || "en"
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* EVENTS */}
        {activeTab === "Events" && (
          <section className="admin-panel">
            <div className="admin-panel-heading">
              <div>
                <h2>Private events</h2>
                <p>Event bookings created through reservations.</p>
              </div>
            </div>

            {reservations
              .filter(
                (reservation) =>
                  reservation.event_type &&
                  reservation.event_type !== "Regular"
              )
              .map((event) => (
                <div className="admin-event-card" key={event.id}>
                  <div>
                    <strong>{event.event_type}</strong>
                    <p>
                      {event.name} · {event.guests} guests
                    </p>
                    <small>
                      {event.date} at {event.time}
                    </small>
                  </div>

                  <StatusBadge status={event.status} />
                </div>
              ))}

            {reservations.filter(
              (reservation) =>
                reservation.event_type &&
                reservation.event_type !== "Regular"
            ).length === 0 && (
              <p className="admin-empty">
                No special event reservations yet.
              </p>
            )}
          </section>
        )}

      </main>

      {/* ADD / EDIT MENU MODAL */}
      {modalOpen && (
        <div
          className="admin-modal-overlay"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="admin-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-modal-heading">
              <div>
                <h2>
                  {editingItem ? "Edit menu item" : "Add menu item"}
                </h2>
                <p>Enter the details for this menu item.</p>
              </div>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleMenuSubmit}>
              <label>Item name</label>
              <input
                value={menuForm.name}
                onChange={(event) =>
                  setMenuForm({
                    ...menuForm,
                    name: event.target.value,
                  })
                }
                placeholder="e.g. Margherita Pizza"
                required
              />

              <label>Description</label>
              <textarea
                value={menuForm.description}
                onChange={(event) =>
                  setMenuForm({
                    ...menuForm,
                    description: event.target.value,
                  })
                }
                placeholder="Describe the menu item..."
                rows="3"
              />

              <label>Category</label>
              <select
                value={menuForm.category}
                onChange={(event) =>
                  setMenuForm({
                    ...menuForm,
                    category: event.target.value,
                  })
                }
              >
                <option>Mains</option>
                <option>Pizza</option>
                <option>Burgers</option>
                <option>Pasta</option>
                <option>Drinks</option>
                <option>Desserts</option>
                <option>Appetizers</option>
              </select>

              <label>Price ($)</label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={menuForm.price}
                onChange={(event) =>
                  setMenuForm({
                    ...menuForm,
                    price: event.target.value,
                  })
                }
                placeholder="15.99"
                required
              />

              <label>Image filename or URL</label>
              <input
                value={menuForm.image}
                onChange={(event) =>
                  setMenuForm({
                    ...menuForm,
                    image: event.target.value,
                  })
                }
                placeholder="Pizza.webp or https://..."
              />

              <label className="admin-modal-checkbox">
                <input
                  type="checkbox"
                  checked={menuForm.available}
                  onChange={(event) =>
                    setMenuForm({
                      ...menuForm,
                      available: event.target.checked,
                    })
                  }
                />
                Available for customers
              </label>

              {error && (
                <div className="admin-alert admin-alert-error">
                  {error}
                </div>
              )}

              <div className="admin-modal-actions">
                <button
                  type="button"
                  className="admin-outline-button"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-primary-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingItem
                      ? "Save changes"
                      : "Add menu item"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

function formatDate(value) {
  if (!value) return "—";

  if (value instanceof Date) {
    return value.toLocaleDateString();
  }

  const dateString = String(value).slice(0, 10);
  const parts = dateString.split("-");

  if (parts.length === 3) {
    return `${parts[1]}/${parts[2]}/${parts[0]}`;
  }

  return dateString;
}

function formatTime(value) {
  if (!value) return "—";

  const timeString = String(value);
  const match = timeString.match(/^(\d{1,2}):(\d{2})/);

  if (!match) return timeString;

  let hours = Number(match[1]);
  const minutes = match[2];
  const period = hours >= 12 ? "PM" : "AM";

  hours = hours % 12 || 12;

  return `${hours}:${minutes} ${period}`;
}

function getTabIcon(tab) {
  const icons = {
    Overview: "▦",
    Orders: "≡",
    Menu: "♧",
    Reservations: "▣",
    Customers: "♙",
    Feedback: "♡",
    Events: "✳",
  };

  return icons[tab];
}

function MetricCard({ title, value, icon }) {
  return (
    <div className="admin-metric-card">
      <div className="admin-metric-top">
        <span>{title}</span>
        <i>{icon}</i>
      </div>
      <strong>{value}</strong>
    </div>
  );
}

function StatusBadge({ status }) {
  return (
    <span
      className={`admin-status ${String(status || "Pending")
        .toLowerCase()
        .replaceAll(" ", "-")}`}
    >
      {status || "Pending"}
    </span>
  );
}

function OrdersTable({ orders, onStatusChange, updatingId }) {
  return (
    <div className="admin-table-wrapper">
      <table className="admin-table">
        <thead>
          <tr>
            <th>ORDER</th>
            <th>CUSTOMER</th>
            <th>ITEMS</th>
            <th>TYPE</th>
            <th>TOTAL</th>
            <th>STATUS</th>
            <th>UPDATE</th>
          </tr>
        </thead>

        <tbody>
          {orders.map((order) => (
            <tr key={order.id}>
              <td><strong>#{order.id}</strong></td>
              <td>{order.customer}</td>
              <td>{order.items}</td>
              <td>{order.type}</td>
              <td>{money(order.total)}</td>

              <td>
                <StatusBadge status={order.status} />
              </td>

              <td>
                <select
                  value={order.status}
                  disabled={updatingId === order.id}
                  onChange={(event) =>
                    onStatusChange(order.id, event.target.value)
                  }
                >
                  {orderStatuses.map((status) => (
                    <option key={status}>{status}</option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {orders.length === 0 && (
        <p className="admin-empty">No orders found.</p>
      )}
    </div>
  );
}
