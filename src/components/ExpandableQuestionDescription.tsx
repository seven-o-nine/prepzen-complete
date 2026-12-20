import React, { useState } from 'react';
import { ChevronDown, ChevronUp, BookOpen, Layers, ExternalLink, GitBranch } from 'lucide-react';
import { MermaidDiagram } from './MermaidDiagram';
import { getQuestionEnrichment } from '../data/questionEnrichment';

export interface ExpandableQuestionData {
  id: string;
  track: string;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  topic: string;
  est_minutes?: number;
  external_url?: string;
  leetcode_url?: string;
  description?: string;
  key_pillars?: string[];
  solution_summary?: string;
  mermaid_diagram?: string;
}

interface Props {
  question: ExpandableQuestionData;
  defaultOpen?: boolean;
}

export const ExpandableQuestionDescription: React.FC<Props> = ({
  question,
  defaultOpen = false,
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [activeTab, setActiveTab] = useState<'spec' | 'diagram'>('spec');

  const enriched = getQuestionEnrichment(question);
  const description = question.description || enriched.description || '';
  const leetcodeUrl = question.leetcode_url || enriched.leetcode_url || '';
  const solutionSummary = question.solution_summary || enriched.solution_summary || '';
  const keyPillars = question.key_pillars?.length ? question.key_pillars : enriched.key_pillars;
  const mermaidDiagram = question.mermaid_diagram || enriched.mermaid_diagram || '';

  const isDsa = question.track === 'DSA';
  const hasDiagram = Boolean(mermaidDiagram);

  return (
    <div style={{ margin: '12px 0', borderRadius: 12, border: '1px solid #dce3d9', background: '#f8faf7', overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', background: '#f2f6f0', gap: 10 }}>
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'transparent', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: 14, color: '#27322d', flex: 1, textAlign: 'left', padding: 0 }}
        >
          <BookOpen size={16} color="#4a7362" />
          <span>{isDsa ? 'Description & Reference Approach' : 'Description, Solution & Diagram'}</span>
          {isOpen ? <ChevronUp size={16} color="#607067" /> : <ChevronDown size={16} color="#607067" />}
        </button>

        {isDsa && leetcodeUrl && (
          <a
            href={leetcodeUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 10px', borderRadius: 8, border: '1px solid #c7d4c8', background: '#ffffff', fontSize: 12, fontWeight: 600, color: '#355648', textDecoration: 'none' }}
          >
            <span>Practice on LeetCode</span>
            <ExternalLink size={13} />
          </a>
        )}
      </div>

      {isOpen && (
        <div style={{ padding: '12px 14px', borderTop: '1px solid #dce3d9', fontSize: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {!isDsa && hasDiagram && (
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                onClick={() => setActiveTab('spec')}
                style={{
                  padding: '5px 10px',
                  borderRadius: 8,
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                  border: '1px solid #dce3d9',
                  background: activeTab === 'spec' ? '#4a7362' : '#ffffff',
                  color: activeTab === 'spec' ? '#ffffff' : '#4a7362',
                }}
              >
                Description &amp; Pillars
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('diagram')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '5px 10px',
                  borderRadius: 8,
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                  border: '1px solid #dce3d9',
                  background: activeTab === 'diagram' ? '#4a7362' : '#ffffff',
                  color: activeTab === 'diagram' ? '#ffffff' : '#4a7362',
                }}
              >
                <GitBranch size={13} />
                <span>Solution Diagram</span>
              </button>
            </div>
          )}

          {(isDsa || activeTab === 'spec') && (
            <>
              <p style={{ margin: 0, lineHeight: 1.55, color: '#27322d' }}>{description}</p>

              {solutionSummary && (
                <div style={{ borderRadius: 8, background: '#ffffff', border: '1px solid #dce3d9', padding: 10, fontSize: 13 }}>
                  <div style={{ fontWeight: 700, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#4a7362', marginBottom: 4 }}>
                    Reference Approach
                  </div>
                  <p style={{ margin: 0, color: '#27322d' }}>{solutionSummary}</p>
                </div>
              )}

              {keyPillars && keyPillars.length > 0 && (
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#4a7362', marginBottom: 4 }}>
                    <Layers size={13} />
                    <span>Core Pillars</span>
                  </div>
                  <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: '#27322d' }}>
                    {keyPillars.map((p, idx) => (
                      <li key={idx}>{p}</li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}

          {!isDsa && activeTab === 'diagram' && mermaidDiagram && (
            <MermaidDiagram chart={mermaidDiagram} idKey={question.id} />
          )}
        </div>
      )}
    </div>
  );
};
