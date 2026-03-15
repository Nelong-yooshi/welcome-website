import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, UploadCloud, Music, Play, FileAudio, ExternalLink, Loader2, Sparkles, AlertCircle, Heart, CheckCircle2, Activity } from 'lucide-react';

// Use the new private Space endpoint
const HF_SPACE_URL = 'https://rlong30-welcome-demo-api.hf.space';

const EMOTION_EMOJI = {
  happy: '😄', joy: '😄',
  sad: '😢', sadness: '😢',
  angry: '😠', anger: '😠',
  fear: '😨', fearful: '😨',
  disgust: '🤢',
  surprise: '😲', surprised: '😲',
  neutral: '😐',
};

export default function DemoPage() {
  const [audioFile, setAudioFile] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState(null); // { type, data }
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    else if (e.type === 'dragleave') setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
  };

  const handleFile = (file) => {
    if (file?.type.startsWith('audio/')) {
      setAudioFile(file);
      setResult(null);
      setError(null);
    } else {
      setError('Please upload a valid audio file (WAV, MP3, etc.).');
    }
  };

  const analyzeAudio = async () => {
    if (!audioFile) { setError('Please upload an audio file first.'); return; }
    setIsAnalyzing(true);
    setError(null);
    setResult(null);
    try {
      const form = new FormData();
      form.append('file', audioFile);
      const res = await fetch(`${HF_SPACE_URL}/process`, { 
        method: 'POST', 
        headers: {
          'Authorization': 'Bearer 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'
        },
        body: form 
      });
      if (!res.ok) throw new Error(`Server error ${res.status}`);
      const json = await res.json();
      if (json.status === 'success') {
        setResult(json); // { type, data }
      } else {
        throw new Error(json.detail || 'Unknown error from API');
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'Analysis failed. Your Space may be sleeping — wait 30s and try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };



  return (
    <div style={{ minHeight: '100vh', background: '#0f1016', color: '#f8fafc', fontFamily: "'Inter', sans-serif" }}>
      {/* Background blobs */}
      <div style={{ position: 'fixed', top: '-10%', left: '-10%', width: '50vw', height: '50vw', borderRadius: '50%', background: 'rgba(59,130,246,0.15)', filter: 'blur(100px)', zIndex: 0, pointerEvents: 'none' }} />
      <div style={{ position: 'fixed', bottom: '-20%', right: '-10%', width: '60vw', height: '60vw', borderRadius: '50%', background: 'rgba(139,92,246,0.15)', filter: 'blur(100px)', zIndex: 0, pointerEvents: 'none' }} />

      <div style={{ position: 'relative', zIndex: 1, maxWidth: '700px', margin: '0 auto', padding: '40px 20px' }}>
        
        {/* Back button */}
        <motion.a
          href="/"
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: '#94a3b8', fontSize: '14px', textDecoration: 'none', marginBottom: '32px' }}
          whileHover={{ color: '#fff' }}
        >
          <ArrowLeft size={16} /> Back to Onboarding
        </motion.a>

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} style={{ textAlign: 'center', marginBottom: '40px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', background: 'rgba(255,255,255,0.03)', padding: '10px 22px', borderRadius: '100px', border: '1px solid rgba(255,255,255,0.08)', marginBottom: '20px' }}>
            <Sparkles size={16} color="#8b5cf6" />
            <span style={{ fontSize: '13px', fontWeight: '500', color: '#c4b5fd' }}>Segora Voice Analysis Demo</span>
          </div>
          <h1 style={{ fontFamily: "'Outfit', sans-serif", fontSize: '44px', fontWeight: '800', marginBottom: '12px', lineHeight: 1.1 }}>
            Test Your{' '}
            <span style={{ background: 'linear-gradient(90deg, #3b82f6, #8b5cf6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Emotion AI
            </span>
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '17px', maxWidth: '450px', margin: '0 auto', lineHeight: 1.6 }}>
            Upload an audio file and see your HuggingFace model analyze the emotion in real time.
          </p>
        </motion.div>

        {/* Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '24px', padding: '40px', backdropFilter: 'blur(16px)' }}
        >
          {/* Upload */}
          <div style={{ marginBottom: '28px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', fontSize: '15px', fontWeight: '600', color: '#e2e8f0' }}>
              <Music size={18} color="#8b5cf6" /> Upload Audio File
            </label>
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              style={{
                border: `2px dashed ${dragActive || audioFile ? 'rgba(59,130,246,0.6)' : 'rgba(255,255,255,0.15)'}`,
                borderRadius: '16px',
                padding: '48px 24px',
                textAlign: 'center',
                cursor: 'pointer',
                background: dragActive ? 'rgba(59,130,246,0.05)' : audioFile ? 'rgba(34,197,94,0.04)' : 'rgba(255,255,255,0.02)',
                transition: 'all 0.3s',
              }}
            >
              <input type="file" accept="audio/*" ref={fileInputRef} style={{ display: 'none' }} onChange={(e) => handleFile(e.target.files[0])} />
              {audioFile ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '52px', height: '52px', borderRadius: '50%', background: 'rgba(52,211,153,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <CheckCircle2 color="#34d399" size={26} />
                  </div>
                  <div style={{ color: '#fff', fontWeight: '500', fontSize: '16px' }}>{audioFile.name}</div>
                  <div style={{ color: '#94a3b8', fontSize: '13px' }}>{(audioFile.size / 1024 / 1024).toFixed(2)} MB · click to change</div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
                  <UploadCloud color="#94a3b8" size={52} />
                  <div style={{ color: '#e2e8f0', fontSize: '16px', fontWeight: '500' }}>Drag & drop audio here</div>
                  <div style={{ color: '#94a3b8', fontSize: '14px' }}>WAV, MP3, OGG, FLAC supported</div>
                </div>
              )}
            </div>
          </div>

          {/* Error */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', padding: '14px 16px', borderRadius: '12px', color: '#fca5a5', fontSize: '14px', marginBottom: '20px', lineHeight: 1.6 }}
              >
                ⚠️ {error}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Analyze Button */}
          <button
            onClick={analyzeAudio}
            disabled={isAnalyzing || !audioFile}
            style={{
              width: '100%',
              background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
              color: 'white',
              padding: '16px',
              borderRadius: '14px',
              fontWeight: '600',
              fontSize: '16px',
              border: 'none',
              cursor: isAnalyzing || !audioFile ? 'not-allowed' : 'pointer',
              opacity: isAnalyzing || !audioFile ? 0.6 : 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              transition: 'all 0.3s',
              fontFamily: "'Inter', sans-serif",
              boxShadow: '0 4px 20px rgba(59,130,246,0.25)',
            }}
          >
            {isAnalyzing ? <><Activity size={20} /> ANALYZING...</> : <><Play size={20} /> ANALYZE EMOTION</>}
          </button>

          {/* Results */}
          <AnimatePresence>
            {result && (
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} style={{ marginTop: '28px' }}>
                <div style={{ fontSize: '11px', color: 'var(--text-muted, #94a3b8)', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '12px', fontWeight: '600' }}>
                  Result — <span style={{ color: '#c4b5fd' }}>{result.type}</span>
                </div>

                {result.type === 'text' && (() => {
                  // Try to parse as emotion JSON array for bar chart rendering
                  let parsed = null;
                  try { parsed = JSON.parse(result.data); } catch (_) {}
                  const arr = Array.isArray(parsed) ? parsed : null;
                  const top = arr ? [...arr].sort((a, b) => b.score - a.score)[0] : null;
                  return (
                    <>
                      {top && (
                        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                          <div style={{ fontSize: '72px', lineHeight: 1, marginBottom: '8px' }}>
                            {EMOTION_EMOJI[top.label?.toLowerCase()] || '🎵'}
                          </div>
                          <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: '28px', fontWeight: '700', textTransform: 'capitalize', color: '#fff' }}>{top.label}</div>
                          <div style={{ color: '#94a3b8', marginTop: '4px' }}>Confidence: <strong style={{ color: '#60a5fa' }}>{(top.score * 100).toFixed(1)}%</strong></div>
                        </div>
                      )}
                      {arr ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                          {[...arr].sort((a, b) => b.score - a.score).map((item) => (
                            <div key={item.label}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px' }}>
                                <span style={{ color: '#e2e8f0', textTransform: 'capitalize' }}>{item.label}</span>
                                <span style={{ color: '#94a3b8' }}>{(item.score * 100).toFixed(1)}%</span>
                              </div>
                              <div style={{ height: '6px', borderRadius: '4px', background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
                                <motion.div initial={{ width: 0 }} animate={{ width: `${item.score * 100}%` }} transition={{ duration: 0.7, ease: 'easeOut' }}
                                  style={{ height: '100%', borderRadius: '4px', background: 'linear-gradient(90deg, #3b82f6, #8b5cf6)' }} />
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div style={{ background: 'rgba(0,0,0,0.3)', padding: '16px 20px', borderRadius: '12px' }}>
                          <p style={{ color: '#e2e8f0', whiteSpace: 'pre-wrap', fontSize: '14px', lineHeight: 1.7, margin: 0 }}>{result.data}</p>
                        </div>
                      )}
                    </>
                  );
                })()}

                {result.type === 'image' && (
                  <img src={result.data} alt="Result" style={{ maxWidth: '100%', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.08)' }} />
                )}

                {result.type === 'video' && (
                  <video controls src={result.data} style={{ maxWidth: '100%', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.08)' }} />
                )}

                {result.type === 'audio' && (
                  <audio controls src={result.data} style={{ width: '100%' }} />
                )}

                {!['text', 'image', 'video', 'audio'].includes(result.type) && (
                  <p style={{ color: '#fca5a5' }}>未知的資料類型</p>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <p style={{ textAlign: 'center', color: '#475569', fontSize: '13px', marginTop: '24px' }}>
          Powered by your HuggingFace Space · <code style={{ color: '#64748b' }}>Rlong30/audio-api</code>
        </p>
      </div>
    </div>
  );
}
