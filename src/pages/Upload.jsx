import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";
import SpookyBackground from "../components/SpookyBackground";

export default function Upload() {
  const navigate = useNavigate();
  const [personName, setPersonName] = useState("");
  const [relation, setRelation] = useState("");
  const [whatsappText, setWhatsappText] = useState("");
  const [photo, setPhoto] = useState(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    localStorage.removeItem("personName");
    localStorage.removeItem("relation");
    localStorage.removeItem("whatsappText");
    localStorage.removeItem("personPhoto");
  }, []);

  const getStep = () => {
    if (whatsappText) return 3;
    if (relation) return 2;
    if (personName) return 1;
    return 0;
  };
  const step = getStep();

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => setWhatsappText(e.target.result);
    reader.readAsText(file);
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => setPhoto(e.target.result);
    reader.readAsDataURL(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => setWhatsappText(e.target.result);
    reader.readAsText(file);
  };

  const handleContinue = () => {
    if (!personName || !whatsappText) return;
    localStorage.setItem("personName", personName);
    localStorage.setItem("relation", relation);
    localStorage.setItem("whatsappText", whatsappText);
    if (photo) localStorage.setItem("personPhoto", photo);
    navigate("/processing");
  };

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen flex flex-col items-center justify-center px-6 py-12 relative overflow-hidden"
      style={{ background: '#080808' }}
    >
      <SpookyBackground />

      <div className="relative z-10 w-full max-w-md">

        {/* Logout button */}
        <div className="flex justify-end mb-4">
          <button
            onClick={handleLogout}
            className="text-gray-700 text-xs hover:text-gray-500 transition px-3 py-1.5 rounded-lg"
            style={{ border: '1px solid rgba(255,255,255,0.06)' }}
          >
            Sign out
          </button>
        </div>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="text-5xl mb-4 float"
            style={{ filter: 'drop-shadow(0 0 30px rgba(139,92,246,0.3))' }}>👻</div>
          <h1 className="text-4xl font-black mb-2 tracking-tight text-white">
            Who do you <span className="text-gradient">miss?</span>
          </h1>
          <p className="text-gray-500 text-sm">Tell us about them. We'll do the rest.</p>

          <div className="flex items-center gap-3 mt-4 mx-auto w-48">
            <div className="flex-1 h-px" style={{ background: 'linear-gradient(to right, transparent, rgba(255,255,255,0.1))' }}></div>
            <div className="w-1 h-1 rounded-full bg-purple-700"></div>
            <div className="flex-1 h-px" style={{ background: 'linear-gradient(to left, transparent, rgba(255,255,255,0.1))' }}></div>
          </div>
        </motion.div>

        {/* Progress bars */}
        <div className="flex gap-2 mb-7">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-0.5 flex-1 rounded-full overflow-hidden"
              style={{ background: 'rgba(255,255,255,0.06)' }}>
              <motion.div
                className="h-full rounded-full"
                style={{ background: 'linear-gradient(90deg, #4c1d95, #7c3aed)' }}
                initial={{ width: '0%' }}
                animate={{ width: i <= step ? '100%' : '0%' }}
                transition={{ duration: 0.5 }}
              />
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-4">

          {/* Photo */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
            <label className="text-gray-600 text-xs mb-2 block uppercase tracking-widest font-medium">Their photo (optional ✨)</label>
            <div
              onClick={() => document.getElementById("photoInput").click()}
              className="w-full rounded-xl p-4 cursor-pointer transition-all duration-300 flex items-center gap-4"
              style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)' }}
            >
              {photo ? (
                <>
                  <img src={photo} className="w-14 h-14 rounded-full object-cover"
                    style={{ border: '1px solid rgba(139,92,246,0.3)' }} />
                  <div>
                    <p className="text-gray-300 text-sm font-medium">Photo uploaded ✅</p>
                    <p className="text-gray-600 text-xs">Click to change</p>
                  </div>
                </>
              ) : (
                <>
                  <div className="w-14 h-14 rounded-full flex items-center justify-center text-xl"
                    style={{ background: 'rgba(255,255,255,0.03)', border: '1px dashed rgba(255,255,255,0.1)' }}>
                    📸
                  </div>
                  <div>
                    <p className="text-gray-300 text-sm">Upload their photo</p>
                    <p className="text-gray-600 text-xs">Their face will come alive when they speak</p>
                  </div>
                </>
              )}
            </div>
            <input id="photoInput" type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
          </motion.div>

          {/* Name */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }}>
            <label className="text-gray-600 text-xs mb-2 block uppercase tracking-widest font-medium">Their name</label>
            <input
              type="text"
              placeholder="e.g. Dadi, Papa, Rohan..."
              value={personName}
              onChange={e => setPersonName(e.target.value)}
              className="input-field w-full rounded-xl px-5 py-3.5 text-white placeholder-gray-700 text-sm"
            />
          </motion.div>

          {/* Relation */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
            <label className="text-gray-600 text-xs mb-2 block uppercase tracking-widest font-medium">Your relation</label>
            <input
              type="text"
              placeholder="e.g. Grandmother, Best Friend..."
              value={relation}
              onChange={e => setRelation(e.target.value)}
              className="input-field w-full rounded-xl px-5 py-3.5 text-white placeholder-gray-700 text-sm"
            />
          </motion.div>

          {/* WhatsApp Upload */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 }}>
            <label className="text-gray-600 text-xs mb-2 block uppercase tracking-widest font-medium">WhatsApp chat export</label>
            <motion.div
              onDragOver={e => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              onClick={() => document.getElementById("fileInput").click()}
              animate={{
                borderColor: dragging ? 'rgba(124,58,237,0.6)' : whatsappText ? 'rgba(124,58,237,0.3)' : 'rgba(255,255,255,0.06)',
                backgroundColor: dragging ? 'rgba(60,20,100,0.2)' : whatsappText ? 'rgba(60,20,100,0.1)' : 'rgba(255,255,255,0.015)',
              }}
              className="w-full rounded-xl p-7 text-center cursor-pointer border"
            >
              {whatsappText ? (
                <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }}>
                  <div className="text-3xl mb-2">✅</div>
                  <p className="text-gray-300 text-sm">Chat loaded!</p>
                  <p className="text-gray-600 text-xs mt-1">{(whatsappText.length / 1000).toFixed(1)}K characters</p>
                </motion.div>
              ) : (
                <div>
                  <div className="text-3xl mb-2">💬</div>
                  <p className="text-gray-400 text-sm">Drop your chat here</p>
                  <p className="text-gray-600 text-xs mt-1">WhatsApp → Chat → Export → Without Media</p>
                  <div className="mt-3 inline-block px-3 py-1 rounded-full text-xs text-gray-500"
                    style={{ border: '1px solid rgba(255,255,255,0.07)' }}>
                    Browse files
                  </div>
                </div>
              )}
            </motion.div>
            <input id="fileInput" type="file" accept=".txt" className="hidden" onChange={handleFileUpload} />
          </motion.div>

          {/* Button */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            whileHover={{ scale: personName && whatsappText ? 1.01 : 1 }}
            whileTap={{ scale: 0.99 }}
            onClick={handleContinue}
            disabled={!personName || !whatsappText}
            className="btn-primary w-full text-gray-200 font-medium py-4 rounded-xl text-sm disabled:opacity-20 disabled:cursor-not-allowed mt-1"
          >
            {personName && whatsappText ? `Bring back ${personName} →` : 'Fill in the details above'}
          </motion.button>

        </div>
      </div>
    </motion.div>
  );
}