import { useState } from 'react';
import { format } from 'date-fns';
import Card from '../components/Card';
import CheckItem from '../components/CheckItem';
import { todayKey, tomorrowKey, getDay, setDay } from '../store';

const RITUAL_ITEMS = [
  { key: 'sunlight', emoji: '☀️', label: 'Sunlight / light exposure' },
  { key: 'journal', emoji: '📝', label: 'Journal (clarity, not feelings)' },
  { key: 'noEmail', emoji: '🚫', label: 'No email/Slack first thing' },
  { key: 'madeBed', emoji: '🛏️', label: 'Made bed' },
];

const HABIT_ITEMS = [
  { key: 'exercise', emoji: '🏋️', label: 'Exercise', hasInput: true, inputPlaceholder: 'Type (run, lift, etc.)' },
  { key: 'steps', emoji: '🚶', label: '10k steps / walking' },
  { key: 'stressBreak', emoji: '🐕', label: 'Stress break' },
  { key: 'ateWell', emoji: '🍽️', label: 'Ate well / fed brain first' },
  { key: 'windDown', emoji: '🌙', label: 'Evening wind-down' },
];

export default function Today({ data, setData, onNavigate }) {
  const today = todayKey();
  const tomorrow = tomorrowKey();
  const day = getDay(data, today);
  const [planTab, setPlanTab] = useState('morning'); // morning | habits | plan

  const updateDay = (changes) => {
    setData(d => setDay(d, today, { ...getDay(d, today), ...changes }));
  };

  const toggleRitual = (key, val) => {
    const ritual = { ...day.morningRitual, [key]: val };
    if (val) ritual[key + 'Time'] = new Date().toISOString();
    updateDay({ morningRitual: ritual });
  };

  const toggleHabit = (key, val) => {
    updateDay({ habits: { ...day.habits, [key]: val } });
  };

  const setHabitNote = (key, note) => {
    updateDay({ habits: { ...day.habits, [key + 'Note']: note } });
  };

  // Nightly planning
  const tomorrowDay = getDay(data, tomorrow);
  const [priorities, setPriorities] = useState(
    tomorrowDay.priorities?.length > 0
      ? tomorrowDay.priorities
      : [{ text: '', why: '' }]
  );

  const updatePriority = (idx, field, val) => {
    const updated = [...priorities];
    updated[idx] = { ...updated[idx], [field]: val };
    setPriorities(updated);
  };

  const addPriority = () => {
    if (priorities.length < 3) {
      setPriorities([...priorities, { text: '', why: '' }]);
    }
  };

  const removePriority = (idx) => {
    if (priorities.length > 1) {
      setPriorities(priorities.filter((_, i) => i !== idx));
    }
  };

  const savePriorities = () => {
    const valid = priorities.filter(p => p.text.trim());
    if (valid.length === 0) return;
    setData(d => setDay(d, tomorrow, { ...getDay(d, tomorrow), priorities: valid }));
    // Mark "planned tomorrow" habit
    updateDay({ habits: { ...day.habits, plannedTomorrow: true }, plannedTomorrow: true });
  };

  const tabs = [
    { id: 'morning', label: '☀️ Morning' },
    { id: 'habits', label: '💪 Habits' },
    { id: 'plan', label: '🌙 Plan' },
  ];

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="pt-2">
        <h1 className="text-xl font-bold">Today</h1>
        <p className="text-xs text-text-dim">{format(new Date(), 'EEEE, MMMM d')}</p>
      </div>

      {/* Sub-tabs */}
      <div className="flex gap-1 bg-surface rounded-xl p-1">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setPlanTab(tab.id)}
            className={`flex-1 py-2 text-xs font-medium rounded-lg transition-all
              ${planTab === tab.id ? 'bg-accent text-white' : 'text-text-dim'}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Morning Check-in */}
      {planTab === 'morning' && (
        <div className="space-y-4 animate-fade-in">
          {/* Today's Priorities */}
          {day.priorities?.length > 0 ? (
            <Card title="🎯 Today's Priorities" subtitle="Set last night">
              <div className="space-y-2">
                {day.priorities.map((p, i) => (
                  <div key={i} className="p-3 bg-surface-2 rounded-xl">
                    <div className="flex items-start gap-2">
                      <span className="text-accent font-bold">{i + 1}.</span>
                      <div>
                        <p className="text-sm font-medium">{p.text}</p>
                        {p.why && <p className="text-xs text-text-dim mt-1">↳ {p.why}</p>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          ) : (
            <Card>
              <p className="text-sm text-text-muted text-center py-2">
                No priorities set for today. Use 🌙 Plan tonight!
              </p>
            </Card>
          )}

          {/* Morning Ritual */}
          <Card title="Morning Ritual">
            <div className="space-y-2">
              {RITUAL_ITEMS.map((item, i) => (
                <div key={item.key} className={`animate-slide-up stagger-${i + 1}`}>
                  <CheckItem
                    checked={!!day.morningRitual?.[item.key]}
                    onChange={(val) => toggleRitual(item.key, val)}
                    emoji={item.emoji}
                    label={item.label}
                    sublabel={
                      day.morningRitual?.[item.key + 'Time']
                        ? `✓ ${format(new Date(day.morningRitual[item.key + 'Time']), 'h:mm a')}`
                        : null
                    }
                  />
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* Habits */}
      {planTab === 'habits' && (
        <div className="space-y-4 animate-fade-in">
          <Card title="Daily Non-Negotiables">
            <div className="space-y-2">
              {HABIT_ITEMS.map((item, i) => (
                <div key={item.key} className={`animate-slide-up stagger-${i + 1}`}>
                  <CheckItem
                    checked={!!day.habits?.[item.key]}
                    onChange={(val) => toggleHabit(item.key, val)}
                    emoji={item.emoji}
                    label={item.label}
                  >
                    {item.hasInput && day.habits?.[item.key] && (
                      <input
                        type="text"
                        placeholder={item.inputPlaceholder}
                        value={day.habits?.[item.key + 'Note'] || ''}
                        onChange={(e) => setHabitNote(item.key, e.target.value)}
                        onClick={(e) => e.stopPropagation()}
                        className="text-xs bg-surface-3 border border-border rounded-lg px-2 py-1 w-28 text-text placeholder-text-muted focus:outline-none focus:border-accent"
                      />
                    )}
                  </CheckItem>
                </div>
              ))}

              {/* Planned Tomorrow */}
              <div className={`animate-slide-up stagger-6`}>
                <CheckItem
                  checked={!!day.habits?.plannedTomorrow}
                  onChange={() => setPlanTab('plan')}
                  emoji="📋"
                  label="Planned tomorrow"
                />
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Nightly Planning */}
      {planTab === 'plan' && (
        <div className="space-y-4 animate-fade-in">
          <Card
            title="🌙 Plan Tomorrow"
            subtitle={format(new Date(tomorrow), 'EEEE, MMMM d')}
          >
            <p className="text-xs text-accent italic mb-4">
              "What is the most important thing you can do tomorrow that moves the needle?"
            </p>

            <div className="space-y-3">
              {priorities.map((p, i) => (
                <div key={i} className="space-y-2 p-3 bg-surface-2 rounded-xl animate-slide-up">
                  <div className="flex items-center gap-2">
                    <span className="text-accent font-bold text-sm">#{i + 1}</span>
                    <input
                      type="text"
                      placeholder="Priority..."
                      value={p.text}
                      onChange={(e) => updatePriority(i, 'text', e.target.value)}
                      className="flex-1 bg-transparent text-sm text-text placeholder-text-muted focus:outline-none"
                    />
                    {priorities.length > 1 && (
                      <button
                        onClick={() => removePriority(i)}
                        className="text-text-muted text-xs hover:text-noise"
                      >✕</button>
                    )}
                  </div>
                  <input
                    type="text"
                    placeholder="Why this matters..."
                    value={p.why}
                    onChange={(e) => updatePriority(i, 'why', e.target.value)}
                    className="w-full bg-transparent text-xs text-text-dim placeholder-text-muted focus:outline-none pl-6"
                  />
                </div>
              ))}
            </div>

            <div className="flex gap-2 mt-4">
              {priorities.length < 3 && (
                <button
                  onClick={addPriority}
                  className="flex-1 py-2.5 text-xs font-medium text-text-dim border border-dashed border-border rounded-xl hover:border-accent hover:text-accent transition-colors"
                >
                  + Add Priority
                </button>
              )}
              <button
                onClick={savePriorities}
                className="flex-1 py-2.5 text-xs font-medium bg-accent text-white rounded-xl hover:bg-accent-dim transition-colors active:scale-95"
              >
                Save Priorities
              </button>
            </div>

            {tomorrowDay.priorities?.length > 0 && (
              <p className="text-xs text-leverage text-center mt-2">
                ✓ {tomorrowDay.priorities.length} priorit{tomorrowDay.priorities.length === 1 ? 'y' : 'ies'} saved
              </p>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
