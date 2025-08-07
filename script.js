// Global variables
let youtubePlayer = null;
let localPlayer = null;
let playlist = [];
let currentVideoIndex = 0;
let isPlaying = false;
let isShuffleMode = false;
let isRepeatMode = false;
let scheduleInterval = null;
let scheduleTimeout = null;
let currentPlayerType = 'none'; // 'youtube' or 'local' or 'none'

// YouTube API Ready
function onYouTubeIframeAPIReady() {
    youtubePlayer = new YT.Player('youtube-player', {
        height: '100%',
        width: '100%',
        playerVars: {
            'autoplay': 0,
            'controls': 1,
            'rel': 0,
            'modestbranding': 1
        },
        events: {
            'onReady': onPlayerReady,
            'onStateChange': onPlayerStateChange,
            'onError': onPlayerError
        }
    });
}

function onPlayerReady(event) {
    updateStatus('YouTube प्लेयर तैयार है');
    localPlayer = document.getElementById('local-player');
    setupLocalPlayer();
    initializeEventListeners();
    loadPlaylistFromStorage();
}

function onPlayerStateChange(event) {
    if (event.data === YT.PlayerState.ENDED) {
        playNextVideo();
    } else if (event.data === YT.PlayerState.PLAYING) {
        isPlaying = true;
        updatePlayPauseButton();
        updateVideoInfo();
    } else if (event.data === YT.PlayerState.PAUSED) {
        isPlaying = false;
        updatePlayPauseButton();
    }
}

function onPlayerError(event) {
    updateStatus(`YouTube वीडियो लोड करने में त्रुटि: ${event.data}`);
    playNextVideo();
}

// Local Player Setup
function setupLocalPlayer() {
    localPlayer.addEventListener('ended', () => {
        playNextVideo();
    });

    localPlayer.addEventListener('play', () => {
        isPlaying = true;
        updatePlayPauseButton();
        updateVideoInfo();
    });

    localPlayer.addEventListener('pause', () => {
        isPlaying = false;
        updatePlayPauseButton();
    });

    localPlayer.addEventListener('loadedmetadata', () => {
        updateVideoInfo();
    });

    localPlayer.addEventListener('timeupdate', () => {
        updateProgress();
    });
}

// Event Listeners
function initializeEventListeners() {
    // Playback controls
    document.getElementById('play-pause-btn').addEventListener('click', togglePlayPause);
    document.getElementById('prev-btn').addEventListener('click', playPreviousVideo);
    document.getElementById('next-btn').addEventListener('click', playNextVideo);
    document.getElementById('shuffle-btn').addEventListener('click', toggleShuffle);
    document.getElementById('repeat-btn').addEventListener('click', toggleRepeat);

    // Volume control
    document.getElementById('volume-slider').addEventListener('input', changeVolume);

    // Add YouTube video
    document.getElementById('add-youtube-btn').addEventListener('click', addYouTubeVideo);
    document.getElementById('youtube-url').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addYouTubeVideo();
    });

    // Local video upload
    document.getElementById('local-video-input').addEventListener('change', handleLocalVideoUpload);

    // Schedule controls
    document.getElementById('start-schedule-btn').addEventListener('click', startSchedule);
    document.getElementById('stop-schedule-btn').addEventListener('click', stopSchedule);

    // Playlist controls
    document.getElementById('clear-playlist-btn').addEventListener('click', clearPlaylist);
    document.getElementById('export-playlist-btn').addEventListener('click', exportPlaylist);
    document.getElementById('import-playlist-btn').addEventListener('click', () => {
        document.getElementById('import-playlist-input').click();
    });
    document.getElementById('import-playlist-input').addEventListener('change', importPlaylist);

    // Update progress periodically
    setInterval(updateProgress, 1000);
}

// YouTube Video Functions
function addYouTubeVideo() {
    const url = document.getElementById('youtube-url').value.trim();
    if (!url) {
        alert('कृपया YouTube URL दर्ज करें');
        return;
    }

    const videoId = extractYouTubeVideoId(url);
    if (!videoId) {
        alert('अमान्य YouTube URL');
        return;
    }

    updateStatus('वीडियो जानकारी प्राप्त की जा रही है...');
    
    // Get video info using YouTube API (simplified version)
    fetch(`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`)
        .then(response => response.json())
        .then(data => {
            const video = {
                type: 'youtube',
                id: videoId,
                title: data.title || 'YouTube वीडियो',
                duration: 'अज्ञात',
                url: url,
                thumbnail: data.thumbnail_url || ''
            };
            
            playlist.push(video);
            updatePlaylistDisplay();
            savePlaylistToStorage();
            updateStatus(`वीडियो जोड़ी गई: ${video.title}`);
            document.getElementById('youtube-url').value = '';
        })
        .catch(error => {
            console.error('Error fetching video info:', error);
            // Fallback: add video with basic info
            const video = {
                type: 'youtube',
                id: videoId,
                title: 'YouTube वीडियो',
                duration: 'अज्ञात',
                url: url,
                thumbnail: ''
            };
            
            playlist.push(video);
            updatePlaylistDisplay();
            savePlaylistToStorage();
            updateStatus('वीडियो जोड़ी गई');
            document.getElementById('youtube-url').value = '';
        });
}

