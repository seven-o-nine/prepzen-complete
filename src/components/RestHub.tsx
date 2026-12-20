import React, { useEffect, useState } from 'react';

type RestSubTab = 'breathe' | 'speech' | 'memory' | 'quiz' | 'shorts' | 'memes';

const VOCAB_DRILLS = [
  {
    word: 'Idempotency',
    phonetic: 'eye-dem-POH-ten-see',
    chunked: 'Idempotency guarantees | that retrying a failed request | will never duplicate the charge.',
    meaning: 'Applying the same operation multiple times produces the same result as applying it once.',
  },
  {
    word: 'Backpressure',
    phonetic: 'BAK-presh-er',
    chunked: 'When downstream consumers slow down, | backpressure signals producers | to throttle or buffer safely.',
    meaning: 'Flow-control mechanism preventing fast producers from overwhelming slow consumers.',
  },
  {
    word: 'Linearizability',
    phonetic: 'lin-ee-er-eye-zuh-BIL-ih-tee',
    chunked: 'Linearizability means | once a write completes, | every subsequent read sees that latest value.',
    meaning: 'Strongest single-object consistency guarantee; acts as if there is a single copy of data.',
  },
  {
    word: 'Watermarking',
    phonetic: 'WAW-ter-mar-king',
    chunked: 'An event-time watermark | tells Flink or Spark | when to close a window and emit results.',
    meaning: 'Bounded threshold for handling out-of-order / late-arriving streaming events.',
  },
];

const PAUSE_PHRASES = [
  '"Good question — let me take 5 seconds to structure my trade-offs."',
  '"Let me break this down into two clean parts: write path and read path."',
  '"Before jumping into code, let me clarify two constraints."',
  '"Let me pause and verify the edge case for empty or skewed input."',
];

const MEMORY_CHAINS = [
  ['Client', 'DNS', 'CDN', 'Load Balancer', 'Redis Cache', 'Primary DB'],
  ['OLTP DB', 'WAL / Binlog', 'Debezium CDC', 'Kafka', 'Flink', 'Iceberg'],
  ['Clarify', 'Brute Force', 'Bottleneck', 'Optimal Pattern', 'Dry Run', 'Complexity'],
];

const QUIZ_ITEMS = [
  { q: '1 Million requests/day is roughly how many QPS?', opts: ['~12 QPS', '~120 QPS', '~1,200 QPS'], ans: '~12 QPS', why: '1,000,000 / 86,400 ≈ 11.6 QPS.' },
  { q: 'Target Parquet file size in Spark/Iceberg to avoid Small Files?', opts: ['1-5 MB', '128-256 MB', '10 GB'], ans: '128-256 MB', why: 'Balances S3/NameNode metadata overhead and parallelism.' },
  { q: 'Which lock avoids double-booking seats during a flash sale?', opts: ['No lock', 'Redis TTL Lock / Optimistic Version', 'Global JVM synchronized'], ans: 'Redis TTL Lock / Optimistic Version', why: 'Per-seat TTL lock prevents contention while auto-releasing abandoned carts.' },
  { q: 'Why use System.nanoTime() instead of currentTimeMillis() in a Java Rate Limiter?', opts: ['Shorter name', 'Monotonic (immune to NTP jumps)', 'Returns UTC'], ans: 'Monotonic (immune to NTP jumps)', why: 'Wall-clock jumps backward can freeze or over-refill token buckets.' },
  { q: 'Main memory (RAM) reference latency is roughly:', opts: ['~100 ns', '~100 µs', '~10 ms'], ans: '~100 ns', why: '1,000x faster than SSD random read (~100 µs).' },
];

const DESIGN_SHORTS = [
  { title: 'How Kafka Handles Millions of Events/Sec', channel: 'ByteByteGo', url: 'https://www.youtube.com/results?search_query=bytebytego+kafka+shorts' },
  { title: 'Redis Rate Limiter in 60 Seconds', channel: 'System Design Shorts', url: 'https://www.youtube.com/results?search_query=system+design+rate+limiter+shorts' },
  { title: 'Spark Data Skew & Salting Explained Fast', channel: 'Data Engineering', url: 'https://www.youtube.com/results?search_query=apache+spark+data+skew+salting+shorts' },
  { title: 'Consistent Hashing Visualized', channel: 'ByteByteGo', url: 'https://www.youtube.com/results?search_query=consistent+hashing+explained+shorts' },
];

