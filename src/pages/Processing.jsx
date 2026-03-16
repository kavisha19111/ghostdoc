import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { db, auth } from "../firebase";
import { collection, addDoc } from "firebase/firestore";
import { motion, AnimatePresence } from "framer-motion";
import SpookyBackground from "../components/SpookyBackground";

export default function Processing() {
  const navigate = useNavigate();
  const [statusIndex, setStatusIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);

  const statuses = [
    { text: "Reading their messages...", emoji: "📖" },
    { text: "Understanding how they spoke...", emoji: "🗣️" },
    { text: "Finding their favourite phrases...", emoji: "💬" },
    { text: "Mapping their memories...", emoji: "🧠" },
    { text: "Building their personality...", emoji: "✨" },
    { text: "Almost ready...", emoji: "💜" },
  ];

  useEffect(() => {
    const processData = async () => {
      const personName = localStorage.getItem("personName");
      const relation = localStorage.getItem("relation");
      const whatsappText = localStorage.getItem("whatsappText");

      for (let i = 0; i < statuses.length; i++) {
        setStatusIndex(i);
        setProgress((i + 1) * 16);
        await new Promise(r => setTimeout(r, 800));
      }

      try {
        const prompt = `
          You are analyzing a WhatsApp conversation export of a person named ${personName} (${relation}).
          Extract and return ONLY a valid JSON object with NO extra text, no markdown, no backticks:
          {
            "commonPhrases": ["phrase1", "phrase2"],
            "speechStyle": "detailed description of how they spoke",
            "topicsLoved": ["topic1", "topic2"],
            "emotionalPatterns": "how they expressed emotions",
            "languageMix": "what languages they used",
            "personalityTraits": ["trait1", "trait2"],
            "memories": ["memory1", "memory2"]
          }
          WhatsApp Export (first 30000 chars):
          ${whatsappText.substring(0, 30000)}
        `;

        const response = await fetch(
          "https://api.groq.com/openai/v1/chat/completions",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${import.meta.env.VITE_GROQ_API_KEY}`
            },
            body: JSON.stringify({
              model: "llama-3.3-70b-versatile",
              messages: [{ role: "user", content: prompt }],
              temperature: 0.7,
              max_tokens: 2000
            })
          }
        );

        const data = await response.json();
        if (!data.choices || !data.choices[0]) throw new Error("No response: " + JSON.stringify(data));

        const rawText = data.choices[0].message.content;
        const clean = rawText.replace(/```json|```/g, "").trim();
        const personality = JSON.parse(clean);

        const user = auth.currentUser;
        const docRef = await addDoc(
          collection(db, "users", user.uid, "persons"),
          {
            name: personName,
            relation: relation,
            personalityGraph: personality,
            memories: personality.memories,
            createdAt: new Date()
          }
        );

        setProgress(100);
        await new Promise(r => setTimeout(r, 1000));
        navigate(`/chat/${docRef.id}`);

      } catch (error) {
        console.error("Full error:", error);
        setError(error.message);
      }
    };

    processData();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen text-white flex flex-col items-center justify-center px-6 relative overflow-hidden"
      style={{ background: '#080808' }}
    >
      <SpookyBackground />

      <div className="relative z-10 flex flex-col items-center text-center max-w-sm">

        <motion.div
          className="text-8xl mb-10"
          animate={{ y: [-10, 10, -10], rotate: [-3, 3, -3] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          style={{ filter: 'drop-shadow(0 0 40px rgba(139,92,246,0.3))' }}
        >
          👻
        </motion.div>

        <div className="h-16 flex items-center justify-center mb-2">
          {error ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-3">
              <span className="text-2xl">❌</span>
              <h2 className="text-sm font-medium text-red-400">{error}</h2>
            </motion.div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={statusIndex}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="flex items-center gap-3"
              >
                <span className="text-2xl">{statuses[statusIndex]?.emoji}</span>
                <h2 className="text-xl font-semibold text-white">{statuses[statusIndex]?.text}</h2>
              </motion.div>
            </AnimatePresence>
          )}
        </div>

        <p className="text-gray-600 text-sm mb-10">Reading through every memory...</p>

        {/* Progress bar */}
        <div className="w-72 rounded-full h-px mb-4 overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
          <motion.div
            className="h-full rounded-full"
            style={{ background: 'linear-gradient(90deg, #3b0764, #7c3aed, #a78bfa)' }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          />
        </div>

        <motion.p
          className="text-gray-700 text-xs mb-10"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          {progress}% complete
        </motion.p>

        {/* Pills */}
        <div className="flex flex-wrap gap-2 justify-center max-w-xs">
          {["Extracting memories", "Analyzing speech", "Building personality", "Finding phrases"].map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: progress > i * 20 ? 0.8 : 0.15, scale: progress > i * 20 ? 1 : 0.9 }}
              transition={{ delay: i * 0.3 }}
              className="px-3 py-1.5 rounded-full text-xs text-gray-400"
              style={{ border: '1px solid rgba(255,255,255,0.07)', background: 'rgba(255,255,255,0.02)' }}
            >
              {item}
            </motion.div>
          ))}
        </div>

      </div>
    </motion.div>
  );
}