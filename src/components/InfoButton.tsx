import React, { useState } from 'react';
import { Info, X } from 'lucide-react';

interface InfoButtonProps {
  title: string;
  subtitle?: string;
  body: string;
  size?: number;
}

export const InfoButton: React.FC<InfoButtonProps> = ({ title, subtitle, body, size = 14 }) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen(true);
        }}
        title={`Read full explanation: ${title}`}
        aria-label={`Read full explanation for ${title}`}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: `${size + 10}px`,
          height: `${size + 10}px`,
          borderRadius: '999px',
          border: '1px solid #cbd5e1',
          backgroundColor: '#eff6ff',
          color: '#1d4ed8',
          cursor: 'pointer',
          flexShrink: 0,
          padding: 0,
        }}
      >
        <Info size={size} />
      </button>

      {open && (
        <div
          onClick={(e) => {
            e.stopPropagation();
            setOpen(false);
          }}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
            zIndex: 9999,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '16px',
              maxWidth: '680px',
              width: '100%',
              maxHeight: '82vh',
              overflowY: 'auto',
              padding: '24px',
              boxShadow: '0 20px 50px rgba(15, 23, 42, 0.25)',
              border: '1px solid #e2e8f0',
              textAlign: 'left',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', marginBottom: '12px' }}>
              <div>
                {subtitle && (
                  <div style={{ fontSize: '11px', fontWeight: 700, color: '#0f766e', textTransform: 'uppercase', marginBottom: '4px' }}>
                    {subtitle}
                  </div>
                )}
                <h3 style={{ margin: 0, fontSize: '20px', fontWeight: 700, color: '#0f172a' }}>{title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                style={{
                  background: '#faf8f5',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  padding: '6px',
                  cursor: 'pointer',
                  color: '#475569',
                }}
              >
                <X size={16} />
              </button>
            </div>

            <div style={{ display: 'grid', gap: '12px', fontSize: '14px', color: '#1e293b', lineHeight: 1.7 }}>
              {body.split('\n\n').map((para, idx) => (
                <p key={idx} style={{ margin: 0 }}>
                  {para}
                </p>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default InfoButton;

