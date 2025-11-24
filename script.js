// Map computer keys → note names (class name / sound name)
const keyboardMap = {
    // examples, you can change/extend these

    // white keys without Shift
    1: "C2",
    2: "D2",
    3: "E2",
    4: "F2",
    5: "G2",
    6: "A2",
    7: "B2",
    8: "C3",
    9: "D3",
    0: "E3",
    q: "F3",
    w: "G3",
    e: "A3",
    r: "B3",
    t: "C4",
    y: "D4",
    u: "E4",
    i: "F4",
    o: "G4",
    p: "A4",
    a: "B4",
    s: "C5",
    d: "D5",
    f: "E5",
    g: "F5",
    h: "G5",
    j: "A5",
    k: "B5",
    l: "C6",
    z: "D6",
    x: "E6",
    c: "F6",
    v: "G6",
    b: "A6",
    n: "B6",
    m: "C7",

    //Black keys
    "shift+!": "C2#",
    "shift+@": "D2#",
    "shift+$": "F2#",
    "shift+%": "G2#",
    "shift+^": "A2#",
    "shift+*": "C3#",
    "shift+(": "D3#",
    "shift+q": "F3#",
    "shift+w": "G3#",
    "shift+e": "A3#",
    "shift+t": "C4#",
    "shift+y": "D4#",
    "shift+i": "F4#",
    "shift+o": "G4#",
    "shift+p": "A4#",
    "shift+s": "C5#",
    "shift+d": "D5#",
    "shift+g": "F5#",
    "shift+h": "G5#",
    "shift+j": "A5#",
    "shift+l": "C6#",
    "shift+z": "D6#",
    "shift+c": "F6#",
    "shift+v": "G6#",
    "shift+b": "A6#",

    // Extra 
    "!": "C2#",
    "@": "D2#",
    "$": "F2#",
    "%": "G2#",
    "^": "A2#",
    "*": "C3#",
    "(": "D3#",
    "Q": "F3#",
    "W": "G3#",
    "E": "A3#",
    "T": "C4#",
    "Y": "D4#",
    "I": "F4#",
    "O": "G4#",
    "P": "A4#",
    "S": "C5#",
    "D": "D5#",
    "G": "F5#",
    "H": "G5#",
    "J": "A5#",
    "L": "C6#",
    "Z": "D6#",
    "C": "F6#",
    "V": "G6#",
    "B": "A6#",

};

const activeKeyLabel = document.querySelector(".activeKey h1");
const allKeys = Array.from(document.querySelectorAll(".bigkey, .smallkey"));

// Create overlapping audio for every hit and handle "#"
function playSound(noteName) {
    const fileName = encodeURIComponent(noteName); // C2# → C2%23
    const audio = new Audio(`./Sounds/${fileName}.wav`);
    audio.currentTime = 0;
    audio.play();
}

function setActiveKey(noteName) {
    activeKeyLabel.textContent = noteName || "";
}

function findKeyElement(noteName) {
    return allKeys.find((el) => el.classList.contains(noteName));
}

// Mouse click on key
document.addEventListener("click", (e) => {
    const key = e.target.closest(".bigkey, .smallkey");
    if (!key) return;

    const noteName = Array.from(key.classList).find(
        (cls) => cls !== "bigkey" && cls !== "smallkey"
    );

    if (!noteName) return;

    playSound(noteName);
    setActiveKey(noteName);

    // visual
    key.classList.add("pressed");
    setTimeout(() => key.classList.remove("pressed"), 120);
});

//keyboard key + Shift into a string
function getKeyboardToken(e) {
    const k = e.key.toLowerCase();

    // ignore modifier-only presses
    if (k === "shift" || k === "control" || k === "alt" || k === "meta") {
        return null;
    }

    if (e.shiftKey) {
        return `shift+${k}`;
    }

    return k;
}

// Keyboard key down
document.body.addEventListener("keydown", (e) => {
    const token = getKeyboardToken(e);
    if (!token) return;

    const noteName = keyboardMap[token];
    if (!noteName) return;

    const keyElement = findKeyElement(noteName);
    if (!keyElement || keyElement.classList.contains("pressed")) return;

    keyElement.classList.add("pressed");
    playSound(noteName);
    setActiveKey(noteName);
});

// Keyboard key up
document.body.addEventListener("keyup", (e) => {
    const token = getKeyboardToken(e);
    if (!token) return;

    const noteName = keyboardMap[token];
    if (!noteName) return;

    const keyElement = findKeyElement(noteName);
    if (!keyElement) return;

    keyElement.classList.remove("pressed");
});



// ===============================
// SONG PLAYER
// ===============================

let songIsPlaying = false;
let songStopRequested = false;

// Highlight key on screen
function pressKeyVisual(note) {
    const el = findKeyElement(note);
    if (!el) return;
    el.classList.add("pressed");
}

// Remove visual highlight
function releaseKeyVisual(note) {
    const el = findKeyElement(note);
    if (!el) return;
    el.classList.remove("pressed");
}