function extractYouTubeVideoId(url) {
    const patterns = [
        /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
        /^([a-zA-Z0-9_-]{11})$/
    ];
    
    for (const pattern of patterns) {
        const match = url.match(pattern);
        if (match) return match[1];
    }
    return null;
}

// Local Video Functions
function handleLocalVideoUpload(event) {
    const files = Array.from(event.target.files);
    
    files.forEach(file => {
        if (file.type.startsWith('video/')) {
            const video = {
                type: 'local',
                id: Date.now() + Math.random(),
                title: file.name,
                duration: 'अज्ञात',
                file: file,
                url: URL.createObjectURL(file)
            };
            
            playlist.push(video);
        }
    });
    
    updatePlaylistDisplay();
    savePlaylistToStorage();
    updateStatus(`${files.length} वीडियो जोड़ी गईं`);
    event.target.value = '';
}

// Playback Functions
function playVideo(index) {
    if (index < 0 || index >= playlist.length) return;
    
    currentVideoIndex = index;
    const video = playlist[index];
    
    if (video.type === 'youtube') {
        playYouTubeVideo(video);
    } else if (video.type === 'local') {
        playLocalVideo(video);
    }
    
    updatePlaylistHighlight();
    updateVideoInfo();
}

function playYouTubeVideo(video) {
    currentPlayerType = 'youtube';
    document.getElementById('youtube-player').style.display = 'block';
    document.getElementById('local-player').style.display = 'none';
    
    localPlayer.pause();
    youtubePlayer.loadVideoById(video.id);
    youtubePlayer.playVideo();
    
    updateStatus(`चल रही है: ${video.title}`);
}

function playLocalVideo(video) {
    currentPlayerType = 'local';
    document.getElementById('youtube-player').style.display = 'none';
    document.getElementById('local-player').style.display = 'block';
    
    youtubePlayer.pauseVideo();
    localPlayer.src = video.url;
    localPlayer.play();
    
    updateStatus(`चल रही है: ${video.title}`);
}

function togglePlayPause() {
    if (playlist.length === 0) {
        alert('प्लेलिस्ट में कोई वीडियो नहीं है');
        return;
    }
    
    if (currentPlayerType === 'youtube') {
        const state = youtubePlayer.getPlayerState();
        if (state === YT.PlayerState.PLAYING) {
            youtubePlayer.pauseVideo();
        } else {
            youtubePlayer.playVideo();
        }
    } else if (currentPlayerType === 'local') {
        if (localPlayer.paused) {
            localPlayer.play();
        } else {
            localPlayer.pause();
        }
    } else {
        // Start playing first video
        playVideo(0);
    }
}

function playNextVideo() {
    if (playlist.length === 0) return;
    
    if (isRepeatMode && currentVideoIndex >= 0) {
        playVideo(currentVideoIndex);
        return;
    }
    
    let nextIndex;
    if (isShuffleMode) {
        nextIndex = Math.floor(Math.random() * playlist.length);
    } else {
        nextIndex = (currentVideoIndex + 1) % playlist.length;
    }
    
    playVideo(nextIndex);
}

function playPreviousVideo() {
    if (playlist.length === 0) return;
    
    let prevIndex;
    if (isShuffleMode) {
        prevIndex = Math.floor(Math.random() * playlist.length);
    } else {
        prevIndex = currentVideoIndex > 0 ? currentVideoIndex - 1 : playlist.length - 1;
    }
    
    playVideo(prevIndex);
}

function toggleShuffle() {
    isShuffleMode = !isShuffleMode;
    const btn = document.getElementById('shuffle-btn');
    btn.classList.toggle('active', isShuffleMode);
    updateStatus(isShuffleMode ? 'शफल मोड चालू' : 'शफल मोड बंद');
}

