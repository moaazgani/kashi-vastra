import { contact } from '../../data/policies'

const iconClass =
  'flex h-9 w-9 items-center justify-center rounded-full border border-[color:var(--footer-divider)] text-[var(--footer-link)] transition-colors hover:border-[var(--footer-accent)] hover:text-[var(--footer-accent)]'

export default function ContactUs() {
  return (
    <div className="footer-contact">
      <strong>CONTACT US</strong>

      <div className="mt-3 flex gap-2.5">
        <a href={contact.instagram} target="_blank" rel="noreferrer" aria-label="Instagram" className={iconClass}>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
            <rect x="3" y="3" width="18" height="18" rx="5" />
            <circle cx="12" cy="12" r="4" />
            <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
          </svg>
        </a>
        <a href={`https://wa.me/${contact.whatsapp}`} target="_blank" rel="noreferrer" aria-label="WhatsApp" className={iconClass}>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M4 20l1.4-4A8 8 0 1 1 8 18.6L4 20Z" />
            <path d="M9 9c0 3 3 6 6 6l1-1.5-2-1-1 1c-1-.5-2-1.5-2.5-2.5l1-1-1-2L9 9Z" />
          </svg>
        </a>
      </div>

      <div className="mt-3 space-y-1">
        <p>
          <a className="no-underline hover:text-[var(--footer-accent)]" href={`mailto:${contact.email}`}>
            {contact.email}
          </a>
        </p>
        <p className="mt-1">{contact.business}</p>
        <p>Grievance: {contact.grievance}</p>
        <p>
          <a className="no-underline hover:text-[var(--footer-accent)]" href={`tel:${contact.phone}`}>
            {contact.phone}
          </a>
        </p>
      </div>
    </div>
  )
}