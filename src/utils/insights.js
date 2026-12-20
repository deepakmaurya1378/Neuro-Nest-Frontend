const DAY_MS = 86400000;

export const entriesWithin = (entries, days) => {
  const since = Date.now() - days * DAY_MS;
  return entries.filter((e) => new Date(e.timestamp).getTime() >= since);
};

// Most frequent value (case-insensitive); null when there are none.
const mostCommon = (values) => {
  const counts = new Map();
  for (const value of values) {
    const key = value.trim().toLowerCase();
    if (!key) continue;
    const seen = counts.get(key) || { label: value.trim(), count: 0 };
    counts.set(key, { ...seen, count: seen.count + 1 });
  }
  return [...counts.values()].sort((a, b) => b.count - a.count)[0] || null;
};

// Plain summary of the last `days` days of journal entries.
export const summarise = (entries, days = 30) => {
  const recent = entriesWithin(entries, days);
  return {
    count: recent.length,
    emotion: mostCommon(recent.map((e) => e.emotion || '')),
    trigger: mostCommon(recent.flatMap((e) => e.triggers || [])),
    averageIntensity: recent.length
      ? Math.round((recent.reduce((sum, e) => sum + e.intensity, 0) / recent.length) * 10) / 10
      : null,
  };
};

// Journal entries a client shared with a session. Stored as a JSON string:
// { entries: [...] } (older data: a single entry).
export const sharedEntries = (session) => {
  const raw = session?.sessionNotes?.privateNotes;
  if (!raw) return [];
  try {
    const data = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (Array.isArray(data?.entries)) return data.entries;
    return data?.emotion ? [data] : [];
  } catch {
    return [];
  }
};
