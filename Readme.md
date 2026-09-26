# LinguaBridge Translate - Real-time Speech Translation & Knowledge Discovery

![LinguaBridge Screenshot](screenshots/preview.gif)

A powerful, modern web application that provides real-time speech translation, live audio waveform visualization, versatile voice playback controls, and automatic Wikipedia knowledge discovery based on your conversations.

[![Repository](https://img.shields.io/badge/GitHub-kishorsv%2FLinguaBridge__translate-blue?logo=github)](https://github.com/kishorsv/LinguaBridge_translate)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## ✨ Features

- 🎙️ **Real-time Speech Recognition** - Speak naturally and see your words transcribed instantaneously with continuous recognition.
- 🌊 **Live Audio Waveform Visualizer** - Glowing, dynamic waveform that reacts in real-time to your microphone input using the Web Audio API.
- 🔊 **Dual Listen / Text-to-Speech (TTS)** - Dedicated listen buttons for **both** the original input language and the target translated language.
- 🎚️ **Speech Speed Controls** - Switch between `0.75x`, `1.0x`, and `1.25x` voice playback rates to easily follow pronunciations.
- ⇄ **1-Click Language Swap** - Effortlessly flip input and target languages with automatic text swapping.
- 📋 **Quick Copy & Toast Notifications** - Instant copy-to-clipboard for source text and translations with elegant floating toasts.
- 🌐 **Multi-language Support** - Supports 22+ Indian (Hindi, Bengali, Telugu, Tamil, Marathi, Gujarati, Kannada, Malayalam, Odia, Punjabi, Assamese) and global languages (English, Spanish, French, German, Japanese, Korean, Chinese, Arabic, Russian, Portuguese, Italian).
- 📚 **Knowledge Discovery** - Automatically finds relevant Wikipedia articles based on conversation content.
- 🎨 **Modern Glassmorphism UI** - Polished Tailwind CSS design with smooth animations and responsive controls.
- ⌨️ **Keyboard Shortcuts** - Press `Ctrl + Space` anywhere to immediately start or stop recording.

## 🚀 How It Works

1. Select your **Input Language** and **Target Language** (or click **Swap (⇄)** anytime).
2. Choose your preferred **Playback Speed** (`0.75x`, `1.0x`, `1.25x`) and toggle **Talkback** if you want automated voice responses.
3. Click **Start Speaking** (or press `Ctrl + Space`) - your voice waveform will animate as you speak.
4. Your words appear and translate in real-time, accompanied by contextual Wikipedia articles.
5. Click **Listen** on either speech card to hear text spoken aloud, or click **Copy** to grab the text.

## 🛠️ Technologies Used

- **Frontend**: HTML5, CSS3, JavaScript (ES6+), Tailwind CSS
- **APIs & Web Standards**:
  - Web Speech API (`SpeechRecognition` & `SpeechSynthesis`)
  - Web Audio API (`AudioContext`, `AnalyserNode`) for live microphone frequency visualization
  - Google Translate API Engine
  - Wikipedia OpenSearch API
  - Clipboard API

## 💻 Getting Started

No heavy build tools or server setup required!

1. **Clone the repository**:
   ```bash
   git clone https://github.com/kishorsv/LinguaBridge_translate.git
   ```

2. **Open the project**:
   Open `index.html` in any modern web browser (Google Chrome, Microsoft Edge, or Safari recommended for complete Web Speech API support).

## 🌐 Browser Compatibility

Works best in modern browsers that support Web Speech & Web Audio APIs:
- Google Chrome (Recommended)
- Microsoft Edge
- Safari (macOS / iOS)

## 👤 Author

Developed by **[Kishor S V](https://github.com/kishorsv)**

- **GitHub Profile**: [kishorsv](https://github.com/kishorsv)
- **Repository**: [LinguaBridge_translate](https://github.com/kishorsv/LinguaBridge_translate)

## 📄 License

This project is open source and available under the [MIT License](LICENSE).
