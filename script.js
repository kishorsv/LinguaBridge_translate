// Check if it's the first visit
if (!localStorage.getItem('linguaBridgeVisited')) {
  document.getElementById('welcomeModal').style.display = 'flex';
  localStorage.setItem('linguaBridgeVisited', 'true');
}

// Close welcome modal
document.getElementById('closeWelcome').addEventListener('click', () => {
  document.getElementById('welcomeModal').style.display = 'none';
});

document.getElementById('gotItBtn').addEventListener('click', () => {
  document.getElementById('welcomeModal').style.display = 'none';
});

// DOM Elements
const startBtn = document.getElementById('startBtn');
const btnText = document.getElementById('btnText');
const micIcon = document.getElementById('micIcon');
const statusIndicator = document.getElementById('statusIndicator');
const originalTextDiv = document.getElementById('originalTextDisplay');
const translatedTextDiv = document.getElementById('translatedText');
const searchResultsDiv = document.getElementById('searchResults');
const sourceLangSelect = document.getElementById('sourceLang');
const targetLangSelect = document.getElementById('targetLang');
const clearBtn = document.getElementById('clearBtn');
const talkbackToggle = document.getElementById('talkbackToggle');
const editToggle = document.getElementById('editToggle');
const originalTextDisplay = document.getElementById('originalTextDisplay');
const originalTextEdit = document.getElementById('originalTextEdit');
const refreshTranslation = document.getElementById('refreshTranslation');

// Audio & Feature Controls
const swapLangBtn = document.getElementById('swapLangBtn');
const visualizerContainer = document.getElementById('visualizerContainer');
const audioVisualizer = document.getElementById('audioVisualizer');
const speedButtons = document.querySelectorAll('.speed-btn');
const listenOriginalBtn = document.getElementById('listenOriginalBtn');
const copyOriginalBtn = document.getElementById('copyOriginalBtn');
const listenTranslatedBtn = document.getElementById('listenTranslatedBtn');
const copyTranslatedBtn = document.getElementById('copyTranslatedBtn');
const toast = document.getElementById('toast');
const toastMsg = document.getElementById('toastMsg');

let recognition;
let isRecognizing = false;
let talkbackEnabled = false;
let speechSynthesis = window.speechSynthesis;
let speechRate = parseFloat(localStorage.getItem('linguaBridgeSpeechRate')) || 1.0;

// Language locale mapping for speech synthesis
const langToSpeechLocale = {
  'hi': 'hi-IN',
  'bn': 'bn-IN',
  'te': 'te-IN',
  'mr': 'mr-IN',
  'ta': 'ta-IN',
  'gu': 'gu-IN',
  'kn': 'kn-IN',
  'ml': 'ml-IN',
  'or': 'or-IN',
  'pa': 'pa-IN',
  'as': 'as-IN',
  'en': 'en-US',
  'es': 'es-ES',
  'fr': 'fr-FR',
  'de': 'de-DE',
  'it': 'it-IT',
  'pt': 'pt-BR',
  'ru': 'ru-RU',
  'ja': 'ja-JP',
  'ko': 'ko-KR',
  'zh': 'zh-CN',
  'ar': 'ar-SA'
};

// Toast notification helper
let toastTimeout;
function showToast(message) {
  if (!toast || !toastMsg) return;
  toastMsg.textContent = message;
  toast.classList.remove('opacity-0', 'translate-y-20', 'pointer-events-none');
  toast.classList.add('opacity-100', 'translate-y-0');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.remove('opacity-100', 'translate-y-0');
    toast.classList.add('opacity-0', 'translate-y-20', 'pointer-events-none');
  }, 2200);
}

// Initialize speech synthesis voices
let voices = [];
function loadVoices() {
  voices = speechSynthesis.getVoices();
}
loadVoices();
if (speechSynthesis.onvoiceschanged !== undefined) {
  speechSynthesis.onvoiceschanged = loadVoices;
}

