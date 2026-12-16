import { useEffect, useRef, useState } from 'react';
import './App.css';

/** The Delos mark: a triangle in a circle, with four rays. Drawn here so it stays sharp at any size. */
function DelosMark({ className }) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="50" cy="50" r="29.3" strokeWidth="3" />
        <path d="M50 28.5 L32 63 L68 63 Z" strokeWidth="3.8" />
        <g strokeWidth="2.6" opacity="0.62">
          <path d="M21.7 21.7 L25.8 25.8" />
          <path d="M78.3 21.7 L74.2 25.8" />
          <path d="M21.7 78.3 L25.8 74.2" />
          <path d="M78.3 78.3 L74.2 74.2" />
        </g>
      </g>
    </svg>
  );
}

/** Delos isn't out yet: an email, once, when it is. */
function Notify() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error

  async function handleSubmit(e) {
    e.preventDefault();
    if (status === 'sending' || status === 'sent') return;
    setStatus('sending');
    try {
      const res = await fetch('/api/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) throw new Error('request failed');
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  }

  if (status === 'sent') return <p className="confirmation">You're on the list. We'll email you when Delos launches.</p>;
  if (!open)
    return (
      <button type="button" className="cta" onClick={() => setOpen(true)}>
        Notify me <span aria-hidden="true">›</span>
      </button>
    );
  return (
    <>
      <form onSubmit={handleSubmit}>
        <label htmlFor="email" className="sr-only">
          Email address
        </label>
        <input
          id="email"
          type="email"
          placeholder="you@domain.com"
          autoComplete="email"
          required
          autoFocus
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={status === 'sending'}
        />
        <button type="submit" className="cta on" disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending…' : 'Notify me'}
        </button>
      </form>
      <p className={status === 'error' ? 'note error' : 'note'}>
        {status === 'error' ? 'Something went wrong. Please try again in a moment.' : "No spam. One email, when it's ready."}
      </p>
    </>
  );
}

function App() {
  // Which half is lit: the one under the pointer, or on a touch screen the one scrolled into view.
  const [lit, setLit] = useState(null);
  const borough = useRef(null);
  const delos = useRef(null);
  const [touch] = useState(() => window.matchMedia('(hover: none)').matches);

  useEffect(() => {
    if (!touch) return;
    const seen = new Map();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) seen.set(e.target, e.intersectionRatio);
        const b = seen.get(borough.current) ?? 0;
        const d = seen.get(delos.current) ?? 0;
        setLit(b === 0 && d === 0 ? null : b >= d ? 'borough' : 'delos');
      },
      { threshold: [0, 0.25, 0.5, 0.75, 1] },
    );
    io.observe(borough.current);
    io.observe(delos.current);
    return () => io.disconnect();
  }, [touch]);

  const hover = (which) => (touch ? {} : { onMouseEnter: () => setLit(which), onMouseLeave: () => setLit(null) });

  return (
    <div className={`split${lit ? ` lit-${lit}` : ''}`}>
      <h1 className="sr-only">Second Floor Digital: Borough and Delos</h1>
      <section className="half borough" ref={borough} {...hover('borough')} aria-labelledby="borough-name">
        <div className="bg" />
        <div className="shade" />
        <div className="copy">
          <span className="kicker">Out now · iPad</span>
          <h2 id="borough-name" className="borough-name">
            Borough
          </h2>
          <p className="line">Found a very British town in 1972 and steer it through fifty years of history.</p>
          <a className="cta" href="https://apps.apple.com/app/id6828133151">
            Download on the App Store <span aria-hidden="true">›</span>
          </a>
        </div>
      </section>

      <section className="half delos" ref={delos} {...hover('delos')} aria-labelledby="delos-name">
        <div className="bg" />
        <DelosMark className="delos-mark" />
        <div className="copy">
          <span className="kicker">In development · iOS</span>
          <h2 id="delos-name" className="delos-name">
            <img src="/home/delos-wordmark.png" alt="Delos" width="1551" height="278" />
          </h2>
          <p className="line">Every walk reveals the map. Clear the fog, hear the stories, follow the trails.</p>
          <Notify />
        </div>
        <footer>
          <nav aria-label="Borough">
            <span>Borough</span>
            <a href="/borough/support/">Support</a>
            <a href="/borough/privacy/">Privacy</a>
          </nav>
          <nav aria-label="Delos">
            <span>Delos</span>
            <a href="/delos/support/">Support</a>
            <a href="/delos/privacy/">Privacy</a>
            <a href="/delos/terms/">Terms</a>
          </nav>
          <a href="mailto:contact@secondfloordigital.co.uk">contact@secondfloordigital.co.uk</a>
          <span>© 2026 Second Floor Digital</span>
        </footer>
      </section>

      <div className="orb" aria-hidden="true">
        <div className="glow up" />
        <div className="glow down" />
        <span className="w1">Second Floor</span>
        <span className="rule" />
        <span className="w2">Digital</span>
      </div>
    </div>
  );
}

export default App;
