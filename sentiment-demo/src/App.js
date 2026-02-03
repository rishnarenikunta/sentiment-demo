import { useState } from "react";
import "./App.css";

const API_URL =
  "https://router.huggingface.co/hf-inference/models/cardiffnlp/twitter-roberta-base-sentiment";

const LABEL_MAP = {
  LABEL_0: "Negative",
  LABEL_1: "Neutral",
  LABEL_2: "Positive",
};

function App() {
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function analyzeSentiment() {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.REACT_APP_HF_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ inputs: text }),
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data = await res.json();
      setResult(data);
    } catch (err) {
      setError("Failed to analyze sentiment.");
    } finally {
      setLoading(false);
    }
  }

  let sentiment = null;
  let confidence = null;

  if (result) {
    const predictions = result[0];
    const best = predictions.reduce((a, b) =>
      b.score > a.score ? b : a
    );
    sentiment = LABEL_MAP[best.label];
    confidence = (best.score * 100).toFixed(2);
  }

  return (
    <div className="container">
      <h2>Sentiment Analyzer</h2>
      <p className="subtitle">
        Type a statement and analyze its sentiment using a Machine Learning API
      </p>

      <textarea
        rows={4}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Enter a statement..."
      />

      <button onClick={analyzeSentiment} disabled={!text || loading}>
        {loading ? "Analyzing..." : "Analyze Sentiment"}
      </button>

      {sentiment && (
        <div className="result">
          <p>
            <strong>Sentiment:</strong> {sentiment}
          </p>
          <p>
            <strong>Confidence:</strong> {confidence}%
          </p>
        </div>
      )}

      {error && <p className="error">{error}</p>}
    </div>
  );
}

export default App;
