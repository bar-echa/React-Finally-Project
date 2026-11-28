
const { pool } = require("../config/database");

// CREATE CUSTOMER ORDER
const createOrder = async (req, res) => {
    const connection = await pool.getConnection();

    try {
        const {
            customer_name,
            phone,
            order_type,
            address,
            items
        } = req.body;

        if (!customer_name || !phone || !order_type ||
            !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide customer details and order items."
            });
        }

        if (!["Pickup", "Delivery"].includes(order_type)) {
            return res.status(400).json({
                success: false,
                message: "Order type must be Pickup or Delivery."
            });
        }

        if (order_type === "Delivery" && !address) {
            return res.status(400).json({
                success: false,
                message: "Delivery address is required."
            });
        }

        await connection.beginTransaction();

        let subtotal = 0;
        const orderItems = [];

        for (const item of items) {
            const quantity = Number(item.quantity);
            const menuItemId = Number(item.menu_item_id);

            if (!Number.isInteger(quantity) || quantity < 1 ||
                !Number.isInteger(menuItemId) || menuItemId < 1) {
                throw new Error("Invalid menu item or quantity.");
            }

            const [menuItems] = await connection.execute(
                `SELECT id, name, price
                 FROM menu_items
                 WHERE id = ? AND available = TRUE`,
                [menuItemId]
            );

            if (menuItems.length === 0) {
                throw new Error(`Menu item ${menuItemId} is unavailable.`);
            }

            const menuItem = menuItems[0];
            const price = Number(menuItem.price);

            subtotal += price * quantity;

            orderItems.push({
                menu_item_id: menuItem.id,
                item_name: menuItem.name,
                quantity,
                price
            });
        }

        subtotal = Number(subtotal.toFixed(2));
        const tax = Number((subtotal * 0.05).toFixed(2));
        const total = Number((subtotal + tax).toFixed(2));

        const [orderResult] = await connection.execute(
            `INSERT INTO orders
            (customer_name, phone, order_type, address,
             subtotal, tax, total, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, 'New')`,
            [
                customer_name,
                phone,
                order_type,
                order_type === "Delivery" ? address : null,
                subtotal,
                tax,
                total
            ]
        );

        const orderId = orderResult.insertId;

        for (const item of orderItems) {
            await connection.execute(
                `INSERT INTO order_items
                (order_id, menu_item_id, item_name, quantity, price)
                VALUES (?, ?, ?, ?, ?)`,
                [
                    orderId,
                    item.menu_item_id,
                    item.item_name,
                    item.quantity,
                    item.price
                ]
            );
        }

        await connection.commit();

        res.status(201).json({
            success: true,
            message: "Order placed successfully!",
            order: {
                id: orderId,
                customer_name,
                order_type,
                items: orderItems,
                subtotal,
                tax,
                total,
                status: "New"
            }
        });

    } catch (error) {
        await connection.rollback();

        console.error("Create order error:", error);

        res.status(400).json({
            success: false,
            message: error.message || "Could not place order."
        });

    } finally {
        connection.release();
    }
};


// GET ALL ORDERS (ADMIN)
const getAllOrders = async (req, res) => {
    try {
        const [orders] = await pool.execute(
            `SELECT * FROM orders
             ORDER BY created_at DESC`
        );

        for (const order of orders) {
            const [items] = await pool.execute(
                `SELECT * FROM order_items
                 WHERE order_id = ?`,
                [order.id]
            );

            order.items = items;
        }

        res.json({
            success: true,
            count: orders.length,
            orders
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Could not retrieve orders."
        });
    }
};


// GET SINGLE ORDER (ADMIN)
const getOrderById = async (req, res) => {
    try {
        const [orders] = await pool.execute(
            "SELECT * FROM orders WHERE id = ?",
            [req.params.id]
        );

        if (orders.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Order not found."
            });
        }

        const [items] = await pool.execute(
            "SELECT * FROM order_items WHERE order_id = ?",
            [req.params.id]
        );

        res.json({
            success: true,
            order: {
                ...orders[0],
                items
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Could not retrieve order."
        });
    }
};


// UPDATE ORDER STATUS (ADMIN)
const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;

        const allowedStatuses = [
            "New",
            "Preparing",
            "Ready",
            "Completed",
            "Cancelled"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order status."
            });
        }

        const [result] = await pool.execute(
            "UPDATE orders SET status = ? WHERE id = ?",
            [status, req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Order not found."
            });
        }

        res.json({
            success: true,
            message: "Order status updated successfully!"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Could not update order status."
        });
    }
};


module.exports = {
    createOrder,
    getAllOrders,
    getOrderById,
    updateOrderStatus
};