const FALLBACK_MEMES = [
  { title: "Manager: Quick 5-minute sync? (2 hours later...)", sub: "r/ProgrammerHumor", url: "https://www.reddit.com/r/ProgrammerHumor/", text: "Me: I need 4 hours of deep work.\nManager: Great, let us schedule 3 meetings to align on how to protect your focus time." },
  { title: "Senior Dev checking git blame on legacy code", sub: "r/ProgrammerHumor", url: "https://www.reddit.com/r/ProgrammerHumor/", text: "Who wrote this unreadable spaghetti?!\n*runs git blame*\nOh. It was me, 6 months ago, on a Friday at 6:55 PM." },
  { title: "Production on Friday evening", sub: "r/sysadminhumor", url: "https://www.reddit.com/r/sysadminhumor/", text: "It is just a 1-line config change, no need to test in staging.\n*PagerDuty starts playing heavy metal*" },
  { title: "Data Engineering pipeline reality", sub: "r/DataEngineering", url: "https://www.reddit.com/r/dataengineering/", text: "Upstream team: We renamed user_id to uid_v2 and changed it from int to string. Hope that is fine!\nDownstream Spark job: 💀" },
];

interface LiveMeme {
  title: string;
  subreddit: string;
  url: string;
  postLink: string;
  ups?: number;
}

