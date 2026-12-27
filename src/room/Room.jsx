import { useCallback, useEffect, useRef, useState } from 'react';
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
  // Stable, or every HUD update would let go of the thumb.
  const stick = useCallback((el) => world.current?.stick(el), []);
  const near = BOOKS.find((b) => b.key === s.near);
  const r = s.reading;

  return (
    <div className={`room phase-${s.phase}`}>
      <canvas ref={canvas} className="room-canvas" aria-label="Kapal ikan yang sandar di dermaga. Turun dan berjalanlah ke Garasi Bagja, gudang berantakan tempat Bagja bekerja dan enam buku berisi portofolionya." />

      <h1 className="sr-only">Bagja Lazwardi, pengembang backend dan sistem</h1>

      {s.phase === 'loading' && (
        <div className="loader" role="status">
          <p className="loader-name">Bagja Lazwardi</p>
          <div className="loader-bar"><i style={{ transform: `scaleX(${s.progress})` }} /></div>
          <p>kapal sedang merapat</p>
        </div>
      )}

      {s.phase !== 'loading' && (
        <nav className="shelf" aria-label="Buku">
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
          <p>Kamu datang naik kapal ikan untuk menemui seorang pengembang sistem. Garasinya di seberang dermaga.</p>
          <button type="button" className="go" onClick={run((w) => w.start(!touch))}>Turun ke dermaga</button>
          <a href="?view=page">Baca versi halaman biasa</a>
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
              <em>{!touch && <kbd>E</kbd>}{s.talk.left ? 'Lanjut' : 'Sampai nanti'}</em>
            </button>
          )}
          {s.near === 'bagja' && !s.talk && (
            <button type="button" className="prompt" onClick={run((w) => w.act())}>
              {!touch && <kbd>E</kbd>}
              <span>Ngobrol dengan <b>Bagja</b></span>
            </button>
          )}
          {near && !s.talk && (
            <button type="button" className="prompt" onClick={run((w) => w.act())}>
              {!touch && <kbd>E</kbd>}
              <span>Buka <b>{near.title}</b></span>
            </button>
          )}
          {touch && !s.talk && (
            <div ref={stick} className="stick" aria-hidden="true"><i /></div>
          )}
          {!touch && !s.locked && (
            <button type="button" className={`resume${s.goal ? ' is-low' : ''}`} onClick={run((w) => w.resume())}>Klik atau geser untuk melihat sekeliling</button>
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
              <Key k="←" onClick={run((w) => w.turn(-1))}>Kembali</Key>
              <span className="folio">{r.spread + 1} / {r.last + 1}</span>
              <Key k="→" onClick={run((w) => w.turn(1))} hot>Lanjut</Key>
              {!touch && <span className="hint">Geser halaman untuk membaliknya</span>}
              <Key k="Esc" onClick={run((w) => w.closeBook())}>Tutup buku</Key>
            </>
          ) : (
            <>
              <Key k="V" onClick={run((w) => w.toggleView())} hot>{s.view === 'fps' ? 'Orang ketiga' : 'Orang pertama'}</Key>
              {!touch && (
                <>
                  <Key k="WASD">Jalan</Key>
                  <Key k="Shift">Lari</Key>
                  <Key k="Space">Lompat</Key>
                  <Key k="C">Jongkok</Key>
                </>
              )}
              {touch && <span className="hint">Analog untuk berjalan, geser layar untuk melihat</span>}
              <Key k="M" onClick={run((w) => w.toggleSound())}>{s.muted ? 'Nyalakan suara' : 'Matikan suara'}</Key>
            </>
          )}
        </div>
      )}
    </div>
  );
}
