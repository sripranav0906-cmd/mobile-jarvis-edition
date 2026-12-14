
// ========================================
// J.A.R.V.I.S. — GEMINI + VOICE SYSTEM
// ========================================

// 1. EXISTING HTML ELEMENTS
const chat = document.getElementById('chat');
const input = document.getElementById('msg');
const sendBtn = document.getElementById('send');
const micBtn = document.getElementById('mic-btn');

// 2. PRIVATE BACKEND URL
// Replace this after deploying your backend.
const BACKEND_URL = 'YOUR_BACKEND_URL';

// 3. CHECK REQUIRED ELEMENTS
if (!chat || !input || !sendBtn) {
    console.error('J.A.R.V.I.S.: Required HTML elements not found.');
}

// 4. CHAT MESSAGE FUNCTION
function add(text, who) {
    const message = document.createElement('div');

    message.className = 'msg ' + who;
    message.innerText = text;

    chat.appendChild(message);
    chat.scrollTop = chat.scrollHeight;

    return message;
}

// 5. GEMINI AI CONNECTION
async function callGemini(message) {

    if (BACKEND_URL === 'YOUR_BACKEND_URL') {
        throw new Error('AI backend is not connected yet.');
    }

    const response = await fetch(BACKEND_URL, {
        method: 'POST',

        headers: {
            'Content-Type': 'application/json'
        },

        body: JSON.stringify({
            message: message
        })
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || 'AI request failed.');
    }

    if (!data.reply) {
        throw new Error('No reply received from AI.');
    }

    return data.reply;
}

// 6. TEXT-TO-SPEECH SYSTEM
let voices = [];

function loadVoices() {
    voices = window.speechSynthesis
        ? speechSynthesis.getVoices()
        : [];
}

if ('speechSynthesis' in window) {
    loadVoices();
    speechSynthesis.onvoiceschanged = loadVoices;
}

function speak(text) {
    if (!('speechSynthesis' in window)) return;

    speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(text);

    speech.rate = 1.05;
    speech.pitch = 0.85;
    speech.volume = 1;

    const englishVoice = voices.find(
        voice => voice.lang.toLowerCase().startsWith('en')
    );

    if (englishVoice) {
        speech.voice = englishVoice;
    }

    speechSynthesis.speak(speech);
}

// 7. SEND QUESTION TO J.A.R.V.I.S.
async function askGemini(message) {

    const loading = add(
        'J.A.R.V.I.S: Thinking...',
        'ai'
    );

    sendBtn.disabled = true;

    if (micBtn) {
        micBtn.disabled = true;
    }

    try {
        const reply = await callGemini(message);

        loading.innerText = 'J.A.R.V.I.S: ' + reply;

        speak(reply);

    } catch (error) {

        loading.innerText =
            'J.A.R.V.I.S: ERROR - ' + error.message;

        console.error(error);

    } finally {

        sendBtn.disabled = false;

        if (micBtn) {
            micBtn.disabled = false;
        }
    }
}

// 8. TEXT SEND BUTTON
async function sendMessage() {

    const message = input.value.trim();

    if (!message || sendBtn.disabled) return;

    add('YOU: ' + message, 'user');

    input.value = '';

    await askGemini(message);
}

if (sendBtn) {
    sendBtn.addEventListener('click', sendMessage);
}

// 9. ENTER KEY SUPPORT
if (input) {
    input.addEventListener('keydown', event => {

        if (event.key === 'Enter') {
            event.preventDefault();
            sendMessage();
        }

    });
}

// 10. MICROPHONE / SPEECH RECOGNITION
const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

if (micBtn && SpeechRecognition) {

    const recognition = new SpeechRecognition();

    recognition.lang = 'en-IN';
    recognition.continuous = false;
    recognition.interimResults = false;

    micBtn.addEventListener('click', () => {

        try {
            recognition.start();
            micBtn.innerText = 'LISTENING...';
        } catch (error) {
            console.error('Microphone:', error);
        }

    });

    recognition.onresult = event => {

        const spokenText =
            event.results[0][0].transcript;

        input.value = spokenText;

        add('YOU: ' + spokenText, 'user');

        input.value = '';

        askGemini(spokenText);
    };

    recognition.onerror = event => {
        add(
            'J.A.R.V.I.S: Microphone error - ' +
            event.error,
            'ai'
        );
    };

    recognition.onend = () => {
        micBtn.innerText = '🎙️';
    };

} else if (micBtn) {

    micBtn.disabled = true;
    micBtn.title =
        'Speech recognition is not supported in this browser.';
}

console.log('J.A.R.V.I.S. interface initialized.');
