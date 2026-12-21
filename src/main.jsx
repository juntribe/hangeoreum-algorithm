import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// 새로 배포되면 옛 조각 파일(scene-*.js 등)이 서버에서 사라진다. 배포 전에 열어 둔 탭은 3D 같은 나중에 불러오는 조각을 못 받아
// 3D가 안 뜬다. 그럴 때 한 번 새로고침해 새 파일을 받는다. 같은 오류가 곧바로 또 나면 되풀이하지 않고 화면의 안내에 맡긴다.
window.addEventListener('vite:preloadError', event => {
  const key = 'hg-chunk-reload';
  let last = 0;
  try { last = Number(sessionStorage.getItem(key)) || 0; } catch { /* Storage may be unavailable. */ }
  if (Date.now() - last < 30000) return;
  try { sessionStorage.setItem(key, String(Date.now())); } catch { return; }
  event.preventDefault();
  window.location.reload();
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
