import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';
import { MapPin, Mail, Sparkles } from 'lucide-react';

const SuccessScreen = () => {
  useEffect(() => {
    // Fire confetti on mount
    const duration = 3000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 5,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#6366f1', '#10b981', '#ffffff']
      });
      confetti({
        particleCount: 5,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#6366f1', '#10b981', '#ffffff']
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    frame();
  }, []);

  return (
    <div style={{ textAlign: 'center' }}>
      <motion.div 
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.5, type: 'spring' }}
        className="business-card"
      >
        <div className="card-decoration"></div>
        <div className="card-decoration-2"></div>
        
        <div className="card-content" style={{ textAlign: 'left' }}>
          <div className="card-header">
            <div className="card-logo">SEGORA</div>
            <Sparkles color="var(--primary)" size={24} />
          </div>
          
          <div className="card-body">
            <h2>呂宥衡</h2>
            <div style={{ fontSize: '18px', color: 'var(--text-muted)', marginBottom: '8px' }}>Lu You-Heng</div>
            <div className="card-role">Future AI Engineer</div>
          </div>
          
          <div style={{ marginTop: '40px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', color: 'var(--text-muted)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Mail size={14} /> you-heng@segora.io
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MapPin size={14} /> Segora Headquarters
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.5 }}
        style={{ marginTop: '40px' }}
      >
        <h2 style={{ fontSize: '28px', margin: '0 0 16px 0' }}>Upload Successful!</h2>
        <p style={{ color: 'var(--text-muted)', maxWidth: '500px', margin: '0 auto', lineHeight: '1.6' }}>
          Amazing job! Your submission is processing and we have grabbed a copy of your work.
          We will review it shortly. Welcome to the team!
        </p>
      </motion.div>
    </div>
  );
};

export default SuccessScreen;
