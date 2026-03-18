import { useState } from "react";

export default function Remedies() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  const askAI = async () => {
    if (!question) return;

    setLoading(true);
    setAnswer("");

    try {
      const res = await fetch("/api/ai-remedy", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ question }),
      });

      const data = await res.json();
      setAnswer(data.answer || "No response from AI");
    } catch (err) {
      console.error(err);
      setAnswer("Error getting response");
    }

    setLoading(false);
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6">AI Health Assistant</h1>

      <div className="flex gap-3">
        <input
          className="border p-3 rounded w-full"
          placeholder="Type your health problem..."
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />

        <button
          onClick={askAI}
          className="bg-blue-600 text-white px-6 rounded"
        >
          Ask AI
        </button>
      </div>

      {loading && <p className="mt-4">Loading...</p>}

      {answer && (
        <div className="mt-6 bg-green-100 p-4 rounded">
          <h3 className="font-semibold mb-2">AI Suggestion:</h3>
          <p>{answer}</p>
        </div>
      )}
    </div>
  );
}