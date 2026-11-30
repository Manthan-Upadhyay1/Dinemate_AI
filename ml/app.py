"""
Optional standalone Flask ML microservice (port 5001).
The Express backend calls ml/predict.py directly by default, or can proxy
here when ML_SERVICE_URL=http://127.0.0.1:5001 is set.
"""

from flask import Flask, jsonify, request
from predict import load_artifacts, predict_restaurants

app = Flask(__name__)


@app.get("/health")
def health():
    _, metrics = load_artifacts()
    return jsonify({"status": "ok", "model": metrics.get("model"), "accuracy": metrics.get("accuracy")})


@app.post("/predict")
def predict():
    payload = request.get_json(silent=True) or {}
    return jsonify(predict_restaurants(payload))


if __name__ == "__main__":
    load_artifacts()
    app.run(host="127.0.0.1", port=5001, debug=False)
