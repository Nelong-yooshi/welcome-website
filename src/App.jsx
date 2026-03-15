import React, { useState, useEffect, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import confetti from 'canvas-confetti';
import { ArrowDown, ArrowRight, Cpu, Sparkles, UploadCloud, Terminal, ShieldCheck, CheckCircle2, ChevronRight, Music, MapPin, Phone, Globe, Github, Code2, ExternalLink, Layers, Rocket } from 'lucide-react';
import './App.css';

const ALL_SECTIONS = [
  { id: 'welcome', label: 'Welcome Protocol' },
  { id: 'task', label: 'Mission Briefing' },
  { id: 'submit', label: 'Resources & Submit' },
  { id: 'success', label: 'Completion' },
];

// 3D Tilt Card Component
const TiltCard = ({ children }) => {
  const ref = useRef(null);
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);

  const handleMouseMove = (e) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const rY = ((mouseX / width) * 30 - 15);
    const rX = -((mouseY / height) * 30 - 15);

    setRotateX(rX);
    setRotateY(rY);
  };

  const handleMouseLeave = () => {
    setRotateX(0);
    setRotateY(0);
  };

  return (
    <div className="card-perspective" ref={ref} onMouseMove={handleMouseMove} onMouseLeave={handleMouseLeave}>
      <motion.div
        animate={{ rotateX, rotateY }}
        transition={{ type: "spring", stiffness: 400, damping: 25 }}
        style={{ transformStyle: "preserve-3d" }}
        className="id-card"
      >
        {children}
      </motion.div>
    </div>
  );
};

// Scroll Reveal Text Component
const RevealText = ({ text }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: false, margin: "-20%" });

  return (
    <h1 ref={ref} className={`scroll-reveal-text ${isInView ? 'in-view' : ''}`}>
      {text}
    </h1>
  );
};

const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxZ9tocfv4ZBAOV75eM2niDJIRcz44Kp8BFltBrzvB5TEb7BrlF0Hfh8_qd-Vr1t6KiRQ/exec';

