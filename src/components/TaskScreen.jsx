import React from 'react';
import { Headphones, Lightbulb, PlayCircle, ArrowRight, ArrowLeft } from 'lucide-react';

const TaskScreen = ({ onNext, onPrev }) => {
  return (
    <div>
      <h1 className="screen-title">Voice Emotion Recognition</h1>
      
      <div className="screen-subtitle">
        <p>
          We have an audio clip for you. Your mission is to write a script or build a small model that can recognize the emotion in the speaker's voice.
        </p>
        <p style={{ marginTop: '12px' }}>
          You can deliver this in <strong>any format</strong>—a Python notebook, a script, or a small API. Whatever you feel comfortable with!
        </p>
      </div>

      <div style={{ padding: '20px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', border: '1px solid var(--glass-border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Headphones size={24} color="white" />
          </div>
          <div>
            <div style={{ fontWeight: '500' }}>Sample_Audio_01.wav</div>
            <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>1.2 MB • Voice Recording</div>
          </div>
        </div>
        <button className="btn-secondary" style={{ padding: '8px 16px', fontSize: '14px' }}>
          <PlayCircle size={18} style={{ marginRight: '6px', verticalAlign: 'middle' }}/>
          Download
        </button>
      </div>

      <div className="hint-box">
        <div className="hint-title">
          <Lightbulb size={20} /> 
          Hints & Directions
        </div>
        <ul>
          <li>Consider looking into libraries like <code>librosa</code> for audio feature extraction in Python.</li>
          <li>Pre-trained models on HuggingFace (e.g., Wav2Vec2) can be incredibly powerful for this kind of task.</li>
          <li>Don't worry about perfect accuracy. We care more about your thought process, how you structure your code, and how you handle data.</li>
          <li>Have fun with it! If you get stuck on the model part, you can pivot to visualizing the audio waveform.</li>
        </ul>
      </div>

      <div className="step-actions" style={{ justifyContent: 'space-between' }}>
        <button className="btn-secondary" onClick={onPrev}>
          <ArrowLeft size={18} /> Back
        </button>
        <button className="btn-primary" onClick={onNext}>
          I'm Ready to Submit <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
};

export default TaskScreen;
