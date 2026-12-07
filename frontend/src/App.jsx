import { useEffect, useId, useState } from 'react';
import CareersPage from './CareersPage.jsx';

const API_BASE = import.meta.env.VITE_API_URL || '';

const INITIAL_FORM = {
  name: '',
  email: '',
  phone: '',
  message: '',
};

function formatDate(dateString) {
  if (!dateString) return '';
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(dateString));
}

export default function App() {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null); // { type: 'success' | 'error', text: string }

  const [leads, setLeads] = useState([]);
  const [loadingLeads, setLoadingLeads] = useState(true);
  const [leadsError, setLeadsError] = useState('');

  const [currentPath, setCurrentPath] = useState(() => window.location.pathname);

  useEffect(() => {
    const onPopState = () => setCurrentPath(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (e, path) => {
    e.preventDefault();
    if (currentPath !== path) {
      window.history.pushState({}, '', path);
      setCurrentPath(path);
    }
  };

  const isCareers = currentPath === '/careers';

  const headingId = useId();
  const leadsHeadingId = useId();

  const fetchLeads = async () => {
    setLoadingLeads(true);
    setLeadsError('');
    try {
      const res = await fetch(`${API_BASE}/api/leads`);
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error('Backend API did not return JSON. Please restart the Backend server.');
      }
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Failed to load leads.');
      }
      setLeads(json.data || []);
    } catch (err) {
      setLeadsError(err.message || 'Could not connect to backend API.');
    } finally {
      setLoadingLeads(false);
    }
  };

  useEffect(() => {
    fetchLeads();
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
      const res = await fetch(`${API_BASE}/api/leads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Failed to submit enquiry.');
      }

      setStatus({
        type: 'success',
        text: json.message || 'Enquiry submitted successfully!',
      });
      setFormData(INITIAL_FORM);
      setFieldErrors({});
      form.reset();
      await fetchLeads();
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
      const res = await fetch(`${API_BASE}/api/leads/${id}`, {
        method: 'DELETE',
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Failed to delete lead.');
      }
      setLeads((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      setLeadsError(err.message || 'Could not delete lead.');
    }
  };

  return (
    <main className="page-container">
      <nav className="page-nav" aria-label="Primary">
        <a
          href="/"
          onClick={(e) => navigate(e, '/')}
          className={`nav-link ${!isCareers ? 'nav-link--active' : ''}`}
          aria-current={!isCareers ? 'page' : undefined}
        >
          Enquiry
        </a>
        <a
          href="/careers"
          onClick={(e) => navigate(e, '/careers')}
          className={`nav-link ${isCareers ? 'nav-link--active' : ''}`}
          aria-current={isCareers ? 'page' : undefined}
        >
          Careers
        </a>
      </nav>

      {isCareers ? (
        <CareersPage />
      ) : (
        <>
          <header className="page-header">
        <h1>Enquiry Portal</h1>
        <p>Submit your enquiry below and view all saved leads from MongoDB.</p>
      </header>

      <section className="form-section" aria-labelledby={headingId}>
        <h2 id={headingId}>Enquiry Form</h2>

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
            <label htmlFor="lead-name">
              Full Name <span className="required-mark" aria-hidden="true">*</span>
            </label>
            <input
              id="lead-name"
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
              aria-describedby={fieldErrors.name ? 'lead-name-error' : undefined}
            />
            <div id="lead-name-error" className="error-msg">
              <span role="img" aria-label="Error">❌</span> Please enter your full name.
            </div>
          </div>

          <div className="field">
            <label htmlFor="lead-email">
              Email Address <span className="required-mark" aria-hidden="true">*</span>
            </label>
            <span id="lead-email-hint" className="hint">Format: you@example.com</span>
            <input
              id="lead-email"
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
                fieldErrors.email ? 'lead-email-hint lead-email-error' : 'lead-email-hint'
              }
            />
            <div id="lead-email-error" className="error-msg">
              <span role="img" aria-label="Error">❌</span> Enter an email address in the format you@example.com.
            </div>
          </div>

          <div className="field">
            <label htmlFor="lead-phone">Phone Number</label>
            <input
              id="lead-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              enterKeyHint="next"
              value={formData.phone}
              onChange={handleChange}
            />
          </div>

          <div className="field">
            <label htmlFor="lead-message">
              Message <span className="required-mark" aria-hidden="true">*</span>
            </label>
            <textarea
              id="lead-message"
              name="message"
              required
              maxLength={1000}
              enterKeyHint="done"
              value={formData.message}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={fieldErrors.message ? 'true' : 'false'}
              aria-describedby={fieldErrors.message ? 'lead-message-error' : undefined}
            />
            <div id="lead-message-error" className="error-msg">
              <span role="img" aria-label="Error">❌</span> Please enter your enquiry message.
            </div>
          </div>

          <button type="submit" className="btn-submit" disabled={submitting}>
            {submitting ? 'Submitting...' : 'Submit Enquiry'}
          </button>
        </form>
      </section>

      <section className="leads-section" aria-labelledby={leadsHeadingId}>
        <div className="leads-header">
          <div className="leads-title-group">
            <h2 id={leadsHeadingId}>Submitted Leads</h2>
            <span className="count-badge">{leads.length}</span>
          </div>
          <button
            type="button"
            className="btn-refresh"
            onClick={fetchLeads}
            disabled={loadingLeads}
          >
            {loadingLeads ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>

        {leadsError && (
          <div role="alert" className="status-banner status-banner--error">
            {leadsError}
          </div>
        )}

        {loadingLeads ? (
          <div className="empty-state">Loading leads from database...</div>
        ) : leads.length === 0 ? (
          <div className="empty-state">
            No enquiries yet. Submit the form above to add the first lead!
          </div>
        ) : (
          <div className="leads-grid">
            {leads.map((lead) => (
              <article key={lead._id} className="lead-card">
                <header>
                  <h3>{lead.name}</h3>
                  {lead.createdAt && (
                    <time className="lead-date" dateTime={lead.createdAt}>
                      {formatDate(lead.createdAt)}
                    </time>
                  )}
                </header>

                <dl className="lead-details">
                  <div className="lead-detail-row">
                    <dt>Email</dt>
                    <dd>
                      <a href={`mailto:${lead.email}`}>{lead.email}</a>
                    </dd>
                  </div>

                  {lead.phone && (
                    <div className="lead-detail-row">
                      <dt>Phone</dt>
                      <dd>
                        <a href={`tel:${lead.phone}`}>{lead.phone}</a>
                      </dd>
                    </div>
                  )}

                  <div className="lead-detail-row">
                    <dt>Message</dt>
                    <dd>{lead.message}</dd>
                  </div>
                </dl>

                <footer>
                  <button
                    type="button"
                    className="btn-delete"
                    onClick={() => handleDelete(lead._id)}
                    aria-label={`Delete lead from ${lead.name}`}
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
      )}
    </main>
  );
}

