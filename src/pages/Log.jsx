import { useState } from 'react';
import { format } from 'date-fns';
import Card from '../components/Card';
import { todayKey, getDay, setDay, calcTimeStats } from '../store';

const CATEGORIES = [
  { id: 'leverage', label: 'Leverage', emoji: '⚡', color: 'text-leverage', bg: 'bg-leverage', desc: 'Compounds — strategy, content, sales' },
  { id: 'support', label: 'Support', emoji: '⚙️', color: 'text-support', bg: 'bg-support', desc: 'Maintenance — emails, admin' },
  { id: 'noise', label: 'Noise', emoji: '🔊', color: 'text-noise', bg: 'bg-noise', desc: 'Wasted — produced nothing' },
];

const DURATIONS = [15, 30, 60, 90];

export default function Log({ data, setData }) {
  const today = todayKey();
  const day = getDay(data, today);
  const stats = calcTimeStats(day.timeBlocks || []);

  const [desc, setDesc] = useState('');
  const [category, setCategory] = useState('leverage');
  const [duration, setDuration] = useState(30);
  const [showForm, setShowForm] = useState(false);

  const addBlock = () => {
    if (!desc.trim()) return;
    const block = {
      id: Date.now(),
      description: desc.trim(),
      category,
      duration,
      time: new Date().toISOString(),
    };
    const updated = { ...day, timeBlocks: [...(day.timeBlocks || []), block] };
    setData(d => setDay(d, today, updated));
    setDesc('');
    setCategory('leverage');
    setDuration(30);
    setShowForm(false);
  };

  const removeBlock = (id) => {
    const updated = { ...day, timeBlocks: day.timeBlocks.filter(b => b.id !== id) };
    setData(d => setDay(d, today, updated));
  };

  const formatDuration = (mins) => {
    if (mins < 60) return `${mins}m`;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m ? `${h}h ${m}m` : `${h}h`;
  };

  const catConfig = CATEGORIES.find(c => c.id === category);

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between pt-2">
        <div>
          <h1 className="text-xl font-bold">Time Log</h1>
          <p className="text-xs text-text-dim">{format(new Date(), 'EEEE, MMMM d')}</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className={`w-10 h-10 rounded-full flex items-center justify-center text-xl transition-all active:scale-90
            ${showForm ? 'bg-surface-3 rotate-45' : 'bg-accent'}`}
        >
          +
        </button>
      </div>

      {/* Stats Bar */}
      {stats.total > 0 && (
        <Card>
          <div className="flex h-4 rounded-lg overflow-hidden mb-2">
            {stats.leveragePct > 0 && (
              <div className="bg-leverage transition-all duration-500" style={{ width: `${stats.leveragePct}%` }} />
            )}
            {stats.supportPct > 0 && (
              <div className="bg-support transition-all duration-500" style={{ width: `${stats.supportPct}%` }} />
            )}
            {stats.noisePct > 0 && (
              <div className="bg-noise transition-all duration-500" style={{ width: `${stats.noisePct}%` }} />
            )}
          </div>
          <div className="flex justify-between text-[11px]">
            <span className="text-leverage">⚡ {stats.leveragePct}% · {formatDuration(stats.leverage)}</span>
            <span className="text-support">⚙️ {stats.supportPct}% · {formatDuration(stats.support)}</span>
            <span className="text-noise">🔊 {stats.noisePct}% · {formatDuration(stats.noise)}</span>
          </div>
          <p className="text-xs text-text-muted text-center mt-2">
            Total: {formatDuration(stats.total)}
          </p>
        </Card>
      )}

      {/* Add Form */}
      {showForm && (
        <Card className="animate-slide-up border-accent/30">
          <div className="space-y-3">
            <input
              type="text"
              placeholder="What did you work on?"
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              autoFocus
              className="w-full bg-surface-2 rounded-xl px-3 py-2.5 text-sm text-text placeholder-text-muted focus:outline-none focus:ring-1 focus:ring-accent"
            />

            {/* Category */}
            <div className="flex gap-2">
              {CATEGORIES.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setCategory(cat.id)}
                  className={`flex-1 py-2 px-2 rounded-xl text-xs font-medium transition-all border
                    ${category === cat.id
                      ? `${cat.bg}/20 ${cat.color} border-current`
                      : 'bg-surface-2 text-text-dim border-transparent'
                    }`}
                >
                  {cat.emoji} {cat.label}
                </button>
              ))}
            </div>

            {/* Duration */}
            <div className="flex gap-2">
              {DURATIONS.map(d => (
                <button
                  key={d}
                  onClick={() => setDuration(d)}
                  className={`flex-1 py-2 rounded-xl text-xs font-medium transition-all
                    ${duration === d
                      ? 'bg-accent text-white'
                      : 'bg-surface-2 text-text-dim'
                    }`}
                >
                  {d}m
                </button>
              ))}
            </div>

            <button
              onClick={addBlock}
              disabled={!desc.trim()}
              className="w-full py-2.5 bg-accent text-white text-sm font-medium rounded-xl disabled:opacity-30 transition-all active:scale-[0.98]"
            >
              Log Block
            </button>
          </div>
        </Card>
      )}

      {/* Block List */}
      {(day.timeBlocks || []).length > 0 ? (
        <div className="space-y-2">
          {[...(day.timeBlocks || [])].reverse().map((block, i) => {
            const cat = CATEGORIES.find(c => c.id === block.category);
            return (
              <div
                key={block.id}
                className={`flex items-center gap-3 p-3 bg-surface rounded-xl border border-border animate-slide-up stagger-${Math.min(i + 1, 6)}`}
              >
                <div className={`w-1 h-10 rounded-full ${cat?.bg}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm truncate">{block.description}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className={`text-[11px] ${cat?.color}`}>{cat?.emoji} {cat?.label}</span>
                    <span className="text-[11px] text-text-muted">·</span>
                    <span className="text-[11px] text-text-dim">{block.duration}m</span>
                    <span className="text-[11px] text-text-muted">·</span>
                    <span className="text-[11px] text-text-dim">{format(new Date(block.time), 'h:mm a')}</span>
                  </div>
                </div>
                <button
                  onClick={() => removeBlock(block.id)}
                  className="text-text-muted hover:text-noise text-xs p-1"
                >✕</button>
              </div>
            );
          })}
        </div>
      ) : !showForm ? (
        <div className="text-center py-12">
          <p className="text-3xl mb-2">⏱️</p>
          <p className="text-sm text-text-muted">No time blocks logged today</p>
          <p className="text-xs text-text-muted mt-1">Tap + to start logging</p>
        </div>
      ) : null}
    </div>
  );
}
