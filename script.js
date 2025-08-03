const musicPlayer = {
    NEXT_SONG: 1,
    PREV_SONG: -1,
    PREV_RESET_TIME: 2,

    // DOM Elements
    albumArt: document.getElementById("albumArt"),
    currentTitle: document.getElementById("currentTitle"),
    currentArtist: document.getElementById("currentArtist"),
    playBtn: document.getElementById("playBtn"),
    playIcon: document.getElementById("playIcon"),
    prevBtn: document.getElementById("prevBtn"),
    nextBtn: document.getElementById("nextBtn"),
    loopBtn: document.getElementById("loopBtn"),
    shuffleBtn: document.getElementById("shuffleBtn"),
    progressBar: document.getElementById("progressBar"),
    audioPlayer: document.getElementById("audioPlayer"),
    playlist: document.getElementById("playlist"),

    // Song Data
    songList: [
        {
            id: 1,
            title: "Chạy ngay đi",
            artist: "Sơn Tùng M-TP",
            filePath: "./songs/ChayNgayDi-SonTungMTP-5468704.mp3",
            image: "./images/chay-ngay-di.jpg",
        },
        {
            id: 2,
            title: "Gió Thị",
            artist: "Bùi Trường Linh",
            filePath: "./songs/GioThi-buitruonglinh-16952778.mp3",
            image: "./images/gio-thi.jpg",
        },
        {
            id: 3,
            title: "Hãy trao cho anh",
            artist: "Sơn Tùng M-TP ft. Snoop Dogg",
            filePath: "./songs/HayTraoChoAnh-SonTungMTPSnoopDogg-6010660.mp3",
            image: "./images/hay-trao-cho-anh.jpg",
        },
        {
            id: 4,
            title: "Mất kết nối",
            artist: "Dương Domic",
            filePath: "./songs/MatKetNoi-DuongDomic-16783113.mp3",
            image: "./images/mat-ket-noi.jpg",
        },
        {
            id: 5,
            title: "Tái sinh",
            artist: "Tùng Dương",
            filePath: "./songs/TaiSinh-TungDuong-16735175.mp3",
            image: "./images/tai-sinh.jpg",
        },
    ],

    // Player State
    currentSongIndex: 0, // Start with first song
    isPlaying: false,
    isLoopMode: false,
    isShuffleMode: false,

    initialize() {
        this.setupCurrentSong();
        this.renderPlaylist();
        this.setupEventListeners();
    },

    setupEventListeners() {
        // Play/Pause button
        this.playBtn.onclick = this.togglePlayPause.bind(this);

        // Audio events
        this.audioPlayer.onplay = () => {
            this.isPlaying = true;
            this.playIcon.classList.remove("fa-play");
            this.playIcon.classList.add("fa-pause");
            this.albumArt.classList.add("playing");
        };

        this.audioPlayer.onpause = () => {
            this.isPlaying = false;
            this.playIcon.classList.remove("fa-pause");
            this.playIcon.classList.add("fa-play");
            this.albumArt.classList.remove("playing");
        };

        // Navigation buttons
        this.prevBtn.onclick = this.handleSongNavigation.bind(this, this.PREV_SONG);
        this.nextBtn.onclick = this.handleSongNavigation.bind(this, this.NEXT_SONG);

        // Loop and Shuffle
        this.loopBtn.onclick = () => {
            this.isLoopMode = !this.isLoopMode;
            this.updateLoopButtonState();
        };

        this.shuffleBtn.onclick = () => {
            this.isShuffleMode = !this.isShuffleMode;
            this.updateShuffleButtonState();
        };

        // Progress bar
        this.audioPlayer.ontimeupdate = () => {
            if (this.progressBar.seeking) return;
            const progressPercent = (this.audioPlayer.currentTime / this.audioPlayer.duration) * 100;
            this.progressBar.value = progressPercent || 0;
        };

        this.progressBar.onmousedown = () => {
            this.progressBar.seeking = true;
        };

        this.progressBar.onmouseup = () => {
            const targetPercent = +this.progressBar.value;
            const seekTime = (this.audioPlayer.duration / 100) * targetPercent;
            this.audioPlayer.currentTime = seekTime;
            this.progressBar.seeking = false;
        };

        this.progressBar.oninput = () => {
            if (this.progressBar.seeking) {
                const targetPercent = +this.progressBar.value;
                const seekTime = (this.audioPlayer.duration / 100) * targetPercent;
                this.audioPlayer.currentTime = seekTime;
            }
        };

        // Song ended
        this.audioPlayer.onended = () => {
            this.handleSongNavigation(this.NEXT_SONG);
        };
    },

    handleSongNavigation(direction) {
        this.isPlaying = true;

        const shouldResetCurrentSong = this.audioPlayer.currentTime > this.PREV_RESET_TIME;

        if (direction === this.PREV_SONG && shouldResetCurrentSong) {
            this.audioPlayer.currentTime = 0;
            return;
        }

        if (this.isShuffleMode) {
            this.currentSongIndex = this.getRandomSongIndex();
        } else {
            this.currentSongIndex += direction;
        }

        this.handleNewSongIndex();
    },

    getRandomSongIndex() {
        if (this.songList.length <= 1) return this.currentSongIndex;

        let randomIndex;
        do {
            randomIndex = Math.floor(Math.random() * this.songList.length);
        } while (randomIndex === this.currentSongIndex);

        return randomIndex;
    },

    handleNewSongIndex() {
        this.currentSongIndex = (this.currentSongIndex + this.songList.length) % this.songList.length;
        this.setupCurrentSong();
        this.renderPlaylist();
    },

    updateLoopButtonState() {
        this.audioPlayer.loop = this.isLoopMode;
        this.loopBtn.classList.toggle("active", this.isLoopMode);
    },

    updateShuffleButtonState() {
        this.shuffleBtn.classList.toggle("active", this.isShuffleMode);
    },

    setupCurrentSong() {
        const currentSong = this.getCurrentSong();

        this.currentTitle.textContent = currentSong.title;
        this.currentArtist.textContent = currentSong.artist;
        this.audioPlayer.src = currentSong.filePath;
        this.albumArt.style.backgroundImage = `url('${currentSong.image}')`;

        this.updateLoopButtonState();
        this.updateShuffleButtonState();

        this.audioPlayer.oncanplay = () => {
            if (this.isPlaying) {
                this.audioPlayer.play();
            }
        };
    },

    getCurrentSong() {
        return this.songList[this.currentSongIndex];
    },

    togglePlayPause() {
        if (this.audioPlayer.paused) {
            this.audioPlayer.play();
        } else {
            this.audioPlayer.pause();
        }
    },

    selectSong(index) {
        this.currentSongIndex = index;
        this.isPlaying = true;
        this.setupCurrentSong();
        this.renderPlaylist();
    },

    renderPlaylist() {
        const playlistHTML = this.songList
            .map((song, index) => {
                const isCurrentSong = index === this.currentSongIndex;
                return `
                    <div class="song-item ${isCurrentSong ? "active" : ""}" onclick="musicPlayer.selectSong(${index})">
                        <div class="song-thumb" style="background-image: url('${song.image}')"></div>
                        <div class="song-details">
                            <div class="song-title">${this.escapeHTML(song.title)}</div>
                            <div class="song-artist">${this.escapeHTML(song.artist)}</div>
                        </div>
                        <div class="song-options">
                            <i class="fas fa-ellipsis-h"></i>
                        </div>
                    </div>
                `;
            })
            .join("");

        this.playlist.innerHTML = playlistHTML;
    },

    escapeHTML(html) {
        if (typeof html !== "string") return "";
        const tempDiv = document.createElement("div");
        tempDiv.textContent = html;
        return tempDiv.innerHTML;
    },
};

// Initialize the music player when DOM is loaded
document.addEventListener("DOMContentLoaded", function () {
    musicPlayer.initialize();
});