// Speech Speed Controls
function updateSpeedUI() {
  speedButtons.forEach(btn => {
    const speed = parseFloat(btn.dataset.speed);
    if (Math.abs(speed - speechRate) < 0.05) {
      btn.className = 'speed-btn px-2 py-0.5 text-xs rounded-md bg-yellow-400 text-gray-900 font-bold shadow transition';
    } else {
      btn.className = 'speed-btn px-2 py-0.5 text-xs rounded-md text-white/80 hover:text-white transition';
    }
  });
}
updateSpeedUI();

speedButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    speechRate = parseFloat(btn.dataset.speed);
    localStorage.setItem('linguaBridgeSpeechRate', speechRate);
    updateSpeedUI();
    showToast(`Voice speed set to ${speechRate}x`);
  });
});

// Edit Original Text Toggle
editToggle.addEventListener('click', () => {
  if (originalTextEdit.classList.contains('hidden')) {
    // Switch to edit mode
    originalTextDisplay.classList.add('hidden');
    originalTextEdit.classList.remove('hidden');
    originalTextEdit.value = originalTextDisplay.textContent.includes('Start speaking')
      ? ''
      : originalTextDisplay.textContent.trim();
    editToggle.textContent = 'Save Changes';
    originalTextEdit.focus();
  } else {
    // Save changes and switch back to display mode
    originalTextDisplay.classList.remove('hidden');
    originalTextEdit.classList.add('hidden');
    originalTextDisplay.textContent = originalTextEdit.value || 'Start speaking to see your words appear here...';
    editToggle.textContent = 'Edit Text';
    
    // Auto-refresh translation if there's content
    if (originalTextEdit.value.trim()) {
      refreshTranslationFromEdit();
    }
  }
});

// Refresh translation from edited text
refreshTranslation.addEventListener('click', refreshTranslationFromEdit);

async function refreshTranslationFromEdit() {
  const text = originalTextEdit.value.trim() || originalTextDisplay.textContent.trim();
  if (!text || text.includes('Start speaking')) return;
  
  translatedTextDiv.innerHTML = '<span class="text-yellow-200 italic">Translating...</span>';
  
  const translated = await translateText(text, targetLangSelect.value);
  if (translated) {
    translatedTextDiv.textContent = translated;
    if (talkbackEnabled) {
      speakText(translated, targetLangSelect.value);
    }
  }
  
  // Refresh Wikipedia results
  fetchWikiResults(text);
}

// Allow Enter key to save in edit mode
originalTextEdit.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    editToggle.click();
  }
});

// Clear all content
clearBtn.addEventListener('click', () => {
  stopCurrentSpeech();
  originalTextDiv.innerHTML = '<span class="text-blue-200 italic">Start speaking to see your words appear here...</span>';
  originalTextEdit.value = '';
  translatedTextDiv.innerHTML = '<span class="text-yellow-200 italic">Translation will appear here...</span>';
  searchResultsDiv.innerHTML = '<div class="text-green-200 italic text-center py-8">Speak to discover related Wikipedia articles...</div>';
  showToast('All fields cleared');
});

// Toggle talkback feature
talkbackToggle.addEventListener('change', (e) => {
  talkbackEnabled = e.target.checked;
  showToast(talkbackEnabled ? 'Talkback enabled' : 'Talkback disabled');
});

// Language Swap (⇄)
if (swapLangBtn) {
  swapLangBtn.addEventListener('click', async () => {
    stopCurrentSpeech();
    const prevSource = sourceLangSelect.value;
    const prevTarget = targetLangSelect.value;

    sourceLangSelect.value = prevTarget;
    targetLangSelect.value = prevSource;

    if (recognition && isRecognizing) {
      recognition.lang = sourceLangSelect.value;
    }

    const origText = originalTextEdit.classList.contains('hidden')
      ? originalTextDisplay.textContent.trim()
      : originalTextEdit.value.trim();
    const transText = translatedTextDiv.textContent.trim();

    if (transText && !transText.includes('appear here') && origText && !origText.includes('Start speaking')) {
      originalTextDisplay.textContent = transText;
      originalTextEdit.value = transText;
      translatedTextDiv.textContent = origText;
      fetchWikiResults(transText);
    }

    showToast(`Swapped to ${sourceLangSelect.value.toUpperCase()} ⇄ ${targetLangSelect.value.toUpperCase()}`);
  });
}

