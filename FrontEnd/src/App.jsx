
import { useCallback, useEffect, useState } from "react";

// Customer pages
import MenuPage from "./Pages/Menu-Page";
import OrderPage from "./Pages/Order-page";
import Reservation from "./Pages/Reservation";

// Admin pages
import AdminLogin from "./Pages/AdminLogin";
import AdminDashboard from "./components/AdminDashboard";

// Food images
import pizza from "./assets/Pizza.webp";
import burger from "./assets/Burger.jpg";
import pasta from "./assets/Pasta.webp";
import mango from "./assets/Mango.webp";

// API
import { getMenu } from "./services/api";
import { languages } from "./services/translations";

// Check MySQL boolean values correctly
const isAvailable = (value) =>
  value === true ||
  value === 1 ||
  value === "1" ||
  value === "true";

// Main application
function App() {
  const [page, setPage] = useState("menu");
  const [language, setLanguage] = useState(() => {
    const savedLanguage = localStorage.getItem("urbanTasteLanguage");
    return languages[savedLanguage] ? savedLanguage : "en";
  });

  // Customer shopping cart
  const [orders, setOrders] = useState([]);

  // Shared application data
  const [menu, setMenu] = useState([]);
  const [reservations, setReservations] = useState([]);

  // Admin authentication
  const [admin, setAdmin] = useState(() => {
    try {
      const token = localStorage.getItem("urbanTasteToken");
      const user = JSON.parse(
        localStorage.getItem("urbanTasteUser") || "null"
      );

      if (token && user?.role === "admin") {
        return { token, user };
      }

      return null;
    } catch (error) {
      console.error("Admin session error:", error);
      return null;
    }
  });

  const [loading, setLoading] = useState(true);
  const [menuError, setMenuError] = useState("");

  const handleLanguageChange = (nextLanguage) => {
    setLanguage(nextLanguage);
    localStorage.setItem("urbanTasteLanguage", nextLanguage);
  };

  // Convert database menu images to local image assets
  const getFoodImage = (item) => {
    const image = String(item.image || "").trim();
    const imageName = image.toLowerCase();
    const itemName = String(item.name || "").toLowerCase();

    // External image URLs
    if (
      image.startsWith("http://") ||
      image.startsWith("https://")
    ) {
      return image;
    }

    if (
      imageName.includes("pizza") ||
      itemName.includes("pizza")
    ) {
      return pizza;
    }

    if (
      imageName.includes("burger") ||
      itemName.includes("burger")
    ) {
      return burger;
    }

    if (
      imageName.includes("pasta") ||
      itemName.includes("pasta")
    ) {
      return pasta;
    }

    if (
      imageName.includes("mango") ||
      itemName.includes("mango")
    ) {
      return mango;
    }

    return image || "";
  };

  // Normalize database menu items
  const normalizeMenu = (items = []) => {
    if (!Array.isArray(items)) return [];

    return items.map((item) => ({
      ...item,
      id: Number(item.id),
      price: Number(item.price),
      available: isAvailable(item.available),
      imageFile: item.image || "",
      image: getFoodImage(item),
    }));
  };

  // Load menu from backend
  const loadMenu = useCallback(async () => {
    try {
      setMenuError("");

      const response = await getMenu();
      const databaseMenu = response.data.menu || [];

      setMenu(normalizeMenu(databaseMenu));
    } catch (error) {
      console.error("Menu loading error:", error);

      setMenuError(
        error.response?.data?.message ||
          "Unable to load the restaurant menu."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Load menu when application starts
  useEffect(() => {
    loadMenu();
  }, [loadMenu]);

  // Correctly update menu using either an array or callback
  const setAdminMenu = useCallback((update) => {
    setMenu((currentMenu) => {
      const updatedMenu =
        typeof update === "function"
          ? update(currentMenu)
          : update;

      return normalizeMenu(updatedMenu);
    });
  }, []);

  // Admin login
  const handleAdminLogin = ({ token, user }) => {
    localStorage.setItem("urbanTasteToken", token);
    localStorage.setItem(
      "urbanTasteUser",
      JSON.stringify(user)
    );

    setAdmin({ token, user });
    setPage("admin");
  };

  // Admin logout
  const handleAdminLogout = () => {
    localStorage.removeItem("urbanTasteToken");
    localStorage.removeItem("urbanTasteUser");

    setAdmin(null);
    setPage("menu");
  };

  // Update orders or replace the complete orders list
  const updateOrder = (
    orderId,
    newStatus,
    replacementOrders
  ) => {
    if (Array.isArray(replacementOrders)) {
      setOrders(replacementOrders);
      return;
    }

    setOrders((previousOrders) =>
      previousOrders.map((order) =>
        order.id === orderId
          ? { ...order, status: newStatus }
          : order
      )
    );
  };

  // Update reservations or replace the complete reservations list
  const updateReservation = (
    reservationId,
    newStatus,
    replacementReservations
  ) => {
    if (Array.isArray(replacementReservations)) {
      setReservations(replacementReservations);
      return;
    }

    setReservations((previousReservations) =>
      previousReservations.map((reservation) =>
        reservation.id === reservationId
          ? { ...reservation, status: newStatus }
          : reservation
      )
    );
  };

  return (
    <div className="app">

      {/* CUSTOMER HOME / MENU */}
      {page === "menu" && (
        <>
          {menuError && (
            <div className="app-error">
              <p>{menuError}</p>
              <button onClick={loadMenu}>
                Try Again
              </button>
            </div>
          )}

          {loading ? (
            <div className="app-loading">
              <h2>Welcome to Urban Taste</h2>
              <p>Loading our delicious menu...</p>
            </div>
          ) : (
            <MenuPage
              orders={orders}
              setOrders={setOrders}
              setPage={setPage}
              menu={menu}
              language={language}
              setLanguage={handleLanguageChange}
            />
          )}
        </>
      )}

      {/* CUSTOMER ORDER PAGE */}
      {page === "order" && (
        <OrderPage
          cart={orders}
          setCart={setOrders}
          setOrders={setOrders}
          setPage={setPage}
          language={language}
          setLanguage={handleLanguageChange}
        />
      )}

      {/* RESERVATION PAGE */}
      {page === "reservation" && (
        <Reservation
          setPage={setPage}
          setReservations={setReservations}
          language={language}
          setLanguage={handleLanguageChange}
        />
      )}

      {/* ADMIN SECTION */}
      {page === "admin" && (
        <>
          {!admin ? (
            <AdminLogin
              setPage={setPage}
              onLogin={handleAdminLogin}
            />
          ) : (
            <AdminDashboard
              menu={menu}
              setMenu={setAdminMenu}
              orders={orders}
              reservations={reservations}
              updateOrder={updateOrder}
              updateReservation={updateReservation}
              admin={admin}
              onLogout={handleAdminLogout}
            />
          )}
        </>
      )}

    </div>
  );
}

export default App;
