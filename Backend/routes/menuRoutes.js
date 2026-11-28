
const express = require("express");
const router = express.Router();

const {
    getMenuItems,
    getMenuItem,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem
} = require("../controllers/menuController");

const { protect, adminOnly } = require("../middleware/authMiddleware");

router.get("/", getMenuItems);
router.get("/:id", getMenuItem);

router.post("/", protect, adminOnly, addMenuItem);
router.put("/:id", protect, adminOnly, updateMenuItem);
router.delete("/:id", protect, adminOnly, deleteMenuItem);

module.exports = router;
