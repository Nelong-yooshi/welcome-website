import React from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';

const WelcomeScreen = ({ onNext }) => {
  return (
    <div>
      <div style={{ display: 'inline-flex', padding: '6px 12px', background: 'rgba(99, 102, 241, 0.1)', color: 'var(--primary)', borderRadius: '20px', fontSize: '14px', fontWeight: '500', marginBottom: '24px', alignItems: 'center', gap: '6px' }}>
        <Sparkles size={16} /> Welcome to Segora
      </div>
      
      <h1 className="screen-title">Welcome Task</h1>
      
      <div className="screen-subtitle">
        <p style={{ marginBottom: '16px' }}>
          Hello <span className="highlight-text">宥衡 (You-Heng)</span>! We are absolutely thrilled to have you here.
        </p>
        <p>
          Before we officially bring you on board, we've prepared a small, low-pressure task. 
          There are no strict right or wrong answers, and this isn't an exam. We just want to see how you approach problems and build things!
        </p>
      </div>

      <div className="step-actions">
        <button className="btn-primary" onClick={onNext}>
          Let's Begin <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
};

export default WelcomeScreen;
