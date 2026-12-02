# Pin2AI - Next-Generation AI Intelligence Platform

Pin2AI is a full-stack AI conversational platform combining a **Spring Boot WebSocket & REST backend** with an attractive, responsive **Glassmorphic React Frontend** powered by Google Gemini.

---

## 📁 Project Architecture

```
Pin2AI/
├── Pin2AIBE/                     # Spring Boot Backend (Port 8080)
│   ├── src/main/java/com/yash/Pin2AI/
│   │   ├── config/WebSocketConfig.java       # WebSocket endpoint (/chat)
│   │   ├── controller/Pin2AIController.java  # WebSocket Handler & Gemini Client
│   │   ├── controller/Pin2AIRestController.java # REST API (/api/health, /api/chat)
│   │   └── Pin2AiApplication.java            # Main Spring Boot Application
│   ├── src/main/resources/application.properties # Gemini API Configuration
│   └── pom.xml
│
├── Pin2AIFE/                     # Modern Glassmorphic Frontend (Port 5173)
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx           # Glass header with live WS status pill & theme switcher
│   │   │   ├── Sidebar.jsx          # Frosted drawer with conversation history & stats
│   │   │   ├── ChatArea.jsx         # Hero welcome state, Markdown & code rendering
│   │   │   ├── InputDock.jsx        # Glass dock with Voice Input (STT) & auto-grow textarea
│   │   │   ├── MarkdownRenderer.jsx # Code syntax highlighting & 1-click copy
│   │   │   └── SettingsModal.jsx    # Custom WS URL, AI persona & sound settings
│   │   ├── utils/soundEffects.js    # Procedural Web Audio API sound synthesizer
│   │   ├── index.css                # Glassmorphic design system, neon auras & floating orbs
│   │   ├── App.jsx                  # WebSocket lifecycle, state & fallback REST handler
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
└── README.md
```

---

## ✨ Features & Glassmorphic Effects

- 💎 **Ultra-Modern Glassmorphism**: Layered `backdrop-blur-2xl` frosted cards, translucent borders, ambient floating blurred orbs, and neon glow accents.
- 🎨 **4 Real-Time Ambient Auras**: Switch seamlessly between **Cosmic Violet**, **Cyber Cyan**, **Emerald Aurora**, and **Sunset Amber**.
- ⚡ **Real-Time WebSocket Communication**: Connects directly to `ws://localhost:8080/chat` with live ping/latency calculation and auto-reconnection.
- 🛡️ **Dual-Protocol Fallback**: Automatically routes via REST (`/api/chat`) if WebSocket is disconnected or restricted.
- 🎙️ **Voice Input (Speech-to-Text)**: Speak directly into the floating glass input dock with live audio wave animation.
- 🔊 **Text-to-Speech (Read Aloud)**: Listen to Pin2AI's answers with synthesized voice and animated equalizer bars.
- 💻 **Syntax-Highlighted Code Blocks**: Automatically highlights Java, Python, JavaScript, HTML, CSS, JSON, SQL, Bash with 1-click "Copy Code".
- 🎵 **Futuristic Procedural Sound Effects**: Clean Web Audio synthesizer feedback for send, receive, and connection events.
- 📜 **Full Conversation Management**: Rename, delete, and store multiple chat sessions locally in `localStorage`.

---

## 🚀 How to Run

### 1. Start the Backend (`Pin2AIBE`)
Open a terminal in the `Pin2AIBE` directory:
```bash
cd Pin2AIBE
.\mvnw.cmd spring-boot:run
```
*The Spring Boot server will start on `http://localhost:8080` with the WebSocket endpoint ready at `ws://localhost:8080/chat`.*

### 2. Start the Frontend (`Pin2AIFE`)
Open a new terminal in the `Pin2AIFE` directory:
```bash
cd Pin2AIFE
npm run dev
```
*The frontend will launch on `http://localhost:5173`. Open this URL in your browser to start chatting with Pin2AI!*

