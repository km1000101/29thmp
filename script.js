const videoElement = document.getElementById('video');
const canvasElement = document.getElementById('canvas');
const canvasCtx = canvasElement.getContext('2d');
const outputElement = document.getElementById('output');

let model;
let sequence = [];
const SEQUENCE_LENGTH = 30;
const actions = ['i love you', 'thank you', 'hello']; // The actions your model can predict

// Mode switching elements
const signModeBtn = document.getElementById('sign-mode');
const voiceModeBtn = document.getElementById('voice-mode');
const signModeContent = document.getElementById('sign-mode-content');
const voiceModeContent = document.getElementById('voice-mode-content');

// Voice recognition elements
const voiceBtn = document.getElementById('voice-btn');
const voiceIndicator = document.getElementById('voice-indicator');
const voiceText = document.getElementById('voice-text');
const voiceOutput = document.getElementById('voice-output');
const gifDisplay = document.getElementById('gif-display');

// Server status elements
const statusIndicator = document.getElementById('status-indicator');
const statusText = document.getElementById('status-text');
const serverModal = document.getElementById('server-modal');
const modalMessage = document.getElementById('modal-message');
const retryBtn = document.getElementById('retry-connection');
const offlineBtn = document.getElementById('offline-mode');

// Voice recognition variables
let mediaRecorder;
let audioChunks = [];
let isRecording = false;
let serverConnected = false;

// Check server connectivity on page load
document.addEventListener('DOMContentLoaded', async () => {
    await checkServerConnection();
});

// Server connection check
async function checkServerConnection() {
    try {
        const response = await fetch('/api/speech-to-text', {
            method: 'POST',
            body: new FormData()
        });
        
        if (response.ok) {
            serverConnected = true;
            updateServerStatus('connected', 'Server Connected');
            hideServerModal();
        } else {
            throw new Error('Server responded with error');
        }
    } catch (error) {
        serverConnected = false;
        updateServerStatus('disconnected', 'Server Disconnected');
        showServerModal('Unable to connect to the Flask server. Voice recognition features will not work.');
    }
}

// Update server status display
function updateServerStatus(status, text) {
    statusIndicator.className = `status-indicator ${status}`;
    statusText.className = `status-text ${status}`;
    statusText.textContent = text;
}

// Show server modal
function showServerModal(message) {
    modalMessage.textContent = message;
    serverModal.classList.add('show');
}

// Hide server modal
function hideServerModal() {
    serverModal.classList.remove('show');
}

// Retry connection
retryBtn.addEventListener('click', async () => {
    updateServerStatus('disconnected', 'Retrying connection...');
    await checkServerConnection();
});

// Continue offline
offlineBtn.addEventListener('click', () => {
    hideServerModal();
    updateServerStatus('disconnected', 'Offline Mode');
    // Show helpful message about offline limitations
    voiceText.textContent = 'Voice recognition unavailable offline. Start Flask server for full functionality.';
});

// Mode switching functionality
signModeBtn.addEventListener('click', () => {
    signModeBtn.classList.add('active');
    voiceModeBtn.classList.remove('active');
    signModeContent.classList.add('active');
    voiceModeContent.classList.remove('active');
});

voiceModeBtn.addEventListener('click', () => {
    voiceModeBtn.classList.add('active');
    signModeBtn.classList.remove('active');
    voiceModeContent.classList.add('active');
    signModeContent.classList.remove('active');
});

// Voice recognition functionality
voiceBtn.addEventListener('click', () => {
    if (!serverConnected) {
        showServerModal('Voice recognition requires the Flask server to be running. Please start the server and try again.');
        return;
    }
    
    if (!isRecording) {
        startRecording();
    } else {
        stopRecording();
    }
});

async function startRecording() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorder = new MediaRecorder(stream);
        audioChunks = [];
        
        mediaRecorder.ondataavailable = (event) => {
            audioChunks.push(event.data);
        };
        
        mediaRecorder.onstop = async () => {
            const audioBlob = new Blob(audioChunks, { type: 'audio/wav' });
            await processAudio(audioBlob);
        };
        
        mediaRecorder.start();
        isRecording = true;
        voiceIndicator.classList.add('recording');
        voiceText.textContent = 'Recording... Speak now!';
        voiceBtn.innerHTML = '<span class="mic-icon">⏹️</span><span class="mic-text">Stop Recording</span>';
        
    } catch (error) {
        console.error('Error accessing microphone:', error);
        voiceText.textContent = 'Error: Could not access microphone';
        showServerModal('Microphone access denied. Please allow microphone permissions and try again.');
    }
}

function stopRecording() {
    if (mediaRecorder && isRecording) {
        mediaRecorder.stop();
        mediaRecorder.stream.getTracks().forEach(track => track.stop());
        isRecording = false;
        voiceIndicator.classList.remove('recording');
        voiceText.textContent = 'Processing audio...';
        voiceBtn.innerHTML = '<span class="mic-icon">🎤</span><span class="mic-text">Start Recording</span>';
    }
}

