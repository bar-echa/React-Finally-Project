const test = require("node:test");
const assert = require("node:assert/strict");

const { analyzeSentiment } = require("../services/feedbackSentiment");

test("classifies common positive feedback in all supported languages", () => {
    assert.equal(analyzeSentiment("The food was delicious and the service was great.").sentiment, "Positive");
    assert.equal(analyzeSentiment("La comida estaba deliciosa y el servicio fue excelente.").sentiment, "Positive");
    assert.equal(analyzeSentiment("Le repas était délicieux et le service était excellent.").sentiment, "Positive");
});

test("classifies negative feedback and applies nearby negation", () => {
    assert.equal(analyzeSentiment("The food was cold and the service was slow.").sentiment, "Negative");
    assert.equal(analyzeSentiment("The meal was not good.").sentiment, "Negative");
    assert.equal(analyzeSentiment("The meal was not bad.").sentiment, "Positive");
});

test("returns neutral when feedback contains no known sentiment terms", () => {
    assert.deepEqual(analyzeSentiment("We visited the restaurant on Monday."), {
        sentiment: "Neutral",
        score: 0
    });
});
