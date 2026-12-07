import { useEffect, useId, useState } from 'react';

const API_BASE = import.meta.env.VITE_API_URL || '';

const INITIAL_CAREER_FORM = {
  name: '',
  email: '',
  phone: '',
  city: '',
  message: '',
};

function formatDate(dateString) {
  if (!dateString) return '';
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(dateString));
}

export default function CareersPage() {
  const [formData, setFormData] = useState(INITIAL_CAREER_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null);

  const [careers, setCareers] = useState([]);
  const [loadingCareers, setLoadingCareers] = useState(true);
  const [careersError, setCareersError] = useState('');

  const headingId = useId();
  const listHeadingId = useId();

  const fetchCareers = async () => {
    setLoadingCareers(true);
    setCareersError('');
    try {
      const res = await fetch(`${API_BASE}/api/careers`);
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error('Backend API did not return JSON. Please restart the Backend server.');
      }
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Failed to load career entries.');
      }
      setCareers(json.data || []);
    } catch (err) {
      setCareersError(err.message || 'Could not connect to backend API.');
    } finally {
      setLoadingCareers(false);
    }
  };

  useEffect(() => {
    fetchCareers();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name] && e.target.validity.valid) {
      setFieldErrors((prev) => ({ ...prev, [name]: false }));
    }
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    if (!e.target.validity.valid) {
      setFieldErrors((prev) => ({ ...prev, [name]: true }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;

    if (!form.checkValidity()) {
      const nextErrors = {};
      for (const el of form.elements) {
        if (el.name && !el.validity.valid) {
          nextErrors[el.name] = true;
        }
      }
      setFieldErrors(nextErrors);
      const firstInvalid = form.querySelector(':invalid');
      firstInvalid?.focus();
      return;
    }

    setSubmitting(true);
    setStatus(null);

    try {
      const res = await fetch(`${API_BASE}/api/careers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Failed to submit career application.');
      }

      setStatus({
        type: 'success',
        text: json.message || 'Career application submitted successfully!',
      });
      setFormData(INITIAL_CAREER_FORM);
      setFieldErrors({});
      form.reset();
      await fetchCareers();
    } catch (err) {
      setStatus({
        type: 'error',
        text: err.message || 'Something went wrong. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/api/careers/${id}`, {
        method: 'DELETE',
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Failed to delete career entry.');
      }
      setCareers((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      setCareersError(err.message || 'Could not delete career entry.');
    }
  };

  return (
    <>
      <header className="page-header">
        <h1>Careers</h1>
        <p>Apply below and view all saved applications from the careers collection.</p>
      </header>

      <section className="form-section" aria-labelledby={headingId}>
        <h2 id={headingId}>Careers Application Form</h2>

        {status && (
          <div
            role="status"
            aria-live="polite"
            className={`status-banner status-banner--${status.type}`}
          >
            {status.text}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate aria-labelledby={headingId}>
          <div className="field">
            <label htmlFor="career-name">
              Full Name <span className="required-mark" aria-hidden="true">*</span>
            </label>
            <input
              id="career-name"
              name="name"
              type="text"
              required
              maxLength={100}
              autoComplete="name"
              enterKeyHint="next"
              value={formData.name}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={fieldErrors.name ? 'true' : 'false'}
              aria-describedby={fieldErrors.name ? 'career-name-error' : undefined}
            />
            <div id="career-name-error" className="error-msg">
              <span role="img" aria-label="Error">❌</span> Please enter your full name.
            </div>
          </div>

          <div className="field">
            <label htmlFor="career-email">
              Email Address <span className="required-mark" aria-hidden="true">*</span>
            </label>
            <span id="career-email-hint" className="hint">Format: you@example.com</span>
            <input
              id="career-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="next"
              value={formData.email}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={fieldErrors.email ? 'true' : 'false'}
              aria-describedby={
                fieldErrors.email ? 'career-email-hint career-email-error' : 'career-email-hint'
              }
            />
            <div id="career-email-error" className="error-msg">
              <span role="img" aria-label="Error">❌</span> Enter an email address in the format you@example.com.
            </div>
          </div>

          <div className="field">
            <label htmlFor="career-phone">Phone Number</label>
            <input
              id="career-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              enterKeyHint="next"
              value={formData.phone}
              onChange={handleChange}
            />
          </div>

          <div className="field">
            <label htmlFor="career-city">
              City <span className="required-mark" aria-hidden="true">*</span>
            </label>
            <input
              id="career-city"
              name="city"
              type="text"
              required
              maxLength={100}
              autoComplete="address-level2"
              enterKeyHint="next"
              value={formData.city}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={fieldErrors.city ? 'true' : 'false'}
              aria-describedby={fieldErrors.city ? 'career-city-error' : undefined}
            />
            <div id="career-city-error" className="error-msg">
              <span role="img" aria-label="Error">❌</span> Please enter your city.
            </div>
          </div>

          <div className="field">
            <label htmlFor="career-message">
              Message <span className="required-mark" aria-hidden="true">*</span>
            </label>
            <textarea
              id="career-message"
              name="message"
              required
              maxLength={1000}
              enterKeyHint="done"
              value={formData.message}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={fieldErrors.message ? 'true' : 'false'}
              aria-describedby={fieldErrors.message ? 'career-message-error' : undefined}
            />
            <div id="career-message-error" className="error-msg">
              <span role="img" aria-label="Error">❌</span> Please enter your message.
            </div>
          </div>

          <button type="submit" className="btn-submit" disabled={submitting}>
            {submitting ? 'Submitting...' : 'Submit Application'}
          </button>
        </form>
      </section>

      <section className="leads-section" aria-labelledby={listHeadingId}>
        <div className="leads-header">
          <div className="leads-title-group">
            <h2 id={listHeadingId}>Career Applications</h2>
            <span className="count-badge">{careers.length}</span>
          </div>
          <button
            type="button"
            className="btn-refresh"
            onClick={fetchCareers}
            disabled={loadingCareers}
          >
            {loadingCareers ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>

        {careersError && (
          <div role="alert" className="status-banner status-banner--error">
            {careersError}
          </div>
        )}

        {loadingCareers ? (
          <div className="empty-state">Loading career entries from database...</div>
        ) : careers.length === 0 ? (
          <div className="empty-state">
            No career applications yet. Submit the form above to add the first entry!
          </div>
        ) : (
          <div className="leads-grid">
            {careers.map((entry) => (
              <article key={entry._id} className="lead-card">
                <header>
                  <h3>{entry.name}</h3>
                  {entry.createdAt && (
                    <time className="lead-date" dateTime={entry.createdAt}>
                      {formatDate(entry.createdAt)}
                    </time>
                  )}
                </header>

                <dl className="lead-details">
                  <div className="lead-detail-row">
                    <dt>Email</dt>
                    <dd>
                      <a href={`mailto:${entry.email}`}>{entry.email}</a>
                    </dd>
                  </div>

                  {entry.phone && (
                    <div className="lead-detail-row">
                      <dt>Phone</dt>
                      <dd>
                        <a href={`tel:${entry.phone}`}>{entry.phone}</a>
                      </dd>
                    </div>
                  )}

                  <div className="lead-detail-row">
                    <dt>City</dt>
                    <dd>{entry.city}</dd>
                  </div>

                  <div className="lead-detail-row">
                    <dt>Message</dt>
                    <dd>{entry.message}</dd>
                  </div>
                </dl>

                <footer>
                  <button
                    type="button"
                    className="btn-delete"
                    onClick={() => handleDelete(entry._id)}
                    aria-label={`Delete career application from ${entry.name}`}
                  >
                    Delete
                  </button>
                </footer>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