async function processAudio(audioBlob) {
    try {
        const formData = new FormData();
        formData.append('audio', audioBlob, 'recording.wav');
        
        voiceText.textContent = 'Sending to server...';
        
        const response = await fetch('/api/speech-to-text', {
            method: 'POST',
            body: formData
        });
        
        if (!response.ok) {
            throw new Error(`Server error: ${response.status}`);
        }
        
        const result = await response.json();
        
        if (result.success) {
            voiceOutput.innerHTML = `<p>"${result.text}"</p>`;
            voiceText.textContent = 'Audio processed successfully!';
            
            if (result.has_gif) {
                await displayGif(result.matched_phrases[0]);
            } else {
                gifDisplay.innerHTML = `
                    <div class="gif-placeholder">
                        <div class="gif-icon">❓</div>
                        <p>No matching sign language phrase found</p>
                    </div>
                `;
            }
        } else {
            voiceOutput.innerHTML = '<p class="placeholder-text">Could not understand audio</p>';
            voiceText.textContent = 'Try speaking more clearly';
            gifDisplay.innerHTML = `
                <div class="gif-placeholder">
                    <div class="gif-icon">🎬</div>
                    <p>Sign language GIFs will appear here</p>
                </div>
            `;
        }
        
    } catch (error) {
        console.error('Error processing audio:', error);
        voiceOutput.innerHTML = '<p class="placeholder-text">Error processing audio</p>';
        voiceText.textContent = 'Server connection lost. Please check your connection.';
        gifDisplay.innerHTML = `
            <div class="gif-placeholder">
                <div class="gif-icon">🎬</div>
                <p>Sign language GIFs will appear here</p>
            </div>
        `;
        
        // Update server status if connection is lost
        serverConnected = false;
        updateServerStatus('disconnected', 'Connection Lost');
    }
}

async function displayGif(phrase) {
    try {
        const response = await fetch(`/api/gif/${encodeURIComponent(phrase)}`);
        
        if (!response.ok) {
            throw new Error(`GIF not found: ${response.status}`);
        }
        
        const result = await response.json();
        
        if (result.success) {
            gifDisplay.innerHTML = `<img src="${result.gif_path}" alt="${result.phrase}" />`;
        } else {
            gifDisplay.innerHTML = `
                <div class="gif-placeholder">
                    <div class="gif-icon">❌</div>
                    <p>No GIF found for: ${phrase}</p>
                </div>
            `;
        }
    } catch (error) {
        console.error('Error fetching GIF:', error);
        gifDisplay.innerHTML = `
            <div class="gif-placeholder">
                <div class="gif-icon">⚠️</div>
                <p>Error loading GIF</p>
            </div>
        `;
    }
}

// Function to extract keypoints from MediaPipe results
function extractKeypoints(results) {
    const pose = results.poseLandmarks ? results.poseLandmarks.map(res => [res.x, res.y, res.z, res.visibility]).flat() : new Array(33 * 4).fill(0);
    const face = results.faceLandmarks ? results.faceLandmarks.map(res => [res.x, res.y, res.z]).flat() : new Array(468 * 3).fill(0);
    const lh = results.leftHandLandmarks ? results.leftHandLandmarks.map(res => [res.x, res.y, res.z]).flat() : new Array(21 * 3).fill(0);
    const rh = results.rightHandLandmarks ? results.rightHandLandmarks.map(res => [res.x, res.y, res.z]).flat() : new Array(21 * 3).fill(0);
    return [...pose, ...face, ...lh, ...rh];
}

async function onResults(results) {
    canvasCtx.save();
    canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);
    canvasCtx.drawImage(results.image, 0, 0, canvasElement.width, canvasElement.height);

    // Draw landmarks
    drawConnectors(canvasCtx, results.poseLandmarks, POSE_CONNECTIONS, { color: '#00FF00', lineWidth: 4 });
    drawLandmarks(canvasCtx, results.poseLandmarks, { color: '#FF0000', lineWidth: 2 });
    drawConnectors(canvasCtx, results.faceLandmarks, FACEMESH_TESSELATION, { color: '#C0C0C070', lineWidth: 1 });
    drawConnectors(canvasCtx, results.leftHandLandmarks, HAND_CONNECTIONS, { color: '#CC0000', lineWidth: 5 });
    drawLandmarks(canvasCtx, results.leftHandLandmarks, { color: '#00FF00', lineWidth: 2 });
    drawConnectors(canvasCtx, results.rightHandLandmarks, HAND_CONNECTIONS, { color: '#00CC00', lineWidth: 5 });
    drawLandmarks(canvasCtx, results.rightHandLandmarks, { color: '#FF0000', lineWidth: 2 });
    canvasCtx.restore();

    // Prediction logic
    const keypoints = extractKeypoints(results);
    sequence.push(keypoints);
    sequence = sequence.slice(-SEQUENCE_LENGTH); // Keep the sequence to the last 30 frames

    if (model && sequence.length === SEQUENCE_LENGTH) {
        const tensor = tf.tensor([sequence]);
        const prediction = await model.predict(tensor).data();
        tensor.dispose();
        
        const predictedIndex = prediction.indexOf(Math.max(...prediction));
        const predictedAction = actions[predictedIndex];
        
        if (outputElement.innerText !== predictedAction) {
            outputElement.innerText = predictedAction;
            const utterance = new SpeechSynthesisUtterance(predictedAction);
            speechSynthesis.speak(utterance);
        }
    }
}

