// ==========================================
// EMOTITUNE JAVASCRIPT
// ==========================================

const API_URL = "http://127.0.0.1:8000/predict";

const moodText = document.getElementById("moodText");
const characterCount = document.getElementById("characterCount");
const analyzeBtn = document.getElementById("analyzeBtn");
const buttonText = document.getElementById("buttonText");

const messageBox = document.getElementById("messageBox");
const songsGrid = document.getElementById("songsGrid");
const emptyState = document.getElementById("emptyState");

const resultsTitle = document.getElementById("resultsTitle");
const resultsSubtitle = document.getElementById("resultsSubtitle");
const resultCount = document.getElementById("resultCount");


// Text used when an emotion emoji is selected.
const emotionTexts = {
    joy: "I feel happy, joyful, cheerful and excited today.",
    sadness: "I feel sad, lonely and down today.",
    love: "I feel love, affection and warmth towards someone.",
    anger: "I feel angry, frustrated and irritated today.",
    fear: "I feel worried, nervous and afraid.",
    surprise: "I feel surprised, amazed and astonished today.",
    neutral: "neutral"
};


// ==========================================
// CHARACTER COUNTER
// ==========================================

moodText.addEventListener("input", () => {
    characterCount.textContent =
        `${moodText.value.length} / 12000`;

    // Typing new text clears the selected emoji.
    document.querySelectorAll(".emotion-card").forEach(card => {
        card.classList.remove("selected");
        card.setAttribute("aria-pressed", "false");
    });
});


// ==========================================
// QUICK TEXT EXAMPLES
// ==========================================

document.querySelectorAll(".prompt-chip").forEach(button => {
    button.addEventListener("click", () => {
        moodText.value = button.dataset.text;

        characterCount.textContent =
            `${moodText.value.length} / 12000`;

        document.querySelectorAll(".emotion-card").forEach(card => {
            card.classList.remove("selected");
            card.setAttribute("aria-pressed", "false");
        });

        moodText.focus();
    });
});


// ==========================================
// DIRECT EMOTION SELECTION
// ==========================================

document.querySelectorAll(".emotion-card").forEach(button => {
    button.addEventListener("click", async () => {
        const emotion = button.dataset.emotion;
        const text = emotionTexts[emotion];

        if (!text) return;

        document.querySelectorAll(".emotion-card").forEach(card => {
            const selected = card === button;

            card.classList.toggle("selected", selected);
            card.setAttribute("aria-pressed", String(selected));
        });

        moodText.value = text;

        characterCount.textContent =
            `${text.length} / 12000`;

        await getRecommendations(text);
    });
});


// ==========================================
// MESSAGE FUNCTIONS
// ==========================================

function showMessage(message, isError = false) {
    messageBox.textContent = message;
    messageBox.classList.remove("hidden", "error");

    if (isError) {
        messageBox.classList.add("error");
    }
}

function clearMessage() {
    messageBox.textContent = "";
    messageBox.classList.add("hidden");
    messageBox.classList.remove("error");
}


// ==========================================
// LOADING STATE
// ==========================================

function setLoading(isLoading) {
    analyzeBtn.disabled = isLoading;

    buttonText.textContent = isLoading
        ? "Finding your music..."
        : "Find my music";

    document.querySelectorAll(".emotion-card").forEach(button => {
        button.disabled = isLoading;
    });
}


// ==========================================
// TEXT SUBMISSION
// ==========================================

analyzeBtn.addEventListener("click", async () => {
    const text = moodText.value.trim();

    if (!text) {
        showMessage(
            "Please describe your feelings or choose an emoji.",
            true
        );

        moodText.focus();
        return;
    }

    if (text.length > 12000) {
        showMessage(
            "Your text must contain 12000 characters or fewer.",
            true
        );
        return;
    }

    await getRecommendations(text);
});

moodText.addEventListener("keydown", event => {
    if (event.ctrlKey && event.key === "Enter") {
        analyzeBtn.click();
    }
});


// ==========================================
// FASTAPI REQUEST
// ==========================================

async function getRecommendations(text) {
    clearMessage();
    setLoading(true);

    songsGrid.replaceChildren();
    resultCount.classList.add("hidden");

    emptyState.classList.remove("hidden");

    emptyState.querySelector("h3").textContent =
        "Finding your soundtrack...";

    emptyState.querySelector("p").textContent =
        "Our AI is analysing your feelings and selecting songs.";

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                text: text
            })
        });

        if (!response.ok) {
            let detail = `HTTP ${response.status}`;

            try {
                const errorData = await response.json();

                if (errorData.detail) {
                    detail = Array.isArray(errorData.detail)
                        ? errorData.detail.map(item => item.msg).join(", ")
                        : String(errorData.detail);
                }
            } catch {
                // Use HTTP status if the response is not JSON.
            }

            throw new Error(detail);
        }

        const data = await response.json();

        if (!Array.isArray(data.songs)) {
            throw new Error("The API returned an invalid songs list.");
        }

        displaySongs(data);

    } catch (error) {
        console.error("Recommendation error:", error);

        emptyState.classList.remove("hidden");

        emptyState.querySelector("h3").textContent =
            "We couldn't find your music";

        emptyState.querySelector("p").textContent =
            "Check that your FastAPI server is running.";

        showMessage(
            "Unable to connect to FastAPI. Start your server at " +
            "http://127.0.0.1:8000 and try again. " +
            error.message,
            true
        );

    } finally {
        setLoading(false);
    }
}


