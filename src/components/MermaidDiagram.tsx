import React, { useEffect, useState } from 'react';
import mermaid from 'mermaid';

interface Props {
  chart?: string;
  idKey: string;
}

let mermaidInitialized = false;

export const MermaidDiagram: React.FC<Props> = ({ chart, idKey }) => {
  const [svg, setSvg] = useState<string>('');

  useEffect(() => {
    if (!chart) return;
    let cancelled = false;

    if (!mermaidInitialized) {
      mermaid.initialize({
        startOnLoad: false,
        theme: 'neutral',
        securityLevel: 'loose',
        flowchart: { useMaxWidth: true, curve: 'basis' },
      });
      mermaidInitialized = true;
    }

    const safeId =
      'pz-m-' +
      idKey.replace(/[^a-zA-Z0-9_-]/g, '_') +
      '-' +
      Math.random().toString(36).slice(2, 7);

    mermaid
      .render(safeId, chart)
      .then((res) => {
        if (!cancelled) setSvg(res.svg);
      })
      .catch(() => {
        if (!cancelled) setSvg('');
      });

    return () => {
      cancelled = true;
    };
  }, [chart, idKey]);

  if (!chart) return null;

  if (svg) {
    return (
      <div
        style={{
          background: '#ffffff',
          border: '1px solid #dce3d9',
          borderRadius: 10,
          padding: 12,
          overflowX: 'auto',
          WebkitOverflowScrolling: 'touch',
        }}
        dangerouslySetInnerHTML={{ __html: svg }}
      />
    );
  }

  return (
    <pre
      style={{
        background: '#ffffff',
        border: '1px solid #dce3d9',
        borderRadius: 10,
        padding: 12,
        fontSize: 12,
        overflowX: 'auto',
      }}
    >
      {chart}
    </pre>
  );
};
