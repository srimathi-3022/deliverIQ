from models import SentimentType

POSITIVE_KEYWORDS = ["excellent", "great", "good", "amazing", "wonderful", "fantastic", "love", "perfect", "happy", "satisfied", "best"]
NEGATIVE_KEYWORDS = ["bad", "terrible", "awful", "horrible", "poor", "disappointed", "worst", "hate", "angry", "unhappy", "dissatisfied"]

def analyze_sentiment(text: str) -> str:
    text_lower = text.lower()

    positive_count = sum(1 for word in POSITIVE_KEYWORDS if word in text_lower)
    negative_count = sum(1 for word in NEGATIVE_KEYWORDS if word in text_lower)

    if positive_count > negative_count and positive_count > 0:
        return SentimentType.positive
    elif negative_count > positive_count and negative_count > 0:
        return SentimentType.negative
    else:
        return SentimentType.neutral