export const RestHub: React.FC = () => {
  const [sub, setSub] = useState<RestSubTab>('breathe');

  // Breathing state
  const [breathMode, setBreathMode] = useState<'box' | 'sigh' | '478'>('box');
  const [breathing, setBreathing] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [secLeft, setSecLeft] = useState(4);

  const phases =
    breathMode === 'box'
      ? [{ label: 'Inhale Slowly', sec: 4 }, { label: 'Hold', sec: 4 }, { label: 'Exhale Smoothly', sec: 4 }, { label: 'Hold Empty', sec: 4 }]
      : breathMode === 'sigh'
      ? [{ label: 'Deep Inhale (Nose)', sec: 3 }, { label: 'Quick Top-Up Inhale', sec: 1 }, { label: 'Long Slow Exhale', sec: 7 }]
      : [{ label: 'Inhale (Nose)', sec: 4 }, { label: 'Hold Calmly', sec: 7 }, { label: 'Exhale Slowly', sec: 8 }];

  useEffect(() => {
    setPhaseIdx(0);
    setSecLeft(phases[0].sec);
    setBreathing(false);
  }, [breathMode]);

  useEffect(() => {
    if (!breathing) return;
    const t = setInterval(() => {
      setSecLeft((s) => {
        if (s > 1) return s - 1;
        const next = (phaseIdx + 1) % phases.length;
        setPhaseIdx(next);
        return phases[next].sec;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [breathing, phaseIdx, phases]);

  // Speech state
  const [vocabIdx, setVocabIdx] = useState(0);

  // Memory state
  const [chainIdx, setChainIdx] = useState(0);
  const [memHidden, setMemHidden] = useState(false);
  const [memInput, setMemInput] = useState('');
  const [memResult, setMemResult] = useState('');

  // Quiz state
  const [qIdx, setQIdx] = useState(0);
  const [qChoice, setQChoice] = useState<string | null>(null);

  // Memes state
  const [memes, setMemes] = useState<LiveMeme[]>([]);
  const [loadingMemes, setLoadingMemes] = useState(false);
  const [sharedMsg, setSharedMsg] = useState('');

  const fetchMemes = async () => {
    setLoadingMemes(true);
    try {
      const subs = ['ProgrammerHumor', 'sysadminhumor', 'dataengineering'];
      const pick = subs[Math.floor(Math.random() * subs.length)];
      const res = await fetch(`https://meme-api.com/gimme/${pick}/6`);
      if (!res.ok) throw new Error('fetch failed');
      const data = await res.json();
      const list = (data.memes || []).filter((m: { nsfw?: boolean; url?: string }) => !m.nsfw && m.url);
      setMemes(list);
    } catch {
      setMemes([]);
    } finally {
      setLoadingMemes(false);
    }
  };

  useEffect(() => {
    if (sub === 'memes' && memes.length === 0) void fetchMemes();
  }, [sub]);

  const shareMeme = async (title: string, link: string) => {
    try {
      if (navigator.share) {
        await navigator.share({ title, url: link });
      } else {
        await navigator.clipboard.writeText(`${title} - ${link}`);
        setSharedMsg('Link copied!');
        setTimeout(() => setSharedMsg(''), 1800);
      }
    } catch {
      // ignore cancel
    }
  };

  const pill = (active: boolean): React.CSSProperties => ({
    padding: '7px 12px',
    borderRadius: 999,
    border: '1px solid #cbd5e1',
    fontSize: 12.5,
    fontWeight: 700,
    cursor: 'pointer',
    background: active ? '#27463a' : '#ffffff',
    color: active ? '#ffffff' : '#27463a',
    whiteSpace: 'nowrap',
  });

  const activeVocab = VOCAB_DRILLS[vocabIdx % VOCAB_DRILLS.length];
  const activeChain = MEMORY_CHAINS[chainIdx % MEMORY_CHAINS.length];
  const activeQuiz = QUIZ_ITEMS[qIdx % QUIZ_ITEMS.length];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div>
        <h1 style={{ margin: '0 0 4px', fontSize: 22 }}>Rest &amp; Recharge</h1>
        <p style={{ margin: 0, fontSize: 13.5, color: '#55665d' }}>
          Reset your nervous system, practice calm paced speech, sharpen working memory, or grab a sarcastic laugh.
        </p>
      </div>

      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>
        <button type="button" style={pill(sub === 'breathe')} onClick={() => setSub('breathe')}>🌬️ Breathe &amp; Calm</button>
        <button type="button" style={pill(sub === 'speech')} onClick={() => setSub('speech')}>🗣️ Speech &amp; Vocab</button>
        <button type="button" style={pill(sub === 'memory')} onClick={() => setSub('memory')}>🧠 Memory Gym</button>
        <button type="button" style={pill(sub === 'quiz')} onClick={() => setSub('quiz')}>⚡ Quick Quiz</button>
        <button type="button" style={pill(sub === 'shorts')} onClick={() => setSub('shorts')}>📱 Design Shorts</button>
        <button type="button" style={pill(sub === 'memes')} onClick={() => setSub('memes')}>😏 Sarcastic Memes</button>
      </div>

      {/* 1. BREATHE & CALM */}
      {sub === 'breathe' && (
        <div style={{ background: '#ffffff', border: '1px solid #dce3d9', borderRadius: 16, padding: 20, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
            <button type="button" style={pill(breathMode === 'box')} onClick={() => setBreathMode('box')}>Box Breathing (4-4-4-4)</button>
            <button type="button" style={pill(breathMode === 'sigh')} onClick={() => setBreathMode('sigh')}>Physiological Sigh (Fast Calm)</button>
            <button type="button" style={pill(breathMode === '478')} onClick={() => setBreathMode('478')}>4-7-8 Downshift</button>
          </div>

          <div
            style={{
              width: 170,
              height: 170,
              borderRadius: '50%',
              border: '6px solid #4a7362',
              background: breathing ? '#eef5f0' : '#f8faf7',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'transform 0.8s ease',
              transform: breathing && phaseIdx === 0 ? 'scale(1.08)' : 'scale(1)',
            }}
          >
            <div style={{ fontSize: 34, fontWeight: 800, color: '#27463a' }}>{secLeft}s</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#4a7362', textAlign: 'center', padding: '0 10px' }}>
              {phases[phaseIdx].label}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setBreathing((b) => !b)}
            style={{ padding: '10px 22px', borderRadius: 10, border: 'none', background: '#27463a', color: '#ffffff', fontWeight: 700, fontSize: 14, cursor: 'pointer' }}
          >
            {breathing ? 'Pause Breathing' : 'Start Guided Breathing'}
          </button>
        </div>
      )}

      {/* 2. SPEECH & VOCAB */}
      {sub === 'speech' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 14 }}>
          <div style={{ background: '#ffffff', border: '1px solid #dce3d9', borderRadius: 14, padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#4a7362', textTransform: 'uppercase' }}>Paced Read-Aloud Drill (Pause at |)</div>
            <h2 style={{ margin: 0, fontSize: 22, color: '#1f2924' }}>{activeVocab.word}</h2>
            <div style={{ fontSize: 12.5, color: '#64748b' }}>Pronunciation: {activeVocab.phonetic}</div>
            <p style={{ margin: 0, fontSize: 13.5, color: '#334155' }}>{activeVocab.meaning}</p>
            <div style={{ background: '#eef5f0', border: '1px solid #c7d9cc', borderRadius: 10, padding: 12, fontSize: 15, fontWeight: 600, color: '#1f2924', lineHeight: 1.6 }}>
              “{activeVocab.chunked}”
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" onClick={() => setVocabIdx((i) => i + 1)} style={{ padding: '8px 14px', borderRadius: 8, border: 'none', background: '#27463a', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>
                Next Word →
              </button>
            </div>
          </div>

          <div style={{ background: '#ffffff', border: '1px solid #dce3d9', borderRadius: 14, padding: 18 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#4a7362', textTransform: 'uppercase', marginBottom: 8 }}>
              10-Second Confident Pause Phrases (Zero Filler)
            </div>
            <p style={{ margin: '0 0 10px', fontSize: 13, color: '#55665d' }}>
              Whenever you feel a block or rush coming on, slow down and use one of these natural bridges:
            </p>
            <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13.5, lineHeight: 1.5 }}>
              {PAUSE_PHRASES.map((p, i) => <li key={i}>{p}</li>)}
            </ul>
          </div>
        </div>
      )}

      {/* 3. MEMORY GYM */}
      {sub === 'memory' && (
        <div style={{ background: '#ffffff', border: '1px solid #dce3d9', borderRadius: 14, padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#4a7362', textTransform: 'uppercase' }}>Concept Chain Recall (Anti-Blanking)</div>
          <p style={{ margin: 0, fontSize: 13.5, color: '#55665d' }}>
            Study the architecture chain below, click <strong>Hide &amp; Recall</strong>, then type the steps separated by commas.
          </p>

          {!memHidden ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, padding: 12, background: '#f8faf7', borderRadius: 10, border: '1px solid #dce3d9' }}>
              {activeChain.map((item, i) => (
                <span key={i} style={{ padding: '6px 12px', borderRadius: 8, background: '#27463a', color: '#ffffff', fontWeight: 700, fontSize: 13 }}>
                  {i + 1}. {item}
                </span>
              ))}
            </div>
          ) : (
            <div style={{ padding: 14, background: '#f8faf7', borderRadius: 10, border: '1px dashed #94a3b8', textAlign: 'center', fontWeight: 700, color: '#475569' }}>
              Chain Hidden — Type all {activeChain.length} steps in order!
            </div>
          )}

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" onClick={() => { setMemHidden(true); setMemResult(''); }} style={{ padding: '8px 14px', borderRadius: 8, border: 'none', background: '#27463a', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>
              Hide &amp; Recall
            </button>
            <button type="button" onClick={() => { setChainIdx((i) => i + 1); setMemHidden(false); setMemInput(''); setMemResult(''); }} style={{ padding: '8px 14px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#fff', fontWeight: 700, cursor: 'pointer' }}>
              Next Chain →
            </button>
          </div>

          {memHidden && (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <input
                type="text"
                value={memInput}
                onChange={(e) => setMemInput(e.target.value)}
                placeholder="e.g. Client, DNS, CDN, ..."
                style={{ flex: 1, minWidth: 220, padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13.5 }}
              />
              <button
                type="button"
                onClick={() => {
                  const expected = activeChain.map((s) => s.toLowerCase()).join(', ');
                  const got = memInput.split(',').map((s) => s.trim().toLowerCase()).join(', ');
                  setMemResult(got === expected ? '✅ Spot on! Clean recall.' : `Answer: ${activeChain.join(' → ')}`);
                  setMemHidden(false);
                }}
                style={{ padding: '8px 14px', borderRadius: 8, border: 'none', background: '#355648', color: '#fff', fontWeight: 700, cursor: 'pointer' }}
              >
                Check
              </button>
            </div>
          )}
          {memResult && <div style={{ fontSize: 13.5, fontWeight: 700, color: '#27463a' }}>{memResult}</div>}
        </div>
      )}

      {/* 4. QUICK QUIZ */}
      {sub === 'quiz' && (
        <div style={{ background: '#ffffff', border: '1px solid #dce3d9', borderRadius: 14, padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#4a7362', textTransform: 'uppercase' }}>Rapid Interview Numbers &amp; Trade-Offs</div>
          <h2 style={{ margin: 0, fontSize: 18 }}>{activeQuiz.q}</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {activeQuiz.opts.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setQChoice(opt)}
                style={{
                  padding: '8px 14px',
                  borderRadius: 9,
                  border: '1px solid #cbd5e1',
                  fontWeight: 700,
                  cursor: 'pointer',
                  background: qChoice === opt ? (opt === activeQuiz.ans ? '#dcfce7' : '#fee2e2') : '#f8fafc',
                }}
              >
                {opt}
              </button>
            ))}
          </div>
          {qChoice && (
            <div style={{ fontSize: 13.5, color: '#1f2924', background: '#f8faf7', padding: 10, borderRadius: 8 }}>
              <strong>{qChoice === activeQuiz.ans ? '✅ Correct!' : `❌ Answer: ${activeQuiz.ans}`}</strong> — {activeQuiz.why}
            </div>
          )}
          <div>
            <button type="button" onClick={() => { setQIdx((i) => i + 1); setQChoice(null); }} style={{ padding: '8px 14px', borderRadius: 8, border: 'none', background: '#27463a', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>
              Next Question →
            </button>
          </div>
        </div>
      )}

      {/* 5. DESIGN SHORTS */}
      {sub === 'shorts' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
          {DESIGN_SHORTS.map((s) => (
            <a
              key={s.title}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              style={{ background: '#ffffff', border: '1px solid #dce3d9', borderRadius: 14, padding: 16, textDecoration: 'none', color: '#1f2924', display: 'flex', flexDirection: 'column', gap: 6 }}
            >
              <span style={{ fontSize: 11, fontWeight: 700, color: '#dc2626' }}>▶ YouTube Shorts · {s.channel}</span>
              <strong style={{ fontSize: 15 }}>{s.title}</strong>
              <span style={{ fontSize: 12, color: '#4a7362', fontWeight: 700 }}>Watch Short ↗</span>
            </a>
          ))}
        </div>
      )}

      {/* 6. SARCASTIC MEMES */}
      {sub === 'memes' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <span style={{ fontSize: 13, color: '#55665d' }}>Fresh sarcastic dev &amp; manager humor · {sharedMsg || 'Tap Share to send'}</span>
            <button type="button" onClick={() => void fetchMemes()} style={{ padding: '7px 14px', borderRadius: 8, border: 'none', background: '#27463a', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>
              {loadingMemes ? 'Loading…' : '🔄 Refresh Memes'}
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 12 }}>
            {memes.length > 0
              ? memes.map((m, i) => (
                  <div key={i} style={{ background: '#ffffff', border: '1px solid #dce3d9', borderRadius: 14, padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#4a7362' }}>r/{m.subreddit} {m.ups ? `· ▲ ${m.ups}` : ''}</div>
                    <strong style={{ fontSize: 14 }}>{m.title}</strong>
                    <img src={m.url} alt={m.title} style={{ width: '100%', maxHeight: 280, objectFit: 'contain', borderRadius: 8, background: '#f8fafc' }} />
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button type="button" onClick={() => void shareMeme(m.title, m.postLink)} style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#f8fafc', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
                        Share / Copy
                      </button>
                    </div>
                  </div>
                ))
              : FALLBACK_MEMES.map((m, i) => (
                  <div key={i} style={{ background: '#ffffff', border: '1px solid #dce3d9', borderRadius: 14, padding: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#4a7362' }}>{m.sub}</div>
                    <strong style={{ fontSize: 14.5 }}>{m.title}</strong>
                    <p style={{ margin: 0, whiteSpace: 'pre-line', fontSize: 13.5, background: '#f8faf7', padding: 10, borderRadius: 8, color: '#1f2924' }}>{m.text}</p>
                    <button type="button" onClick={() => void shareMeme(m.title, m.url)} style={{ alignSelf: 'flex-start', padding: '6px 10px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#f8fafc', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
                      Share / Copy
                    </button>
                  </div>
                ))}
          </div>
        </div>
      )}
    </div>
  );
};
