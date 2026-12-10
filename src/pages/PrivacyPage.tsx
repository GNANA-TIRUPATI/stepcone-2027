export function PrivacyPage() {
  return (
    <div className="page-shell">
      <div className="sx-in">
        <div className="privacy-policy-container card-w p-4 p-md-5" style={{ maxWidth: '880px', margin: '0 auto' }}>
          <h1>Privacy Policy</h1>
          <p className="last-updated" style={{ color: 'var(--t-text-3)' }}>
            Effective for STEPCONE 2027 Local Portal
          </p>
          <p style={{ color: 'var(--t-text-2)', lineHeight: 1.7 }}>
            Participant details submitted through account signup, event registration, or the contact helpdesk are stored
            in the local relational database solely to manage STEPCONE 2027 event entries, team coordination, and query
            responses.
          </p>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginTop: '20px' }}>Security Practices</h2>
          <p style={{ color: 'var(--t-text-2)', lineHeight: 1.7 }}>
            Passwords are hashed using salted <code>scrypt</code> and never stored in plaintext. Session tokens are
            signed with HMAC-SHA256 inside HTTP-only cookies.
          </p>
        </div>
      </div>
    </div>
  );
}