// Copy to Clipboard buttons
if (copyOriginalBtn) {
  copyOriginalBtn.addEventListener('click', async () => {
    const text = originalTextEdit.classList.contains('hidden')
      ? originalTextDisplay.textContent.trim()
      : originalTextEdit.value.trim();
    if (!text || text.includes('Start speaking')) {
      showToast('No original text to copy');
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      showToast('Original text copied!');
    } catch {
      showToast('Unable to copy text');
    }
  });
}

if (copyTranslatedBtn) {
  copyTranslatedBtn.addEventListener('click', async () => {
    const text = translatedTextDiv.textContent.trim();
    if (!text || text.includes('appear here')) {
      showToast('No translation to copy');
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      showToast('Translation copied!');
    } catch {
      showToast('Unable to copy text');
    }
  });
}

// Listen / Playback controls for Original & Translated Text
let activeListenBtn = null;

function resetListenButton(btn) {
  if (!btn) return;
  const textSpan = btn.querySelector('.listen-text');
  if (textSpan) textSpan.textContent = 'Listen';
  btn.classList.remove('bg-yellow-400', 'text-gray-900', 'listening-pulse');
  btn.classList.add('bg-white/20', 'text-white');
}

function setListenButtonPlaying(btn) {
  if (!btn) return;
  const textSpan = btn.querySelector('.listen-text');
  if (textSpan) textSpan.textContent = 'Stop';
  btn.classList.remove('bg-white/20', 'text-white');
  btn.classList.add('bg-yellow-400', 'text-gray-900', 'listening-pulse');
}

function stopCurrentSpeech() {
  if (speechSynthesis.speaking || speechSynthesis.pending) {
    speechSynthesis.cancel();
  }
  if (activeListenBtn) {
    resetListenButton(activeListenBtn);
    activeListenBtn = null;
  }
}

function speakTextWithControls(text, lang, triggerBtn) {
  if (!text || !text.trim() || text.includes('Start speaking') || text.includes('appear here')) {
    showToast('No speech content to play');
    return;
  }

  // Toggle stop if already playing the same button
  if (activeListenBtn === triggerBtn && speechSynthesis.speaking) {
    stopCurrentSpeech();
    return;
  }

  stopCurrentSpeech();

  const locale = langToSpeechLocale[lang] || lang;
  const utterance = new SpeechSynthesisUtterance(text.trim());
  utterance.rate = speechRate || 1.0;
  utterance.lang = locale;

  if (voices.length === 0) {
    voices = speechSynthesis.getVoices();
  }

  const targetVoice = voices.find(v => v.lang === locale || v.lang.replace('_', '-').startsWith(locale)) ||
                      voices.find(v => v.lang.startsWith(lang));
  if (targetVoice) {
    utterance.voice = targetVoice;
  }

  if (triggerBtn) {
    activeListenBtn = triggerBtn;
    setListenButtonPlaying(triggerBtn);
  }

  utterance.onend = () => {
    if (activeListenBtn) {
      resetListenButton(activeListenBtn);
      activeListenBtn = null;
    }
  };

  utterance.onerror = (e) => {
    console.log('Speech synthesis error:', e);
    if (activeListenBtn) {
      resetListenButton(activeListenBtn);
      activeListenBtn = null;
    }
  };

  speechSynthesis.speak(utterance);
}

if (listenOriginalBtn) {
  listenOriginalBtn.addEventListener('click', () => {
    const text = originalTextEdit.classList.contains('hidden')
      ? originalTextDisplay.textContent
      : originalTextEdit.value;
    speakTextWithControls(text, sourceLangSelect.value, listenOriginalBtn);
  });
}

if (listenTranslatedBtn) {
  listenTranslatedBtn.addEventListener('click', () => {
    const text = translatedTextDiv.textContent;
    speakTextWithControls(text, targetLangSelect.value, listenTranslatedBtn);
  });
}

