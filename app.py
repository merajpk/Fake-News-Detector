import re
import joblib
from flask import Flask, request, jsonify
from flask_cors import CORS
from transformers import pipeline

app = Flask(__name__, static_folder="frontend", static_url_path="")
CORS(app)

bert = pipeline("text-classification", model="./final_model", tokenizer="./final_model")
vec = joblib.load("tfidf_vectorizer.pkl")
ml_models = {
    "lr": joblib.load("lr_model.pkl"),
    "dt": joblib.load("dt_model.pkl"),
    "gb": joblib.load("gb_model.pkl"),
    "rf": joblib.load("rf_model.pkl"),
}

def clean_word(text):
    text = text.lower()
    text = re.sub(r'https?://\S+|www\.\S+', ' ', text)
    text = re.sub(r'\[.*?\]', ' ', text)
    text = re.sub(r'<.*?>+', ' ', text)
    text = re.sub(r'\n', ' ', text)
    text = re.sub(r'\w*\d\w*', ' ', text)
    text = re.sub(r'\W', ' ', text)
    return text

@app.route("/")
def home():
    return app.send_static_file("index.html")

@app.route("/predict", methods=["POST"])
def predict():
    news = (request.get_json() or {}).get("text", "").strip()
    if len(news.split()) < 20:
        return jsonify(error="Please enter at least 20 words."), 400

    cleaned = clean_word(news)
    preds = []  # (label, confidence) for each model

    r = bert(cleaned, truncation=True, max_length=256)[0]
    preds.append(("true" if r["label"] == "LABEL_1" else "fake", float(r["score"])))

    X = vec.transform([cleaned])
    for m in ml_models.values():
        p_true = float(m.predict_proba(X)[0][1])
        preds.append(("true", p_true) if p_true >= 0.5 else ("fake", 1 - p_true))

    true_votes = sum(1 for label, _ in preds if label == "true")
    verdict = "true" if true_votes > len(preds) / 2 else "fake"

    winners = [conf for label, conf in preds if label == verdict]
    percent = round(sum(winners) / len(winners) * 100, 1)

    return jsonify(verdict=verdict, percent=percent)
if __name__ == "__main__":
    app.run(port=5000)