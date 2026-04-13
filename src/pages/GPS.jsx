import { useState, useMemo } from 'react';
import { format, subWeeks, startOfWeek, addDays } from 'date-fns';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import Card from '../components/Card';
import { getDay, getWeekDays, calcTimeStats } from '../store';

const COLORS = { leverage: '#22c55e', support: '#eab308', noise: '#ef4444' };

export default function GPS({ data, setData }) {
  const [weekOffset, setWeekOffset] = useState(0);
  const baseDate = weekOffset === 0 ? new Date() : subWeeks(new Date(), -weekOffset);
  const weekDays = getWeekDays(baseDate);
  const weekKey = weekDays[0]; // Monday as key

  const weekLabel = `${format(new Date(weekDays[0]), 'MMM d')} – ${format(new Date(weekDays[6]), 'MMM d')}`;

  // Aggregate stats
  const weekBlocks = weekDays.flatMap(dk => (data.days[dk]?.timeBlocks || []));
  const weekStats = calcTimeStats(weekBlocks);

  // Daily breakdown for bar chart
  const dailyData = weekDays.map(dk => {
    const day = getDay(data, dk);
    const stats = calcTimeStats(day.timeBlocks || []);
    return {
      day: format(new Date(dk), 'EEE'),
      dateKey: dk,
      leverage: stats.leverage,
      support: stats.support,
      noise: stats.noise,
    };
  });

  // Pie data
  const pieData = [
    { name: 'Leverage', value: weekStats.leverage, color: COLORS.leverage },
    { name: 'Support', value: weekStats.support, color: COLORS.support },
    { name: 'Noise', value: weekStats.noise, color: COLORS.noise },
  ].filter(d => d.value > 0);

  // Previous week comparison
  const prevWeekDays = getWeekDays(subWeeks(new Date(weekDays[0]), 1));
  const prevBlocks = prevWeekDays.flatMap(dk => (data.days[dk]?.timeBlocks || []));
  const prevStats = calcTimeStats(prevBlocks);

  const leverageTrend = weekStats.leveragePct - prevStats.leveragePct;
  const noiseTrend = weekStats.noisePct - prevStats.noisePct;

  // Reflection
  const reflection = data.weeklyReflections?.[weekKey] || '';

  const saveReflection = (text) => {
    setData(d => ({
      ...d,
      weeklyReflections: { ...d.weeklyReflections, [weekKey]: text },
    }));
  };

  // Grade per day
  const dayGrades = data.weeklyReflections?.[weekKey + '-grades'] || {};
  const setGrade = (dk, grade) => {
    setData(d => ({
      ...d,
      weeklyReflections: {
        ...d.weeklyReflections,
        [weekKey + '-grades']: { ...dayGrades, [dk]: grade },
      },
    }));
  };

  const gradeOptions = [
    { id: 'R', label: 'Revenue', color: 'text-leverage' },
    { id: 'G', label: 'Growth', color: 'text-accent' },
    { id: 'L', label: 'Leverage', color: 'text-leverage' },
    { id: 'N', label: 'Noise', color: 'text-noise' },
  ];

  const formatMin = (mins) => {
    if (!mins) return '0m';
    if (mins < 60) return `${mins}m`;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m ? `${h}h ${m}m` : `${h}h`;
  };

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Header with week nav */}
      <div className="flex items-center justify-between pt-2">
        <button
          onClick={() => setWeekOffset(o => o - 1)}
          className="text-text-dim p-2 hover:text-text"
        >←</button>
        <div className="text-center">
          <h1 className="text-xl font-bold">🧭 GPS Check</h1>
          <p className="text-xs text-text-dim">{weekLabel}</p>
        </div>
        <button
          onClick={() => setWeekOffset(o => Math.min(o + 1, 0))}
          disabled={weekOffset >= 0}
          className="text-text-dim p-2 hover:text-text disabled:opacity-20"
        >→</button>
      </div>

      {weekStats.total === 0 ? (
        <div className="text-center py-12">
          <p className="text-3xl mb-2">🧭</p>
          <p className="text-sm text-text-muted">No data for this week</p>
          <p className="text-xs text-text-muted mt-1">Log time blocks to see your GPS</p>
        </div>
      ) : (
        <>
          {/* Pie + Summary */}
          <Card>
            <div className="flex items-center gap-4">
              <div className="w-28 h-28 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={28}
                      outerRadius={48}
                      dataKey="value"
                      strokeWidth={0}
                    >
                      {pieData.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-leverage" />
                  <span className="text-xs text-text-dim flex-1">Leverage</span>
                  <span className="text-xs font-medium text-leverage">{weekStats.leveragePct}%</span>
                  <span className="text-[10px] text-text-muted">{formatMin(weekStats.leverage)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-support" />
                  <span className="text-xs text-text-dim flex-1">Support</span>
                  <span className="text-xs font-medium text-support">{weekStats.supportPct}%</span>
                  <span className="text-[10px] text-text-muted">{formatMin(weekStats.support)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-noise" />
                  <span className="text-xs text-text-dim flex-1">Noise</span>
                  <span className="text-xs font-medium text-noise">{weekStats.noisePct}%</span>
                  <span className="text-[10px] text-text-muted">{formatMin(weekStats.noise)}</span>
                </div>
                <div className="border-t border-border pt-1 mt-1">
                  <span className="text-[10px] text-text-muted">Total: {formatMin(weekStats.total)}</span>
                </div>
              </div>
            </div>
          </Card>

          {/* Honest question */}
          <div className="text-center py-2">
            <p className="text-sm text-noise italic">
              "{weekStats.noisePct}% was noise. Be honest — could it be less?"
            </p>
          </div>

          {/* Bar Chart */}
          <Card title="Daily Breakdown">
            <div className="h-40">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyData} barSize={20}>
                  <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#888' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: '#555' }} axisLine={false} tickLine={false} width={30}
                    tickFormatter={(v) => v >= 60 ? `${v/60}h` : `${v}m`}
                  />
                  <Tooltip
                    contentStyle={{ background: '#1a1a1a', border: '1px solid #333', borderRadius: 8, fontSize: 12 }}
                    formatter={(val) => formatMin(val)}
                  />
                  <Bar dataKey="leverage" stackId="a" fill={COLORS.leverage} radius={[0, 0, 0, 0]} />
                  <Bar dataKey="support" stackId="a" fill={COLORS.support} />
                  <Bar dataKey="noise" stackId="a" fill={COLORS.noise} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Trend */}
          {prevStats.total > 0 && (
            <Card title="📈 Week-over-Week">
              <div className="flex gap-4">
                <div className="flex-1 text-center p-2 bg-surface-2 rounded-xl">
                  <p className="text-[10px] text-text-dim mb-1">Leverage</p>
                  <p className={`text-lg font-bold ${leverageTrend > 0 ? 'text-leverage' : leverageTrend < 0 ? 'text-noise' : 'text-text-dim'}`}>
                    {leverageTrend > 0 ? '+' : ''}{leverageTrend}%
                  </p>
                </div>
                <div className="flex-1 text-center p-2 bg-surface-2 rounded-xl">
                  <p className="text-[10px] text-text-dim mb-1">Noise</p>
                  <p className={`text-lg font-bold ${noiseTrend < 0 ? 'text-leverage' : noiseTrend > 0 ? 'text-noise' : 'text-text-dim'}`}>
                    {noiseTrend > 0 ? '+' : ''}{noiseTrend}%
                  </p>
                </div>
              </div>
              <p className="text-[10px] text-text-muted text-center mt-2">
                {leverageTrend > 0 && noiseTrend <= 0 ? '🔥 Improving! Keep it up.' :
                 leverageTrend < 0 || noiseTrend > 0 ? '⚠️ Slipping. Refocus.' :
                 'Holding steady.'}
              </p>
            </Card>
          )}

          {/* Day Grades */}
          <Card title="Grade Your Days" subtitle="R = Revenue, G = Growth, L = Leverage, N = Noise">
            <div className="space-y-2">
              {weekDays.map(dk => {
                const dayStats = calcTimeStats(getDay(data, dk).timeBlocks || []);
                if (dayStats.total === 0) return null;
                return (
                  <div key={dk} className="flex items-center gap-2">
                    <span className="text-xs text-text-dim w-10">{format(new Date(dk), 'EEE')}</span>
                    <div className="flex gap-1 flex-1">
                      {gradeOptions.map(g => (
                        <button
                          key={g.id}
                          onClick={() => setGrade(dk, g.id)}
                          className={`px-2 py-1 rounded-lg text-[11px] font-medium transition-all
                            ${dayGrades[dk] === g.id
                              ? `${g.color} bg-surface-3 ring-1 ring-current`
                              : 'text-text-muted bg-surface-2'
                            }`}
                        >
                          {g.id}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Reflection */}
          <Card title="📝 Weekly Reflection">
            <textarea
              placeholder="One honest paragraph. What worked? What didn't? What changes next week?"
              value={reflection}
              onChange={(e) => saveReflection(e.target.value)}
              rows={4}
              className="w-full bg-surface-2 rounded-xl px-3 py-2.5 text-sm text-text placeholder-text-muted focus:outline-none focus:ring-1 focus:ring-accent resize-none"
            />
          </Card>
        </>
      )}
    </div>
  );
}
