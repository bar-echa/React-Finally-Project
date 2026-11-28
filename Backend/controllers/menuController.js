
const { pool } = require("../config/database");

// GET all menu items
const getMenuItems = async (req, res) => {
    try {
        const [items] = await pool.execute(
            "SELECT * FROM menu_items ORDER BY created_at DESC"
        );

        res.json({
            success: true,
            count: items.length,
            menu: items
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Failed to retrieve menu."
        });
    }
};

// GET one menu item
const getMenuItem = async (req, res) => {
    try {
        const [items] = await pool.execute(
            "SELECT * FROM menu_items WHERE id = ?",
            [req.params.id]
        );

        if (items.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Menu item not found."
            });
        }

        res.json({ success: true, menuItem: items[0] });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to retrieve menu item."
        });
    }
};

// ADD menu item (admin only)
const addMenuItem = async (req, res) => {
    try {
        const { name, description, category, price, image } = req.body;

        if (!name || !category || price === undefined ||
            !Number.isFinite(Number(price)) || Number(price) < 0) {
            return res.status(400).json({
                success: false,
                message: "Valid name, category and price are required."
            });
        }

        const [result] = await pool.execute(
            `INSERT INTO menu_items
            (name, description, category, price, image, available)
            VALUES (?, ?, ?, ?, ?, TRUE)`,
            [name, description || null, category, Number(price), image || null]
        );

        res.status(201).json({
            success: true,
            message: "Menu item added successfully!",
            id: result.insertId
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Failed to add menu item."
        });
    }
};

// UPDATE menu item (admin only)
const updateMenuItem = async (req, res) => {
    try {
        const { name, description, category, price, image, available } = req.body;

        const [result] = await pool.execute(
            `UPDATE menu_items
             SET name = ?, description = ?, category = ?,
                 price = ?, image = ?, available = ?
             WHERE id = ?`,
            [
                name,
                description || null,
                category,
                price,
                image || null,
                available === undefined ? true : Boolean(available),
                req.params.id
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Menu item not found."
            });
        }

        res.json({
            success: true,
            message: "Menu item updated successfully!"
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Failed to update menu item."
        });
    }
};

// DELETE menu item (admin only)
const deleteMenuItem = async (req, res) => {
    try {
        const [result] = await pool.execute(
            "DELETE FROM menu_items WHERE id = ?",
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Menu item not found."
            });
        }

        res.json({
            success: true,
            message: "Menu item deleted successfully!"
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Could not delete menu item. It may be linked to an order."
        });
    }
};

module.exports = {
    getMenuItems,
    getMenuItem,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem
};
