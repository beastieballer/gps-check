import { format } from 'date-fns';
import Card from '../components/Card';
import { todayKey, getDay, calcStreaks, calcTimeStats, getWeekDays } from '../store';

export default function Home({ data }) {
  const today = todayKey();
  const day = getDay(data, today);
  const streaks = calcStreaks(data);

  // This week's leverage vs noise
  const weekDays = getWeekDays(new Date());
  const weekBlocks = weekDays.flatMap(dk => (data.days[dk]?.timeBlocks || []));
  const weekStats = calcTimeStats(weekBlocks);

  const hasPriorities = day.priorities?.length > 0;
  const ritualItems = ['sunlight', 'journal', 'noEmail', 'madeBed'];
  const morningDone = ritualItems.every(k => day.morningRitual?.[k]);
  const hasDeepWork = day.timeBlocks?.some(b => b.category === 'leverage' && b.duration >= 60);

  const statusItems = [
    { label: 'Priorities set', done: hasPriorities, emoji: '🎯' },
    { label: 'Morning ritual', done: morningDone, emoji: '☀️' },
    { label: 'Deep work logged', done: hasDeepWork, emoji: '🧠' },
  ];

  const streakItems = [
    { label: 'Planning', count: streaks.planning, emoji: '📋' },
    { label: 'Morning', count: streaks.morning, emoji: '☀️' },
    { label: 'Exercise', count: streaks.exercise, emoji: '🏋️' },
    { label: 'Deep work', count: streaks.deepWork, emoji: '🧠' },
  ];

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Header */}
      <div className="text-center pt-2 pb-1">
        <h1 className="text-2xl font-bold tracking-tight">GPS Check</h1>
        <p className="text-xs text-text-dim mt-1 font-mono">
          86,400 seconds. Same for everybody.
        </p>
        <p className="text-xs text-text-muted mt-1">
          {format(new Date(), 'EEEE, MMMM d')}
        </p>
      </div>

      {/* Today's Status */}
      <Card title="Today">
        <div className="space-y-2">
          {statusItems.map((item, i) => (
            <div key={i} className="flex items-center justify-between py-1.5">
              <div className="flex items-center gap-2">
                <span>{item.emoji}</span>
                <span className="text-sm">{item.label}</span>
              </div>
              <span className={`text-sm font-medium ${item.done ? 'text-leverage' : 'text-text-muted'}`}>
                {item.done ? '✓ Done' : '—'}
              </span>
            </div>
          ))}
        </div>
      </Card>

      {/* Streaks */}
      <Card title="🔥 Streaks">
        <div className="grid grid-cols-4 gap-2">
          {streakItems.map((item, i) => (
            <div key={i} className="text-center p-2 rounded-xl bg-surface-2">
              <span className="text-lg">{item.emoji}</span>
              <div className={`text-xl font-bold mt-1 ${item.count > 0 ? 'text-accent' : 'text-text-muted'}`}>
                {item.count}
              </div>
              <div className="text-[10px] text-text-dim mt-0.5">{item.label}</div>
            </div>
          ))}
        </div>
      </Card>

      {/* Week's Ratio */}
      <Card title="This Week" subtitle="Leverage vs Noise ratio">
        {weekStats.total > 0 ? (
          <div>
            {/* Bar */}
            <div className="flex h-6 rounded-lg overflow-hidden mb-3">
              {weekStats.leveragePct > 0 && (
                <div className="bg-leverage transition-all" style={{ width: `${weekStats.leveragePct}%` }} />
              )}
              {weekStats.supportPct > 0 && (
                <div className="bg-support transition-all" style={{ width: `${weekStats.supportPct}%` }} />
              )}
              {weekStats.noisePct > 0 && (
                <div className="bg-noise transition-all" style={{ width: `${weekStats.noisePct}%` }} />
              )}
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-leverage">⚡ {weekStats.leveragePct}% Leverage</span>
              <span className="text-support">⚙️ {weekStats.supportPct}% Support</span>
              <span className="text-noise">🔊 {weekStats.noisePct}% Noise</span>
            </div>
          </div>
        ) : (
          <p className="text-sm text-text-muted text-center py-4">
            No time blocks logged this week yet
          </p>
        )}
      </Card>

      {/* Priorities Preview */}
      {hasPriorities && (
        <Card title="🎯 Today's Priorities">
          <div className="space-y-2">
            {day.priorities.map((p, i) => (
              <div key={i} className="flex items-start gap-2 py-1">
                <span className="text-accent font-bold text-sm">{i + 1}.</span>
                <div>
                  <p className="text-sm">{p.text}</p>
                  {p.why && <p className="text-xs text-text-dim mt-0.5">{p.why}</p>}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
