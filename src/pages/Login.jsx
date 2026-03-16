import { signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "../firebase";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import SpookyBackground from "../components/SpookyBackground";

export default function Login() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
      navigate("/upload");
    } catch (error) {
      console.error(error);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden"
      style={{ background: '#080808' }}>
      <SpookyBackground />

      <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-md">
        <div className="text-8xl mb-6 float"
          style={{ filter: 'drop-shadow(0 0 40px rgba(139,92,246,0.25))' }}>
          👻
        </div>

        <h1 className="text-7xl font-black mb-4 tracking-tight">
          <span className="text-white">Ghost</span>
          <span className="text-gradient">Doc</span>
        </h1>

        <div className="flex items-center gap-3 mb-5 w-48">
          <div className="flex-1 h-px" style={{ background: 'linear-gradient(to right, transparent, rgba(255,255,255,0.1))' }}></div>
          <div className="w-1 h-1 rounded-full bg-purple-800"></div>
          <div className="flex-1 h-px" style={{ background: 'linear-gradient(to left, transparent, rgba(255,255,255,0.1))' }}></div>
        </div>

        <p className="text-lg text-gray-400 mb-3 font-light">One more conversation.</p>
        <p className="text-gray-600 text-sm mb-10 max-w-xs leading-relaxed">
          Upload their messages, photos, and voice notes.
          Watch AI bring them back — just for you.
        </p>

        <button
          onClick={handleLogin}
          disabled={loading}
          className="btn-primary flex items-center gap-3 text-gray-200 font-medium px-8 py-4 rounded-xl"
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
              <span className="text-gray-400 text-sm">Connecting...</span>
            </>
          ) : (
            <>
              <img src="https://www.google.com/favicon.ico" className="w-4 h-4 opacity-70" />
              <span className="text-sm">Continue with Google</span>
            </>
          )}
        </button>

        <div className="flex gap-10 mt-12">
          {[
            { number: "10K+", label: "Memories preserved" },
            { number: "100%", label: "Private & secure" },
            { number: "∞", label: "Conversations" },
          ].map((stat, i) => (
            <div key={i} className="text-center">
              <div className="text-gray-400 font-semibold">{stat.number}</div>
              <div className="text-gray-700 text-xs mt-0.5">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}