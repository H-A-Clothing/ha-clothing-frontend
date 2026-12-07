import '../account.css';

export default function AuthShell({ eyebrow, title, accent, subtitle, children, footer }) {
  return (
    <div className="acc-auth">
      <div className="acc-auth-card">
        <p className="acc-eyebrow">{eyebrow}</p>
        <h1 className="acc-title">
          {title} {accent && <em>{accent}</em>}
        </h1>
        {subtitle && <p className="acc-subtitle">{subtitle}</p>}
        {children}
        {footer && <div className="acc-links">{footer}</div>}
      </div>
    </div>
  );
}