// Google Translate API function
async function translateText(text, targetLang) {
  if (!text || text.trim().length === 0) return '';
  
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`;
  
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    
    const data = await res.json();
    if (!data || !data[0]) return text;
    
    return data[0].map(item => item[0]).join('');
  } catch (error) {
    console.error('Translation error:', error);
    return text;
  }
}

// Speak text using Web Speech API (Talkback)
function speakText(text, lang) {
  if (!talkbackEnabled || !text) return;
  
  stopCurrentSpeech();
  
  const locale = langToSpeechLocale[lang] || lang;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = speechRate || 1.0;
  utterance.lang = locale;
  
  if (voices.length === 0) {
    voices = speechSynthesis.getVoices();
  }
  
  const targetVoice = voices.find(voice => 
    voice.lang === locale ||
    voice.lang.startsWith(lang) || 
    voice.lang.startsWith(lang.split('-')[0])
  );
  
  if (targetVoice) {
    utterance.voice = targetVoice;
  }
  
  speechSynthesis.speak(utterance);
}

// Wikipedia search with error handling and formatting
async function fetchWikiResults(query) {
  if (!query || query.trim().length < 2) {
    searchResultsDiv.innerHTML = `
      <div class="text-center py-8">
        <div class="text-green-200 italic">Continue speaking to discover related articles...</div>
      </div>
    `;
    return;
  }

  // Show loading state
  searchResultsDiv.innerHTML = `
    <div class="text-center py-8">
      <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
      <div class="text-white mt-2">Searching knowledge base...</div>
    </div>
  `;

  const apiUrl = `https://en.wikipedia.org/w/api.php?action=opensearch&format=json&origin=*&search=${encodeURIComponent(query)}&limit=5`;
  
  try {
    const res = await fetch(apiUrl);
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    
    const data = await res.json();
    
    if (!data[1] || data[1].length === 0) {
      searchResultsDiv.innerHTML = `
        <div class="text-center py-8">
          <div class="text-yellow-200">No articles found for "<span class="font-semibold">${query}</span>"</div>
          <div class="text-blue-200 text-sm mt-2">Try speaking about different topics</div>
        </div>
      `;
      return;
    }

    searchResultsDiv.innerHTML = '';
    
    data[1].forEach((title, i) => {
      const description = data[2][i] || 'No description available.';
      const link = data[3][i];
      
      const card = document.createElement('a');
      card.href = link;
      card.target = "_blank";
      card.rel = "noopener noreferrer";
      card.className = "block p-4 rounded-xl bg-white/10 hover:bg-white/20 transition-all duration-300 transform hover:scale-[1.02] border border-white/20 fade-in";
      card.innerHTML = `
        <h4 class="text-white font-semibold text-base mb-2 flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-2 text-green-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
          ${title}
        </h4>
        <p class="text-blue-100 text-sm leading-relaxed">${description}</p>
      `;
      searchResultsDiv.appendChild(card);
    });
    
  } catch (error) {
    console.error('Wikipedia API error:', error);
    searchResultsDiv.innerHTML = `
      <div class="text-center py-8">
        <div class="text-red-300">Unable to fetch search results</div>
        <div class="text-blue-200 text-sm mt-2">Please check your internet connection</div>
      </div>
    `;
  }
}

// Live Audio Waveform Visualizer using Web Audio API
let audioCtx = null;
let analyser = null;
let audioStream = null;
let visualizerAnimationId = null;
const canvasCtx = audioVisualizer ? audioVisualizer.getContext('2d') : null;

