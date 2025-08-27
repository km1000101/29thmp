# Sign Language Detection + Voice Recognition Project

This project combines computer vision-based sign language detection with speech recognition to create a comprehensive communication tool. It features two main modes:

1. **Sign Language Mode**: Uses your webcam and MediaPipe to detect sign language gestures in real-time
2. **Voice Recognition Mode**: Converts speech to text and matches it with sign language phrases

## Features

- 🎥 Real-time sign language detection using MediaPipe and TensorFlow.js
- 🎤 Voice recognition using Google Speech Recognition API
- 🔄 Seamless switching between modes
- 💬 Interactive chatbot for project information
- 🎭 GIF display for matched sign language phrases
- 🌐 Modern, responsive web interface

## Prerequisites

- Python 3.7+
- Modern web browser with camera and microphone access
- Internet connection (for MediaPipe and speech recognition APIs)

## Installation

1. **Clone or download the project files**

2. **Install Python dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

3. **Ensure all required files are present:**
   - `app.py` - Flask backend
   - `index.html` - Main web interface
   - `style.css` - Styling
   - `script.js` - Frontend functionality
   - `model/` folder - TensorFlow.js model files
   - `ISL_Gifs/` folder - Sign language GIF files

## Running the Project

1. **Start the Flask backend:**
   ```bash
   python app.py
   ```

2. **Open your web browser and navigate to:**
   ```
   http://localhost:5000
   ```

3. **Allow camera and microphone access when prompted**

## Usage

### Sign Language Mode
- Click "Sign Language Mode" button
- Position yourself in front of the camera
- Perform sign language gestures
- The system will detect and display the recognized signs

### Voice Recognition Mode
- Click "Voice Recognition Mode" button
- Click the microphone button to start recording
- Speak clearly into your microphone
- The system will convert speech to text and check for matching sign language phrases
- If a match is found, the corresponding GIF will be displayed

### Chatbot
- Click the chat bubble in the bottom-right corner
- Ask questions about the project, technology, or sign language
- Get helpful responses and explanations

## Project Structure

```
project/
├── app.py                 # Flask backend with speech recognition
├── index.html            # Main web interface
├── style.css             # Styling and animations
├── script.js             # Frontend functionality
├── main2.py              # Original Python script (standalone)
├── requirements.txt      # Python dependencies
├── README.md            # This file
├── model/               # TensorFlow.js model files
│   ├── model.json
│   └── group1-shard1of1.bin
└── ISL_Gifs/           # Sign language GIF files
    ├── hello.gif
    ├── thank you.gif
    └── ... (many more)
```

## Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Backend**: Python Flask
- **Computer Vision**: MediaPipe Holistic, TensorFlow.js
- **Speech Recognition**: Google Speech Recognition API
- **Styling**: CSS3 with modern animations and responsive design

## API Endpoints

- `GET /` - Main application page
- `POST /api/speech-to-text` - Convert audio to text
- `GET /api/gif/<phrase>` - Get GIF for specific phrase

## Troubleshooting

### Common Issues

1. **Microphone not working:**
   - Ensure your browser has permission to access the microphone
   - Check if other applications are using the microphone
   - Try refreshing the page

2. **Camera not working:**
   - Ensure your browser has permission to access the camera
   - Check if other applications are using the camera
   - Try refreshing the page

3. **Speech recognition errors:**
   - Ensure you have a stable internet connection
   - Speak clearly and at a normal volume
   - Check if the Flask backend is running

4. **Model loading issues:**
   - Ensure the `model/` folder contains the required files
   - Check browser console for error messages

### Performance Tips

- Use a modern browser (Chrome, Firefox, Safari, Edge)
- Ensure good lighting for sign language detection
- Speak clearly and avoid background noise for voice recognition
- Close unnecessary browser tabs to free up resources

## Contributing

Feel free to contribute to this project by:
- Adding new sign language phrases
- Improving the UI/UX
- Adding new features
- Fixing bugs
- Improving documentation

## License

This project is open source and available under the MIT License.

## Support

If you encounter any issues or have questions:
1. Check the troubleshooting section above
2. Review the browser console for error messages
3. Ensure all dependencies are properly installed
4. Verify that the Flask backend is running

---

**Note**: This project requires an internet connection for MediaPipe and Google Speech Recognition APIs to function properly.
