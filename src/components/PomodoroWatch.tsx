import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Maximize2,
  Minimize2,
  Volume2,
  VolumeX,
  Plus,
  Trash2,
  Edit3,
  Check,
  Settings,
  FolderKanban,
  Clock,
  Lock,
} from 'lucide-react';
import { InfoButton } from './InfoButton';

export interface PomodoroProject {
  id: string;
  name: string;
  targetMinutes: number;
  completedMinutes: number;
  sessionsCompleted: number;
  notes: string;
}

interface TimerSettings {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  longBreakInterval: number;
  autoStartBreak: boolean;
  autoStartFocus: boolean;
  fullScreenOnStart: boolean;
  soundEnabled: boolean;
  soundType: 'chime' | 'bell' | 'beep';
}

type TimerPhase = 'FOCUS' | 'SHORT_BREAK' | 'LONG_BREAK';

interface PomodoroWatchProps {
  userKey: string;
  canEdit: boolean;
}

const DEFAULT_SETTINGS: TimerSettings = {
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  longBreakInterval: 4,
  autoStartBreak: false,
  autoStartFocus: false,
  fullScreenOnStart: true,
  soundEnabled: true,
  soundType: 'chime',
};

const DEFAULT_PROJECTS: PomodoroProject[] = [
  {
    id: 'proj-dsa',
    name: 'DSA Master Patterns (Java)',
    targetMinutes: 600,
    completedMinutes: 0,
    sessionsCompleted: 0,
    notes: 'Striver 180 sheet & concurrency drills',
  },
  {
    id: 'proj-hld',
    name: 'System Design & DDIA',
    targetMinutes: 450,
    completedMinutes: 0,
    sessionsCompleted: 0,
    notes: 'HLD mocks, storage engines, and scale math',
  },
];

function playCompletionSound(type: TimerSettings['soundType']) {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const notes =
      type === 'chime'
        ? [523.25, 659.25, 783.99, 1046.5]
        : type === 'bell'
          ? [880, 1318.5]
          : [740, 740, 740];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type === 'beep' ? 'square' : 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.18);
      gain.gain.setValueAtTime(0.18, now + idx * 0.18);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.18 + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.18);
      osc.stop(now + idx * 0.18 + 0.48);
    });
  } catch {
    // ignore audio autoplay restrictions
  }
}