function App() {
  const [activeSection, setActiveSection] = useState('welcome');
  const [files, setFiles] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const [uploadState, setUploadState] = useState('idle'); // idle, uploading, done, error
  const [confettiFired, setConfettiFired] = useState(false);
  const [danceActive, setDanceActive] = useState(false);
  const [danceDone, setDanceDone] = useState(false);
  const [taskSlide, setTaskSlide] = useState(0);
  const [briefingSlide, setBriefingSlide] = useState(0);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  // Test audio upload state for submit slide
  const [analyzeFile, setAnalyzeFile] = useState(null);
  const [analyzeState, setAnalyzeState] = useState('idle'); // idle, loading, done, error
  const [analyzeResult, setAnalyzeResult] = useState(null); // { type, data }
  const analyzeFileRef = React.useRef(null);
  const [analyzeDragActive, setAnalyzeDragActive] = useState(false);
  const TOTAL_TASK_SLIDES = 2;
  const TOTAL_BRIEFING_SLIDES = 2;

  const HF_SPACE_URL = 'https://rlong30-audio-api.hf.space';

  // Available sections dynamically change based on upload complete state
  const currentSections = uploadState === 'done' ? ALL_SECTIONS : ALL_SECTIONS.slice(0, 3);
  const activeIndex = currentSections.findIndex(s => s.id === activeSection);
  const activePercent = currentSections.length > 1 ? (activeIndex / (currentSections.length - 1)) * 100 : 0;

  // Track active section on scroll
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id);
          if (entry.target.id === 'success' && !danceDone) {
            setDanceActive(true);
            setDanceDone(true);
            // Freeze scroll
            document.body.style.overflow = 'hidden';
            const scrollArea = document.querySelector('.main-scroll-area');
            if (scrollArea) scrollArea.style.overflowY = 'hidden';
            setTimeout(() => {
              setDanceActive(false);
              document.body.style.overflow = '';
              if (scrollArea) scrollArea.style.overflowY = 'scroll';
              // Fire confetti AFTER dance ends
              if (!confettiFired) {
                fireConfetti();
                setConfettiFired(true);
              }
            }, 3200);
          }
        }
      });
    }, { threshold: 0.5 });

    currentSections.forEach(section => {
      const element = document.getElementById(section.id);
      if (element) {
        observer.observe(element);
      }
    });

    return () => observer.disconnect();
  }, [currentSections, confettiFired, danceDone]);

  // JS-based wheel snapping: one scroll = one page (with horizontal support for task & submit)
  useEffect(() => {
    const scrollArea = document.querySelector('.main-scroll-area');
    if (!scrollArea) return;
    let isSnapping = false;

    const handleWheel = (e) => {
      e.preventDefault();
      if (isSnapping) return;
      isSnapping = true;

      const sections = scrollArea.querySelectorAll('.section');
      const scrollTop = scrollArea.scrollTop;
      const vh = window.innerHeight;
      const currentIndex = Math.round(scrollTop / vh);

      const sectionId = sections[currentIndex]?.id;

      if (sectionId === 'task') {
        // Horizontal slide navigation within task (Section 2)
        if (e.deltaY > 0) {
          setBriefingSlide(prev => {
            if (prev < TOTAL_BRIEFING_SLIDES - 1) return prev + 1;
            const nextSection = sections[currentIndex + 1];
            if (nextSection) nextSection.scrollIntoView({ behavior: 'smooth' });
            return prev;
          });
        } else {
          setBriefingSlide(prev => {
            if (prev > 0) return prev - 1;
            const prevSection = sections[currentIndex - 1];
            if (prevSection) prevSection.scrollIntoView({ behavior: 'smooth' });
            return prev;
          });
        }
      } else if (sectionId === 'submit') {
        // Horizontal slide navigation within submit (Section 3)
        if (e.deltaY > 0) {
          setTaskSlide(prev => {
            if (prev < TOTAL_TASK_SLIDES - 1) return prev + 1;
            const nextSection = sections[currentIndex + 1];
            if (nextSection) nextSection.scrollIntoView({ behavior: 'smooth' });
            return prev;
          });
        } else {
          setTaskSlide(prev => {
            if (prev > 0) return prev - 1;
            const prevSection = sections[currentIndex - 1];
            if (prevSection) prevSection.scrollIntoView({ behavior: 'smooth' });
            return prev;
          });
        }
      } else {
        // Normal vertical scrolling
        if (e.deltaY > 0 && currentIndex < sections.length - 1) {
          sections[currentIndex + 1].scrollIntoView({ behavior: 'smooth' });
        } else if (e.deltaY < 0 && currentIndex > 0) {
          sections[currentIndex - 1].scrollIntoView({ behavior: 'smooth' });
        }
      }

      setTimeout(() => { isSnapping = false; }, 800);
    };

    scrollArea.addEventListener('wheel', handleWheel, { passive: false });
    return () => scrollArea.removeEventListener('wheel', handleWheel);
  }, []);

  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const uploadFiles = async () => {
    if (files.length === 0) return;
    setUploadState('uploading');
    try {
      // Convert all files to base64
      const fileDataArray = await Promise.all(
        files.map(file => new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            // reader.result is "data:<type>;base64,<data>" — strip the prefix
            const base64 = reader.result.split(',')[1];
            resolve({ name: file.name, type: file.type, base64 });
          };
          reader.onerror = reject;
          reader.readAsDataURL(file);
        }))
      );

      const response = await fetch(APPS_SCRIPT_URL, {
        method: 'POST',
        body: JSON.stringify({ files: fileDataArray }),
      });

      const result = await response.json();
      if (result.success) {
        setUploadState('done');
        setTimeout(() => scrollToSection('success'), 100);
      } else {
        throw new Error(result.error || 'Upload failed');
      }
    } catch (err) {
      console.error('Upload error:', err);
      setUploadState('error');
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFiles = Array.from(e.dataTransfer.files);
      setFiles(prev => [...prev, ...droppedFiles]);
    }
  };

  const handleFileInput = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFiles = Array.from(e.target.files);
      setFiles(prev => [...prev, ...selectedFiles]);
    }
  };

  const handleAnalyzeDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setAnalyzeDragActive(true);
    else if (e.type === 'dragleave') setAnalyzeDragActive(false);
  };

  const handleAnalyzeDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setAnalyzeDragActive(false);
    const f = e.dataTransfer.files?.[0];
    if (f?.type.startsWith('audio/')) { setAnalyzeFile(f); setAnalyzeResult(null); setAnalyzeState('idle'); }
  };

  const analyzeAudioFile = async () => {
    if (!analyzeFile) return;
    setAnalyzeState('loading');
    setAnalyzeResult(null);
    try {
      const form = new FormData();
      form.append('file', analyzeFile);
      const res = await fetch(`${HF_SPACE_URL}/process`, { method: 'POST', body: form });
      const json = await res.json();
      if (json.status === 'success') {
        setAnalyzeResult(json);
        setAnalyzeState('done');
      } else {
        throw new Error(json.detail || 'Unknown error');
      }
    } catch (err) {
      console.error(err);
      setAnalyzeState('error');
      setAnalyzeResult({ type: 'text', data: `Error: ${err.message}. Space may be cold-starting — wait 30s and retry.` });
    }
  };

  const fireConfetti = () => {
    const duration = 2.5 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 40, spread: 360, ticks: 60, zIndex: 1000 };

    const randomInRange = (min, max) => Math.random() * (max - min) + min;

    const interval = setInterval(function () {
      const timeLeft = animationEnd - Date.now();
      if (timeLeft <= 0) return clearInterval(interval);

      const particleCount = 50 * (timeLeft / duration);
      confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }, colors: ['#3b82f6', '#8b5cf6', '#ffffff'] }));
      confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }, colors: ['#3b82f6', '#8b5cf6', '#ffffff'] }));
    }, 250);
  };

  const motionVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } }
  };

  return (
    <div className="app-container">
      {/* Static Background */}
      <div className="gradient-bg"></div>

      {/* Dance Overlay — triggers when reaching success section */}
      {danceActive && (
        <div className="dance-overlay">
          <img
            src="/running.svg"
            alt="Dancing runner"
            className="dance-runner"
          />
        </div>
      )}

      {/* Confirmation Dialog */}
      {showConfirmDialog && (
        <div className="confirm-overlay" onClick={() => setShowConfirmDialog(false)}>
          <motion.div
            className="confirm-dialog"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ color: '#fff', fontSize: '22px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <ShieldCheck size={24} color="#22c55e" /> Final Checklist
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '15px', marginBottom: '20px' }}>
              Before submitting, confirm you've done all of the following:
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', color: '#e2e8f0', fontSize: '15px' }}>
                <CheckCircle2 size={18} color="#22c55e" style={{ marginTop: '2px', flexShrink: 0 }} />
                <span>Wrote your logic in <code style={{ color: '#c4b5fd', background: 'rgba(255,255,255,0.1)', padding: '2px 6px', borderRadius: '4px' }}>custom_logic.py</code> and pushed it to <code style={{ color: '#c4b5fd', background: 'rgba(255,255,255,0.1)', padding: '2px 6px', borderRadius: '4px' }}>HuggingFace Space</code></span>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', color: '#e2e8f0', fontSize: '15px' }}>
                <CheckCircle2 size={18} color="#22c55e" style={{ marginTop: '2px', flexShrink: 0 }} />
                <span>Tested your API at <code style={{ color: '#86efac', background: 'rgba(255,255,255,0.1)', padding: '2px 6px', borderRadius: '4px' }}>welcome.segora.tech/demo</code> and confirmed the result shows correctly</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', color: '#e2e8f0', fontSize: '15px' }}>
                <CheckCircle2 size={18} color="#22c55e" style={{ marginTop: '2px', flexShrink: 0 }} />
                <span>Verified that your HuggingFace Space API <strong style={{ color: '#fff' }}>is fully running without errors</strong>.</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button className="btn-primary" style={{ flex: 1 }} onClick={() => { setShowConfirmDialog(false); uploadFiles(); }}>
                CONFIRM &amp; SUBMIT
              </button>
              <button className="btn-secondary" style={{ flex: 1 }} onClick={() => setShowConfirmDialog(false)}>
                GO BACK
              </button>
            </div>
          </motion.div>
        </div>
      )}
      <header className="top-header">
        <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="logo">
          <img src="https://www.segora.tech/assets/seg-icon/favicon.svg" alt="Segora Icon" />
          <span className="logo-text">Segora</span>
        </motion.div>
      </header>

      {/* Floating Side Navigation */}
      <nav className="sidebar">
        <div className="nav-dots">
          <div className="nav-line"></div>
          <div className="nav-line-active" style={{ height: `${activePercent}%` }}></div>

          {/* Running Transparency Tracker overlaying the active position */}
          <img
            src="/running.svg"
            alt="Runner Tracker"
            className="runner-tracker"
            style={{
              top: `calc(${activePercent}% + 7px)`,
            }}
          />

          {currentSections.map((sec) => (
            <motion.div
              key={sec.id}
              className={`nav-dot ${activeSection === sec.id ? 'active' : ''}`}
              onClick={() => scrollToSection(sec.id)}
              whileHover={{ scale: 1.2 }}
              title={sec.label}
            />
          ))}
        </div>
      </nav>

      {/* Main Scrolling Content */}
      <main className="main-scroll-area">

        {/* Section 1: Welcome */}
        <section id="welcome" className="section">
          {/* Scan line decorations */}
          <div className="scan-line scan-line-top" />
          <div className="scan-line scan-line-bottom" />

          <motion.div
            className="content-wrapper"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          >

            <h1 className="section-title" style={{ fontSize: '64px' }}>
              Welcome to <span className="text-animated-gradient">Segora.</span>
            </h1>

            <p className="text-lg">
              Connection established, <span style={{ color: '#fff', fontWeight: '500' }}>呂宥衡 (You-Heng Lu)</span>.
              We are absolutely thrilled to extend this invitation to Segora's onboarding challenge.
            </p>
            <p className="text-lg">
              This is a low-stress environment. No strict constraints, no right or wrong paths. We simply want to witness how your technical intuition operates in action. Relax, and show us what you can build.
            </p>

            <motion.button
              className="btn-primary"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => scrollToSection('task')}
              style={{ marginTop: '20px' }}
            >
              INITIALIZE_OVERVIEW <ArrowDown size={18} />
            </motion.button>
          </motion.div>

          <div className="down-arrow-container" onClick={() => scrollToSection('task')}>
            <span style={{ fontSize: '12px', fontWeight: '600', letterSpacing: '2px', color: 'rgba(255,255,255,0.5)' }}>SCROLL DOWN</span>
            <ArrowDown size={24} color="rgba(255,255,255,0.5)" className="down-arrow" />
          </div>
        </section>

        {/* Section 2: Mission Briefing — Horizontal Scroll */}
        <section id="task" className="section" style={{ display: 'block', overflow: 'hidden', padding: 0 }}>
          {/* Horizontal dots indicator */}
          <div className="h-dots">
            {[0,1].map(i => (
              <div key={i} className={`h-dot ${briefingSlide === i ? 'active' : ''}`} onClick={() => setBriefingSlide(i)} />
            ))}
          </div>

          <div className="h-scroll-track" style={{ width: '200%', transform: `translateX(-${briefingSlide * 50}%)` }}>
            
            {/* Slide 1: Mission & Architecture */}
            <div className="h-slide">
              <motion.div className="content-wrapper glass-panel" initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-10%" }} variants={motionVariants}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '30px' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'linear-gradient(135deg, #4f46e5, #3b82f6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Rocket color="#fff" size={24} />
                  </div>
                  <h2 className="section-title" style={{ margin: 0, fontSize: '36px' }}>
                    Build a Voice <span className="text-animated-gradient">Emotion</span> Web App
                  </h2>
                </div>

                <p className="text-lg" style={{ fontSize: '17px', lineHeight: '1.8', marginBottom: '16px' }}>
                  The mission is simple: <strong>Build an API that accepts an uploaded audio file, analyzes the speaker's emotions, and returns the result.</strong> The analysis method and <strong style={{color:'#fff'}}>output format can be anything you prefer</strong> — plain text, a JSON plot, an image, or even a video!
                </p>
                <p className="text-lg" style={{ fontSize: '17px', lineHeight: '1.8' }}>
                  To achieve this, you will implement the core logic in a <strong style={{color:'#fff'}}>HuggingFace Space API</strong> using our provided skeleton codebase.
                </p>

                {/* Architecture diagram */}
                <div className="glass-panel" style={{ padding: '20px', margin: '24px 0' }}>
                  <h4 style={{ color: '#c4b5fd', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}><Layers size={18} /> Architecture</h4>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', flexWrap: 'wrap', fontSize: '15px', color: 'var(--text-muted)' }}>
                    <span style={{ padding: '8px 16px', background: 'rgba(59,130,246,0.15)', borderRadius: '8px', color: '#93c5fd' }}>Our React Frontend</span>
                    <ArrowRight size={18} color="#6b7280" />
                    <span style={{ padding: '8px 16px', background: 'rgba(139,92,246,0.15)', borderRadius: '8px', color: '#c4b5fd' }}>Your HuggingFace API</span>
                    <ArrowRight size={18} color="#6b7280" />
                    <span style={{ padding: '8px 16px', background: 'rgba(34,197,94,0.15)', borderRadius: '8px', color: '#86efac' }}>Emotion Result</span>
                  </div>
                </div>
                
                <button className="btn-primary" onClick={() => setBriefingSlide(1)} style={{ marginTop: '10px' }}>
                  VIEW STEPS <ArrowRight size={18} />
                </button>
              </motion.div>
            </div>

            {/* Slide 2: Steps */}
            <div className="h-slide">
              <motion.div className="content-wrapper glass-panel" initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-10%" }} variants={motionVariants}>
                <h3 style={{ color: '#fff', fontSize: '24px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Terminal size={24} color="#3b82f6" /> Implementation Steps
                </h3>
                
                {/* Step-by-step */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '24px' }}>
                  <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                    <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'linear-gradient(135deg, #4f46e5, #3b82f6)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: '14px', fontWeight: '700' }}>1</div>
                    <div>
                      <div style={{ color: '#fff', fontWeight: '600', marginBottom: '4px' }}>Clone & build your backend API</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '14px' }}>We've created a HuggingFace template. Deploy your voice analysis model here:</div>
                      <pre style={{ background: 'rgba(0,0,0,0.3)', padding: '10px 14px', borderRadius: '8px', fontSize: '12px', color: '#c4b5fd', marginTop: '8px', overflow: 'auto', whiteSpace: 'pre-wrap' }}>{`# 1. Clone your private space
git clone https://You-Heng-audio-space-token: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@huggingface.co/spaces/Rlong30/welcome-demo-api
cd welcome-demo-api

# 2. Add your code and commit
git add .
git commit -m "feat: Implement AI model"

# 3. Push back to HuggingFace
git push`}</pre>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                    <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'linear-gradient(135deg, #4f46e5, #3b82f6)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: '14px', fontWeight: '700' }}>2</div>
                    <div>
                      <div style={{ color: '#fff', fontWeight: '600', marginBottom: '4px' }}>Test your API in our Frontend</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '14px' }}>We wrote the frontend for you. Just go to <code style={{ color: '#fff', background: 'rgba(255,255,255,0.1)', padding: '2px 6px', borderRadius: '4px' }}>welcome.segora.tech/demo</code>, paste your HuggingFace Spaces URL, upload audio, and see the magic happen!</div>
                    </div>
                  </div>
                </div>

                <div style={{ padding: '16px 20px', background: 'rgba(139, 92, 246, 0.1)', border: '1px solid rgba(139, 92, 246, 0.3)', borderRadius: '12px' }}>
                  <p style={{ color: 'var(--text-muted)', fontSize: '14px', lineHeight: '1.6', margin: 0 }}>
                    <Sparkles size={16} color="#c4b5fd" style={{ verticalAlign: 'middle', marginRight: '8px' }} />
                    This is an open-ended playground. There is no strict grading rubric — just <strong style={{color:'#fff'}}>have fun</strong>, be creative, and show us how you approach building APIs!
                  </p>
                </div>
              </motion.div>
            </div>
            
          </div>

          {/* Left/Right nav buttons */}
          {briefingSlide > 0 && (
            <button className="h-nav-btn h-nav-left" onClick={() => setBriefingSlide(s => s - 1)}>
              <ArrowRight size={20} style={{ transform: 'rotate(180deg)' }} />
            </button>
          )}
          {briefingSlide < TOTAL_BRIEFING_SLIDES - 1 && (
            <button className="h-nav-btn h-nav-right" onClick={() => setBriefingSlide(s => s + 1)}>
              <ArrowRight size={20} />
            </button>
          )}
        </section>

        {/* Section 3: Resources & Submit — Horizontal Scroll */}
        <section id="submit" className="section" style={{ display: 'block', overflow: 'hidden', padding: 0 }}>
          {/* Horizontal dots indicator */}
          <div className="h-dots">
            {[0,1].map(i => (
              <div key={i} className={`h-dot ${taskSlide === i ? 'active' : ''}`} onClick={() => setTaskSlide(i)} />
            ))}
          </div>

          <div className="h-scroll-track" style={{ width: '200%', transform: `translateX(-${taskSlide * 50}%)` }}>

            {/* Slide 1: Templates, Hints & Resources */}
            <div className="h-slide">
              <motion.div className="content-wrapper" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={motionVariants}>
                <h2 className="section-title" style={{ fontSize: '36px' }}>Hints & <span className="text-animated-gradient">Resources</span></h2>
                
                {/* Recommended Libraries */}
                <div className="glass-panel" style={{ padding: '20px', marginBottom: '20px' }}>
                  <h4 style={{ color: '#c4b5fd', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}><Code2 size={18} /> Recommended Libraries</h4>
                  <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '16px' }}>
                    You can install any python package by adding it to <code>requirements.txt</code>. Here are some powerful tools you might find useful:
                  </p>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                      <code style={{ background: 'rgba(59,130,246,0.15)', color: '#93c5fd', padding: '4px 8px', borderRadius: '6px', fontSize: '13px', width: '120px', textAlign: 'center' }}>transformers</code>
                      <div style={{ flex: 1, color: '#e2e8f0', fontSize: '14px', lineHeight: '1.5' }}>Provides thousands of pre-trained models for audio classification (like <code>wav2vec2</code>). Perfect for out-of-the-box emotion recognition.</div>
                    </div>
                    
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                      <code style={{ background: 'rgba(139,92,246,0.15)', color: '#c4b5fd', padding: '4px 8px', borderRadius: '6px', fontSize: '13px', width: '120px', textAlign: 'center' }}>librosa</code>
                      <div style={{ flex: 1, color: '#e2e8f0', fontSize: '14px', lineHeight: '1.5' }}>The industry standard for music and audio analysis. Extracts features like MFCCs, spectrograms, and pitch.</div>
                    </div>
                    
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                      <code style={{ background: 'rgba(236,72,153,0.15)', color: '#f9a8d4', padding: '4px 8px', borderRadius: '6px', fontSize: '13px', width: '120px', textAlign: 'center' }}>matplotlib</code>
                      <div style={{ flex: 1, color: '#e2e8f0', fontSize: '14px', lineHeight: '1.5' }}>If you want to return an <strong style={{ color: '#fff' }}>Image</strong> instead of text, you can plot audio waveforms or spectrograms and return the PNG bytes!</div>
                    </div>
                    
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                      <code style={{ background: 'rgba(34,197,94,0.15)', color: '#86efac', padding: '4px 8px', borderRadius: '6px', fontSize: '13px', width: '120px', textAlign: 'center' }}>soundfile</code>
                      <div style={{ flex: 1, color: '#e2e8f0', fontSize: '14px', lineHeight: '1.5' }}>A simple library for reading and writing audio files. Essential for parsing the raw bytes provided by our API.</div>
                    </div>
                  </div>
                </div>



                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                  <a href="/voice_776175.aac" download className="btn-secondary" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px' }}><Music size={16} /> Test Audio</a>
                </div>

                <button className="btn-primary" onClick={() => setTaskSlide(1)} style={{ marginTop: '28px' }}>
                  SUBMIT YOUR WORK <ArrowRight size={18} />
                </button>
              </motion.div>
            </div>

            {/* Slide 2: Submit — upload API result + confirm */}
            <div className="h-slide">
              <motion.div className="content-wrapper glass-panel" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={motionVariants}>
                <h2 className="section-title">Data <span className="text-animated-gradient">Uplink</span></h2>
                <p className="text-lg" style={{ marginBottom: '16px' }}>
                  Upload the result your API generated — an image, video, or audio file from your demo test.
                </p>
                <div style={{ padding: '12px 16px', background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.3)', borderRadius: '8px', marginBottom: '24px', fontSize: '14px', color: '#e2e8f0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Sparkles size={16} color="#93c5fd" style={{ flexShrink: 0 }} />
                  <span>Tip: You can visually test your API first at <a href="/demo" target="_blank" rel="noreferrer" style={{ color: '#93c5fd', textDecoration: 'underline' }}>welcome.segora.tech/demo</a></span>
                </div>

                {/* Result file upload zone */}
                <div
                  className={`upload-zone ${dragActive ? 'drag-active' : ''}`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setDragActive(false);
                    if (e.dataTransfer.files?.length > 0) {
                      setFiles(prev => [...prev, ...Array.from(e.dataTransfer.files)]);
                    }
                  }}
                  onClick={() => document.getElementById('result-upload').click()}
                  style={{ padding: '24px', marginBottom: '16px', cursor: 'pointer', minHeight: '140px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}
                >
                  <input
                    id="result-upload"
                    type="file"
                    multiple
                    accept="*"
                    style={{ display: 'none' }}
                    onChange={(e) => { 
                      if (e.target.files?.length > 0) {
                        setFiles(prev => [...prev, ...Array.from(e.target.files)]);
                      }
                    }}
                  />
                  
                  {files.length === 0 ? (
                    <>
                      <div className="upload-icon-wrapper"><UploadCloud size={28} /></div>
                      <h3 style={{ color: '#fff', marginBottom: '8px', fontSize: '18px' }}>Upload your result files</h3>
                      <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Images, audio, video, custom_logic.py...</p>
                    </>
                  ) : (
                    <div style={{ maxHeight: '120px', overflowY: 'auto', width: '100%', paddingRight: '10px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', color: '#86efac', fontWeight: 'bold' }}>
                        <CheckCircle2 size={18} /> {files.length} files attached (click to add more)
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {files.map((f, i) => (
                          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', background: 'rgba(255,255,255,0.05)', padding: '8px 12px', borderRadius: '8px' }}>
                            <span style={{ color: '#e2e8f0', fontSize: '14px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{f.name}</span>
                            <span style={{ color: 'var(--text-muted)', fontSize: '12px', flexShrink: 0 }}>{(f.size / 1024).toFixed(1)} KB</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>


                <button
                  className={`btn-primary ${uploadState === 'done' ? 'btn-done' : ''} ${uploadState === 'error' ? 'btn-error' : ''}`}
                  onClick={() => {
                    if (uploadState === 'error') { uploadFiles(); return; }
                    setShowConfirmDialog(true);
                  }}
                  disabled={uploadState === 'uploading' || uploadState === 'done' || files.length === 0}
                  style={{ width: '100%' }}
                >
                  {uploadState === 'uploading' ? 'TRANSMITTING...' : uploadState === 'done' ? 'DONE ✓' : uploadState === 'error' ? 'ERROR — TRY AGAIN' : '🚀 SUBMIT'}
                </button>
              </motion.div>
            </div>

          </div>

          {/* Left/Right nav buttons */}
          {taskSlide > 0 && (
            <button className="h-nav-btn h-nav-left" onClick={() => setTaskSlide(s => s - 1)}>
              <ArrowRight size={20} style={{ transform: 'rotate(180deg)' }} />
            </button>
          )}
          {taskSlide < TOTAL_TASK_SLIDES - 1 && (
            <button className="h-nav-btn h-nav-right" onClick={() => setTaskSlide(s => s + 1)}>
              <ArrowRight size={20} />
            </button>
          )}

          {uploadState === 'done' && (
            <div className="down-arrow-container" onClick={() => scrollToSection('success')}>
              <span style={{ fontSize: '12px', fontWeight: '600', letterSpacing: '2px', color: 'rgba(255,255,255,0.5)' }}>VIEW CREDENTIALS</span>
              <ArrowDown size={24} color="rgba(255,255,255,0.5)" className="down-arrow" />
            </div>
          )}
        </section>

        {/* Section 4: Success - Only rendered when upload is done */}
        {uploadState === 'done' && (
          <section id="success" className="section">
            <motion.div
              className="content-wrapper"
              style={{ textAlign: 'center' }}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-10%" }}
              variants={motionVariants}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', damping: 15 }}
              >
                <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(255, 255, 255, 0.05)', color: '#10b981', marginBottom: '24px', border: '1px solid rgba(255,255,255,0.1)' }}>
                  <CheckCircle2 size={32} />
                </div>
                <h2 className="section-title" style={{ fontSize: '52px' }}>Transmission <span className="text-animated-gradient">Verified.</span></h2>
                <p className="text-lg" style={{ marginBottom: '60px' }}>Excellent work. Access granted. Welcome to Segora.</p>

                <TiltCard>
                  <div style={{ transform: "translateZ(40px)" }}>
                    <div style={{ display: 'flex', alignItems: 'center', marginBottom: '30px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <img src="https://www.segora.tech/assets/seg-icon/favicon.svg" alt="Segora Icon" style={{ height: '35px', filter: 'drop-shadow(0 0 10px rgba(255,255,255,0.2))' }} />
                        <span style={{ fontFamily: 'Outfit', fontWeight: '800', fontSize: '22px', letterSpacing: '1px' }}>SEGORA</span>
                      </div>
                    </div>

                    <div style={{ textAlign: 'left', marginTop: '20px' }}>
                      <h3 style={{ fontSize: '42px', color: '#fff', marginBottom: '4px', transform: "translateZ(30px)", textShadow: '0 4px 20px rgba(0,0,0,0.5)' }}>呂宥衡</h3>
                      <div style={{ fontSize: '16px', color: '#3b82f6', marginBottom: '30px', letterSpacing: '3px', fontWeight: '500' }}>LU YOU-HENG</div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '20px', marginTop: '20px' }}>
                        <div>
                          <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', letterSpacing: '1px', marginBottom: '4px' }}>ROLE TITLE</div>
                          <div style={{ fontSize: '18px', color: '#fff', fontWeight: '500' }}>Future AI Engineer</div>
                        </div>
                        <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'flex-end', fontSize: '13px', color: 'rgba(255,255,255,0.8)' }}>
                            <Phone size={14} /> +886 0900-000-000
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'flex-end', fontSize: '13px', color: 'rgba(255,255,255,0.8)' }}>
                            <MapPin size={14} /> Segora Headquarters
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </TiltCard>

              </motion.div>
            </motion.div>
          </section>
        )}

      </main>
    </div>
  );
}

export default App;
