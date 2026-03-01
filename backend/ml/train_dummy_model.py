import os
import pickle
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression

# Training data
urls = [
    "http://example.com/home",
    "http://google.com/search",
    "http://test.com?id=1 OR 1=1",
    "http://evil.com?q=<script>alert(1)</script>",
]

labels = [
    "Normal",
    "Normal",
    "SQL Injection",
    "XSS",
]

# Train vectorizer and model
vectorizer = TfidfVectorizer()
X = vectorizer.fit_transform(urls)

model = LogisticRegression(max_iter=1000)
model.fit(X, labels)

# Save to backend/ml/models/
save_dir = os.path.join(os.path.dirname(__file__), "models")
os.makedirs(save_dir, exist_ok=True)

model_path = os.path.join(save_dir, "model.pkl")
vectorizer_path = os.path.join(save_dir, "vectorizer.pkl")

with open(model_path, "wb") as f:
    pickle.dump(model, f)

with open(vectorizer_path, "wb") as f:
    pickle.dump(vectorizer, f)

print(f"Model saved to:      {model_path}")
print(f"Vectorizer saved to: {vectorizer_path}")
print("Dummy model training complete.")
