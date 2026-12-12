const { pool } = require("../config/database");
const { analyzeSentiment } = require("../services/feedbackSentiment");

const initializeFeedbackTable = async () => {
    await pool.execute(`
        CREATE TABLE IF NOT EXISTS customer_feedback (
            id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
            comment VARCHAR(1000) NOT NULL,
            language VARCHAR(2) NOT NULL DEFAULT 'en',
            sentiment ENUM('Positive', 'Neutral', 'Negative') NOT NULL,
            sentiment_score INT NOT NULL,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
    `);
};

const createFeedback = async (req, res) => {
    try {
        const { comment, language = "en" } = req.body;

        if (typeof comment !== "string" || comment.trim().length < 10 || comment.trim().length > 1000) {
            return res.status(400).json({
                success: false,
                message: "Feedback must be between 10 and 1000 characters."
            });
        }

        if (!["en", "es", "fr"].includes(language)) {
            return res.status(400).json({
                success: false,
                message: "Unsupported feedback language."
            });
        }

        const cleanComment = comment.trim();
        const analysis = analyzeSentiment(cleanComment, language);
        const [result] = await pool.execute(
            `INSERT INTO customer_feedback
                (comment, language, sentiment, sentiment_score)
             VALUES (?, ?, ?, ?)`,
            [cleanComment, language, analysis.sentiment, analysis.score]
        );

        return res.status(201).json({
            success: true,
            message: "Feedback received.",
            feedback: {
                id: result.insertId,
                sentiment: analysis.sentiment
            }
        });
    } catch (error) {
        console.error("Feedback submission error:", error);
        return res.status(500).json({
            success: false,
            message: "Could not submit feedback."
        });
    }
};

const getFeedback = async (req, res) => {
    try {
        const [feedback] = await pool.execute(
            `SELECT id, comment, language, sentiment, sentiment_score, created_at
             FROM customer_feedback
             ORDER BY created_at DESC`
        );

        return res.json({
            success: true,
            count: feedback.length,
            feedback
        });
    } catch (error) {
        console.error("Feedback retrieval error:", error);
        return res.status(500).json({
            success: false,
            message: "Could not retrieve feedback."
        });
    }
};

module.exports = { createFeedback, getFeedback, initializeFeedbackTable };