async function main() {
    // Load the model
    console.log('Loading model...');
    try {
        model = await tf.loadLayersModel('model/model.json');
        console.log('Model loaded.');
    } catch (error) {
        console.error('Error loading model:', error);
        outputElement.innerHTML = '<p class="placeholder-text">Model loading failed</p>';
    }

    // Initialize MediaPipe Holistic
    const holistic = new Holistic({
        locateFile: (file) => {
            return `https://cdn.jsdelivr.net/npm/@mediapipe/holistic/${file}`;
        }
    });

    holistic.setOptions({
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5
    });

    holistic.onResults(onResults);

    // Setup camera
    const camera = new Camera(videoElement, {
        onFrame: async () => {
            await holistic.send({ image: videoElement });
        },
        width: 640,
        height: 480
    });
    camera.start();
}

// Initialize sign language detection only when in sign mode
if (signModeContent.classList.contains('active')) {
    main();
}

// Chatbot logic
const chatBubble = document.getElementById('chat-bubble');
const chatWindow = document.getElementById('chat-window');
const closeChat = document.getElementById('close-chat');
const chatInput = document.getElementById('chat-input');
const chatSend = document.getElementById('chat-send');
const chatBody = document.getElementById('chat-body');

chatBubble.addEventListener('click', () => {
    chatWindow.style.display = 'flex';
    chatBubble.style.display = 'none';
});

closeChat.addEventListener('click', () => {
    chatWindow.style.display = 'none';
    chatBubble.style.display = 'flex';
});

chatSend.addEventListener('click', () => {
    sendMessage();
});

chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        sendMessage();
    }
});

function sendMessage() {
    const userMessage = chatInput.value.trim();
    if (userMessage === '') return;

    appendMessage(userMessage, 'user');
    chatInput.value = '';

    setTimeout(() => {
        const botResponse = getBotResponse(userMessage);
        appendMessage(botResponse, 'bot');
    }, 500);
}

function appendMessage(message, sender) {
    const messageElement = document.createElement('div');
    messageElement.classList.add('chat-message', sender);
    const p = document.createElement('p');
    p.innerText = message;
    messageElement.appendChild(p);
    chatBody.appendChild(messageElement);
    chatBody.scrollTop = chatBody.scrollHeight;
}

function getBotResponse(message) {
    const lowerCaseMessage = message.toLowerCase();

    if (lowerCaseMessage.includes('hello') || lowerCaseMessage.includes('hi')) {
        return "Hello there! How can I help you today?";
    }

    if (lowerCaseMessage.includes('how does this work') || lowerCaseMessage.includes('how it works')) {
        return "This website has two modes: Sign Language Mode (using your webcam and MediaPipe) and Voice Recognition Mode (using speech-to-text). Both can recognize sign language phrases and display corresponding GIFs!";
    }

    if (lowerCaseMessage.includes('voice') || lowerCaseMessage.includes('speech')) {
        return "Voice Recognition Mode uses your microphone to capture speech, converts it to text using Google's speech recognition API, and then checks if it matches any sign language phrases. If it does, it displays the corresponding sign language GIF!";
    }

    if (lowerCaseMessage.includes('technology') || lowerCaseMessage.includes('tech')) {
        return "I'm built with HTML, CSS, JavaScript, and Python Flask. The core technologies are TensorFlow.js for sign language detection, MediaPipe for real-time tracking, and Google Speech Recognition for voice processing.";
    }

    if (lowerCaseMessage.includes('what is this project') || lowerCaseMessage.includes('about this project')) {
        return "This is a comprehensive sign language detection project that combines computer vision (sign language detection) with speech recognition. It aims to make communication more accessible through multiple input methods.";
    }

    if (lowerCaseMessage.includes('sign language')) {
        return "Sign language is a visual language that uses hand shapes, facial expressions, and body movements to convey meaning. It's the primary language for many deaf and hard-of-hearing people.";
    }
    
    if (lowerCaseMessage.includes('who are you') || lowerCaseMessage.includes('what are you')) {
        return "I'm a friendly bot created to answer your questions about this integrated sign language detection project. I can help you understand both the sign language detection and voice recognition features!";
    }

    if (lowerCaseMessage.includes('thank you') || lowerCaseMessage.includes('thanks')) {
        return "You're welcome! I'm happy to help. Do you have any other questions about the project or its features?";
    }

    if (lowerCaseMessage.includes('server') || lowerCaseMessage.includes('flask')) {
        return "The Flask server provides the backend API for voice recognition and GIF serving. When you open the HTML file directly, the server isn't running, so voice features won't work. Always use http://localhost:5000 for full functionality!";
    }

    return "I'm sorry, I don't have an answer for that right now. You can try asking about how the project works, the different modes available, the technology used, or general questions about sign language.";
}