function toggleRepeat() {
    isRepeatMode = !isRepeatMode;
    const btn = document.getElementById('repeat-btn');
    btn.classList.toggle('active', isRepeatMode);
    updateStatus(isRepeatMode ? 'रिपीट मोड चालू' : 'रिपीट मोड बंद');
}

function changeVolume() {
    const volume = document.getElementById('volume-slider').value;
    
    if (currentPlayerType === 'youtube') {
        youtubePlayer.setVolume(volume);
    } else if (currentPlayerType === 'local') {
        localPlayer.volume = volume / 100;
    }
}

// Schedule Functions
function startSchedule() {
    const minutes = parseInt(document.getElementById('schedule-minutes').value) || 5;
    const hours = parseInt(document.getElementById('schedule-hours').value) || 1;
    
    const totalMinutes = hours * 60 + minutes;
    const milliseconds = totalMinutes * 60 * 1000;
    
    stopSchedule(); // Clear any existing schedule
    
    scheduleInterval = setInterval(() => {
        if (playlist.length > 0) {
            playNextVideo();
        }
    }, milliseconds);
    
    document.getElementById('start-schedule-btn').style.display = 'none';
    document.getElementById('stop-schedule-btn').style.display = 'inline-block';
    
    const scheduleInfo = `${hours} घंटे ${minutes} मिनट के अंतराल पर चलाया जा रहा है`;
    document.getElementById('schedule-info').textContent = scheduleInfo;
    updateStatus('शेड्यूल शुरू किया गया');
}

function stopSchedule() {
    if (scheduleInterval) {
        clearInterval(scheduleInterval);
        scheduleInterval = null;
    }
    
    if (scheduleTimeout) {
        clearTimeout(scheduleTimeout);
        scheduleTimeout = null;
    }
    
    document.getElementById('start-schedule-btn').style.display = 'inline-block';
    document.getElementById('stop-schedule-btn').style.display = 'none';
    document.getElementById('schedule-info').textContent = 'शेड्यूल सेट नहीं है';
    updateStatus('शेड्यूल रोका गया');
}

