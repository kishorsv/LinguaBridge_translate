# LinguaBridge AI — Browser Extension Architecture

## Integration Overview

The LinguaBridge AI Browser Extension provides a transparent floating bridge widget on meeting and interview platforms (e.g., Google Meet, Zoom Web, Microsoft Teams Web, HackerRank, CoderPad).

### Architecture & Security Compliance

```
Supported Interview / Meeting Web Page
    ↓
LinguaBridge Extension (Content Script)
    ↓
Floating LinguaBridge Button (Transparent DOM element)
    ↓
Language Selector (e.g., Kannada ⇄ English)
    ↓
Start Bridge / Approved Browser Media Access
    ↓
LinguaBridge Real-time Backend (WebSocket)
    ↓
Google Gemini Live API (BidiGenerateContent)
    ↓
Simultaneous Low-Latency Interpreted Audio
```

### Transparent Permission Model

- The extension does **not** bypass browser sandbox security or access protected audio without user permission.
- If the target platform does not expose direct tab audio capture permissions, it immediately displays:
  `"Direct audio capture depends on approved browser media access."`
  and offers:
  `"Open LinguaBridge Interview Room"`
  which opens the dedicated full-duplex bilingual interview room where both candidates and interviewers communicate naturally.

### Loading the Extension in Chrome / Edge

1. Navigate to `chrome://extensions/` or `edge://extensions/`.
2. Toggle on **Developer Mode** (top-right).
3. Click **Load unpacked**.
4. Select this `extension/` folder.
