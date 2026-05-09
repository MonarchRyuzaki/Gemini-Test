const sampleFeedback = {
  veryPositive:
    "I absolutely love this service! The team went above and beyond, and I couldn’t be happier with how smoothly everything went.",
  positive:
    "Overall, I’m satisfied with the product. It works well and arrived on time, though there’s room for minor improvements.",
  neutral:
    "The app does what it’s supposed to, but I didn’t find any features that really stood out.",
  negative:
    "I was disappointed by the customer support—they took too long to respond and didn’t resolve my issue fully.",
  veryNegative:
    "This has been the worst experience ever. The product broke after one use and nobody answers my emails. I want a full refund immediately.",
};

const sampleFeedbackArray = [
  {
    level: "veryPositive",
    text: sampleFeedback.veryPositive,
    response: {
      score: 0.98,
      reasoning:
        "The feedback uses exceptionally strong positive language such as 'absolutely love,' 'went above and beyond,' and 'couldn’t be happier,' indicating extreme satisfaction and a highly positive experience.",
    },
  },
  {
    level: "positive",
    text: sampleFeedback.positive,
    response: {
      score: 0.75,
      reasoning:
        "The feedback is predominantly positive, expressing satisfaction with the product's performance and timely delivery. The phrase 'room for minor improvements' introduces a slight negative nuance, but it's qualified as 'minor,' preventing a significant drop from a high positive score.",
    },
  },
  {
    level: "neutral",
    text: sampleFeedback.neutral,
    response: {
      score: -0.3,
      reasoning:
        "The first part of the feedback 'The app does what it’s supposed to' is neutral, indicating basic functionality. However, the 'but' introduces a negative aspect: 'I didn’t find any features that really stood out,' which suggests a lack of innovation or appeal, making the overall sentiment mildly negative due to unenthusiasm.",
    },
  },
  {
    level: "negative",
    text: sampleFeedback.negative,
    response: {
      score: -0.8,
      reasoning:
        "The feedback uses strong negative language like 'disappointed' and highlights two significant failures: slow response time and incomplete resolution of the issue. This indicates a very poor customer experience.",
    },
  },
  {
    level: "veryNegative",
    text: sampleFeedback.veryNegative,
    response: {
      score: -0.98,
      reasoning:
        "The feedback uses extremely negative language such as 'worst experience ever,' describes a product breaking after a single use, and highlights a lack of customer support ('nobody answers my emails'), culminating in an immediate demand for a full refund. This indicates severe dissatisfaction and a complete failure of both product and service.",
    },
  },
];