export const PomodoroWatch: React.FC<PomodoroWatchProps> = ({ userKey, canEdit }) => {
  const projectsKey = `prepzen_pomo_projects_${userKey}`;
  const settingsKey = `prepzen_pomo_settings_${userKey}`;

  const [projects, setProjects] = useState<PomodoroProject[]>(() => {
    try {
      const saved = localStorage.getItem(projectsKey);
      return saved ? (JSON.parse(saved) as PomodoroProject[]) : DEFAULT_PROJECTS;
    } catch {
      return DEFAULT_PROJECTS;
    }
  });

  const [settings, setSettings] = useState<TimerSettings>(() => {
    try {
      const saved = localStorage.getItem(settingsKey);
      return saved ? { ...DEFAULT_SETTINGS, ...(JSON.parse(saved) as Partial<TimerSettings>) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [activeProjectId, setActiveProjectId] = useState<string>(projects[0]?.id || DEFAULT_PROJECTS[0].id);
  const [phase, setPhase] = useState<TimerPhase>('FOCUS');
  const [secondsLeft, setSecondsLeft] = useState<number>(settings.focusMinutes * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isFullScreen, setIsFullScreen] = useState<boolean>(false);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [cycleCount, setCycleCount] = useState<number>(0);

  // Add/Edit project form
  const [newProjName, setNewProjName] = useState('');
  const [newProjTarget, setNewProjTarget] = useState('300');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editMinutes, setEditMinutes] = useState<string>('0');
  const [editNotes, setEditNotes] = useState<string>('');

  const phaseTotalSeconds =
    phase === 'FOCUS'
      ? settings.focusMinutes * 60
      : phase === 'SHORT_BREAK'
        ? settings.shortBreakMinutes * 60
        : settings.longBreakMinutes * 60;

  const endTimeRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(projectsKey, JSON.stringify(projects));
    } catch {}
  }, [projects, projectsKey]);

  useEffect(() => {
    try {
      localStorage.setItem(settingsKey, JSON.stringify(settings));
    } catch {}
  }, [settings, settingsKey]);

  // Reload user-scoped projects when userKey changes
  useEffect(() => {
    try {
      const saved = localStorage.getItem(projectsKey);
      if (saved) {
        const parsed = JSON.parse(saved) as PomodoroProject[];
        setProjects(parsed);
        if (parsed[0]) setActiveProjectId(parsed[0].id);
      }
    } catch {}
  }, [projectsKey]);

  useEffect(() => {
    if (!isRunning) {
      endTimeRef.current = null;
      return;
    }
    endTimeRef.current = Date.now() + secondsLeft * 1000;

    const timer = window.setInterval(() => {
      if (!endTimeRef.current) return;
      const remaining = Math.max(0, Math.round((endTimeRef.current - Date.now()) / 1000));
      setSecondsLeft(remaining);

      if (remaining === 0) {
        window.clearInterval(timer);
        if (settings.soundEnabled) {
          playCompletionSound(settings.soundType);
        }

        if (phase === 'FOCUS') {
          const nextCycle = cycleCount + 1;
          setCycleCount(nextCycle);
          setProjects((prev) =>
            prev.map((p) =>
              p.id === activeProjectId
                ? {
                    ...p,
                    completedMinutes: p.completedMinutes + settings.focusMinutes,
                    sessionsCompleted: p.sessionsCompleted + 1,
                  }
                : p
            )
          );
          const nextPhase: TimerPhase =
            nextCycle % settings.longBreakInterval === 0 ? 'LONG_BREAK' : 'SHORT_BREAK';
          setPhase(nextPhase);
          const nextSecs =
            nextPhase === 'LONG_BREAK'
              ? settings.longBreakMinutes * 60
              : settings.shortBreakMinutes * 60;
          setSecondsLeft(nextSecs);
          setIsRunning(settings.autoStartBreak);
        } else {
          setPhase('FOCUS');
          setSecondsLeft(settings.focusMinutes * 60);
          setIsRunning(settings.autoStartFocus);
        }
      }
    }, 250);

    return () => window.clearInterval(timer);
  }, [isRunning, phase, activeProjectId, settings, cycleCount]);

  const activeProject = projects.find((p) => p.id === activeProjectId) || projects[0];

  const handleStart = () => {
    setIsRunning(true);
    if (settings.fullScreenOnStart) {
      setIsFullScreen(true);
    }
  };

  const handleReset = () => {
    setIsRunning(false);
    setSecondsLeft(phaseTotalSeconds);
  };

  const switchPhase = (next: TimerPhase) => {
    setIsRunning(false);
    setPhase(next);
    setSecondsLeft(
      next === 'FOCUS'
        ? settings.focusMinutes * 60
        : next === 'SHORT_BREAK'
          ? settings.shortBreakMinutes * 60
          : settings.longBreakMinutes * 60
    );
  };

  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit || !newProjName.trim()) return;
    const item: PomodoroProject = {
      id: `proj-${Date.now()}`,
      name: newProjName.trim(),
      targetMinutes: Math.max(25, Number(newProjTarget) || 300),
      completedMinutes: 0,
      sessionsCompleted: 0,
      notes: '',
    };
    setProjects((prev) => [item, ...prev]);
    setActiveProjectId(item.id);
    setNewProjName('');
  };

  const saveProjectEdit = (id: string) => {
    if (!canEdit) return;
    setProjects((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, completedMinutes: Math.max(0, Number(editMinutes) || 0), notes: editNotes }
          : p
      )
    );
    setEditingId(null);
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const pct = phaseTotalSeconds > 0 ? ((phaseTotalSeconds - secondsLeft) / phaseTotalSeconds) * 100 : 0;
  const radius = 112;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference - (pct / 100) * circumference;

  const watchFace = (full: boolean) => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '20px',
        padding: full ? '32px' : '24px',
        minHeight: full ? '100vh' : 'auto',
        backgroundColor: full ? '#0f172a' : '#ffffff',
        color: full ? '#f8fafc' : '#0f172a',
        borderRadius: full ? 0 : '18px',
        border: full ? 'none' : '1px solid #e2e8f0',
      }}
    >
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
        {(['FOCUS', 'SHORT_BREAK', 'LONG_BREAK'] as TimerPhase[]).map((p) => (
          <button
            key={p}
            onClick={() => switchPhase(p)}
            style={{
              padding: '6px 14px',
              borderRadius: '999px',
              border: phase === p ? '1.5px solid #0d9488' : '1px solid #475569',
              backgroundColor: phase === p ? '#0d9488' : 'transparent',
              color: phase === p ? '#ffffff' : full ? '#cbd5e1' : '#334155',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {p === 'FOCUS' ? 'Focus' : p === 'SHORT_BREAK' ? 'Short Break' : 'Long Break'}
          </button>
        ))}
      </div>

      {activeProject && (
        <div style={{ fontSize: '14px', fontWeight: 600, color: full ? '#94a3b8' : '#475569' }}>
          Active Project: <strong style={{ color: full ? '#f8fafc' : '#0f172a' }}>{activeProject.name}</strong>
        </div>
      )}

      {/* Circular Watch */}
      <div style={{ position: 'relative', width: '260px', height: '260px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg width="260" height="260" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx="130" cy="130" r={radius} fill="none" stroke={full ? '#1e293b' : '#e2e8f0'} strokeWidth="12" />
          <circle
            cx="130"
            cy="130"
            r={radius}
            fill="none"
            stroke={phase === 'FOCUS' ? '#0d9488' : '#4f46e5'}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeOffset}
            style={{ transition: 'stroke-dashoffset 0.3s linear' }}
          />
        </svg>
        <div style={{ position: 'absolute', textAlign: 'center' }}>
          <div style={{ fontSize: '54px', fontWeight: 800, letterSpacing: '-0.03em', fontVariantNumeric: 'tabular-nums' }}>
            {mins}:{secs}
          </div>
          <div style={{ fontSize: '12px', color: full ? '#94a3b8' : '#64748b', marginTop: '4px' }}>
            Session #{cycleCount + 1} · {isRunning ? 'Running' : 'Paused'}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
        {!isRunning ? (
          <button
            onClick={handleStart}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              padding: '12px 26px',
              borderRadius: '12px',
              border: 'none',
              backgroundColor: '#0d9488',
              color: '#ffffff',
              fontSize: '15px',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            <Play size={17} />
            <span>Start Focus</span>
          </button>
        ) : (
          <button
            onClick={() => setIsRunning(false)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              padding: '12px 26px',
              borderRadius: '12px',
              border: 'none',
              backgroundColor: '#f59e0b',
              color: '#ffffff',
              fontSize: '15px',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            <Pause size={17} />
            <span>Pause</span>
          </button>
        )}

        <button
          onClick={handleReset}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '12px 16px',
            borderRadius: '12px',
            border: '1px solid #475569',
            backgroundColor: 'transparent',
            color: full ? '#e2e8f0' : '#334155',
            fontSize: '13px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          <RotateCcw size={15} />
          <span>Reset</span>
        </button>

        <button
          onClick={() => setIsFullScreen((f) => !f)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '12px 16px',
            borderRadius: '12px',
            border: '1px solid #475569',
            backgroundColor: 'transparent',
            color: full ? '#e2e8f0' : '#334155',
            fontSize: '13px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          {full ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
          <span>{full ? 'Exit Full Screen' : 'Full Screen'}</span>
        </button>
      </div>
    </div>
  );

  if (isFullScreen) {
    return (
      <div style={{ position: 'fixed', inset: 0, zIndex: 9999, backgroundColor: '#0f172a' }}>
        {watchFace(true)}
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gap: '20px' }}>
      {/* Header */}
      <section style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
        <div>
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#0f766e', textTransform: 'uppercase' }}>
            Deep Work Watch · Full-Screen Focus
          </div>
          <h1 style={{ margin: '4px 0', fontSize: '24px', fontWeight: 800 }}>Pomodoro Focus Watch & Projects</h1>
          <p style={{ margin: 0, fontSize: '13px', color: '#475569' }}>
            Starting the timer launches full-screen focus mode and automatically logs completed minutes to your selected project.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <InfoButton
            title="Pomodoro Focus Watch & Project Tracking"
            subtitle="Productivity Architecture"
            body={
              'Deep technical interview preparation (DSA, HLD, DDIA) suffers heavily from context switching. This Pomodoro watch uses timestamp-based drift correction so the countdown stays accurate even when the browser tab is backgrounded.\n\nWhen you click Start Focus, the watch automatically expands to full screen to eliminate distractions. Upon completion, a synthesized Web Audio API chime plays (no external audio files required) and the completed focus minutes are saved directly into your selected project. Admins can create, edit, and adjust project progress and timer settings.'
            }
          />
          <button
            onClick={() => setShowSettings((s) => !s)}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 13px', borderRadius: '10px', border: '1px solid #cbd5e1', background: showSettings ? '#eef2ff' : '#faf8f5', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
          >
            <Settings size={15} />
            <span>Timer Settings</span>
          </button>
        </div>
      </section>

      {/* Settings Drawer */}
      {showSettings && (
        <section style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px', display: 'grid', gap: '14px' }}>
          <div style={{ fontWeight: 700, fontSize: '16px' }}>Timer & Sound Settings</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
            <label style={{ fontSize: '12px' }}>
              Focus (mins):
              <input
                type="number"
                min={1}
                max={120}
                value={settings.focusMinutes}
                onChange={(e) => {
                  const val = Math.max(1, Number(e.target.value) || 25);
                  setSettings((s) => ({ ...s, focusMinutes: val }));
                  if (phase === 'FOCUS' && !isRunning) setSecondsLeft(val * 60);
                }}
                style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', marginTop: '4px' }}
              />
            </label>
            <label style={{ fontSize: '12px' }}>
              Short Break (mins):
              <input
                type="number"
                min={1}
                max={30}
                value={settings.shortBreakMinutes}
                onChange={(e) => setSettings((s) => ({ ...s, shortBreakMinutes: Math.max(1, Number(e.target.value) || 5) }))}
                style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', marginTop: '4px' }}
              />
            </label>
            <label style={{ fontSize: '12px' }}>
              Long Break (mins):
              <input
                type="number"
                min={5}
                max={60}
                value={settings.longBreakMinutes}
                onChange={(e) => setSettings((s) => ({ ...s, longBreakMinutes: Math.max(5, Number(e.target.value) || 15) }))}
                style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', marginTop: '4px' }}
              />
            </label>
            <label style={{ fontSize: '12px' }}>
              Completion Sound:
              <select
                value={settings.soundType}
                onChange={(e) => setSettings((s) => ({ ...s, soundType: e.target.value as TimerSettings['soundType'] }))}
                style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', marginTop: '4px', background: '#fff' }}
              >
                <option value="chime">Soft Chime</option>
                <option value="bell">Zen Bell</option>
                <option value="beep">Digital Beep</option>
              </select>
            </label>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center', fontSize: '13px' }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={settings.fullScreenOnStart}
                onChange={(e) => setSettings((s) => ({ ...s, fullScreenOnStart: e.target.checked }))}
              />
              <span>Full-screen on Start</span>
            </label>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={settings.soundEnabled}
                onChange={(e) => setSettings((s) => ({ ...s, soundEnabled: e.target.checked }))}
              />
              <span>Play sound on completion</span>
            </label>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={settings.autoStartBreak}
                onChange={(e) => setSettings((s) => ({ ...s, autoStartBreak: e.target.checked }))}
              />
              <span>Auto-start breaks</span>
            </label>
            <button
              type="button"
              onClick={() => playCompletionSound(settings.soundType)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '6px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#faf8f5', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
            >
              {settings.soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
              <span>Test Sound</span>
            </button>
          </div>
        </section>
      )}

      {/* Watch + Projects Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '20px', alignItems: 'start' }}>
        {watchFace(false)}

        {/* Projects Panel */}
        <section style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '18px', padding: '20px', display: 'grid', gap: '14px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '16px' }}>
              <FolderKanban size={18} color="#4f46e5" />
              <span>Projects & Saved Progress</span>
            </div>
            {!canEdit && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: '#b45309', background: '#fffbeb', padding: '4px 8px', borderRadius: '999px', fontWeight: 600 }}>
                <Lock size={11} />
                <span>Admin required to edit</span>
              </span>
            )}
          </div>

          {canEdit && (
            <form onSubmit={handleAddProject} style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              <input
                type="text"
                placeholder="New project name (e.g. LLD Spring Boot)"
                value={newProjName}
                onChange={(e) => setNewProjName(e.target.value)}
                style={{ flex: '1 1 180px', padding: '9px 11px', borderRadius: '9px', border: '1px solid #cbd5e1', fontSize: '13px' }}
              />
              <input
                type="number"
                placeholder="Target mins"
                value={newProjTarget}
                onChange={(e) => setNewProjTarget(e.target.value)}
                style={{ width: '100px', padding: '9px 11px', borderRadius: '9px', border: '1px solid #cbd5e1', fontSize: '13px' }}
              />
              <button
                type="submit"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '9px 14px', borderRadius: '9px', border: 'none', background: '#4f46e5', color: '#fff', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
              >
                <Plus size={15} />
                <span>Add</span>
              </button>
            </form>
          )}

          <div style={{ display: 'grid', gap: '10px' }}>
            {projects.map((p) => {
              const isSel = p.id === activeProjectId;
              const progressPct = Math.min(100, Math.round((p.completedMinutes / Math.max(1, p.targetMinutes)) * 100));
              const isEditing = editingId === p.id;
              return (
                <div
                  key={p.id}
                  onClick={() => setActiveProjectId(p.id)}
                  style={{
                    padding: '14px',
                    borderRadius: '12px',
                    border: isSel ? '1.5px solid #0f766e' : '1px solid #e2e8f0',
                    background: isSel ? '#f0fdfa' : '#faf8f5',
                    cursor: 'pointer',
                    display: 'grid',
                    gap: '8px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                    <strong style={{ fontSize: '14px', color: '#0f172a' }}>{p.name}</strong>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '12px', fontWeight: 700, color: '#0f766e', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <Clock size={12} />
                        {p.completedMinutes}/{p.targetMinutes}m ({p.sessionsCompleted}x)
                      </span>
                      {canEdit && !isEditing && (
                        <>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingId(p.id);
                              setEditMinutes(String(p.completedMinutes));
                              setEditNotes(p.notes);
                            }}
                            style={{ background: '#fff', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '4px', cursor: 'pointer' }}
                          >
                            <Edit3 size={12} />
                          </button>
                          {projects.length > 1 && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setProjects((prev) => prev.filter((x) => x.id !== p.id));
                              }}
                              style={{ background: '#fff', border: '1px solid #fecaca', borderRadius: '6px', padding: '4px', color: '#dc2626', cursor: 'pointer' }}
                            >
                              <Trash2 size={12} />
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>

                  <div style={{ height: '7px', borderRadius: '999px', background: '#e2e8f0', overflow: 'hidden' }}>
                    <div style={{ width: `${progressPct}%`, height: '100%', background: '#0d9488' }} />
                  </div>

                  {isEditing ? (
                    <div onClick={(e) => e.stopPropagation()} style={{ display: 'grid', gap: '6px', marginTop: '4px' }}>
                      <input
                        type="number"
                        value={editMinutes}
                        onChange={(e) => setEditMinutes(e.target.value)}
                        placeholder="Logged minutes"
                        style={{ padding: '6px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                      />
                      <input
                        type="text"
                        value={editNotes}
                        onChange={(e) => setEditNotes(e.target.value)}
                        placeholder="Project notes"
                        style={{ padding: '6px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                      />
                      <button
                        onClick={() => saveProjectEdit(p.id)}
                        style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '4px', padding: '6px 10px', borderRadius: '6px', border: 'none', background: '#0f766e', color: '#fff', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                      >
                        <Check size={13} />
                        <span>Save Progress</span>
                      </button>
                    </div>
                  ) : (
                    p.notes && <div style={{ fontSize: '12px', color: '#475569' }}>{p.notes}</div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};

export default PomodoroWatch;

