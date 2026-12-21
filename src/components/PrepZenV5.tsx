import React, { useState, useEffect } from 'react';
import { Bookmark, Plus, Trash2, ExternalLink, Coffee, Search, FolderOpen } from 'lucide-react';
import { RestHub } from './RestHub';

export type TrackId = 'DSA' | 'HLD' | 'DE' | 'LLD';
type TabId = TrackId | 'REST';

interface BookmarkItem {
  id: string;
  title: string;
  url: string;
  track: TrackId;
  note?: string;
  createdAt: number;
}

const STORAGE_KEY = 'prepzen_bookmarks_v1';

const TRACKS: { id: TrackId; label: string; color: string }[] = [
  { id: 'DSA', label: 'DSA', color: '#3b82f6' },
  { id: 'HLD', label: 'HLD', color: '#8b5cf6' },
  { id: 'DE', label: 'Data Eng', color: '#10b981' },
  { id: 'LLD', label: 'LLD', color: '#f59e0b' },
];

interface PrepZenV5Props {
  legacyTracker?: React.ReactNode;
}

function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export const PrepZenV5: React.FC<PrepZenV5Props> = () => {
  const [activeTab, setActiveTab] = useState<TabId>('DSA');
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as BookmarkItem[]) : [];
    } catch {
      return [];
    }
  });

  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [note, setNote] = useState('');
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarks));
    } catch {
      // ignore storage quota errors
    }
  }, [bookmarks]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeTab === 'REST') return;

    const cleanUrl = normalizeUrl(url);
    if (!cleanUrl) {
      setError('Please enter a valid link URL.');
      return;
    }

    let fallbackTitle = cleanUrl;
    try {
      fallbackTitle = new URL(cleanUrl).hostname.replace(/^www\./, '');
    } catch {
      setError('Please enter a valid URL.');
      return;
    }

    const newItem: BookmarkItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      title: title.trim() || fallbackTitle,
      url: cleanUrl,
      track: activeTab,
      note: note.trim() || undefined,
      createdAt: Date.now(),
    };

    setBookmarks((prev) => [newItem, ...prev]);
    setTitle('');
    setUrl('');
    setNote('');
    setError('');
  };

  const handleDelete = (id: string) => {
    setBookmarks((prev) => prev.filter((item) => item.id !== id));
  };

  const currentTrackMeta = TRACKS.find((t) => t.id === activeTab);
  const filteredBookmarks = bookmarks.filter((item) => {
    if (activeTab === 'REST') return false;
    if (item.track !== activeTab) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      item.title.toLowerCase().includes(q) ||
      item.url.toLowerCase().includes(q) ||
      (item.note || '').toLowerCase().includes(q)
    );
  });

  const countForTrack = (track: TrackId) =>
    bookmarks.filter((b) => b.track === track).length;

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#0f172a',
        color: '#f8fafc',
        fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
      }}
    >
      {/* Top Navigation */}
      <header
        style={{
          borderBottom: '1px solid #1e293b',
          backgroundColor: '#0f172a',
          position: 'sticky',
          top: 0,
          zIndex: 20,
        }}
      >
        <div
          style={{
            maxWidth: '1040px',
            margin: '0 auto',
            padding: '14px 20px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Bookmark size={22} color="#60a5fa" />
            <span style={{ fontWeight: 700, fontSize: '18px', letterSpacing: '-0.02em' }}>
              PrepZen Bookmarks
            </span>
          </div>

          <nav style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {TRACKS.map((track) => {
              const isActive = activeTab === track.id;
              return (
                <button
                  key={track.id}
                  onClick={() => {
                    setActiveTab(track.id);
                    setError('');
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '8px 14px',
                    borderRadius: '8px',
                    border: isActive ? `1px solid ${track.color}` : '1px solid #334155',
                    backgroundColor: isActive ? `${track.color}22` : '#1e293b',
                    color: isActive ? '#f8fafc' : '#cbd5e1',
                    fontSize: '14px',
                    fontWeight: isActive ? 600 : 500,
                    cursor: 'pointer',
                  }}
                >
                  <span>{track.label}</span>
                  <span
                    style={{
                      fontSize: '12px',
                      padding: '1px 6px',
                      borderRadius: '999px',
                      backgroundColor: '#0f172a',
                      color: '#94a3b8',
                    }}
                  >
                    {countForTrack(track.id)}
                  </span>
                </button>
              );
            })}

            <button
              onClick={() => setActiveTab('REST')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 14px',
                borderRadius: '8px',
                border: activeTab === 'REST' ? '1px solid #ec4899' : '1px solid #334155',
                backgroundColor: activeTab === 'REST' ? '#ec489922' : '#1e293b',
                color: activeTab === 'REST' ? '#f8fafc' : '#cbd5e1',
                fontSize: '14px',
                fontWeight: activeTab === 'REST' ? 600 : 500,
                cursor: 'pointer',
              }}
            >
              <Coffee size={15} />
              <span>Rest</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main style={{ maxWidth: '1040px', margin: '0 auto', padding: '24px 20px' }}>
        {activeTab === 'REST' ? (
          <RestHub />
        ) : (
          <div>
            <div style={{ marginBottom: '20px' }}>
              <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 6px 0' }}>
                {currentTrackMeta?.label} Bookmarks
              </h1>
              <p style={{ margin: 0, color: '#94a3b8', fontSize: '14px' }}>
                Save and organize your links for {currentTrackMeta?.label}. Everything stays in your browser.
              </p>
            </div>

            {/* Add Bookmark Form */}
            <form
              onSubmit={handleAdd}
              style={{
                backgroundColor: '#1e293b',
                border: '1px solid #334155',
                borderRadius: '12px',
                padding: '16px',
                marginBottom: '24px',
                display: 'grid',
                gap: '12px',
              }}
            >
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: '12px',
                }}
              >
                <input
                  type="text"
                  placeholder="Title (optional, e.g. Striver A2Z Sheet)"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  style={{
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1px solid #475569',
                    backgroundColor: '#0f172a',
                    color: '#f8fafc',
                    fontSize: '14px',
                    outline: 'none',
                  }}
                />
                <input
                  type="text"
                  placeholder="https://example.com/resource"
                  value={url}
                  onChange={(e) => {
                    setUrl(e.target.value);
                    if (error) setError('');
                  }}
                  style={{
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1px solid #475569',
                    backgroundColor: '#0f172a',
                    color: '#f8fafc',
                    fontSize: '14px',
                    outline: 'none',
                  }}
                />
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                <input
                  type="text"
                  placeholder="Short note (optional)"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  style={{
                    flex: '1 1 240px',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1px solid #475569',
                    backgroundColor: '#0f172a',
                    color: '#f8fafc',
                    fontSize: '14px',
                    outline: 'none',
                  }}
                />
                <button
                  type="submit"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '10px 18px',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: currentTrackMeta?.color || '#3b82f6',
                    color: '#ffffff',
                    fontWeight: 600,
                    fontSize: '14px',
                    cursor: 'pointer',
                  }}
                >
                  <Plus size={16} />
                  <span>Add Bookmark</span>
                </button>
              </div>

              {error && (
                <div style={{ color: '#f87171', fontSize: '13px' }}>{error}</div>
              )}
            </form>

            {/* Search Filter */}
            {countForTrack(activeTab) > 0 && (
              <div
                style={{
                  position: 'relative',
                  marginBottom: '16px',
                  maxWidth: '380px',
                }}
              >
                <Search
                  size={16}
                  color="#64748b"
                  style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
                />
                <input
                  type="text"
                  placeholder={`Search ${currentTrackMeta?.label} bookmarks...`}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '9px 12px 9px 36px',
                    borderRadius: '8px',
                    border: '1px solid #334155',
                    backgroundColor: '#1e293b',
                    color: '#f8fafc',
                    fontSize: '14px',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>
            )}

            {/* Bookmark List / Empty State */}
            {filteredBookmarks.length === 0 ? (
              <div
                style={{
                  border: '1px dashed #334155',
                  borderRadius: '12px',
                  padding: '48px 20px',
                  textAlign: 'center',
                  color: '#64748b',
                }}
              >
                <FolderOpen size={36} style={{ marginBottom: '10px', opacity: 0.7 }} />
                <div style={{ fontSize: '15px', fontWeight: 500, color: '#94a3b8' }}>
                  No bookmarks in {currentTrackMeta?.label} yet
                </div>
                <div style={{ fontSize: '13px', marginTop: '4px' }}>
                  Add a link above to start saving resources for this track.
                </div>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '10px' }}>
                {filteredBookmarks.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      backgroundColor: '#1e293b',
                      border: '1px solid #334155',
                      borderRadius: '10px',
                      padding: '14px 16px',
                      display: 'flex',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                      gap: '12px',
                    }}
                  >
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          color: '#60a5fa',
                          fontWeight: 600,
                          fontSize: '15px',
                          textDecoration: 'none',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                        }}
                      >
                        <span style={{ wordBreak: 'break-word' }}>{item.title}</span>
                        <ExternalLink size={14} />
                      </a>
                      <div
                        style={{
                          color: '#64748b',
                          fontSize: '12px',
                          marginTop: '3px',
                          wordBreak: 'break-all',
                        }}
                      >
                        {item.url}
                      </div>
                      {item.note && (
                        <div style={{ color: '#cbd5e1', fontSize: '13px', marginTop: '6px' }}>
                          {item.note}
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => handleDelete(item.id)}
                      title="Delete bookmark"
                      style={{
                        background: 'transparent',
                        border: '1px solid #334155',
                        borderRadius: '6px',
                        padding: '6px',
                        color: '#94a3b8',
                        cursor: 'pointer',
                        flexShrink: 0,
                      }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default PrepZenV5;
