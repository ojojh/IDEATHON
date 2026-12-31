import React, { useState } from 'react';

/**
 * Displays the user-supplied official Punjab Engineering College (PEC) Chandigarh logo
 * ("EXPLORE INNOVATE EXCEL · SINCE 1921").
 */
export default function PecLogo({ size = 44, className = '' }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        style={{ height: size, width: Math.round(size * 1.45) }}
        className={`rounded-xl bg-white border-2 border-accent-500 flex items-center justify-center text-royal-900 font-display font-extrabold shadow-md shrink-0 ${className}`}
      >
        <span style={{ fontSize: Math.max(12, size * 0.34) }}>PEC</span>
      </div>
    );
  }

  return (
    <div
      style={{ height: size }}
      className={`px-2 py-1 rounded-xl overflow-hidden bg-white ring-2 ring-accent-500/75 shadow-md shrink-0 flex items-center justify-center ${className}`}
    >
      <img
        src="/images/pec-logo.jpg"
        alt="PEC Chandigarh Logo"
        className="h-full w-auto object-contain"
        onError={() => setFailed(true)}
      />
    </div>
  );
}