async function startVisualizer() {
  if (!audioVisualizer || !canvasCtx || !visualizerContainer) return;
  visualizerContainer.classList.remove('hidden');

  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      drawSimulatedWaveform();
      return;
    }

    if (!audioCtx || audioCtx.state === 'closed') {
      audioCtx = new AudioContextClass();
    } else if (audioCtx.state === 'suspended') {
      await audioCtx.resume();
    }

    // Capture microphone input stream for real frequency response
    audioStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 64;
    analyser.smoothingTimeConstant = 0.8;

    const sourceNode = audioCtx.createMediaStreamSource(audioStream);
    sourceNode.connect(analyser);

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    function drawWave() {
      visualizerAnimationId = requestAnimationFrame(drawWave);
      analyser.getByteFrequencyData(dataArray);

      const width = audioVisualizer.width;
      const height = audioVisualizer.height;
      canvasCtx.clearRect(0, 0, width, height);

      const barWidth = (width / bufferLength) * 1.5;
      let x = 4;

      for (let i = 0; i < bufferLength; i++) {
        const value = dataArray[i];
        const barHeight = Math.max(4, (value / 255) * (height - 8));

        const gradient = canvasCtx.createLinearGradient(0, height, 0, 0);
        gradient.addColorStop(0, '#facc15'); // Yellow
        gradient.addColorStop(0.5, '#38bdf8'); // Sky blue
        gradient.addColorStop(1, '#ec4899'); // Pink

        canvasCtx.fillStyle = gradient;
        canvasCtx.beginPath();
        if (canvasCtx.roundRect) {
          canvasCtx.roundRect(x, (height - barHeight) / 2, Math.max(3, barWidth - 3), barHeight, 2);
        } else {
          canvasCtx.rect(x, (height - barHeight) / 2, Math.max(3, barWidth - 3), barHeight);
        }
        canvasCtx.fill();

        x += barWidth;
        if (x >= width - 4) break;
      }
    }
    drawWave();
  } catch (err) {
    console.log('Using simulated visualizer waveform:', err);
    drawSimulatedWaveform();
  }
}

function drawSimulatedWaveform() {
  if (!audioVisualizer || !canvasCtx) return;
  let step = 0;
  const width = audioVisualizer.width;
  const height = audioVisualizer.height;

  function drawSim() {
    visualizerAnimationId = requestAnimationFrame(drawSim);
    canvasCtx.clearRect(0, 0, width, height);
    step += 0.12;

    const bars = 22;
    const barWidth = width / bars;

    for (let i = 0; i < bars; i++) {
      const sinVal = Math.sin(step + i * 0.4);
      const barHeight = Math.max(5, (Math.abs(sinVal) * (height - 12)) + Math.random() * 6);

      const gradient = canvasCtx.createLinearGradient(0, height, 0, 0);
      gradient.addColorStop(0, '#facc15');
      gradient.addColorStop(0.5, '#38bdf8');
      gradient.addColorStop(1, '#a855f7');

      canvasCtx.fillStyle = gradient;
      canvasCtx.beginPath();
      if (canvasCtx.roundRect) {
        canvasCtx.roundRect(i * barWidth + 2, (height - barHeight) / 2, Math.max(3, barWidth - 4), barHeight, 2);
      } else {
        canvasCtx.rect(i * barWidth + 2, (height - barHeight) / 2, Math.max(3, barWidth - 4), barHeight);
      }
      canvasCtx.fill();
    }
  }
  drawSim();
}

function stopVisualizer() {
  if (visualizerAnimationId) {
    cancelAnimationFrame(visualizerAnimationId);
    visualizerAnimationId = null;
  }
  if (audioStream) {
    audioStream.getTracks().forEach(t => t.stop());
    audioStream = null;
  }
  if (canvasCtx && audioVisualizer) {
    canvasCtx.clearRect(0, 0, audioVisualizer.width, audioVisualizer.height);
  }
  if (visualizerContainer) {
    visualizerContainer.classList.add('hidden');
  }
}

// Initialize speech recognition
function initRecognition() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    alert('Sorry, your browser does not support Speech Recognition. Please use Chrome, Edge, or Safari.');
    return null;
  }
  
  const recog = new SpeechRecognition();
  recog.lang = sourceLangSelect.value;
  recog.interimResults = true;
  recog.continuous = true;
  recog.maxAlternatives = 1;
  
  return recog;
}

// Button click handler
startBtn.addEventListener('click', () => {
  if (isRecognizing) {
    stopRecognition();
    return;
  }
  startRecognition();
});

let finalTranscript = '';
let isProcessing = false;
let mobileDevice = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

