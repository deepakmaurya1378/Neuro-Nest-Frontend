// Quick-pick emotions for the journal, with an emoji and a colour family for display.
export const EMOTIONS = [
  { name: 'Happy', emoji: '😊', tone: 'amber' },
  { name: 'Calm', emoji: '😌', tone: 'teal' },
  { name: 'Grateful', emoji: '🙏', tone: 'teal' },
  { name: 'Hopeful', emoji: '🌱', tone: 'teal' },
  { name: 'Anxious', emoji: '😟', tone: 'violet' },
  { name: 'Stressed', emoji: '😣', tone: 'violet' },
  { name: 'Sad', emoji: '😢', tone: 'sky' },
  { name: 'Lonely', emoji: '🥺', tone: 'sky' },
  { name: 'Angry', emoji: '😠', tone: 'rose' },
  { name: 'Frustrated', emoji: '😤', tone: 'rose' },
  { name: 'Tired', emoji: '😴', tone: 'stone' },
  { name: 'Confused', emoji: '😕', tone: 'stone' },
];

const TONE_CLASSES = {
  amber: 'bg-amber-50 text-amber-800 ring-amber-200',
  teal: 'bg-brand-50 text-brand-800 ring-brand-200',
  violet: 'bg-accent-50 text-accent-600 ring-accent-200',
  sky: 'bg-sky-50 text-sky-800 ring-sky-200',
  rose: 'bg-rose-50 text-rose-700 ring-rose-200',
  stone: 'bg-stone-100 text-stone-700 ring-stone-200',
};

export const emotionMeta = (name = '') => {
  const match = EMOTIONS.find((e) => e.name.toLowerCase() === name.trim().toLowerCase());
  const tone = match?.tone || 'stone';
  return { emoji: match?.emoji || '💭', tone, classes: TONE_CLASSES[tone] };
};

// Solid fill per colour family, for the eggs in the nest illustration.
const TONE_FILLS = {
  amber: '#f3bd6a',
  teal: '#86d3c7',
  violet: '#b0a4ea',
  sky: '#8fc6ee',
  rose: '#f09aa5',
  stone: '#c3d0cc',
};

export const emotionFill = (name) => TONE_FILLS[emotionMeta(name).tone];

export const intensityLabel = (value) => {
  if (value >= 9) return 'Very strong';
  if (value >= 7) return 'Strong';
  if (value >= 5) return 'Moderate';
  if (value >= 3) return 'Mild';
  return 'Faint';
};
