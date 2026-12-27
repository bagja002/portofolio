import { useEffect, useRef, useState } from 'react';
import { BOOKS } from './pages';
import { createWorld } from './world';
import './room.css';

const touch = window.matchMedia('(pointer: coarse)').matches;

const Key = ({ k, children, onClick, hot }) => (
  <button type="button" className={`hud-key${hot ? ' is-hot' : ''}`} onClick={onClick} disabled={!onClick}>
    <kbd>{k}</kbd>
    <span>{children}</span>
  </button>
);

export default function Room({ onFail }) {
  const canvas = useRef(null);
  const world = useRef(null);
  const [s, set] = useState({
    phase: 'loading', progress: 0, near: null, reading: null, view: 'fps', muted: false, locked: false, seen: [], goal: null, talk: null,
  });

  useEffect(() => {
    const w = createWorld(canvas.current, ({ opened, ...patch }) => set((prev) => ({
      ...prev,
      ...patch,
      seen: opened && !prev.seen.includes(opened) ? [...prev.seen, opened] : prev.seen,
    })));
    world.current = w;
    if (import.meta.env.DEV) window.__room = w;
    return () => w.dispose();
  }, []);

  useEffect(() => {
    if (s.phase === 'failed') onFail();
  }, [s.phase, onFail]);

  // Buttons act on the live world; blur so WASD goes back to walking.
  const run = (fn) => (e) => {
    e.currentTarget.blur();
    fn(world.current);
  };
  const near = BOOKS.find((b) => b.key === s.near);
  const r = s.reading;

  return (
    <div className={`room phase-${s.phase}`}>
      <canvas ref={canvas} className="room-canvas" aria-label="A fishing boat moored at a harbour quay. Walk ashore to Bagja’s Garage, a cluttered hall where Bagja works and six books hold the portfolio." />

      <h1 className="sr-only">Bagja Lazwardi, backend and systems engineer</h1>

      {s.phase === 'loading' && (
        <div className="loader" role="status">
          <p className="loader-name">Bagja Lazwardi</p>
          <div className="loader-bar"><i style={{ transform: `scaleX(${s.progress})` }} /></div>
          <p>coming alongside</p>
        </div>
      )}

      {s.phase !== 'loading' && (
        <nav className="shelf" aria-label="Books">
          {BOOKS.map((b, i) => (
            <button
              key={b.key}
              type="button"
              className={`${r?.key === b.key ? 'is-open' : ''} ${s.seen.includes(b.key) ? 'is-seen' : ''}`}
              style={{ '--cloth': b.cover }}
              onClick={run((w) => w.openBook(b.key))}
            >
              <i aria-hidden="true" />
              <span>{b.title}</span>
              <kbd>{i + 1}</kbd>
            </button>
          ))}
        </nav>
      )}

      {s.phase === 'ready' && (
        <div className="intro">
          <p>You have come by fishing boat to see an engineer. His garage is across the quay.</p>
          <button type="button" className="go" onClick={run((w) => w.start(!touch))}>Go ashore</button>
          <a href="?view=page">Read it as a page instead</a>
        </div>
      )}

      {s.phase === 'walk' && (
        <>
          {!touch && s.view === 'fps' && <div className="dot" aria-hidden="true" />}
          {s.goal && !s.talk && (
            <p className="goal">
              <i aria-hidden="true" style={{ rotate: `${s.goal.turn}deg` }} />
              <span>{s.goal.text}</span>
              <b>{s.goal.far} m</b>
            </p>
          )}
          {s.talk && (
            <button type="button" className="talk" onClick={run((w) => w.act())}>
              <b>Bagja</b>
              <span aria-live="polite">{s.talk.text}</span>
              <em>{!touch && <kbd>E</kbd>}{s.talk.left ? 'Go on' : 'See you around'}</em>
            </button>
          )}
          {s.near === 'bagja' && !s.talk && (
            <button type="button" className="prompt" onClick={run((w) => w.act())}>
              {!touch && <kbd>E</kbd>}
              <span>Talk to <b>Bagja</b></span>
            </button>
          )}
          {near && !s.talk && (
            <button type="button" className="prompt" onClick={run((w) => w.act())}>
              {!touch && <kbd>E</kbd>}
              <span>Open <b>{near.title}</b></span>
            </button>
          )}
          {!touch && !s.locked && (
            <button type="button" className={`resume${s.goal ? ' is-low' : ''}`} onClick={run((w) => w.resume())}>Click to look around, or drag</button>
          )}
        </>
      )}

      {r && (
        <>
          <p className="sr-only" aria-live="polite">{r.text}</p>
          {r.links.some((l) => l.href) && (
            <div className="links">
              {r.links.filter((l) => l.href).map((l) => (
                <a key={l.href} href={l.href} target={l.href.startsWith('mailto:') ? undefined : '_blank'} rel="noopener noreferrer">{l.label}</a>
              ))}
            </div>
          )}
        </>
      )}

      {s.phase !== 'loading' && s.phase !== 'ready' && (
        <div className="strip">
          {r ? (
            <>
              <Key k="←" onClick={run((w) => w.turn(-1))}>Back</Key>
              <span className="folio">{r.spread + 1} / {r.last + 1}</span>
              <Key k="→" onClick={run((w) => w.turn(1))} hot>Next page</Key>
              {!touch && <span className="hint">Drag a page to turn it</span>}
              <Key k="Esc" onClick={run((w) => w.closeBook())}>Put it down</Key>
            </>
          ) : (
            <>
              <Key k="V" onClick={run((w) => w.toggleView())} hot>{s.view === 'fps' ? 'Third person' : 'First person'}</Key>
              {!touch && (
                <>
                  <Key k="WASD">Walk</Key>
                  <Key k="Shift">Run</Key>
                  <Key k="Space">Jump</Key>
                  <Key k="C">Crouch</Key>
                </>
              )}
              {touch && <span className="hint">Left thumb walks, right thumb looks</span>}
              <Key k="M" onClick={run((w) => w.toggleSound())}>{s.muted ? 'Unmute' : 'Mute'}</Key>
            </>
          )}
        </div>
      )}
    </div>
  );
}
