import React, { useEffect, useState } from 'react';
import type { DsaApproach } from '../data/v5Catalog';

interface Props {
  approaches: DsaApproach[];
}

export const DsaVisualizer: React.FC<Props> = ({ approaches }) => {
  const [appIdx, setAppIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  const approach = approaches[appIdx] ?? approaches[0];
  const steps = approach?.steps ?? [];
  const currentStep = steps[stepIdx] ?? steps[0];

  useEffect(() => {
    setAppIdx(0);
    setStepIdx(0);
    setPlaying(false);
  }, [approaches]);

  useEffect(() => {
    if (!playing || steps.length === 0) return;
    const t = setInterval(() => {
      setStepIdx((prev) => {
        if (prev + 1 >= steps.length) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1400);
    return () => clearInterval(t);
  }, [playing, steps.length]);

  if (!approach || !currentStep) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Approach Switcher */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {approaches.map((ap, i) => (
            <button
              key={ap.name}
              type="button"
              onClick={() => {
                setAppIdx(i);
                setStepIdx(0);
                setPlaying(false);
              }}
              style={{
                padding: '6px 12px',
                borderRadius: 999,
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
                border: '1px solid #cbd5e1',
                background: i === appIdx ? '#27463a' : '#ffffff',
                color: i === appIdx ? '#ffffff' : '#27463a',
              }}
            >
              {ap.name}
            </button>
          ))}
        </div>
        <span style={{ fontSize: 12, fontWeight: 700, color: '#355648', background: '#eef5f0', padding: '5px 10px', borderRadius: 8 }}>
          {approach.complexity}
        </span>
      </div>

      {/* Drawback & What-If Bar */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 8, fontSize: 12.5 }}>
        <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 10, padding: '8px 12px', color: '#991b1b' }}>
          <strong>Drawback:</strong> {approach.drawback}
        </div>
        <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 10, padding: '8px 12px', color: '#1e3a8a' }}>
          <strong>What Can Be Different:</strong> {approach.whatIfDifferent}
        </div>
      </div>

      {/* Split View: Synced Java Code + Visual Execution */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 12 }}>
        {/* Left: Java Code */}
        <div style={{ background: '#18221e', color: '#e2ece7', borderRadius: 12, padding: 12, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: 12, overflowX: 'auto' }}>
          <div style={{ fontSize: 11, color: '#8ab09d', marginBottom: 8, fontWeight: 700 }}>Solution.java</div>
          {approach.code.map((lineText, idx) => {
            const lineNum = idx + 1;
            const active = currentStep.line === lineNum;
            return (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  gap: 10,
                  padding: '2px 6px',
                  borderRadius: 4,
                  background: active ? 'rgba(74, 155, 118, 0.35)' : 'transparent',
                  borderLeft: active ? '3px solid #4ade80' : '3px solid transparent',
                }}
              >
                <span style={{ color: '#6b8579', minWidth: 18, userSelect: 'none' }}>{lineNum}</span>
                <span style={{ whiteSpace: 'pre' }}>{lineText}</span>
              </div>
            );
          })}
        </div>

        {/* Right: Interactive Array / Pointer Execution */}
        <div style={{ background: '#ffffff', border: '1px solid #dce3d9', borderRadius: 12, padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <strong style={{ fontSize: 13, color: '#27463a' }}>
              Visual Trace · Step {stepIdx + 1} / {steps.length}
            </strong>
            <div style={{ display: 'flex', gap: 6 }}>
              <button type="button" onClick={() => setStepIdx((s) => Math.max(0, s - 1))} style={ctrlBtn}>◀ Step</button>
              <button type="button" onClick={() => setPlaying((p) => !p)} style={{ ...ctrlBtn, background: '#27463a', color: '#fff' }}>
                {playing ? '⏸ Pause' : '▶ Play'}
              </button>
              <button type="button" onClick={() => setStepIdx((s) => Math.min(steps.length - 1, s + 1))} style={ctrlBtn}>Step ▶</button>
              <button type="button" onClick={() => { setPlaying(false); setStepIdx(0); }} style={ctrlBtn}>↺</button>
            </div>
          </div>

          {/* Array Cells */}
          <div style={{ display: 'flex', gap: 6, overflowX: 'auto', padding: '14px 4px' }}>
            {approach.arraySample.map((val, idx) => {
              const inWin =
                currentStep.left !== undefined &&
                currentStep.right !== undefined &&
                idx >= currentStep.left &&
                idx <= currentStep.right;
              const isL = currentStep.left === idx;
              const isR = currentStep.right === idx;

              return (
                <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 38 }}>
                  <span style={{ fontSize: 10, color: '#64748b', marginBottom: 3 }}>{idx}</span>
                  <div
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 8,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 800,
                      fontSize: 13,
                      border: inWin ? '2px solid #27463a' : '1px solid #cbd5e1',
                      background: inWin ? '#dcfce7' : '#f8fafc',
                      color: '#0f172a',
                    }}
                  >
                    {val}
                  </div>
                  <span style={{ fontSize: 10, fontWeight: 800, color: '#27463a', marginTop: 3, height: 14 }}>
                    {isL && isR ? 'L,R' : isL ? 'L ↑' : isR ? 'R ↑' : ''}
                  </span>
                </div>
              );
            })}
          </div>

          <div style={{ background: '#f8faf7', border: '1px solid #dce3d9', borderRadius: 10, padding: 10, fontSize: 13 }}>
            <div style={{ fontWeight: 700, color: '#27463a', marginBottom: 4 }}>{currentStep.state}</div>
            <div style={{ color: '#334155', lineHeight: 1.45 }}>{currentStep.note}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

const ctrlBtn: React.CSSProperties = {
  padding: '5px 9px',
  borderRadius: 7,
  border: '1px solid #cbd5e1',
  background: '#ffffff',
  color: '#1f2924',
  fontSize: 11.5,
  fontWeight: 700,
  cursor: 'pointer',
};
