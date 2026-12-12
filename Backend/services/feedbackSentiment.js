const classes = ["Positive", "Neutral", "Negative"];
const stopWords = {
    en: new Set(["a", "an", "and", "are", "at", "for", "i", "in", "is", "it", "of", "on", "the", "to", "was", "we", "were"]),
    es: new Set(["a", "al", "con", "de", "del", "el", "en", "es", "la", "las", "los", "mi", "un", "una", "y"]),
    fr: new Set(["a", "au", "aux", "avec", "de", "des", "du", "et", "la", "le", "les", "ma", "mon", "un", "une"]),
};

const trainingExamples = {
    en: {
        Positive: [
            "The food was delicious and fresh",
            "The service was wonderful and friendly",
            "I love this restaurant and the perfect pasta",
            "The meal was amazing tasty and excellent",
            "We had a great evening and will return",
            "Fantastic experience with helpful staff",
            "The burger was very good",
            "Everything tasted wonderful",
            "The fresh ingredients were delicious",
            "The staff were great and the food was awesome",
        ],
        Neutral: [
            "The food and service were okay",
            "The meal was average and ordinary",
            "We visited the restaurant on Monday",
            "The menu has pasta pizza and drinks",
            "I ordered a meal for two",
            "It was fine and nothing special",
            "The restaurant is near the hotel",
            "The food arrived at seven",
            "My reservation was at six",
            "I had a standard lunch",
        ],
        Negative: [
            "The food was cold and service was slow",
            "The meal was awful and disappointing",
            "I hate this restaurant the food was horrible",
            "The staff were rude and service was poor",
            "The meal was terrible and not tasty",
            "We waited too long and food was late",
            "The pasta was bad and I am unhappy",
            "The food was not good and very cold",
            "The worst experience and poor quality",
            "I was disappointed by the bad meal",
        ],
    },
    es: {
        Positive: [
            "La comida estaba deliciosa y fresca",
            "El servicio fue excelente y amable",
            "Me encanta este restaurante y la pasta perfecta",
            "La cena fue fantastica rica y estupenda",
            "Tuvimos una noche genial y volveremos",
            "Una experiencia maravillosa con personal atento",
            "La hamburguesa estaba muy buena",
            "Todo estaba delicioso y fresco",
            "Los ingredientes frescos estaban excelentes",
            "El personal fue amable y la comida buenisima",
        ],
        Neutral: [
            "La comida y el servicio estuvieron normales",
            "La cena fue promedio y corriente",
            "Visitamos el restaurante el lunes",
            "El menu tiene pasta pizza y bebidas",
            "Pedi una comida para dos personas",
            "Estuvo bien y nada especial",
            "El restaurante esta cerca del hotel",
            "La comida llego a las siete",
            "Mi reserva era a las seis",
            "Comi un almuerzo normal",
        ],
        Negative: [
            "La comida estaba fria y el servicio lento",
            "La cena fue horrible y decepcionante",
            "Odio este restaurante la comida estaba mal",
            "El personal fue grosero y el servicio malo",
            "La comida estaba terrible y no rica",
            "Esperamos demasiado y la comida llego tarde",
            "La pasta estaba mala y estoy descontento",
            "La comida no estaba buena y fria",
            "La peor experiencia y calidad pobre",
            "Estoy decepcionado por la mala comida",
        ],
    },
    fr: {
        Positive: [
            "Le repas etait delicieux et frais",
            "Le service etait excellent et chaleureux",
            "J adore ce restaurant et les pates parfaites",
            "Le diner etait fantastique et tres bon",
            "Nous avons passe une soiree formidable",
            "Une excellente experience avec un personnel aimable",
            "Le burger etait vraiment bon",
            "Tout etait delicieux et frais",
            "Les ingredients frais etaient excellents",
            "Le personnel etait gentil et le repas parfait",
        ],
        Neutral: [
            "Le repas et le service etaient corrects",
            "Le diner etait moyen et ordinaire",
            "Nous avons visite le restaurant lundi",
            "Le menu propose des pates pizza et boissons",
            "J ai commande un repas pour deux",
            "C etait correct sans rien de special",
            "Le restaurant est pres de l hotel",
            "Le repas est arrive a sept heures",
            "Ma reservation etait a six heures",
            "J ai pris un dejeuner classique",
        ],
        Negative: [
            "Le repas etait froid et le service lent",
            "Le diner etait horrible et decevant",
            "Je deteste ce restaurant le repas etait mauvais",
            "Le personnel etait impoli et le service mediocre",
            "Le repas etait terrible et pas bon",
            "Nous avons attendu trop longtemps et le repas etait froid",
            "Les pates etaient mauvaises et je suis decu",
            "Le repas n etait pas bon et froid",
            "La pire experience et une mauvaise qualite",
            "Je suis decu par le mauvais repas",
        ],
    },
};

const normalize = (value) => value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s']/g, " ")
    .replace(/\s+/g, " ")
    .trim();

