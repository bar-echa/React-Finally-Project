import react from "react";
import { createContext, useContext, useState } from "react";

import MenuPage from "./Pages/Menu-Page";
import Reservation from "./Pages/Reservation";
import OrderPage from "./Pages/Order-page";
import "./App.css";






function App() {
  const [page, setPage] = useState("menu");

  const [orders, setOrders] = useState([]);

  return (
    <>
      {page === "menu" && (
        <MenuPage
          setPage={setPage}
          orders={orders}
          setOrders={setOrders}
        />
      )}

      {page === "order" && (
        <OrderPage
          setPage={setPage}
          orders={orders}
          setOrders={setOrders}
        />
      )}

      {page === "reservation" && (
        <Reservation setPage={setPage} />
      )}
    </>
  );
}

export default App;