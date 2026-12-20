import React, { useState } from 'react';
import { BlueprintsTab } from './BlueprintsTab';

interface Props {
  children: React.ReactNode;
}

export const PrepZenShell: React.FC<Props> = ({ children }) => {
  const [mode, setMode] = useState<'practice' | 'blueprints'>('practice');

  const btnStyle = (active: boolean): React.CSSProperties => ({
    padding: '7px 14px',
    borderRadius: 999,
    border: '1px solid #c7d4c8',
    fontSize: 13,
    fontWeight: 700,
    cursor: 'pointer',
    background: active ? '#355648' : '#ffffff',
    color: active ? '#ffffff' : '#355648',
  });

  return (
    <>
      <div
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 50,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
          padding: '8px 12px',
          background: 'rgba(244, 247, 243, 0.94)',
          backdropFilter: 'blur(8px)',
          borderBottom: '1px solid #dce3d9',
        }}
      >
        <button type="button" style={btnStyle(mode === 'practice')} onClick={() => setMode('practice')}>
          🎯 Practice Tracker
        </button>
        <button type="button" style={btnStyle(mode === 'blueprints')} onClick={() => setMode('blueprints')}>
          📘 Blueprints &amp; Diagrams
        </button>
      </div>
      {mode === 'practice' ? children : <BlueprintsTab />}
    </>
  );
};
