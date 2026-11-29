import { REFUND_POLICY, RETURN_POLICY, whatsappLink } from '../policies.js';

// Shown instead of an in-site return form: customers read the policy and chat on WhatsApp.
export default function ReturnHelp({ orderNumber, compact = false }) {
  const link = whatsappLink(orderNumber);

  return (
    <div className="acc-help">
      {!compact && (
        <div className="acc-help-cols">
          <div>
            <h3 className="acc-help-title">Return &amp; exchange policy</h3>
            <ul className="acc-help-list">
              {RETURN_POLICY.map((line) => <li key={line}>{line}</li>)}
            </ul>
          </div>
          <div>
            <h3 className="acc-help-title">Refund policy</h3>
            <ul className="acc-help-list">
              {REFUND_POLICY.map((line) => <li key={line}>{line}</li>)}
            </ul>
          </div>
        </div>
      )}

      <p className="acc-muted">
        To start a return, exchange or refund, message us on WhatsApp and we will help you
        from there.
      </p>
      {link ? (
        <a className="acc-btn acc-btn-inline acc-btn-wa" href={link} target="_blank" rel="noopener noreferrer">
          Chat on WhatsApp
        </a>
      ) : (
        <p className="acc-muted">Our WhatsApp contact is not available right now.</p>
      )}
    </div>
  );
}
