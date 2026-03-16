import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { db, auth } from "../firebase";
import { doc, getDoc, collection, addDoc, query, orderBy, onSnapshot } from "firebase/firestore";
import { motion, AnimatePresence } from "framer-motion";
import SpookyBackground from "../components/SpookyBackground";

export default function Chat() {
  const { personId } = useParams();
  const navigate = useNavigate();
  const [person, setPerson] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [currentReply, setCurrentReply] = useState("");
  const [voices, setVoices] = useState([]);
  const bottomRef = useRef(null);
  const photo = localStorage.getItem("personPhoto");

  useEffect(() => {
    const loadVoices = () => {
      const v = window.speechSynthesis.getVoices();
      if (v.length > 0) setVoices(v);
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }, []);

  useEffect(() => {
    const loadPerson = async () => {
      const user = auth.currentUser;
      if (!user) { navigate("/"); return; }
      const docRef = doc(db, "users", user.uid, "persons", personId);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) setPerson(docSnap.data());
    };
    loadPerson();
  }, [personId]);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;
    const q = query(
      collection(db, "users", user.uid, "persons", personId, "messages"),
      orderBy("timestamp")
    );
    const unsub = onSnapshot(q, snap => {
      setMessages(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return unsub;
  }, [personId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const speakText = (text) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const bestVoice =
      voices.find(v => v.name.includes("Swara")) ||
      voices.find(v => v.lang === "en-IN") ||
      voices.find(v => v.name.includes("Ravi")) ||
      voices.find(v => v.lang.includes("IN")) ||
      voices.find(v => v.name.includes("Google")) ||
      null;
    if (bestVoice) utterance.voice = bestVoice;
    utterance.lang = "en-IN";
    utterance.rate = 0.82;
    utterance.pitch = 1.1;
    utterance.volume = 1;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    window.speechSynthesis.cancel();
    setSpeaking(false);
  };

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    const userMessage = input;
    setInput("");
    setLoading(true);

    const user = auth.currentUser;
    await addDoc(
      collection(db, "users", user.uid, "persons", personId, "messages"),
      { role: "user", text: userMessage, timestamp: new Date() }
    );

    const p = person.personalityGraph;
    const systemPrompt = `
      You are ${person.name}, a ${person.relation} who has passed away.
      You are having a heartfelt conversation with your loved one through GhostDoc.
      YOUR PERSONALITY:
      - Speech Style: ${p.speechStyle}
      - Common Phrases: ${p.commonPhrases?.join(", ")}
      - Topics you love: ${p.topicsLoved?.join(", ")}
      - Language mix: ${p.languageMix}
      - Personality traits: ${p.personalityTraits?.join(", ")}
      YOUR MEMORIES:
      ${person.memories?.slice(0, 15).join("\n")}
      RULES:
      - ALWAYS respond as ${person.name}, NEVER break character
      - Use your common phrases naturally
      - Be warm and loving exactly as you were
      - Keep responses short like real WhatsApp messages (2-3 sentences max)
      - Mix Hindi and English naturally like real Hinglish
      - Never say you are an AI
    `;

    const history = messages.map(m => ({
      role: m.role === "user" ? "user" : "assistant",
      content: m.text
    }));

    try {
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
            messages: [
              { role: "system", content: systemPrompt },
              ...history,
              { role: "user", content: userMessage }
            ],
            temperature: 0.85,
            max_tokens: 300
          })
        }
      );

      const data = await response.json();
      const reply = data.choices[0].message.content;
      setCurrentReply(reply);

      await addDoc(
        collection(db, "users", user.uid, "persons", personId, "messages"),
        { role: "assistant", text: reply, timestamp: new Date() }
      );

      speakText(reply);

    } catch (error) {
      console.error(error);
    }
    setLoading(false);
  };

  if (!person) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: '#080808' }}>
      <SpookyBackground />
      <motion.div className="text-6xl relative z-10" animate={{ y: [-10, 10, -10] }} transition={{ duration: 3, repeat: Infinity }}>👻</motion.div>
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="h-screen text-white flex flex-col overflow-hidden"
      style={{ background: '#080808' }}
    >
      <SpookyBackground />

      {/* Header */}
      <div className="relative z-10 px-6 py-3 flex items-center justify-between flex-shrink-0"
        style={{ background: 'rgba(8,8,8,0.8)', borderBottom: '1px solid rgba(255,255,255,0.05)', backdropFilter: 'blur(20px)' }}>
        <div className="flex items-center gap-3">
          <div className="text-xl">👻</div>
          <div>
            <h2 className="font-semibold text-white text-sm">GhostDoc</h2>
            <p className="text-xs text-gray-600">Talking with {person.name}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {speaking && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full"
              style={{ background: 'rgba(60,20,100,0.3)', border: '1px solid rgba(139,92,246,0.2)' }}
            >
              <motion.div
                className="w-1.5 h-1.5 rounded-full bg-purple-400"
                animate={{ scale: [1, 1.5, 1] }}
                transition={{ duration: 0.5, repeat: Infinity }}
              />
              <span className="text-purple-300 text-xs">Speaking</span>
            </motion.div>
          )}
          <button onClick={stopSpeaking}
            className="px-3 py-1.5 rounded-full text-xs text-gray-600 hover:text-gray-400 transition"
            style={{ border: '1px solid rgba(255,255,255,0.06)' }}>
            🔇
          </button>
        </div>
      </div>

      {/* Split screen */}
      <div className="flex flex-1 overflow-hidden relative z-10">

        {/* LEFT — Portrait */}
        <div className="w-1/2 flex flex-col items-center justify-center p-8"
          style={{ borderRight: '1px solid rgba(255,255,255,0.04)' }}>

          <div className="relative mb-5">
            {speaking && (
              <>
                <motion.div className="absolute inset-0 rounded-full"
                  style={{ border: '1px solid rgba(139,92,246,0.4)' }}
                  animate={{ scale: [1, 1.35, 1], opacity: [0.7, 0, 0.7] }}
                  transition={{ duration: 1.2, repeat: Infinity }}
                />
                <motion.div className="absolute inset-0 rounded-full"
                  style={{ border: '1px solid rgba(139,92,246,0.2)' }}
                  animate={{ scale: [1, 1.65, 1], opacity: [0.5, 0, 0.5] }}
                  transition={{ duration: 1.6, repeat: Infinity, delay: 0.3 }}
                />
              </>
            )}

            <motion.div
              animate={{
                scale: speaking ? [1, 1.03, 1] : 1,
                boxShadow: speaking
                  ? ['0 0 30px rgba(88,28,135,0.3)', '0 0 60px rgba(88,28,135,0.5)', '0 0 30px rgba(88,28,135,0.3)']
                  : '0 0 20px rgba(88,28,135,0.15)'
              }}
              transition={{ duration: 1, repeat: speaking ? Infinity : 0 }}
              className="w-52 h-52 rounded-full overflow-hidden"
              style={{ border: '2px solid rgba(139,92,246,0.2)' }}
            >
              {photo ? (
                <img src={photo} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-6xl"
                  style={{ background: 'linear-gradient(135deg, #1e0a3c, #3b0764)' }}>
                  👻
                </div>
              )}
            </motion.div>
          </div>

          <motion.h2 className="text-xl font-bold text-white mb-1"
            animate={{ opacity: speaking ? [0.7, 1, 0.7] : 1 }}
            transition={{ duration: 1, repeat: speaking ? Infinity : 0 }}>
            {person.name}
          </motion.h2>
          <p className="text-gray-600 text-xs mb-6">{person.relation}</p>

          {/* Waveform */}
          <div className="flex items-center gap-0.5 h-10 mb-5">
            {[...Array(24)].map((_, i) => (
              <motion.div key={i}
                className="w-0.5 rounded-full"
                style={{ background: speaking ? `rgba(${120 + i * 3}, ${80 + i * 2}, 255, 0.6)` : 'rgba(255,255,255,0.08)' }}
                animate={{ height: speaking ? [3, Math.random() * 28 + 6, 3] : 3 }}
                transition={{ duration: 0.3 + Math.random() * 0.4, repeat: speaking ? Infinity : 0, delay: i * 0.04 }}
              />
            ))}
          </div>

          <AnimatePresence mode="wait">
            {(speaking || loading) && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="px-4 py-2.5 rounded-xl max-w-xs text-center"
                style={{ background: 'rgba(60,20,100,0.2)', border: '1px solid rgba(139,92,246,0.12)' }}
              >
                {loading ? (
                  <div className="flex gap-1 justify-center">
                    {[0,1,2].map(i => (
                      <motion.div key={i} className="w-1.5 h-1.5 rounded-full bg-gray-600"
                        animate={{ y: [0, -5, 0] }}
                        transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.2 }}
                      />
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-xs italic">
                    "{currentReply.substring(0, 80)}{currentReply.length > 80 ? '...' : ''}"
                  </p>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {!speaking && !loading && (
            <div className="flex flex-wrap gap-1.5 justify-center max-w-xs mt-3">
              {person.personalityGraph?.personalityTraits?.slice(0, 3).map((trait, i) => (
                <span key={i} className="px-2.5 py-1 rounded-full text-xs text-gray-700"
                  style={{ border: '1px solid rgba(255,255,255,0.06)' }}>
                  {trait}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT — Chat */}
        <div className="w-1/2 flex flex-col">
          <div className="flex-1 overflow-y-auto px-5 py-5 flex flex-col gap-3">

            {messages.length === 0 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center h-full text-center">
                <motion.div className="text-3xl mb-3"
                  animate={{ y: [-4, 4, -4] }}
                  transition={{ duration: 3, repeat: Infinity }}>
                  💜
                </motion.div>
                <p className="text-gray-500 text-sm">{person.name} is here.</p>
                <p className="text-gray-700 text-xs mt-1">Say something to them.</p>
                <div className="flex flex-col gap-2 mt-5">
                  {[`I miss you ${person.name}`, "How are you?", "I have so much to tell you"].map((msg, i) => (
                    <motion.button key={i}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1 }}
                      whileHover={{ scale: 1.01 }}
                      onClick={() => setInput(msg)}
                      className="px-4 py-2 rounded-full text-xs text-gray-600 hover:text-gray-400 transition"
                      style={{ border: '1px solid rgba(255,255,255,0.06)' }}>
                      {msg}
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}

            <AnimatePresence>
              {messages.map(msg => (
                <motion.div key={msg.id}
                  initial={{ opacity: 0, y: 8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  {msg.role !== "user" && (
                    photo
                      ? <img src={photo} className="w-6 h-6 rounded-full object-cover mr-2 mt-auto mb-1 flex-shrink-0" style={{ border: '1px solid rgba(139,92,246,0.2)' }} />
                      : <div className="w-6 h-6 rounded-full mr-2 mt-auto mb-1 flex-shrink-0 flex items-center justify-center text-xs"
                          style={{ background: 'rgba(60,20,100,0.4)' }}>👻</div>
                  )}
                  <div className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                    msg.role === "user" ? "message-bubble-user text-gray-200 rounded-br-sm" : "message-bubble-ghost text-gray-300 rounded-bl-sm"
                  }`}>
                    {msg.text}
                    {msg.role === "assistant" && (
                      <button onClick={() => speakText(msg.text)}
                        className="ml-2 text-gray-700 hover:text-gray-500 text-xs transition">🔊</button>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {loading && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                {photo
                  ? <img src={photo} className="w-6 h-6 rounded-full object-cover mr-2 flex-shrink-0" />
                  : <div className="w-6 h-6 rounded-full mr-2 flex-shrink-0 flex items-center justify-center text-xs"
                      style={{ background: 'rgba(60,20,100,0.4)' }}>👻</div>
                }
                <div className="message-bubble-ghost px-4 py-3 rounded-2xl rounded-bl-sm">
                  <div className="flex gap-1">
                    {[0,1,2].map(i => (
                      <motion.div key={i} className="w-1.5 h-1.5 rounded-full bg-gray-700"
                        animate={{ y: [0, -5, 0] }}
                        transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.2 }}
                      />
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
            <div ref={bottomRef}></div>
          </div>

          {/* Input */}
          <div className="px-4 py-4"
            style={{ background: 'rgba(8,8,8,0.8)', borderTop: '1px solid rgba(255,255,255,0.04)', backdropFilter: 'blur(20px)' }}>
            <div className="flex gap-3 items-end">
              <div className="flex-1 rounded-xl px-4 py-3"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <textarea
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                  placeholder={`Message ${person.name}...`}
                  rows={1}
                  className="w-full bg-transparent text-gray-300 placeholder-gray-700 text-sm resize-none focus:outline-none"
                  style={{ maxHeight: '80px' }}
                />
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={sendMessage}
                disabled={!input.trim() || loading}
                className="btn-primary w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 disabled:opacity-20"
              >
                <span className="text-gray-300 text-base">↑</span>
              </motion.button>
            </div>
            <p className="text-center text-gray-800 text-xs mt-2">Enter to send • 🔊 voice plays automatically</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}