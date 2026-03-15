import React from 'react';

const ProgressBar = ({ currentStep, totalSteps }) => {
  return (
    <div className="progress-bar-container">
      <div className="progress-steps">
        {Array.from({ length: totalSteps }).map((_, index) => {
          const stepNum = index + 1;
          let className = "progress-step";
          if (stepNum < currentStep) className += " completed";
          else if (stepNum === currentStep) className += " active";
          
          return <div key={stepNum} className={className} />;
        })}
      </div>
    </div>
  );
};

export default ProgressBar;