// chord contents like "upe" or "E4A4A3"
function tokenizeChordInner(inner) {
    const result = [];
    let i = 0;

    while (i < inner.length) {
        const ch = inner[i];

        // ignore whitespace
        if (/\s/.test(ch)) {
            i++;
            continue;
        }

        // Direct note inside chord (E4, C5#, etc)
        if (/[A-G]/.test(ch)) {
            const m = inner.slice(i).match(/^([A-G][0-9]#?)/);
            if (m) {
                result.push(m[1]);
                i += m[1].length;
                continue;
            }
        }

        // single character (u, p, e, 4, etc)
        result.push(ch);
        i++;
    }

    return result;
}

// Parse one into note names (e.g. "u", "[eup]", "E4", "[E4A4A3]")
function parseToken(token) {
    token = token.trim();
    if (!token) return [];

    // Chord inside [...]
    if (token.startsWith("[") && token.endsWith("]")) {
        const inner = token.slice(1, -1);
        const parts = tokenizeChordInner(inner);
        const notes = [];

        parts.forEach(part => {
            // Direct piano note like E4, C5#
            if (/^[A-G][0-9]#?$/.test(part)) {
                notes.push(part);
            } else {
                // Keyboard token like "u", "p", "4" etc
                const mapped = keyboardMap[part];
                if (mapped) notes.push(mapped);
            }
        });

        return notes;
    }

    // Direct piano note outside chord
    if (/^[A-G][0-9]#?$/.test(token)) {
        return [token];
    }

    // Keyboard token outside chord
    const mapped = keyboardMap[token];
    if (mapped) return [mapped];

    return [];
}

// Single step: play token and hold for "delay" ms
async function playStep(token, delay) {
    const notes = parseToken(token);

    if (notes.length === 0) {
        // just wait the delay if token produced nothing
        await new Promise(r => setTimeout(r, delay));
        return;
    }

    // Press + play all notes in this token
    notes.forEach(n => {
        pressKeyVisual(n);
        playSound(n);
        setActiveKey(n);
    });

    // Hold for the delay duration
    await new Promise(r => setTimeout(r, delay));

    // Release
    notes.forEach(n => releaseKeyVisual(n));
}

// Tokenize entire song text and keep separator info
// sep = null      → no separator (immediate, 180 ms)
// sep = "space"   → separated by space / newline (350 ms)
// sep = "pipe"    → separated by "|" (980 ms)
function tokenizeSongWithSeparators(text) {
    const tokens = [];
    let sep = null; // separator before next token
    let i = 0;
    const len = text.length;

    while (i < len) {
        const ch = text[i];

        // Any whitespace counts as "space" separator (space, newline, tab)
        if (/\s/.test(ch)) {
            if (sep !== "space") sep = "space";
            i++;
            continue;
        }

        // "|" separator
        if (ch === "|") {
            sep = "pipe";
            i++;
            continue;
        }

        // Chord "[ ... ]"
        if (ch === "[") {
            const end = text.indexOf("]", i + 1);
            const block = end === -1 ? text.slice(i) : text.slice(i, end + 1);

            tokens.push({ token: block, sep });
            sep = null;

            if (end === -1) break;
            i = end + 1;
            continue;
        }

        // Direct note like E4 or E4#
        if (/[A-G]/.test(ch)) {
            const m = text.slice(i).match(/^([A-G][0-9]#?)/);
            if (m) {
                tokens.push({ token: m[1], sep });
                sep = null;
                i += m[1].length;
                continue;
            }
        }

        //single non-whitespace, non-pipe character
        if (!/\s/.test(ch) && ch !== "|") {
            tokens.push({ token: ch, sep });
            sep = null;
        }

        i++;
    }

    return tokens;
}

// Main song player
// - notes with NO separator between → 180 ms between starts
// - notes separated by space / newline → 350 ms
// - notes separated by "|" → 980 ms
async function playSong(songText) {
    if (songIsPlaying) return;

    songIsPlaying = true;
    songStopRequested = false;

    const tokens = tokenizeSongWithSeparators(songText.trim());
    if (tokens.length === 0) {
        songIsPlaying = false;
        return;
    }

    for (let i = 0; i < tokens.length; i++) {
        if (songStopRequested) break;

        // Decide delay until NEXT note based on separator before next
        let delayToNext;

        if (i + 1 < tokens.length) {
            const nextSep = tokens[i + 1].sep;
            if (nextSep === "space") {
                delayToNext = 350; // space
            } else if (nextSep === "pipe") {
                delayToNext = 980; // "|"
            } else {
                delayToNext = 180; // no separator
            }
        } else {
            // Last note, just give it some tail
            delayToNext = 350;
        }

        await playStep(tokens[i].token, delayToNext);
    }

    songIsPlaying = false;
}

// Stop playback
function stopSong() {
    songStopRequested = true;

    // Unpress all keys instantly
    allKeys.forEach(k => k.classList.remove("pressed"));
}


// Song input
const playBtn = document.getElementById("playSongBtn");
const stopBtn = document.getElementById("stopSongBtn");
const songInput = document.getElementById("songInput");

if (playBtn && songInput) {
    playBtn.addEventListener("click", () => {
        const text = songInput.value.trim();
        if (!text) return;
        playSong(text);
    });
}

if (stopBtn) {
    stopBtn.addEventListener("click", () => {
        stopSong();
    });
}