// ==========================================
// DISPLAY RECOMMENDATIONS
// ==========================================

function displaySongs(data) {
    const songs = data.songs;
    const emotion = data.predicted_emotion || "Unknown";

    songsGrid.replaceChildren();

    resultsTitle.textContent =
        `${capitalize(emotion)} mood`;

    resultsSubtitle.textContent =
        "Select an oval song card to load its Spotify player on the right.";

    resultCount.textContent =
        `${songs.length} ${songs.length === 1 ? "song" : "songs"}`;

    resultCount.classList.remove("hidden");

    if (songs.length === 0) {
        emptyState.classList.remove("hidden");

        emptyState.querySelector("h3").textContent =
            "No songs found for this mood";

        emptyState.querySelector("p").textContent =
            "Try different text or another emotion.";

        return;
    }

    emptyState.classList.add("hidden");

    // Create the two-column dashboard.
    const dashboard = document.createElement("div");
    dashboard.className = "music-dashboard";

    // LEFT PANEL
    const recommendedPanel = document.createElement("section");
    recommendedPanel.className = "recommended-panel";

    const heading = document.createElement("h3");
    heading.textContent = "♫ Recommended Songs";

    const subtitle = document.createElement("p");
    subtitle.className = "panel-subtitle";
    subtitle.textContent =
        `Songs matching your ${String(emotion).toLowerCase()} mood`;

    const songList = document.createElement("div");
    songList.className = "songs-grid";

    recommendedPanel.append(heading, subtitle, songList);

    // RIGHT PANEL
    const playerPanel = document.createElement("aside");
    playerPanel.className = "player-panel";

    const playerHeading = document.createElement("div");
    playerHeading.className = "player-heading";

    const playerTitle = document.createElement("h3");
    playerTitle.textContent = "♫ Now Playing";

    const spotifyBadge = document.createElement("div");
    spotifyBadge.className = "spotify-badge";

    const spotifyIcon = document.createElement("span");
    spotifyIcon.className = "spotify-symbol";
    spotifyIcon.textContent = "●";

    const spotifyText = document.createElement("span");
    spotifyText.textContent = "Spotify Player";

    spotifyBadge.append(spotifyIcon, spotifyText);
    playerHeading.append(playerTitle, spotifyBadge);

    const playerContent = document.createElement("div");
    playerContent.className = "player-content";

    const playerEmpty = document.createElement("div");
    playerEmpty.className = "player-empty";

    const emptyNote = document.createElement("div");
    emptyNote.className = "empty-note";
    emptyNote.textContent = "♫";

    const emptyHeading = document.createElement("h4");
    emptyHeading.textContent = "Your music awaits";

    const emptyDescription = document.createElement("p");
    emptyDescription.textContent =
        "Select a song on the left to play it here.";

    playerEmpty.append(emptyNote, emptyHeading, emptyDescription);
    playerContent.appendChild(playerEmpty);

    playerPanel.append(playerHeading, playerContent);
    dashboard.append(recommendedPanel, playerPanel);
    songsGrid.appendChild(dashboard);

    // Create the song cards.
    const fragment = document.createDocumentFragment();

    songs.forEach(song => {
        fragment.appendChild(createSongCard(song, playerContent));
    });

    songList.appendChild(fragment);

    // Automatically load the first song with a valid Spotify ID.
    const firstPlayableCard = Array.from(songList.children).find(
        card => card.dataset.playable === "true"
    );

    if (firstPlayableCard) {
        firstPlayableCard.click();
    } else {
        playerEmpty.querySelector("p").textContent =
            "No valid Spotify track IDs are available for these songs.";
    }

    document.getElementById("recommendations").scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


// ==========================================
// CREATE OVAL SONG CARD
// ==========================================

function createSongCard(song, playerContent) {
    const card = document.createElement("article");

    card.className = "song-card";
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-pressed", "false");

    const titleText = song.title || "Unknown title";

    card.setAttribute("aria-label", `Select ${titleText}`);

    const trackId = String(song.spotify_id || "").trim();

    const playable = /^[A-Za-z0-9]{22}$/.test(trackId);

    card.dataset.playable = String(playable);

    // Album cover
    const cover = document.createElement("div");
    cover.className = "song-cover";

    if (isValidHttpUrl(song.image)) {
        const image = document.createElement("img");

        image.src = song.image;
        image.alt = `${titleText} album cover`;
        image.loading = "lazy";

        image.addEventListener("error", () => {
            showCoverPlaceholder(cover);
        }, { once: true });

        cover.appendChild(image);
    } else {
        showCoverPlaceholder(cover);
    }

    // Song information
    const info = document.createElement("div");
    info.className = "song-info";

    const title = document.createElement("h4");
    title.className = "song-title";
    title.textContent = titleText;

    const artist = document.createElement("p");
    artist.className = "song-artist";
    artist.textContent = song.subtitle || "Unknown artist";

    const metadata = document.createElement("div");
    metadata.className = "song-meta";

    const emotionTag = document.createElement("span");
    emotionTag.className = "song-tag";
    emotionTag.textContent = song.song_type || "Music";

    metadata.appendChild(emotionTag);

    if (song.language) {
        const languageTag = document.createElement("span");
        languageTag.className = "song-tag";
        languageTag.textContent = song.language;
        metadata.appendChild(languageTag);
    }

    info.append(title, artist, metadata);

    // Play/select button
    const playButton = document.createElement("button");
    playButton.type = "button";
    playButton.className = "song-play-button";
    playButton.textContent = "▶";
    playButton.setAttribute("aria-label", `Select ${titleText}`);

    if (!playable) {
        playButton.title = "Spotify track ID unavailable";
    }

    card.append(cover, info, playButton);

    function selectThisSong() {
        if (!playable) {
            showMessage(
                `A valid Spotify track ID is unavailable for "${titleText}".`,
                true
            );
            return;
        }

        clearMessage();
        selectSong(song, card, playerContent);
    }

    card.addEventListener("click", selectThisSong);

    card.addEventListener("keydown", event => {
        if (
            event.target === card &&
            (event.key === "Enter" || event.key === " ")
        ) {
            event.preventDefault();
            selectThisSong();
        }
    });

    return card;
}


// ==========================================
// ALBUM COVER FALLBACK
// ==========================================

function showCoverPlaceholder(container) {
    container.replaceChildren();

    const placeholder = document.createElement("div");
    placeholder.className = "song-cover-placeholder";
    placeholder.textContent = "♫";

    container.appendChild(placeholder);
}


// ==========================================
// SELECT SONG AND LOAD SPOTIFY PLAYER
// ==========================================

function selectSong(song, selectedCard, playerContent) {
    const trackId = String(song.spotify_id || "").trim();

    if (!/^[A-Za-z0-9]{22}$/.test(trackId)) {
        showMessage("This song does not have a valid Spotify track ID.", true);
        return;
    }

    document.querySelectorAll(".song-card").forEach(card => {
        const selected = card === selectedCard;

        card.classList.toggle("selected", selected);
        card.setAttribute("aria-pressed", String(selected));
    });

    playerContent.replaceChildren();

    // Selected song information
    const trackInfo = document.createElement("div");
    trackInfo.className = "player-track-info";

    const cover = document.createElement("img");
    cover.className = "player-cover";
    cover.alt = song.title || "Album artwork";

    if (isValidHttpUrl(song.image)) {
        cover.src = song.image;

        cover.addEventListener("error", () => {
            cover.removeAttribute("src");
            cover.alt = "Album artwork unavailable";
        }, { once: true });
    } else {
        cover.alt = "Album artwork unavailable";
    }

    const text = document.createElement("div");
    text.className = "player-track-text";

    const title = document.createElement("h4");
    title.textContent = song.title || "Unknown title";

    const artist = document.createElement("p");
    artist.textContent = song.subtitle || "Unknown artist";

    text.append(title, artist);
    trackInfo.append(cover, text);

    // Embedded Spotify player
    const iframe = document.createElement("iframe");

    iframe.className = "shared-spotify-frame";
    iframe.title = `Spotify player for ${song.title || "song"}`;

    iframe.src =
        `https://open.spotify.com/embed/track/${trackId}?theme=0`;

    iframe.allow =
        "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";

    iframe.setAttribute("allowfullscreen", "");
    iframe.setAttribute("frameborder", "0");
    iframe.loading = "eager";

    // Open the full track on Spotify if desired.
    const spotifyLink = document.createElement("a");

    spotifyLink.className = "spotify-link";
    spotifyLink.href = `https://open.spotify.com/track/${trackId}`;
    spotifyLink.target = "_blank";
    spotifyLink.rel = "noopener noreferrer";
    spotifyLink.textContent = "Open in Spotify ↗";

    playerContent.append(trackInfo, iframe, spotifyLink);
}


// ==========================================
// HELPERS
// ==========================================

function isValidHttpUrl(value) {
    if (typeof value !== "string" || !value.trim()) {
        return false;
    }

    try {
        const url = new URL(value);

        return url.protocol === "https:" ||
               url.protocol === "http:";
    } catch {
        return false;
    }
}

function capitalize(value) {
    const text = String(value || "");

    return text
        ? text.charAt(0).toUpperCase() + text.slice(1)
        : "Unknown";
}