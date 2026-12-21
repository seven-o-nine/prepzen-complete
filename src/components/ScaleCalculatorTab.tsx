import React, { useState, useMemo } from 'react';
import { Calculator, Globe, Compass, Zap } from 'lucide-react';
import { usePrepZenData } from '../context/PrepZenDataContext';
import { InfoButton } from './InfoButton';

export const ScaleCalculatorTab: React.FC = () => {
  const { data: liveDb } = usePrepZenData();
  const SYSTEM_SCALE_BENCHMARKS = liveDb.scaleEstimation.benchmarks;
  const ESTIMATION_KEYWORDS = liveDb.scaleEstimation.keywords;
  const SCALE_WALKTHROUGHS = liveDb.scaleEstimation.walkthroughs;
  const [dauMillions, setDauMillions] = useState<number>(20);
  const [readsPerUser, setReadsPerUser] = useState<number>(15);
  const [writesPerUser, setWritesPerUser] = useState<number>(2);
  const [peakMultiplier, setPeakMultiplier] = useState<number>(4);
  const [payloadKb, setPayloadKb] = useState<number>(2);
  const [avgLatencyMs, setAvgLatencyMs] = useState<number>(80);
  const [replicationFactor, setReplicationFactor] = useState<number>(3);
  const [tierFilter, setTierFilter] = useState<string>('All');

  const calc = useMemo(() => {
    const secPerDay = 86400;
    const totalReadsDay = dauMillions * 1e6 * readsPerUser;
    const totalWritesDay = dauMillions * 1e6 * writesPerUser;
    const avgReadQps = totalReadsDay / secPerDay;
    const avgWriteQps = totalWritesDay / secPerDay;
    const peakReadQps = avgReadQps * peakMultiplier;
    const peakWriteQps = avgWriteQps * peakMultiplier;

    const dailyRawGb = (totalWritesDay * payloadKb) / (1024 * 1024);
    const yearlyReplicatedTb = (dailyRawGb * 365 * replicationFactor) / 1024;
    const egressGbps = (peakReadQps * payloadKb * 8) / 1e6;
    const concurrency = (peakReadQps + peakWriteQps) * (avgLatencyMs / 1000);

    return {
      avgReadQps,
      avgWriteQps,
      peakReadQps,
      peakWriteQps,
      dailyRawGb,
      yearlyReplicatedTb,
      egressGbps,
      concurrency,
    };
  }, [dauMillions, readsPerUser, writesPerUser, peakMultiplier, payloadKb, avgLatencyMs, replicationFactor]);

  const filteredBenchmarks = SYSTEM_SCALE_BENCHMARKS.filter(
    (b) => tierFilter === 'All' || b.tier === tierFilter
  );

  return (
    <div style={{ display: 'grid', gap: '20px' }}>
      <section style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px', display: 'grid', gap: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Calculator size={18} color="#0f766e" />
            <div>
              <h2 style={{ margin: 0, fontSize: '20px' }}>Interactive Estimation & Scale Calculator</h2>
              <p style={{ margin: 0, fontSize: '13px', color: '#475569' }}>
                Click any blue (i) icon anywhere on this page for full-length, plain-English explanations.
              </p>
            </div>
          </div>
          <InfoButton
            title="How Back-of-the-Envelope Scale Math Works"
            subtitle="Estimation Framework"
            body={
              'In senior system design interviews, back-of-the-envelope math is not about getting an exact decimal—it is about identifying which resource breaks first (CPU, RAM, disk IOPS, network bandwidth, or lock contention) within 2–3 minutes.\n\nStart from Daily Active Users (DAU) and average actions per user. Divide by 86,400 (~100,000) to get average QPS, then multiply by 3x–5x for normal diurnal peaks (or 10x–20x for flash sales). Multiply write QPS by payload size to get storage growth, multiply read QPS by payload size × 8 to get network egress in Gbps, and apply Little’s Law (Concurrency = QPS × Latency) to size thread and DB connection pools.'
            }
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
          <label style={{ fontSize: '12px' }}>
            DAU: <strong>{dauMillions}M</strong>
            <input type="range" min={1} max={1000} value={dauMillions} onChange={(e) => setDauMillions(Number(e.target.value))} style={{ width: '100%' }} />
          </label>
          <label style={{ fontSize: '12px' }}>
            Reads / User / Day: <strong>{readsPerUser}</strong>
            <input type="range" min={1} max={100} value={readsPerUser} onChange={(e) => setReadsPerUser(Number(e.target.value))} style={{ width: '100%' }} />
          </label>
          <label style={{ fontSize: '12px' }}>
            Writes / User / Day: <strong>{writesPerUser}</strong>
            <input type="range" min={0} max={30} value={writesPerUser} onChange={(e) => setWritesPerUser(Number(e.target.value))} style={{ width: '100%' }} />
          </label>
          <label style={{ fontSize: '12px' }}>
            Peak Multiplier: <strong>{peakMultiplier}x</strong>
            <input type="range" min={1} max={20} value={peakMultiplier} onChange={(e) => setPeakMultiplier(Number(e.target.value))} style={{ width: '100%' }} />
          </label>
          <label style={{ fontSize: '12px' }}>
            Avg Payload: <strong>{payloadKb} KB</strong>
            <input type="range" min={0.5} max={100} step={0.5} value={payloadKb} onChange={(e) => setPayloadKb(Number(e.target.value))} style={{ width: '100%' }} />
          </label>
          <label style={{ fontSize: '12px' }}>
            Avg Latency (W): <strong>{avgLatencyMs} ms</strong>
            <input type="range" min={10} max={1000} step={10} value={avgLatencyMs} onChange={(e) => setAvgLatencyMs(Number(e.target.value))} style={{ width: '100%' }} />
          </label>
          <label style={{ fontSize: '12px' }}>
            Replication Factor: <strong>{replicationFactor}x</strong>
            <input type="range" min={1} max={5} value={replicationFactor} onChange={(e) => setReplicationFactor(Number(e.target.value))} style={{ width: '100%' }} />
          </label>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '10px' }}>
          <div style={{ background: '#faf8f5', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px' }}>
            <div style={{ fontSize: '11px', color: '#64748b' }}>Avg / Peak Read QPS</div>
            <strong style={{ fontSize: '15px', color: '#0f766e' }}>
              {Math.round(calc.avgReadQps).toLocaleString()} / {Math.round(calc.peakReadQps).toLocaleString()}
            </strong>
          </div>
          <div style={{ background: '#faf8f5', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px' }}>
            <div style={{ fontSize: '11px', color: '#64748b' }}>Avg / Peak Write QPS</div>
            <strong style={{ fontSize: '15px', color: '#4f46e5' }}>
              {Math.round(calc.avgWriteQps).toLocaleString()} / {Math.round(calc.peakWriteQps).toLocaleString()}
            </strong>
          </div>
          <div style={{ background: '#faf8f5', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px' }}>
            <div style={{ fontSize: '11px', color: '#64748b' }}>Daily Raw Writes</div>
            <strong style={{ fontSize: '15px' }}>{calc.dailyRawGb.toFixed(1)} GB/day</strong>
          </div>
          <div style={{ background: '#faf8f5', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px' }}>
            <div style={{ fontSize: '11px', color: '#64748b' }}>Yearly Replicated Storage</div>
            <strong style={{ fontSize: '15px', color: '#b45309' }}>{calc.yearlyReplicatedTb.toFixed(1)} TB/yr</strong>
          </div>
          <div style={{ background: '#faf8f5', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px' }}>
            <div style={{ fontSize: '11px', color: '#64748b' }}>Peak Read Egress</div>
            <strong style={{ fontSize: '15px' }}>{calc.egressGbps.toFixed(1)} Gbps</strong>
          </div>
          <div style={{ background: '#faf8f5', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px' }}>
            <div style={{ fontSize: '11px', color: '#64748b' }}>In-Flight Concurrency (L=λW)</div>
            <strong style={{ fontSize: '15px', color: '#0f766e' }}>{Math.round(calc.concurrency).toLocaleString()}</strong>
          </div>
        </div>
      </section>

      <section style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px', display: 'grid', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '16px' }}>
          <Zap size={17} color="#0f766e" />
          <span>Worked Scale Calculations & Production Tricks (Click (i) for Full Walkthrough)</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '12px' }}>
          {SCALE_WALKTHROUGHS.map((w) => (
            <div key={w.id} style={{ background: '#faf8f5', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px', display: 'grid', gap: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                <div>
                  <strong style={{ fontSize: '14px', color: '#0f172a' }}>{w.system}</strong>
                  <div style={{ fontSize: '11px', color: '#4f46e5', fontWeight: 600 }}>{w.inputs}</div>
                </div>
                <InfoButton title={w.system} subtitle="Full Scale Walkthrough" body={w.fullDescription} />
              </div>
              <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '12px', color: '#334155', display: 'grid', gap: '4px' }}>
                {w.mathSteps.map((s) => <li key={s}>{s}</li>)}
              </ul>
              <div style={{ fontSize: '11px', color: '#0f766e', background: '#f0fdfa', padding: '8px 10px', borderRadius: '8px' }}>
                <strong>Tricks used:</strong> {w.tricksUsed.join(' · ')}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px', display: 'grid', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '16px' }}>
          <Compass size={17} color="#4f46e5" />
          <span>Keywords to Spot & How to Approximate Safely</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '12px' }}>
          {ESTIMATION_KEYWORDS.map((k) => (
            <div key={k.keyword} style={{ background: '#faf8f5', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px', display: 'grid', gap: '5px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                <strong style={{ fontSize: '13px', color: '#0f766e' }}>{k.keyword}</strong>
                <InfoButton title={k.keyword} subtitle="Estimation Heuristic" body={k.fullDescription} />
              </div>
              <div style={{ fontSize: '12px', color: '#1e293b' }}><strong>Assume:</strong> {k.whatToAssume}</div>
              <div style={{ fontSize: '12px', color: '#475569' }}><strong>Shortcut:</strong> {k.mathShortcut}</div>
            </div>
          ))}
        </div>
      </section>

      <section style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px', display: 'grid', gap: '12px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '16px' }}>
            <Globe size={17} color="#0f766e" />
            <span>Production Scale Anchors ({SYSTEM_SCALE_BENCHMARKS.length} Companies · Click (i) for Deep Dive)</span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {['All', 'Global Hyperscale', 'High-Scale Consumer', 'Regional / Spike-Driven'].map((tier) => (
              <button
                key={tier}
                onClick={() => setTierFilter(tier)}
                style={{
                  padding: '5px 10px',
                  borderRadius: '999px',
                  border: tierFilter === tier ? '1.5px solid #0f766e' : '1px solid #e2e8f0',
                  background: tierFilter === tier ? '#f0fdfa' : '#faf8f5',
                  color: tierFilter === tier ? '#0f766e' : '#334155',
                  fontSize: '11px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {tier}
              </button>
            ))}
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr style={{ background: '#faf8f5', borderBottom: '1px solid #e2e8f0', textAlign: 'left' }}>
                <th style={{ padding: '10px 12px' }}>System</th>
                <th style={{ padding: '10px 12px' }}>Domain</th>
                <th style={{ padding: '10px 12px' }}>Scale / QPS</th>
                <th style={{ padding: '10px 12px' }}>Main Bottleneck</th>
                <th style={{ padding: '10px 12px' }}>Design Takeaway</th>
                <th style={{ padding: '10px 12px', textAlign: 'center' }}>Details</th>
              </tr>
            </thead>
            <tbody>
              {filteredBenchmarks.map((b) => (
                <tr key={b.name} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '10px 12px', fontWeight: 700 }}>{b.name}</td>
                  <td style={{ padding: '10px 12px', color: '#4f46e5', fontWeight: 600 }}>{b.domain}</td>
                  <td style={{ padding: '10px 12px', color: '#0f766e', fontWeight: 600 }}>{b.typicalQps}</td>
                  <td style={{ padding: '10px 12px', color: '#334155' }}>{b.keyBottleneck}</td>
                  <td style={{ padding: '10px 12px', color: '#475569' }}>{b.designTakeaway}</td>
                  <td style={{ padding: '10px 12px', textAlign: 'center' }}>
                    <InfoButton title={b.name} subtitle={`${b.domain} · ${b.tier}`} body={b.fullDescription} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default ScaleCalculatorTab;

