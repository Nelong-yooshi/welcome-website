import React, { useState } from 'react';
import { UploadCloud, CheckCircle2, Loader2, ArrowLeft } from 'lucide-react';

const SubmissionScreen = ({ onNext, onPrev }) => {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const simulateUpload = () => {
    if (!file) return;
    setIsUploading(true);
    // Simulate Cloudflare / Git upload delay
    setTimeout(() => {
      setIsUploading(false);
      onNext();
    }, 2000);
  };

  return (
    <div>
      <h1 className="screen-title">Submit Your Work</h1>
      
      <div className="screen-subtitle">
        Upload your notebook, script file, or a zipped archive of your code. If you have a GitHub repository link, you can provide a text file with the URL.
      </div>

      <div 
        className={`upload-area ${dragActive ? 'drag-active' : ''}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => document.getElementById('file-upload').click()}
      >
        <input 
          id="file-upload" 
          type="file" 
          style={{ display: 'none' }} 
          onChange={handleChange}
        />
        <UploadCloud className="upload-icon" size={48} />
        <div className="upload-text">Click to upload or drag and drop</div>
        <div className="upload-subtext">ZIP, IPYNB, or PY files (Max 50MB)</div>
      </div>

      {file && (
        <div className="file-list">
          <div className="file-item">
            <CheckCircle2 color="var(--accent)" size={20} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '14px', fontWeight: '500' }}>{file.name}</div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{(file.size / 1024).toFixed(1)} KB</div>
            </div>
          </div>
        </div>
      )}

      <div className="step-actions" style={{ justifyContent: 'space-between' }}>
        <button className="btn-secondary" onClick={onPrev} disabled={isUploading}>
          <ArrowLeft size={18} /> Back
        </button>
        <button 
          className="btn-primary" 
          onClick={simulateUpload} 
          disabled={!file || isUploading}
        >
          {isUploading ? (
            <><Loader2 className="animate-spin" size={18} /> Uploading...</>
          ) : (
            'Complete Setup'
          )}
        </button>
      </div>
      
      <style dangerouslySetInnerHTML={{__html: `
        .animate-spin {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}} />
    </div>
  );
};

export default SubmissionScreen;
