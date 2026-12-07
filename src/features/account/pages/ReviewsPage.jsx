import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { createReview, listReviewable, listReviews } from '../../../api/customers.js';
import { fieldErrorsFrom } from '../components/formErrors.js';
import { formatDate } from '../components/format.js';

function Stars({ value }) {
  return (
    <span className="acc-stars" aria-label={`${value} out of 5`}>
      {'★'.repeat(value)}{'☆'.repeat(5 - value)}
    </span>
  );
}

function ReviewForm({ item, onDone, onCancel }) {
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');

  async function submit(e) {
    e.preventDefault();
    setErrors({});
    setFormError('');
    if (rating < 1) {
      setErrors({ rating: 'Please choose a rating.' });
      return;
    }
    setSubmitting(true);
    try {
      const payload = { order_item_id: item.order_item_id, rating };
      if (title.trim()) payload.title = title.trim();
      if (comment.trim()) payload.comment = comment.trim();
      await createReview(payload);
      onDone();
    } catch (err) {
      if (err.status === 422) {
        setErrors(fieldErrorsFrom(err));
      } else {
        setFormError(err.message);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="acc-review-form" onSubmit={submit} noValidate>
      {formError && <div className="acc-alert acc-alert-error">{formError}</div>}

      <div className="acc-field">
        <label>Your rating</label>
        <div className="acc-star-input" role="radiogroup" aria-label="Rating">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={rating === n}
              aria-label={`${n} star${n > 1 ? 's' : ''}`}
              className={`acc-star-btn${n <= rating ? ' is-on' : ''}`}
              onClick={() => setRating(n)}
            >
              ★
            </button>
          ))}
        </div>
        {errors.rating && <span className="acc-field-error">{errors.rating}</span>}
      </div>

      <div className="acc-field">
        <label htmlFor={`title-${item.order_item_id}`}>Title (optional)</label>
        <input id={`title-${item.order_item_id}`} value={title} maxLength={150}
          onChange={(e) => setTitle(e.target.value)} />
        {errors.title && <span className="acc-field-error">{errors.title}</span>}
      </div>

      <div className="acc-field">
        <label htmlFor={`comment-${item.order_item_id}`}>Your review (optional)</label>
        <textarea id={`comment-${item.order_item_id}`} rows={4} value={comment} maxLength={2000}
          onChange={(e) => setComment(e.target.value)} />
        {errors.comment && <span className="acc-field-error">{errors.comment}</span>}
      </div>

      <div className="acc-form-actions">
        <button className="acc-btn acc-btn-inline" type="submit" disabled={submitting}>
          {submitting ? 'Sending...' : 'Submit review'}
        </button>
        <button className="acc-btn acc-btn-inline acc-btn-ghost" type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export default function ReviewsPage() {
  const [pending, setPending] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [activeId, setActiveId] = useState(null);

  const load = useCallback(async () => {
    setError('');
    try {
      const [p, r] = await Promise.all([listReviewable(), listReviews()]);
      setPending(p.items);
      setReviews(r.reviews);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <>
      <p className="acc-eyebrow">My account</p>
      <h1 className="acc-title">My <em>reviews.</em></h1>
      <p className="acc-subtitle">Tell others what you think of the pieces you have received.</p>

      {message && <div className="acc-alert acc-alert-ok">{message}</div>}
      {error && <div className="acc-alert acc-alert-error">{error}</div>}
      {loading && <p className="acc-muted">Loading...</p>}

      {!loading && !error && (
        <>
          <h2 className="acc-section-title">Waiting for your review</h2>
          {pending.length === 0 ? (
            <p className="acc-muted">
              Nothing to review right now. Items from delivered orders will appear here.
            </p>
          ) : (
            <div className="acc-review-list">
              {pending.map((item) => (
                <div key={item.order_item_id} className="acc-review-item">
                  <div className="acc-review-head">
                    <div>
                      <strong>{item.product_name}</strong>
                      <span className="acc-muted"> &middot; {item.size} &middot; {item.color}</span>
                      <div className="acc-muted">
                        <Link className="acc-inline-link" to={`/account/orders/${item.order_id}`}>
                          {item.order_number}
                        </Link>
                        {item.delivered_at && <> &middot; delivered {formatDate(item.delivered_at)}</>}
                      </div>
                    </div>
                    {activeId !== item.order_item_id && (
                      <button className="acc-btn acc-btn-inline acc-btn-ghost"
                        onClick={() => { setActiveId(item.order_item_id); setMessage(''); }}>
                        Write a review
                      </button>
                    )}
                  </div>
                  {activeId === item.order_item_id && (
                    <ReviewForm
                      item={item}
                      onCancel={() => setActiveId(null)}
                      onDone={() => {
                        setActiveId(null);
                        setMessage('Thank you! Your review has been published.');
                        load();
                      }}
                    />
                  )}
                </div>
              ))}
            </div>
          )}

          <h2 className="acc-section-title">Your reviews</h2>
          {reviews.length === 0 ? (
            <p className="acc-muted">You have not written any reviews yet.</p>
          ) : (
            <ul className="acc-list acc-review-done">
              {reviews.map((r) => (
                <li key={r.id}>
                  <div>
                    <strong>{r.product_name}</strong>
                    <span className="acc-muted"> &middot; {formatDate(r.created_at)}</span>
                    <div><Stars value={r.rating} /></div>
                    {r.title && <div><strong>{r.title}</strong></div>}
                    {r.comment && <div className="acc-muted">{r.comment}</div>}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </>
  );
}
