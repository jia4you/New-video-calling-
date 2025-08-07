# Non-Stop Video Player - निरंतर वीडियो प्लेयर

एक शक्तिशाली वीडियो प्लेयर जो YouTube वीडियो और आपकी लोकल वीडियो फाइलों को लगातार चला सकता है। इसमें शेड्यूलिंग, प्लेलिस्ट मैनेजमेंट और ऑटो-प्ले की सुविधा है।

A powerful video player that can continuously play YouTube videos and your local video files with scheduling, playlist management, and auto-play features.

## Features - विशेषताएं

### 🎥 Video Playback - वीडियो प्लेबैक
- **YouTube Integration**: YouTube वीडियो को सीधे URL से जोड़ें और चलाएं
- **Local Video Support**: अपनी वीडियो फाइलों को अपलोड करके चलाएं
- **Continuous Playback**: वीडियो समाप्त होने पर अगली वीडियो अपने आप चलती है

### ⏰ Scheduling - शेड्यूलिंग
- **Time-based Switching**: मिनट और घंटे के अनुसार वीडियो बदलने की सुविधा
- **Auto Schedule**: निर्धारित समय पर अगली वीडियो अपने आप चलाएं
- **Manual Control**: किसी भी समय शेड्यूल को शुरू या बंद करें

### 📋 Playlist Management - प्लेलिस्ट प्रबंधन
- **Mixed Playlists**: YouTube और लोकल वीडियो को एक साथ रखें
- **Drag & Drop**: वीडियो को आसानी से जोड़ें और हटाएं
- **Import/Export**: प्लेलिस्ट को सेव करें और शेयर करें
- **Shuffle & Repeat**: शफल और रिपीट मोड की सुविधा

### 🎛️ Advanced Controls - उन्नत नियंत्रण
- **Play/Pause/Skip**: सभी बेसिक कंट्रोल्स
- **Volume Control**: आवाज़ नियंत्रण
- **Progress Tracking**: वीडियो प्रगति दिखाना
- **Status Updates**: रियल-टाइम स्टेटस अपडेट

## How to Use - उपयोग करने का तरीका

### 1. Setup - सेटअप
1. सभी फाइलों को एक फोल्डर में रखें
2. `index.html` को अपने ब्राउज़र में खोलें
3. इंटरनेट कनेक्शन सुनिश्चित करें (YouTube के लिए)

### 2. Adding Videos - वीडियो जोड़ना

#### YouTube Videos:
1. YouTube URL को कॉपी करें
2. "YouTube वीडियो जोड़ें" सेक्शन में URL paste करें
3. "जोड़ें" बटन पर क्लिक करें

Supported URL formats:
- `https://www.youtube.com/watch?v=VIDEO_ID`
- `https://youtu.be/VIDEO_ID`
- `VIDEO_ID` (सिर्फ ID भी काम करती है)

#### Local Videos:
1. "अपनी वीडियो अपलोड करें" सेक्शन में जाएं
2. "वीडियो फाइल चुनें" पर क्लिक करें
3. एक या अधिक वीडियो फाइलें चुनें

Supported formats: MP4, WebM, AVI, MOV, और अन्य ब्राउज़र supported formats

### 3. Scheduling - शेड्यूलिंग सेटअप

1. **मिनट** और **घंटे** का समय सेट करें
2. "शेड्यूल शुरू करें" पर क्लिक करें
3. निर्धारित समय के बाद अगली वीडियो अपने आप चलेगी
4. "शेड्यूल रोकें" से शेड्यूल को बंद करें

**उदाहरण**: 1 घंटे 30 मिनट सेट करने पर हर 1.5 घंटे में नई वीडियो चलेगी

### 4. Playback Controls - प्लेबैक कंट्रोल्स

| Button | Function | विवरण |
|--------|----------|--------|
| ⏯️ | Play/Pause | वीडियो चलाएं/रोकें |
| ⏮️ | Previous | पिछली वीडियो |
| ⏭️ | Next | अगली वीडियो |
| 🔀 | Shuffle | शफल मोड |
| 🔁 | Repeat | रिपीट मोड |

### 5. Playlist Features - प्लेलिस्ट सुविधाएं

#### Managing Videos:
- वीडियो पर क्लिक करके तुरंत चलाएं
- ❌ बटन से वीडियो हटाएं
- Current playing video हाइलाइट होता है

#### Import/Export:
- **Export**: अपनी प्लेलिस्ट को JSON file के रूप में save करें
- **Import**: पहले से saved प्लेलिस्ट को load करें
- **Clear**: सभी वीडियो एक साथ हटाएं

## Technical Details - तकनीकी विवरण

### Requirements:
- Modern web browser (Chrome, Firefox, Safari, Edge)
- Internet connection (YouTube videos के लिए)
- JavaScript enabled

### File Structure:
```
video-player/
├── index.html          # Main HTML file
├── styles.css          # Styling
├── script.js           # JavaScript functionality
└── README.md          # Documentation
```

### Browser Compatibility:
- ✅ Chrome 60+
- ✅ Firefox 55+
- ✅ Safari 12+
- ✅ Edge 79+

## Features in Detail - विस्तृत विशेषताएं

### 🔄 Continuous Playback
वीडियो समाप्त होने पर:
1. अगली वीडियो अपने आप चलती है
2. प्लेलिस्ट के अंत में पहली वीडियो से शुरू होती है
3. Shuffle mode में random वीडियो चलती है
4. Repeat mode में same वीडियो दोबारा चलती है

### 📱 Responsive Design
- Mobile और tablet में अच्छी तरह काम करता है
- Touch controls और gestures support
- Auto-adjusting layout

### 💾 Data Persistence
- प्लेलिस्ट automatically save होती है
- Browser बंद करके खोलने पर playlist वापस मिलती है
- Settings और preferences save रहती हैं

### 🌐 Offline Support
- Local videos बिना internet के चल सकती हैं
- Basic functionality offline में available है
- YouTube videos के लिए internet जरूरी है

## Troubleshooting - समस्या निवारण

### Common Issues:

#### YouTube Video Not Playing:
- URL सही है या नहीं check करें
- Internet connection verify करें
- Video public है या private/restricted तो नहीं
- Browser में ad-blocker disable करें

#### Local Video Not Playing:
- File format supported है या नहीं check करें
- File corrupt तो नहीं है
- Browser में video codecs available हैं या नहीं

#### Schedule Not Working:
- JavaScript enabled है या नहीं check करें
- Browser tab active रखें
- Time values सही format में हैं या नहीं

### Performance Tips:
1. बहुत बड़ी local video files avoid करें
2. एक समय में बहुत सारी videos load न करें
3. Browser cache regularly clear करें
4. Latest browser version use करें

## Advanced Usage - उन्नत उपयोग

### Keyboard Shortcuts:
- `Space`: Play/Pause
- `→`: Next video
- `←`: Previous video
- `↑/↓`: Volume control

### URL Parameters:
You can start the player with specific parameters:
- `?autoplay=true`: Start playing immediately
- `?shuffle=true`: Enable shuffle mode
- `?volume=50`: Set initial volume

Example: `index.html?autoplay=true&shuffle=true`

## Support - सहायता

### For Issues:
- Browser console में error messages check करें
- Network tab में API calls verify करें
- JavaScript console में debug information देखें

### Contributing:
यह एक open-source project है। आप improvements suggest कर सकते हैं या bugs report कर सकते हैं।

---

## License
This project is free to use and modify for personal and commercial purposes.

**Enjoy your non-stop video experience! 🎬**