function extractFeatures(text, language) {
    const words = normalize(text)
        .split(" ")
        .filter((word) => word && !stopWords[language].has(word));
    const features = [...words];

    for (let index = 0; index < words.length - 1; index += 1) {
        features.push(`${words[index]}_${words[index + 1]}`);
    }

    return features;
}

function trainModel() {
    return Object.fromEntries(
        Object.entries(trainingExamples).map(([language, examples]) => {
            const vocabulary = new Set();
            const statistics = Object.fromEntries(
                classes.map((sentiment) => [
                    sentiment,
                    { documents: 0, tokens: 0, frequencies: new Map() },
                ])
            );

            classes.forEach((sentiment) => {
                examples[sentiment].forEach((example) => {
                    const features = extractFeatures(example, language);
                    const sentimentStats = statistics[sentiment];
                    sentimentStats.documents += 1;
                    sentimentStats.tokens += features.length;

                    features.forEach((feature) => {
                        vocabulary.add(feature);
                        sentimentStats.frequencies.set(
                            feature,
                            (sentimentStats.frequencies.get(feature) || 0) + 1
                        );
                    });
                });
            });

            return [language, { vocabulary, statistics }];
        })
    );
}

const model = trainModel();

const sentimentWords = {
    Positive: new Set([
        "amazing", "awesome", "delicious", "excellent", "fantastic", "fresh",
        "good", "great", "happy", "love", "perfect", "tasty", "wonderful",
        "bueno", "buena", "delicioso", "deliciosa", "excelente", "fantastico",
        "fantastica", "fresco", "fresca", "genial", "encanta", "perfecto",
        "perfecta", "rico", "rica", "estupendo", "estupenda", "bon", "bonne",
        "delicieux", "delicieuse", "frais", "fraiche", "parfait", "parfaite",
        "formidable", "merveilleux", "merveilleuse",
    ]),
    Negative: new Set([
        "awful", "bad", "cold", "disappointed", "disappointing", "hate",
        "horrible", "late", "poor", "rude", "slow", "terrible", "unhappy",
        "worst", "malo", "mala", "frio", "fria", "decepcionado",
        "decepcionada", "odio", "tarde", "lento", "lenta", "peor", "mal",
        "mauvais", "mauvaise", "froid", "froide", "decu", "decevant",
        "decevante", "deteste", "lent", "lente", "pire",
    ]),
};
const negationWords = new Set([
    "not", "no", "never", "isnt", "wasnt", "dont", "didnt",
    "nunca", "jamais", "pas", "ne",
]);

function classifyWithNaiveBayes(features, language) {
    const { vocabulary, statistics } = model[language];
    const knownFeatures = features.filter((feature) => vocabulary.has(feature));

    if (knownFeatures.length === 0) {
        return { sentiment: "Neutral", confidence: 1 / classes.length };
    }

    const totalDocuments = classes.reduce(
        (total, sentiment) => total + statistics[sentiment].documents,
        0
    );
    const scores = Object.fromEntries(
        classes.map((sentiment) => {
            const sentimentStats = statistics[sentiment];
            let score = Math.log(sentimentStats.documents / totalDocuments);

            knownFeatures.forEach((feature) => {
                const count = sentimentStats.frequencies.get(feature) || 0;
                score += Math.log(
                    (count + 1) / (sentimentStats.tokens + vocabulary.size)
                );
            });

            return [sentiment, score];
        })
    );

    const highestScore = Math.max(...Object.values(scores));
    const probabilities = Object.fromEntries(
        classes.map((sentiment) => [
            sentiment,
            Math.exp(scores[sentiment] - highestScore),
        ])
    );
    const probabilityTotal = Object.values(probabilities)
        .reduce((total, probability) => total + probability, 0);
    const sentiment = classes.reduce((best, candidate) =>
        probabilities[candidate] > probabilities[best] ? candidate : best
    );

    return {
        sentiment,
        confidence: probabilities[sentiment] / probabilityTotal,
    };
}

function analyzeSentiment(comment, language = "en") {
    const modelLanguage = model[language] ? language : "en";
    const features = extractFeatures(comment, modelLanguage);
    const prediction = classifyWithNaiveBayes(features, modelLanguage);
    const tokens = normalize(comment).split(" ").filter(Boolean);
    const score = tokens.reduce((total, token, index) => {
        const negated = tokens
            .slice(Math.max(0, index - 3), index)
            .some((previous) => negationWords.has(previous));

        if (sentimentWords.Positive.has(token)) return total + (negated ? -1 : 1);
        if (sentimentWords.Negative.has(token)) return total + (negated ? 1 : -1);
        return total;
    }, 0);

    let sentiment = prediction.confidence < 0.45
        ? "Neutral"
        : prediction.sentiment;
    if (score > 0) sentiment = "Positive";
    if (score < 0) sentiment = "Negative";

    return { sentiment, score };
}

module.exports = { analyzeSentiment };
