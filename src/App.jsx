import { Suspense, lazy, useState } from 'react';

const Room = lazy(() => import('./room/Room'));
const Classic = lazy(() => import('./Classic'));

function hasWebGL() {
  try {
    return Boolean(document.createElement('canvas').getContext('webgl2'));
  } catch {
    return false;
  }
}

/** The room is the portfolio; the page version serves readers who cannot or would rather not walk. */
export default function App() {
  const [page, setPage] = useState(
    () => new URLSearchParams(window.location.search).get('view') === 'page' || !hasWebGL(),
  );
  return (
    <Suspense fallback={null}>
      {page ? <Classic /> : <Room onFail={() => setPage(true)} />}
    </Suspense>
  );
}
