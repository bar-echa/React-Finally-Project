const lexicons = {
    positive: [
        "amazing", "awesome", "delicious", "excellent", "fantastic",
        "fresh", "good", "great", "happy", "love", "perfect", "tasty",
        "wonderful", "bueno", "buena", "delicioso", "deliciosa",
        "excelente", "fantastico", "fantastica", "fresco", "fresca",
        "genial", "gusta", "encanta", "perfecto", "perfecta",
        "rico", "rica", "estupendo", "estupenda",
        "bon", "bonne", "delicieux", "delicieuse", "excellent",
        "excellente", "frais", "fraiche", "genial", "j'adore",
        "parfait", "parfaite", "super", "tres bon", "tres bonne",
        "formidable", "merveilleux", "merveilleuse"
    ],
    negative: [
        "awful", "bad", "cold", "disappointed", "disappointing",
        "hate", "horrible", "late", "poor", "rude", "slow", "terrible",
        "unhappy", "worst", "malo", "mala", "frio", "fria",
        "decepcionado", "decepcionada", "odio", "horrible", "tarde",
        "lento", "lenta", "terrible", "peor", "mal",
        "mauvais", "mauvaise", "froid", "froide", "decu",
        "decevant", "decevante", "deteste", "horrible", "lent",
        "lente", "pire", "terrible"
    ],
    negations: [
        "not", "no", "never", "isnt", "wasnt", "dont", "didnt",
        "nunca", "no", "jamais", "pas", "ne"
    ]
};

const normalize = (value) => value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s']/g, " ")
    .replace(/\s+/g, " ")
    .trim();

function countMatches(tokens, terms) {
    let score = 0;
    const negations = new Set(lexicons.negations);

    new Set(terms).forEach((term) => {
        const words = term.split(" ");

        for (let index = 0; index <= tokens.length - words.length; index += 1) {
            if (!words.every((word, offset) => tokens[index + offset] === word)) {
                continue;
            }

            const precedingWords = tokens.slice(Math.max(0, index - 3), index);
            const negated = precedingWords.some((word) => negations.has(word));
            score += negated ? -1 : 1;
            index += words.length - 1;
        }
    });

    return score;
}

function analyzeSentiment(comment) {
    const tokens = normalize(comment).split(" ").filter(Boolean);
    const score =
        countMatches(tokens, lexicons.positive) -
        countMatches(tokens, lexicons.negative);

    return {
        sentiment: score > 0 ? "Positive" : score < 0 ? "Negative" : "Neutral",
        score
    };
}

module.exports = { analyzeSentiment };
