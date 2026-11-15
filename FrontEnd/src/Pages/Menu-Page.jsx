import { useState } from "react";
import "../styles/menu.css";

import pizza from "../assets/pizza.webp";
import burger from "../assets/burger.jpg";
import pasta from "../assets/pasta.webp";
import mango from "../assets/mango.webp";

function MenuPage({ orders, setOrders, setPage }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const menuItems = [
    {
      id: 1,
      name: "Pepperoni Pizza",
      category: "Mains",
      description: "Classic pizza topped with pepperoni and mozzarella cheese.",
      ingredients: "Dough, Cheese, Pepperoni, Tomato Sauce",
      price: 15,
      image: pizza
    },
    {
      id: 2,
      name: "Cheeseburger",
      category: "Mains",
      description: "Juicy beef burger with melted cheese.",
      ingredients: "Beef Patty, Cheese, Lettuce, Tomato",
      price: 12,
      image: burger
    },
    {
      id: 3,
      name: "Creamy Pasta",
      category: "Starters",
      description: "Pasta served with creamy white sauce.",
      ingredients: "Pasta, Cream, Garlic, Parmesan",
      price: 14,
      image: pasta
    },
    {
      id: 4,
      name: "Mango Juice",
      category: "Beverages",
      description: "Fresh tropical mango juice.",
      ingredients: "Fresh Mangoes, Ice",
      price: 5,
      image: mango
    }
  ];

  const addItem = (item) => {
    setOrders([...orders, item]);
  };

  const filteredItems = menuItems.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || item.category === category;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="menu-page">
      <h1>Restaurant Menu</h1>

      <div className="search-filter">
        <input
          type="text"
          placeholder="Search food..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="All">All Categories</option>
          <option value="Starters">Starters</option>
          <option value="Mains">Mains</option>
          <option value="Desserts">Desserts</option>
          <option value="Beverages">Beverages</option>
        </select>
      </div>

      <div className="menu-container">
        {filteredItems.map((item) => (
          <div className="card" key={item.id}>
            <img src={item.image} alt={item.name} />

            <h3>{item.name}</h3>

            <p className="description">
              {item.description}
            </p>

            <p className="ingredients">
              <strong>Ingredients:</strong>
              <br />
              {item.ingredients}
            </p>

            <p className="price">${item.price}</p>

            <button
              onClick={() => addItem(item)}
            >
              Add To Order
            </button>
          </div>
        ))}
      </div>

      <div className="navigation-buttons">
        <button
          className="order-btn"
          onClick={() => setPage("order")}
        >
          View Order ({orders.length})
        </button>

        <button
          className="reservation-btn"
          onClick={() => setPage("reservation")}
        >
          Make Reservation
        </button>
      </div>
    </div>
  );
}

export default MenuPage;