function startRecognition() {
  stopCurrentSpeech();
  recognition = initRecognition();
  if (!recognition) return;

  originalTextDiv.innerHTML = '<span class="text-blue-200 italic">Listening...</span>';
  translatedTextDiv.innerHTML = '<span class="text-yellow-200 italic">Translation will appear here...</span>';
  searchResultsDiv.innerHTML = `
    <div class="text-center py-8">
      <div class="text-green-200 italic">Speak to discover related articles...</div>
    </div>
  `;

  recognition.lang = sourceLangSelect.value;
  finalTranscript = '';
  isProcessing = false;

  if (mobileDevice) {
    recognition.continuous = false;
    recognition.interimResults = false;
  }

  try {
    recognition.start();
    updateUIForRecording(true);
  } catch (error) {
    console.error('Recognition start error:', error);
  }

  recognition.onresult = async (event) => {
    if (isProcessing) return;
    isProcessing = true;
    
    let interimTranscript = '';
    let currentTranscript = '';
    
    for (let i = event.resultIndex; i < event.results.length; i++) {
      if (event.results[i].isFinal) {
        currentTranscript += event.results[i][0].transcript;
      } else {
        interimTranscript += event.results[i][0].transcript;
      }
    }
    
    if (mobileDevice) {
      if (currentTranscript) {
        finalTranscript += currentTranscript + ' ';
        originalTextDiv.textContent = finalTranscript;
        
        const translated = await translateText(finalTranscript, targetLangSelect.value);
        if (translated) {
          translatedTextDiv.textContent = translated;
          if (talkbackEnabled) {
            speakText(translated, targetLangSelect.value);
          }
        }
        
        if (finalTranscript.trim().length > 2) {
          fetchWikiResults(finalTranscript.trim());
        }
      }
    } else {
      const combinedTranscript = (finalTranscript + interimTranscript).trim();
      if (combinedTranscript) {
        originalTextDiv.textContent = combinedTranscript;

        const translated = await translateText(combinedTranscript, targetLangSelect.value);
        if (translated) {
          translatedTextDiv.textContent = translated;
          if (talkbackEnabled) {
            speakText(translated, targetLangSelect.value);
          }
        }

        if (finalTranscript.trim().length > 2) {
          fetchWikiResults(finalTranscript.trim());
        }
      }
    }
    
    isProcessing = false;
    
    if (mobileDevice && isRecognizing) {
      setTimeout(() => {
        if (isRecognizing) {
          try {
            recognition.start();
          } catch (e) {
            console.log('Restart error:', e);
          }
        }
      }, 100);
    }
  };

  recognition.onerror = (event) => {
    console.warn('Speech recognition error:', event.error);
    if (event.error === 'not-allowed') {
      showToast('Microphone access denied');
      stopRecognition();
    }
  };

  recognition.onend = () => {
    if (!mobileDevice || !isRecognizing) {
      updateUIForRecording(false);
    }
  };
}

function stopRecognition() {
  isRecognizing = false;
  if (recognition) {
    recognition.stop();
  }
  updateUIForRecording(false);
}

function updateUIForRecording(recording) {
  isRecognizing = recording;
  
  if (recording) {
    btnText.textContent = 'Stop Speaking';
    startBtn.className = 'w-full bg-gradient-to-r from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700 text-white font-semibold py-4 px-6 rounded-xl transition duration-300 transform hover:scale-105 shadow-lg flex items-center justify-center space-x-2 pulse-animation';
    micIcon.innerHTML = `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 10a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" />`;
    statusIndicator.classList.remove('opacity-0');
    statusIndicator.classList.add('opacity-100');
    startVisualizer();
  } else {
    btnText.textContent = 'Start Speaking';
    startBtn.className = 'w-full bg-gradient-to-r from-green-500 to-blue-600 hover:from-green-600 hover:to-blue-700 text-white font-semibold py-4 px-6 rounded-xl transition duration-300 transform hover:scale-105 shadow-lg flex items-center justify-center space-x-2';
    micIcon.innerHTML = `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />`;
    statusIndicator.classList.remove('opacity-100');
    statusIndicator.classList.add('opacity-0');
    stopVisualizer();
  }
}

// Update recognition language when source language changes
sourceLangSelect.addEventListener('change', () => {
  if (recognition && isRecognizing) {
    recognition.lang = sourceLangSelect.value;
  }
});

// Keyboard shortcuts
document.addEventListener('keydown', (event) => {
  if (event.code === 'Space' && event.ctrlKey) {
    event.preventDefault();
    startBtn.click();
  }
});

// Responsive touch handling for mobile
if (window.innerWidth < 768) {
  document.body.addEventListener('touchstart', () => {}, { passive: true });
}
