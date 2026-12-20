import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiPlus } from 'react-icons/fi';
import { addNewEmotion } from '../features/emotionSlice';
import EmotionList from '../components/EmotionList';
import { PageHeader, Spinner } from '../components/ui';
import { EMOTIONS, intensityLabel } from '../utils/emotions';

const EmotionJournal = () => {
  // The home page check-in links here with ?feeling=<name> already chosen.
  const [searchParams] = useSearchParams();
  const [emotion, setEmotion] = useState(searchParams.get('feeling')?.slice(0, 100) || '');
  const [intensity, setIntensity] = useState(5);
  const [notes, setNotes] = useState('');
  const [triggers, setTriggers] = useState('');
  const [saving, setSaving] = useState(false);
  const dispatch = useDispatch();

  const handleAddEmotion = async (e) => {
    e.preventDefault();
    if (!emotion.trim()) {
      toast.error('Choose a feeling, or describe it in your own words.');
      return;
    }
    setSaving(true);
    try {
      await dispatch(addNewEmotion({ emotion: emotion.trim(), intensity, notes, triggers })).unwrap();
      toast.success('Entry saved');
      setEmotion('');
      setIntensity(5);
      setNotes('');
      setTriggers('');
    } catch (err) {
      toast.error(err?.message || "We couldn't save your entry. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page">
      <PageHeader title="Your journal" subtitle="Private to you. Your therapist sees an entry only if you share it." />

      <div className="grid gap-6 xl:grid-cols-5">
        <form onSubmit={handleAddEmotion} className="card card-pad space-y-6 self-start xl:col-span-2">
          <h2 className="text-lg font-semibold">How are you feeling?</h2>

          <fieldset>
            <legend className="label">Choose a feeling</legend>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {EMOTIONS.map((e) => {
                const active = emotion.toLowerCase() === e.name.toLowerCase();
                return (
                  <button
                    key={e.name}
                    type="button"
                    onClick={() => setEmotion(e.name)}
                    aria-pressed={active}
                    className={`flex flex-col items-center gap-1 rounded-xl px-1 py-2.5 text-[13px] font-medium transition ${
                      active ? 'bg-brand-700 text-white shadow-lift' : 'bg-stone-50 text-stone-700 hover:bg-stone-100'
                    }`}
                  >
                    <span className="text-2xl leading-8" aria-hidden="true">{e.emoji}</span>
                    {e.name}
                  </button>
                );
              })}
            </div>
            <label htmlFor="emotion-custom" className="label mt-4">Or describe it in your own words</label>
            <input
              id="emotion-custom"
              type="text"
              maxLength={100}
              value={emotion}
              onChange={(e) => setEmotion(e.target.value)}
              placeholder="e.g. homesick"
              className="input"
            />
          </fieldset>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label htmlFor="intensity" className="label mb-0">How strong is it?</label>
              <span className="text-sm font-semibold text-brand-700">
                {intensity}/10, {intensityLabel(intensity).toLowerCase()}
              </span>
            </div>
            <input
              id="intensity"
              type="range"
              min="1"
              max="10"
              value={intensity}
              onChange={(e) => setIntensity(Number(e.target.value))}
              className="range"
              style={{ '--fill': `${((intensity - 1) / 9) * 100}%` }}
            />
            <div className="mt-2 flex justify-between text-[13px] text-stone-500">
              <span>Faint</span>
              <span>Very strong</span>
            </div>
          </div>

          <div>
            <label htmlFor="notes" className="label">Notes <span className="font-normal text-stone-500">(optional)</span></label>
            <textarea
              id="notes"
              value={notes}
              maxLength={500}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="What's on your mind?"
              className="input resize-none"
              rows="4"
            />
            <p className="hint text-right">{notes.length}/500</p>
          </div>

          <div>
            <label htmlFor="triggers" className="label">What set it off? <span className="font-normal text-stone-500">(optional)</span></label>
            <input
              id="triggers"
              type="text"
              value={triggers}
              onChange={(e) => setTriggers(e.target.value)}
              placeholder="e.g. work, poor sleep"
              className="input"
            />
            <p className="hint">Separate triggers with commas.</p>
          </div>

          <button type="submit" disabled={saving} className="btn-primary btn-lg w-full">
            {saving ? <Spinner className="h-4 w-4" /> : <FiPlus className="h-4 w-4" />}
            Save entry
          </button>
        </form>

        <div className="xl:col-span-3">
          <EmotionList />
        </div>
      </div>
    </div>
  );
};

export default EmotionJournal;
