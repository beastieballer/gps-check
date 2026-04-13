import { format, subDays, startOfWeek, endOfWeek, eachDayOfInterval, isToday, parseISO } from 'date-fns';

const STORAGE_KEY = 'gps-check-data';

const defaultData = () => ({
  days: {},
  weeklyReflections: {},
  settings: {
    leverageGoal: 50,
    supportGoal: 35,
    noiseGoal: 15,
  },
});

export function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultData();
    const parsed = JSON.parse(raw);
    return { ...defaultData(), ...parsed };
  } catch {
    return defaultData();
  }
}

export function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function todayKey() {
  return format(new Date(), 'yyyy-MM-dd');
}

export function tomorrowKey() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return format(d, 'yyyy-MM-dd');
}

export function getDay(data, dateKey) {
  return data.days[dateKey] || {
    priorities: [],
    morningRitual: {},
    timeBlocks: [],
    habits: {},
    plannedTomorrow: false,
  };
}

export function setDay(data, dateKey, dayData) {
  return {
    ...data,
    days: { ...data.days, [dateKey]: dayData },
  };
}

export function getWeekDays(dateInWeek) {
  const start = startOfWeek(dateInWeek || new Date(), { weekStartsOn: 1 });
  const end = endOfWeek(dateInWeek || new Date(), { weekStartsOn: 1 });
  return eachDayOfInterval({ start, end }).map(d => format(d, 'yyyy-MM-dd'));
}

export function calcTimeStats(timeBlocks) {
  const totals = { leverage: 0, support: 0, noise: 0 };
  for (const block of timeBlocks) {
    totals[block.category] = (totals[block.category] || 0) + block.duration;
  }
  const total = totals.leverage + totals.support + totals.noise;
  return {
    ...totals,
    total,
    leveragePct: total ? Math.round((totals.leverage / total) * 100) : 0,
    supportPct: total ? Math.round((totals.support / total) * 100) : 0,
    noisePct: total ? Math.round((totals.noise / total) * 100) : 0,
  };
}

export function calcStreaks(data) {
  const streaks = { planning: 0, morning: 0, exercise: 0, deepWork: 0 };
  let d = new Date();
  // Start from yesterday for streaks (today might be in progress)
  d.setDate(d.getDate() - 1);

  for (let i = 0; i < 365; i++) {
    const key = format(d, 'yyyy-MM-dd');
    const day = data.days[key];
    if (!day) break;

    let anyStreak = false;

    if (day.priorities && day.priorities.length > 0) {
      if (streaks.planning === i) { streaks.planning++; anyStreak = true; }
    }

    const ritualItems = ['sunlight', 'journal', 'noEmail', 'madeBed'];
    const ritualDone = ritualItems.every(k => day.morningRitual?.[k]);
    if (ritualDone) {
      if (streaks.morning === i) { streaks.morning++; anyStreak = true; }
    }

    if (day.habits?.exercise) {
      if (streaks.exercise === i) { streaks.exercise++; anyStreak = true; }
    }

    const hasLeverage = day.timeBlocks?.some(b => b.category === 'leverage' && b.duration >= 60);
    if (hasLeverage) {
      if (streaks.deepWork === i) { streaks.deepWork++; anyStreak = true; }
    }

    if (!anyStreak && i > 0) break;
    d.setDate(d.getDate() - 1);
  }

  return streaks;
}

export function exportData() {
  return JSON.stringify(loadData(), null, 2);
}

export function importData(jsonString) {
  const parsed = JSON.parse(jsonString);
  if (!parsed.days) throw new Error('Invalid data format');
  saveData({ ...defaultData(), ...parsed });
  return parsed;
}
