
const micBtn = document.getElementById('mic-btn');

const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

if (micBtn && SpeechRecognition) {
    const recognition = new SpeechRecognition();

    recognition.lang = 'en-IN';
    recognition.continuous = false;
    recognition.interimResults = false;

    micBtn.onclick = () => {
        recognition.start();
    };

    recognition.onresult = (event) => {
        input.value = event.results[0][0].transcript;
        sendMessage();
    };

    recognition.onerror = () => {
        add('J.A.R.V.I.S: Voice recognition failed.', 'ai');
    };
} else if (micBtn) {
    micBtn.disabled = true;
    micBtn.title = 'Speech recognition is not supported';
}