// Playlist Management
function updatePlaylistDisplay() {
    const container = document.getElementById('playlist-items');
    container.innerHTML = '';
    
    playlist.forEach((video, index) => {
        const item = document.createElement('li');
        item.className = 'playlist-item';
        if (index === currentVideoIndex) {
            item.classList.add('current');
        }
        
        item.innerHTML = `
            <i class="fas ${video.type === 'youtube' ? 'fa-youtube' : 'fa-file-video'}"></i>
            <div class="playlist-item-info">
                <div class="playlist-item-title">${video.title}</div>
                <div class="playlist-item-duration">${video.duration}</div>
            </div>
            <div class="playlist-item-actions">
                <button onclick="playVideo(${index})" title="चलाएं">
                    <i class="fas fa-play"></i>
                </button>
                <button onclick="removeFromPlaylist(${index})" title="हटाएं">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        
        container.appendChild(item);
    });
    
    updatePlaylistStats();
}

function updatePlaylistHighlight() {
    const items = document.querySelectorAll('.playlist-item');
    items.forEach((item, index) => {
        item.classList.toggle('current', index === currentVideoIndex);
    });
}

function removeFromPlaylist(index) {
    if (index === currentVideoIndex && isPlaying) {
        playNextVideo();
    }
    
    playlist.splice(index, 1);
    
    if (currentVideoIndex > index) {
        currentVideoIndex--;
    } else if (currentVideoIndex === index && currentVideoIndex >= playlist.length) {
        currentVideoIndex = playlist.length - 1;
    }
    
    updatePlaylistDisplay();
    savePlaylistToStorage();
    updateStatus('वीडियो हटाई गई');
}

function clearPlaylist() {
    if (confirm('क्या आप सभी वीडियो हटाना चाहते हैं?')) {
        playlist = [];
        currentVideoIndex = 0;
        
        if (currentPlayerType === 'youtube') {
            youtubePlayer.stopVideo();
        } else if (currentPlayerType === 'local') {
            localPlayer.pause();
            localPlayer.src = '';
        }
        
        currentPlayerType = 'none';
        updatePlaylistDisplay();
        savePlaylistToStorage();
        updateVideoInfo();
        updateStatus('प्लेलिस्ट साफ़ की गई');
    }
}

function updatePlaylistStats() {
    const count = playlist.length;
    document.getElementById('playlist-count').textContent = `${count} वीडियो`;
    
    // Calculate total duration (simplified)
    let totalSeconds = 0;
    playlist.forEach(video => {
        if (video.duration !== 'अज्ञात') {
            const parts = video.duration.split(':');
            if (parts.length === 2) {
                totalSeconds += parseInt(parts[0]) * 60 + parseInt(parts[1]);
            }
        }
    });
    
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    
    const durationText = `कुल समय: ${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    document.getElementById('total-duration').textContent = durationText;
}

// Export/Import Functions
function exportPlaylist() {
    const playlistData = playlist.map(video => {
        if (video.type === 'youtube') {
            return {
                type: video.type,
                id: video.id,
                title: video.title,
                url: video.url
            };
        }
        // Don't export local files as they can't be shared
        return null;
    }).filter(Boolean);
    
    const blob = new Blob([JSON.stringify(playlistData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = 'playlist.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    updateStatus('प्लेलिस्ट export की गई');
}

function importPlaylist() {
    const file = document.getElementById('import-playlist-input').files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const importedPlaylist = JSON.parse(e.target.result);
            
            importedPlaylist.forEach(video => {
                if (video.type === 'youtube' && video.id) {
                    playlist.push({
                        type: 'youtube',
                        id: video.id,
                        title: video.title || 'YouTube वीडियो',
                        duration: 'अज्ञात',
                        url: video.url || `https://www.youtube.com/watch?v=${video.id}`
                    });
                }
            });
            
            updatePlaylistDisplay();
            savePlaylistToStorage();
            updateStatus(`${importedPlaylist.length} वीडियो import की गईं`);
        } catch (error) {
            alert('Invalid playlist file');
        }
    };
    reader.readAsText(file);
}

// Storage Functions
function savePlaylistToStorage() {
    const playlistData = playlist.map(video => {
        if (video.type === 'youtube') {
            return {
                type: video.type,
                id: video.id,
                title: video.title,
                url: video.url
            };
        }
        return null;
    }).filter(Boolean);
    
    localStorage.setItem('videoPlayerPlaylist', JSON.stringify(playlistData));
}

function loadPlaylistFromStorage() {
    const stored = localStorage.getItem('videoPlayerPlaylist');
    if (stored) {
        try {
            const playlistData = JSON.parse(stored);
            playlist = playlistData.map(video => ({
                type: video.type,
                id: video.id,
                title: video.title,
                duration: 'अज्ञात',
                url: video.url
            }));
            updatePlaylistDisplay();
        } catch (error) {
            console.error('Error loading playlist from storage:', error);
        }
    }
}

// UI Update Functions
function updateVideoInfo() {
    let title = 'कोई वीडियो नहीं चल रही';
    
    if (currentVideoIndex >= 0 && playlist[currentVideoIndex]) {
        title = playlist[currentVideoIndex].title;
    }
    
    document.getElementById('current-video-title').textContent = title;
}

function updatePlayPauseButton() {
    const btn = document.getElementById('play-pause-btn');
    const icon = btn.querySelector('i');
    
    if (isPlaying) {
        icon.className = 'fas fa-pause';
        btn.title = 'रोकें';
    } else {
        icon.className = 'fas fa-play';
        btn.title = 'चलाएं';
    }
}

function updateProgress() {
    let currentTime = 0;
    let duration = 1;
    
    if (currentPlayerType === 'youtube' && youtubePlayer) {
        try {
            currentTime = youtubePlayer.getCurrentTime() || 0;
            duration = youtubePlayer.getDuration() || 1;
        } catch (error) {
            // Player not ready
        }
    } else if (currentPlayerType === 'local' && localPlayer) {
        currentTime = localPlayer.currentTime || 0;
        duration = localPlayer.duration || 1;
    }
    
    const progress = (currentTime / duration) * 100;
    document.getElementById('progress-fill').style.width = `${progress}%`;
    
    document.getElementById('current-time').textContent = formatTime(currentTime);
    document.getElementById('total-time').textContent = formatTime(duration);
}

function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function updateStatus(message) {
    document.getElementById('status-text').textContent = message;
    console.log('Status:', message);
}

// Check connection status
function checkConnectionStatus() {
    const isOnline = navigator.onLine;
    document.getElementById('connection-status').textContent = isOnline ? 'ऑनलाइन' : 'ऑफलाइन';
}

// Initialize on page load
window.addEventListener('online', checkConnectionStatus);
window.addEventListener('offline', checkConnectionStatus);
document.addEventListener('DOMContentLoaded', () => {
    checkConnectionStatus();
    updateStatus('एप्लिकेशन शुरू हो रहा है...');
});

// Auto-play functionality
window.addEventListener('beforeunload', () => {
    stopSchedule();
});

// Global functions for HTML onclick handlers
window.playVideo = playVideo;
window.removeFromPlaylist = removeFromPlaylist;