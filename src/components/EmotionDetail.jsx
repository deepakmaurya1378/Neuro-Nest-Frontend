import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FiArrowLeft, FiSearch } from 'react-icons/fi';
import { fetchEmotions } from '../features/emotionSlice';
import { emotionMeta } from '../utils/emotions';
import { formatDateTime } from '../utils/format';
import { EmotionBadge, EmptyState, Intensity, LoadError, LoadingBlock } from './ui';

const EmotionDetail = () => {
  const { emotionId } = useParams();
  const dispatch = useDispatch();
  const { emotions, loading, error } = useSelector((state) => state.journal);
  const detail = emotions.find((entry) => entry._id === emotionId);

  // Supports opening the page directly / refreshing, when the journal isn't loaded yet.
  useEffect(() => {
    if (!detail) dispatch(fetchEmotions());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, emotionId]);

  const back = (
    <Link to="/emotions" className="btn-ghost -ml-3 mb-4">
      <FiArrowLeft className="h-4 w-4" /> Back to journal
    </Link>
  );

  if (!detail) {
    return (
      <div className="page-narrow">
        {back}
        <div className="card">
          {loading ? (
            <LoadingBlock />
          ) : error ? (
            <div className="p-5"><LoadError onRetry={() => dispatch(fetchEmotions())}>We couldn&apos;t load this entry.</LoadError></div>
          ) : (
            <EmptyState icon={FiSearch} title="Entry not found">It may have been deleted.</EmptyState>
          )}
        </div>
      </div>
    );
  }

  const meta = emotionMeta(detail.emotion);

  return (
    <div className="page-narrow">
      {back}
      <article className="card overflow-hidden">
        <header className="flex items-center gap-4 border-b border-stone-100 p-6">
          <EmotionBadge meta={meta} size="lg" />
          <div>
            <h1 className="title">{detail.emotion}</h1>
            <p className="text-sm text-stone-500">{formatDateTime(detail.timestamp)}</p>
          </div>
        </header>
        <dl className="space-y-6 p-6">
          <div>
            <dt className="label">Intensity</dt>
            <dd className="max-w-md"><Intensity value={detail.intensity} showLabel /></dd>
          </div>
          {detail.notes && (
            <div>
              <dt className="label">Notes</dt>
              <dd className="whitespace-pre-wrap well p-4 text-base leading-relaxed text-stone-700">{detail.notes}</dd>
            </div>
          )}
          {detail.triggers?.length > 0 && (
            <div>
              <dt className="label">Triggers</dt>
              <dd className="flex flex-wrap gap-2">
                {detail.triggers.map((t) => (
                  <span key={t} className="badge bg-stone-100 text-stone-700">{t}</span>
                ))}
              </dd>
            </div>
          )}
        </dl>
      </article>
    </div>
  );
};

export default EmotionDetail;
