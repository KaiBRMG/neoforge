import { GlyphForge } from "./glyph-forge";

const CONTACT_EMAIL = "kainell@icloud.com";

export default function Home() {
  return (
    <main className="holding">
      <GlyphForge />

      <div className="holding-copy">
        <h1 className="holding-title">
          Good things are coming
          <span className="cursor" aria-hidden="true" />
        </h1>

        <a className="contact" href={`mailto:${CONTACT_EMAIL}`}>
          <span className="contact-prompt" aria-hidden="true">
            &gt;
          </span>
          <span>{CONTACT_EMAIL}</span>
          <svg className="contact-arrow" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M2 8h11M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
          </svg>
        </a>
      </div>

      <footer className="holding-foot">
        <p>© NEOFORGE (PTY) LTD</p>
      </footer>
    </main>
  );
}
