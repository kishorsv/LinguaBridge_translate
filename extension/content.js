/**
 * LinguaBridge AI — Floating Meeting Integration Widget
 * Transparently requests user microphone/tab audio permissions without bypassing platform security.
 */

(function () {
  // Prevent duplicate insertion
  if (document.getElementById('linguabridge-floating-root')) return;

  const APP_URL = 'http://localhost:3000';

  const container = document.createElement('div');
  container.id = 'linguabridge-floating-root';
  container.style.position = 'fixed';
  container.style.bottom = '24px';
  container.style.right = '24px';
  container.style.zIndex = '999999';
  container.style.fontFamily = 'Inter, system-ui, sans-serif';

  container.innerHTML = `
    <div id="lb-floating-button" style="
      width: 52px;
      height: 52px;
      border-radius: 50%;
      background: linear-gradient(135deg, #f59e0b, #d97706);
      box-shadow: 0 10px 25px -5px rgba(245, 158, 11, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      color: #0f172a;
      transition: transform 0.2s ease;
    ">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/>
        <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
        <line x1="12" x2="12" y1="19" y2="22"/>
      </svg>
    </div>

    <div id="lb-floating-menu" style="
      display: none;
      position: absolute;
      bottom: 64px;
      right: 0;
      width: 320px;
      background: rgba(15, 23, 42, 0.95);
      backdrop-filter: blur(16px);
      border: 1px solid rgba(255, 255, 255, 0.15);
      border-radius: 20px;
      padding: 18px;
      box-shadow: 0 20px 35px -10px rgba(0, 0, 0, 0.6);
      color: #f8fafc;
      font-size: 13px;
    ">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
        <span style="font-weight: 700; color: #fbbf24; font-size: 14px;">LinguaBridge AI</span>
        <span style="font-size: 10px; background: rgba(16, 185, 129, 0.2); color: #34d399; padding: 2px 6px; border-radius: 9999px;">Gemini Live</span>
      </div>

      <div style="margin-bottom: 12px;">
        <label style="font-size: 11px; color: #94a3b8; display: block; margin-bottom: 4px;">Language Pair</label>
        <div style="display: flex; gap: 6px; align-items: center;">
          <select id="lb-ext-src" style="flex: 1; background: #1e293b; color: white; border: 1px solid #334155; border-radius: 8px; padding: 6px; font-size: 12px;">
            <option value="kn-IN">Kannada (ಕನ್ನಡ)</option>
            <option value="en-US">English</option>
            <option value="hi-IN">Hindi (हिन्दी)</option>
            <option value="ta-IN">Tamil (தமிழ்)</option>
            <option value="te-IN">Telugu (తెలుగు)</option>
          </select>
          <span style="color: #fbbf24;">⇄</span>
          <select id="lb-ext-tgt" style="flex: 1; background: #1e293b; color: white; border: 1px solid #334155; border-radius: 8px; padding: 6px; font-size: 12px;">
            <option value="en-US">English</option>
            <option value="kn-IN">Kannada (ಕನ್ನಡ)</option>
            <option value="hi-IN">Hindi (हिन्दी)</option>
          </select>
        </div>
      </div>

      <div id="lb-permission-alert" style="
        background: rgba(245, 158, 11, 0.1);
        border: 1px solid rgba(245, 158, 11, 0.25);
        border-radius: 10px;
        padding: 10px;
        font-size: 11px;
        color: #fde68a;
        margin-bottom: 12px;
        line-height: 1.4;
      ">
        Direct audio capture depends on approved browser media access.
      </div>

      <button id="lb-btn-room" style="
        width: 100%;
        background: linear-gradient(135deg, #f59e0b, #d97706);
        color: #0f172a;
        font-weight: 700;
        border: none;
        border-radius: 10px;
        padding: 10px;
        cursor: pointer;
        margin-bottom: 8px;
        font-size: 12px;
      ">
        Open LinguaBridge Interview Room
      </button>

      <div style="text-align: center;">
        <span id="lb-ext-close" style="color: #64748b; font-size: 11px; cursor: pointer;">Close</span>
      </div>
    </div>
  `;

  document.body.appendChild(container);

  const btn = document.getElementById('lb-floating-button');
  const menu = document.getElementById('lb-floating-menu');
  const closeBtn = document.getElementById('lb-ext-close');
  const roomBtn = document.getElementById('lb-btn-room');

  btn.addEventListener('click', () => {
    menu.style.display = menu.style.display === 'none' ? 'block' : 'none';
  });

  closeBtn.addEventListener('click', () => {
    menu.style.display = 'none';
  });

  roomBtn.addEventListener('click', () => {
    const src = document.getElementById('lb-ext-src').value;
    const tgt = document.getElementById('lb-ext-tgt').value;
    window.open(`${APP_URL}?src=${src}&tgt=${tgt}`, '_blank');
  });
})();
