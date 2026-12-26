const TARGET = new Date("2027-03-08T00:00:00+05:30").getTime();
const VENUE =
  "Ira by Orchid Hotel Bhavnagar, Opp. Victoria Park Rd, ISCON Mega City, Vidhyanagar, Bhavnagar, Gujarat 364002, India";

const hero = document.getElementById("hero");
const shivaHand = document.getElementById("shivaHand");
const parvatiHand = document.getElementById("parvatiHand");
const claspedHands = document.getElementById("claspedHands");
const heroCouple = document.getElementById("heroCouple");
const heroMountains = document.getElementById("heroMountains");
const scrollHint = document.getElementById("scrollHint");
const dustCanvas = document.getElementById("dustCanvas");
const toast = document.getElementById("toast");

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function heroProgress() {
  if (!hero) return 1;
  const total = hero.offsetHeight - window.innerHeight;
  if (total <= 0) return 1;
  return clamp(-hero.getBoundingClientRect().top / total, 0, 1);
}

function updateHero() {
  const p = reduceMotion ? 1 : heroProgress();
  const clasp = clamp((p - 0.62) / 0.28, 0, 1);
  const open = 1 - clasp;

  const shivaX = lerp(-8, 18, p);
  const parvatiX = lerp(10, -16, p);
  const shivaY = lerp(6, 0, p);
  const parvatiY = lerp(-2, 4, p);

  shivaHand.style.transform = `translate3d(${shivaX}%, ${shivaY}%, 0)`;
  parvatiHand.style.transform = `translate3d(${parvatiX}%, ${parvatiY}%, 0)`;
  shivaHand.style.opacity = String(open);
  parvatiHand.style.opacity = String(open);
  claspedHands.style.opacity = String(clasp);
  claspedHands.style.transform = `translate3d(0, ${lerp(10, 0, clasp)}%, 0) scale(${lerp(0.96, 1, clasp)})`;

  const coupleReveal = clamp((p - 0.28) / 0.5, 0, 1);
  heroCouple.style.opacity = String(lerp(0.46, 1, coupleReveal));
  heroCouple.style.transform = `translateY(${lerp(22, 0, coupleReveal)}px)`;

  heroMountains.style.transform = `translate3d(0, ${lerp(0, -36, p)}px, 0) scale(${lerp(1.04, 1.12, p)})`;
  scrollHint.style.opacity = String(clamp(1 - p * 2.2, 0, 1));
}

function pad(n) {
  return String(n).padStart(2, "0");
}

function updateCountdown() {
  const diff = Math.max(0, TARGET - Date.now());
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);

  document.getElementById("countDays").textContent = pad(days);
  document.getElementById("countHours").textContent = pad(hours);
  document.getElementById("countMinutes").textContent = pad(minutes);
  document.getElementById("countSeconds").textContent = pad(seconds);
}

function downloadAppleCalendar() {
  const stamp = new Date()
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z");
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Nishika and Aditya Wedding//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    "UID:nishika-aditya-wedding-2027@invitation",
    `DTSTAMP:${stamp}`,
    "DTSTART;VALUE=DATE:20270308",
    "DTEND;VALUE=DATE:20270310",
    "SUMMARY:Wedding of Nishika & Aditya",
    `LOCATION:${VENUE.replace(/,/g, "\\,")}`,
    "DESCRIPTION:Haldi & Sangeet on Monday\\, March 8\\, 2027. Wedding Day on Tuesday\\, March 9\\, 2027.",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "nishika-aditya-wedding.ics";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function showToast(message) {
  toast.textContent = message;
  toast.hidden = false;
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => {
    toast.hidden = true;
  }, 2200);
}

async function shareInvite() {
  const shareData = {
    title: "Wedding of Nishika & Aditya",
    text: "You are invited to the wedding of Nishika & Aditya, March 8–9, 2027.",
    url: window.location.href,
  };

  if (navigator.share) {
    try {
      await navigator.share(shareData);
      return;
    } catch (error) {
      if (error && error.name === "AbortError") return;
    }
  }

  try {
    await navigator.clipboard.writeText(window.location.href);
    showToast("Link copied");
  } catch {
    showToast("Copy the link from the address bar");
  }
}

function setupDust() {
  if (!dustCanvas || reduceMotion) return;
  const ctx = dustCanvas.getContext("2d");
  const particles = [];
  let width = 0;
  let height = 0;
  let raf = 0;

  function resize() {
    const rect = dustCanvas.getBoundingClientRect();
    width = Math.max(1, Math.floor(rect.width));
    height = Math.max(1, Math.floor(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    dustCanvas.width = width * dpr;
    dustCanvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawn(count) {
    for (let i = 0; i < count; i += 1) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.8 + 0.4,
        vy: Math.random() * 0.28 + 0.08,
        vx: (Math.random() - 0.5) * 0.22,
        a: Math.random() * 0.45 + 0.15,
        petal: Math.random() > 0.72,
      });
    }
  }

  function tick() {
    ctx.clearRect(0, 0, width, height);
    particles.forEach((p) => {
      p.y += p.vy;
      p.x += p.vx + Math.sin(p.y * 0.02) * 0.15;
      if (p.y > height + 8) {
        p.y = -8;
        p.x = Math.random() * width;
      }
      ctx.globalAlpha = p.a;
      if (p.petal) {
        ctx.fillStyle = "#c9847a";
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.r * 1.8, p.r, p.x * 0.01, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = "#d4b06a";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    ctx.globalAlpha = 1;
    raf = window.requestAnimationFrame(tick);
  }

  resize();
  spawn(42);
  tick();
  window.addEventListener("resize", resize);
  window.addEventListener("beforeunload", () => window.cancelAnimationFrame(raf));
}

const palaceZoom = document.getElementById("palaceZoom");
const palaceZoomPhoto = document.getElementById("palaceZoomPhoto");
const palaceZoomSticky = document.getElementById("palaceZoomSticky");
const palaceLanternLeft = document.getElementById("palaceLanternLeft");
const palaceLanternRight = document.getElementById("palaceLanternRight");
const PALACE_ZOOM_MS = 1800;
let palaceZoomFrame = 0;
let palaceZoomHideTimer = 0;
let palaceZooming = false;

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function setPalaceZoomProgress(progress) {
  if (!palaceZoomPhoto) return;
  const p = clamp(progress, 0, 1);
  const scale = lerp(1.02, 2.55, p);
  palaceZoomPhoto.style.transform = `scale(${scale}) translateZ(0)`;
  if (palaceLanternLeft) {
    palaceLanternLeft.style.transform = `translate3d(${lerp(0, -18, p)}px, ${lerp(0, 36, p)}px, 0) scale(${lerp(1, 1.25, p)})`;
  }
  if (palaceLanternRight) {
    palaceLanternRight.style.transform = `translate3d(${lerp(0, 18, p)}px, ${lerp(0, 28, p)}px, 0) scale(${lerp(1, 1.22, p)})`;
  }
  if (palaceZoom) {
    palaceZoom.style.opacity = String(1 - clamp((p - 0.78) / 0.22, 0, 1));
  }
}

function resetPalaceZoom() {
  palaceZooming = false;
  if (palaceZoomFrame) {
    window.cancelAnimationFrame(palaceZoomFrame);
    palaceZoomFrame = 0;
  }
  if (palaceZoomHideTimer) {
    window.clearTimeout(palaceZoomHideTimer);
    palaceZoomHideTimer = 0;
  }
  if (!palaceZoom) return;
  palaceZoom.hidden = true;
  palaceZoom.classList.remove("is-complete");
  palaceZoom.setAttribute("aria-hidden", "true");
  palaceZoom.style.opacity = "1";
  document.body.classList.remove("is-zooming");
  setPalaceZoomProgress(0);
}

function finishPalaceZoom(onComplete) {
  palaceZooming = false;
  palaceZoomFrame = 0;
  if (palaceZoom) {
    palaceZoom.classList.add("is-complete");
    palaceZoomHideTimer = window.setTimeout(() => {
      palaceZoomHideTimer = 0;
      if (!palaceZoom) return;
      palaceZoom.hidden = true;
      palaceZoom.setAttribute("aria-hidden", "true");
      palaceZoom.style.opacity = "1";
      document.body.classList.remove("is-zooming");
      jumpToTop();
      updateHero();
      if (typeof onComplete === "function") onComplete();
    }, reduceMotion ? 0 : 280);
    return;
  }
  document.body.classList.remove("is-zooming");
  if (typeof onComplete === "function") onComplete();
}

function runPalaceZoomThrough(onComplete) {
  if (!palaceZoom || !palaceZoomPhoto) {
    if (typeof onComplete === "function") onComplete();
    return;
  }
  palaceZooming = true;
  palaceZoom.hidden = false;
  palaceZoom.classList.remove("is-complete");
  palaceZoom.style.opacity = "1";
  palaceZoom.setAttribute("aria-hidden", "false");
  document.body.classList.add("is-zooming");
  setPalaceZoomProgress(0);

  if (reduceMotion) {
    setPalaceZoomProgress(1);
    finishPalaceZoom(onComplete);
    return;
  }

  const started = performance.now();
  function frame(now) {
    const raw = clamp((now - started) / PALACE_ZOOM_MS, 0, 1);
    setPalaceZoomProgress(easeInOutCubic(raw));
    if (raw < 1) {
      palaceZoomFrame = window.requestAnimationFrame(frame);
      return;
    }
    finishPalaceZoom(onComplete);
  }
  palaceZoomFrame = window.requestAnimationFrame(frame);
}

function updateParallax() {
  if (reduceMotion) return;
  document.querySelectorAll("[data-parallax]").forEach((layer) => {
    const rect = layer.getBoundingClientRect();
    const mid = rect.top + rect.height / 2;
    const offset = (mid - window.innerHeight / 2) / window.innerHeight;
    const y = clamp(offset * -22, -18, 18);
    if (layer.classList.contains("event-art")) {
      const img = layer.querySelector("img");
      if (img) img.style.setProperty("--parallax-y", `${y}px`);
    } else {
      layer.style.transform = `translate3d(0, ${y}px, 0)`;
    }
  });
}

let ticking = false;
function onScroll() {
  if (ticking) return;
  ticking = true;
  window.requestAnimationFrame(() => {
    updateHero();
    updateParallax();
    ticking = false;
  });
}

const azeemIntro = document.getElementById("azeemIntro");
const jashnSong = document.getElementById("jashnSong");
const musicToggle = document.getElementById("musicToggle");
const royalEntrance = document.getElementById("royalEntrance");
const openInvitation = document.getElementById("openInvitation");
let isMuted = false;
let invitationOpened = false;
let handsRevealed = false;
let audioUnlocked = false;
let usingWebAudio = false;
let htmlJashnUnlocked = false;
let buffersRequested = false;
let crossfadeTimer = 0;

let audioCtx = null;
let masterGain = null;
let azeemGain = null;
let jashnGain = null;
let azeemBuffer = null;
let jashnBuffer = null;
let azeemSource = null;
let jashnSource = null;

azeemIntro.loop = true;
jashnSong.loop = true;
azeemIntro.muted = false;
jashnSong.muted = true;
azeemIntro.volume = 0.42;
jashnSong.volume = 1;

function setMusicPlaying(playing) {
  musicToggle.classList.toggle("is-playing", playing);
  musicToggle.setAttribute("aria-pressed", playing ? "false" : "true");
  musicToggle.setAttribute("aria-label", playing ? "Mute wedding song" : "Unmute wedding song");
}

function buffersReady() {
  return Boolean(audioCtx && azeemBuffer && jashnBuffer && azeemGain && jashnGain && masterGain);
}

function webAudioAudible() {
  return usingWebAudio && !isMuted && Boolean(azeemSource || jashnSource);
}

function htmlAudioAudible() {
  return !isMuted && ((!azeemIntro.paused && !azeemIntro.muted) || (!jashnSong.paused && !jashnSong.muted));
}

function refreshMusicIcon() {
  setMusicPlaying(webAudioAudible() || htmlAudioAudible());
}

function ensureAudioContext() {
  if (audioCtx) return audioCtx;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  audioCtx = new Ctor();
  masterGain = audioCtx.createGain();
  azeemGain = audioCtx.createGain();
  jashnGain = audioCtx.createGain();
  masterGain.gain.value = isMuted ? 0 : 1;
  azeemGain.gain.value = 0.42;
  jashnGain.gain.value = 0;
  azeemGain.connect(masterGain);
  jashnGain.connect(masterGain);
  masterGain.connect(audioCtx.destination);
  audioCtx.addEventListener("statechange", refreshMusicIcon);
  return audioCtx;
}

function resumeAudioContextSync() {
  const ctx = ensureAudioContext();
  if (ctx && ctx.state !== "running") {
    const resumed = ctx.resume();
    if (resumed && typeof resumed.then === "function") {
      resumed.then(() => refreshMusicIcon()).catch(() => {});
    }
  }
  return ctx;
}

function decodeAudioDataCompat(ctx, arrayBuffer) {
  return new Promise((resolve, reject) => {
    const copy = arrayBuffer.slice(0);
    const maybePromise = ctx.decodeAudioData(copy, resolve, reject);
    if (maybePromise && typeof maybePromise.then === "function") {
      maybePromise.then(resolve).catch(reject);
    }
  });
}

function setGainValue(gainNode, value) {
  if (!gainNode || !audioCtx) return;
  const now = audioCtx.currentTime;
  gainNode.gain.cancelScheduledValues(now);
  gainNode.gain.setValueAtTime(value, now);
}

function stopBufferSource(source) {
  if (!source) return;
  try {
    source.stop();
  } catch {
    /* already stopped */
  }
  try {
    source.disconnect();
  } catch {
    /* already disconnected */
  }
}

function startLoopingSource(buffer, gainNode, offset) {
  const source = audioCtx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  source.connect(gainNode);
  const duration = buffer.duration || 0;
  const safeOffset = duration ? ((offset % duration) + duration) % duration : 0;
  source.start(0, safeOffset);
  return source;
}

function pauseHtmlTracks() {
  azeemIntro.pause();
  jashnSong.pause();
}

function playHtmlTrack(track) {
  try {
    const playing = track.play();
    if (playing && typeof playing.then === "function") {
      playing.then(() => refreshMusicIcon()).catch(() => refreshMusicIcon());
    }
  } catch {
    refreshMusicIcon();
  }
}

function unlockHtmlTracksSync() {
  azeemIntro.muted = false;
  playHtmlTrack(azeemIntro);
  jashnSong.muted = true;
  try {
    const playing = jashnSong.play();
    if (playing && typeof playing.then === "function") {
      playing
        .then(() => {
          htmlJashnUnlocked = true;
        })
        .catch(() => {});
    } else {
      htmlJashnUnlocked = true;
    }
  } catch {
    /* iOS may still unlock on the next gesture */
  }
}

function applyWebAudioMix() {
  if (!buffersReady()) return;
  setGainValue(masterGain, isMuted ? 0 : 1);
  if (handsRevealed) {
    setGainValue(azeemGain, 0);
    setGainValue(jashnGain, 1);
  } else {
    setGainValue(azeemGain, invitationOpened ? 1 : 0.42);
    setGainValue(jashnGain, 0);
  }
}

function startWebAudioPlayback(resetOffsets) {
  if (!buffersReady() || isMuted) return false;
  resumeAudioContextSync();
  const azeemOffset = resetOffsets ? 0 : azeemIntro.currentTime || 0;
  const jashnOffset = resetOffsets ? 0 : jashnSong.currentTime || 0;
  stopBufferSource(azeemSource);
  stopBufferSource(jashnSource);
  azeemSource = startLoopingSource(azeemBuffer, azeemGain, handsRevealed ? 0 : azeemOffset);
  jashnSource = startLoopingSource(jashnBuffer, jashnGain, handsRevealed ? jashnOffset : 0);
  usingWebAudio = true;
  pauseHtmlTracks();
  applyWebAudioMix();
  audioUnlocked = true;
  setMusicPlaying(true);
  return true;
}

function startHtmlFallback(resetOffsets) {
  usingWebAudio = false;
  if (resetOffsets) {
    try {
      azeemIntro.currentTime = 0;
    } catch {
      /* metadata may still be loading */
    }
    try {
      jashnSong.currentTime = 0;
    } catch {
      /* metadata may still be loading */
    }
  }
  if (handsRevealed) {
    azeemIntro.pause();
    jashnSong.muted = false;
    playHtmlTrack(jashnSong);
  } else {
    azeemIntro.muted = false;
    azeemIntro.volume = invitationOpened ? 1 : 0.42;
    unlockHtmlTracksSync();
  }
  audioUnlocked = true;
  setMusicPlaying(true);
}

function startDesiredAudioSync(resetOffsets) {
  if (isMuted) {
    refreshMusicIcon();
    return;
  }
  resumeAudioContextSync();
  if (buffersReady() && startWebAudioPlayback(Boolean(resetOffsets))) return;
  startHtmlFallback(Boolean(resetOffsets));
}

function unlockAudioFromGesture(event) {
  if (event && event.target && event.target.closest && event.target.closest("#musicToggle")) return;
  resumeAudioContextSync();
  if (isMuted) return;
  if (usingWebAudio && azeemSource && jashnSource) {
    applyWebAudioMix();
    setMusicPlaying(true);
    audioUnlocked = true;
    return;
  }
  startDesiredAudioSync(false);
}

async function loadWeddingBuffers() {
  if (buffersRequested) return;
  buffersRequested = true;
  const ctx = ensureAudioContext();
  if (!ctx) return;
  try {
    const [azeemData, jashnData] = await Promise.all([
      fetch("assets/azeem-intro.mp3").then((response) => response.arrayBuffer()),
      fetch("assets/jashn-e-bahara.mp3").then((response) => response.arrayBuffer()),
    ]);
    const [decodedAzeem, decodedJashn] = await Promise.all([
      decodeAudioDataCompat(ctx, azeemData),
      decodeAudioDataCompat(ctx, jashnData),
    ]);
    azeemBuffer = decodedAzeem;
    jashnBuffer = decodedJashn;
    if (audioUnlocked && !isMuted) startWebAudioPlayback(false);
  } catch {
    /* Keep the HTML audio fallback if decoding is unavailable. */
  }
}

function attemptEntranceAudio() {
  if (isMuted || invitationOpened || audioUnlocked) return;
  azeemIntro.muted = false;
  azeemIntro.volume = 0.42;
  const playing = azeemIntro.play();
  if (playing && typeof playing.then === "function") {
    playing
      .then(() => {
        if (!isMuted) setMusicPlaying(true);
      })
      .catch(() => {
        if (!audioUnlocked && !htmlAudioAudible()) setMusicPlaying(false);
      });
  }
}

function crossfadeToJashn() {
  handsRevealed = true;
  if (crossfadeTimer) {
    window.clearTimeout(crossfadeTimer);
    crossfadeTimer = 0;
  }
  if (isMuted) {
    pauseHtmlTracks();
    if (masterGain) setGainValue(masterGain, 0);
    setMusicPlaying(false);
    return;
  }

  if (!usingWebAudio && buffersReady()) startWebAudioPlayback(false);

  if (usingWebAudio && audioCtx && azeemGain && jashnGain) {
    resumeAudioContextSync();
    const now = audioCtx.currentTime;
    azeemGain.gain.cancelScheduledValues(now);
    jashnGain.gain.cancelScheduledValues(now);
    azeemGain.gain.setValueAtTime(azeemGain.gain.value, now);
    jashnGain.gain.setValueAtTime(Math.max(jashnGain.gain.value, 0.0001), now);
    azeemGain.gain.linearRampToValueAtTime(0, now + 0.8);
    jashnGain.gain.linearRampToValueAtTime(1, now + 0.8);
    crossfadeTimer = window.setTimeout(() => {
      crossfadeTimer = 0;
      if (!handsRevealed || isMuted) return;
      setGainValue(azeemGain, 0);
      setGainValue(jashnGain, 1);
    }, 860);
    setMusicPlaying(true);
    return;
  }

  azeemIntro.pause();
  jashnSong.muted = false;
  playHtmlTrack(jashnSong);
}

function resetAudioToEntrance() {
  if (crossfadeTimer) {
    window.clearTimeout(crossfadeTimer);
    crossfadeTimer = 0;
  }
  handsRevealed = false;
  htmlJashnUnlocked = false;
  stopBufferSource(azeemSource);
  stopBufferSource(jashnSource);
  azeemSource = null;
  jashnSource = null;
  usingWebAudio = false;
  jashnSong.pause();
  jashnSong.muted = true;
  try {
    jashnSong.currentTime = 0;
  } catch {
    /* metadata may still be loading */
  }
  try {
    azeemIntro.currentTime = 0;
  } catch {
    /* metadata may still be loading */
  }
  azeemIntro.muted = false;
  azeemIntro.volume = 0.42;
  if (buffersReady()) {
    setGainValue(azeemGain, 0.42);
    setGainValue(jashnGain, 0);
    setGainValue(masterGain, isMuted ? 0 : 1);
  }
}

function muteWeddingSong() {
  isMuted = true;
  if (crossfadeTimer) {
    window.clearTimeout(crossfadeTimer);
    crossfadeTimer = 0;
  }
  if (masterGain) setGainValue(masterGain, 0);
  pauseHtmlTracks();
  setMusicPlaying(false);
}

function unmuteWeddingSong() {
  isMuted = false;
  if (masterGain) setGainValue(masterGain, 1);
  startDesiredAudioSync(false);
}

function openRoyalInvitation() {
  if (invitationOpened) return;
  invitationOpened = true;
  royalEntrance.classList.add("is-open");
  document.body.classList.add("is-zooming");
  unlockAudioFromGesture();
  if (!isMuted && usingWebAudio) applyWebAudioMix();
  else if (!isMuted) azeemIntro.volume = 1;
  runPalaceZoomThrough(() => {
    document.body.classList.remove("is-sealed");
    document.body.classList.remove("is-zooming");
    royalEntrance.hidden = true;
    crossfadeToJashn();
  });
  window.setTimeout(() => {
    royalEntrance.hidden = true;
  }, reduceMotion ? 0 : 720);
}

window.__inviteAudio = {
  getState() {
    return {
      isMuted,
      invitationOpened,
      handsRevealed,
      audioUnlocked,
      usingWebAudio,
      htmlJashnUnlocked,
      buffersReady: buffersReady(),
      contextState: audioCtx ? audioCtx.state : "none",
      masterGain: masterGain ? masterGain.gain.value : null,
      azeemGain: azeemGain ? azeemGain.gain.value : null,
      jashnGain: jashnGain ? jashnGain.gain.value : null,
      azeemPaused: azeemIntro.paused,
      jashnPaused: jashnSong.paused,
      azeemMuted: azeemIntro.muted,
      jashnMuted: jashnSong.muted,
      musicPlaying: musicToggle.classList.contains("is-playing"),
      musicLabel: musicToggle.getAttribute("aria-label"),
    };
  },
};

function jumpToTop() {
  const root = document.documentElement;
  const previous = root.style.scrollBehavior;
  root.style.scrollBehavior = "auto";
  window.scrollTo(0, 0);
  root.scrollTop = 0;
  document.body.scrollTop = 0;
  root.style.scrollBehavior = previous;
}

function restartFromEntrance() {
  invitationOpened = false;
  resetPalaceZoom();
  resetAudioToEntrance();
  document.body.classList.remove("is-sealed");
  document.body.classList.remove("is-zooming");
  jumpToTop();
  royalEntrance.hidden = false;
  royalEntrance.classList.remove("is-open");
  document.body.classList.add("is-sealed");
  updateHero();
  if (!isMuted) startDesiredAudioSync(true);
  else setMusicPlaying(false);
  openInvitation.focus();
}

musicToggle.addEventListener("click", (event) => {
  event.stopPropagation();
  resumeAudioContextSync();
  if (!isMuted && (webAudioAudible() || htmlAudioAudible() || musicToggle.classList.contains("is-playing"))) {
    muteWeddingSong();
    return;
  }
  unmuteWeddingSong();
});

openInvitation.addEventListener("pointerdown", unlockAudioFromGesture);
openInvitation.addEventListener("touchstart", unlockAudioFromGesture, { passive: true });
openInvitation.addEventListener("click", openRoyalInvitation);
openInvitation.focus();

azeemIntro.addEventListener("play", () => {
  if (!usingWebAudio && !handsRevealed && !isMuted) setMusicPlaying(true);
});
jashnSong.addEventListener("play", () => {
  if (!usingWebAudio && !isMuted && !jashnSong.muted) setMusicPlaying(true);
});
azeemIntro.addEventListener("pause", () => {
  if (!usingWebAudio) refreshMusicIcon();
});
jashnSong.addEventListener("pause", () => {
  if (!usingWebAudio) refreshMusicIcon();
});

loadWeddingBuffers();
attemptEntranceAudio();
["pointerdown", "touchstart", "click", "keydown"].forEach((eventName) => {
  window.addEventListener(eventName, unlockAudioFromGesture, { passive: true });
});
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && audioUnlocked && !isMuted) {
    resumeAudioContextSync();
    refreshMusicIcon();
  }
});

document.getElementById("appleCal").addEventListener("click", downloadAppleCalendar);
document.querySelectorAll(".remind-btn").forEach((button) => {
  button.addEventListener("click", downloadAppleCalendar);
});
document.querySelectorAll(".swatch").forEach((button) => {
  button.addEventListener("click", () => {
    const lit = button.getAttribute("aria-pressed") !== "true";
    button.setAttribute("aria-pressed", lit ? "true" : "false");
    button.classList.toggle("is-lit", lit);
  });
});
document.getElementById("replayBtn").addEventListener("click", () => {
  restartFromEntrance();
});
document.getElementById("shareBtn").addEventListener("click", shareInvite);

function setupReveals() {
  const items = [...document.querySelectorAll("[data-reveal]")];
  if (!items.length) return;

  if (reduceMotion || !("IntersectionObserver" in window)) {
    items.forEach((item) => item.classList.add("is-revealed"));
    return;
  }

  const groups = new Map();
  items.forEach((item) => {
    const group = item.closest("[data-reveal-group]") || item.parentElement;
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group).push(item);
  });

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .map((entry) => entry.target)
        .sort((a, b) => items.indexOf(a) - items.indexOf(b));

      const batchIndex = new Map();
      visible.forEach((item) => {
        const group = item.closest("[data-reveal-group]") || item.parentElement;
        const index = batchIndex.get(group) || 0;
        batchIndex.set(group, index + 1);
        item.style.transitionDelay = `${index * 140}ms`;
        item.classList.add("is-revealed");
        observer.unobserve(item);
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px 0px 0px" }
  );

  items.forEach((item) => observer.observe(item));
}

function setupScratchReveal() {
  const canvas = document.getElementById("scratchFoil");
  const sparkleCanvas = document.getElementById("scratchSparkle");
  const windowEl = document.getElementById("scratchWindow");
  const prompt = document.getElementById("scratchPrompt");
  const toggle = document.getElementById("scratchToggle");
  const status = document.getElementById("scratchStatus");
  if (!canvas || !sparkleCanvas || !windowEl || !toggle) return;

  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const sparkleCtx = sparkleCanvas.getContext("2d");
  const particles = [];
  let width = 0;
  let height = 0;
  let drawing = false;
  let revealed = false;
  let hasScratched = false;
  let lastPoint = null;
  let sparkleRaf = 0;
  let measureTimer = 0;

  function sizeCanvas(target) {
    const rect = windowEl.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, Math.round(rect.width));
    height = Math.max(1, Math.round(rect.height));
    target.width = Math.round(width * dpr);
    target.height = Math.round(height * dpr);
    const targetCtx = target.getContext("2d");
    targetCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return targetCtx;
  }

  function paintFoil() {
    sizeCanvas(canvas);
    sizeCanvas(sparkleCanvas);
    ctx.globalCompositeOperation = "source-over";
    const foil = ctx.createLinearGradient(0, 0, width, height);
    foil.addColorStop(0, "#8d6824");
    foil.addColorStop(0.22, "#f3d98b");
    foil.addColorStop(0.48, "#c8963a");
    foil.addColorStop(0.72, "#f7e7b0");
    foil.addColorStop(1, "#a67c2d");
    ctx.fillStyle = foil;
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    ctx.globalAlpha = 0.28;
    ctx.strokeStyle = "#fff4cc";
    ctx.lineWidth = 10;
    for (let x = -height; x < width + height; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + height, height);
      ctx.stroke();
    }
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = "rgba(122, 74, 18, 0.42)";
    ctx.fillStyle = "rgba(122, 24, 34, 0.16)";
    ctx.lineWidth = 1.1;
    const step = 28;
    for (let y = 16; y < height; y += step) {
      for (let x = 16; x < width; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, y - 7);
        ctx.quadraticCurveTo(x + 7, y, x, y + 7);
        ctx.quadraticCurveTo(x - 7, y, x, y - 7);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x, y, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.strokeStyle = "rgba(90, 48, 12, 0.38)";
    ctx.strokeRect(8, 8, width - 16, height - 16);
    ctx.strokeRect(13, 13, width - 26, height - 26);
    ctx.restore();
  }

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * width,
      y: ((event.clientY - rect.top) / rect.height) * height,
    };
  }

  function emitSparkles(x, y, count, festive) {
    if (reduceMotion) return;
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = festive ? Math.random() * 2.4 + 0.8 : Math.random() * 1.2 + 0.3;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (festive ? 0.8 : 0.2),
        life: 1,
        decay: festive ? 0.018 : 0.035,
        r: Math.random() * 1.8 + 0.6,
        petal: festive && Math.random() > 0.55,
      });
    }
    if (!sparkleRaf) sparkleRaf = window.requestAnimationFrame(tickSparkles);
  }

  function tickSparkles() {
    sparkleCtx.clearRect(0, 0, width, height);
    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.03;
      p.life -= p.decay;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      sparkleCtx.globalAlpha = Math.max(0, p.life);
      if (p.petal) {
        sparkleCtx.fillStyle = "#e0b15a";
        sparkleCtx.beginPath();
        sparkleCtx.ellipse(p.x, p.y, p.r * 1.8, p.r, p.x * 0.02, 0, Math.PI * 2);
        sparkleCtx.fill();
      } else {
        sparkleCtx.fillStyle = "#f3d98b";
        sparkleCtx.beginPath();
        sparkleCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        sparkleCtx.fill();
      }
    }
    sparkleCtx.globalAlpha = 1;
    sparkleRaf = particles.length ? window.requestAnimationFrame(tickSparkles) : 0;
  }

  function scratchedRatio() {
    const sample = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let cleared = 0;
    let total = 0;
    for (let i = 3; i < sample.length; i += 32) {
      total += 1;
      if (sample[i] < 40) cleared += 1;
    }
    return total ? cleared / total : 0;
  }

  function setRevealed(next, fromScratch) {
    revealed = next;
    canvas.classList.toggle("is-cleared", revealed);
    canvas.classList.remove("is-dissolving");
    prompt.classList.toggle("is-hidden", revealed);
    toggle.textContent = revealed ? "Scratch again" : "Tap to reveal";
    status.textContent = revealed ? "Nishika and Aditya are revealed." : "Gold foil restored.";
    if (revealed) {
      canvas.style.pointerEvents = "none";
      if (fromScratch) emitSparkles(width / 2, height / 2, 42, true);
    } else {
      canvas.style.pointerEvents = "auto";
      hasScratched = false;
      paintFoil();
    }
  }

  function finishReveal() {
    if (revealed) return;
    revealed = true;
    prompt.classList.add("is-hidden");
    toggle.textContent = "Scratch again";
    status.textContent = "Nishika and Aditya are revealed.";
    emitSparkles(width / 2, height / 2, 48, true);
    if (reduceMotion) {
      canvas.classList.add("is-cleared");
      canvas.style.pointerEvents = "none";
      return;
    }
    canvas.classList.add("is-dissolving");
    window.setTimeout(() => {
      canvas.classList.add("is-cleared");
      canvas.classList.remove("is-dissolving");
      canvas.style.pointerEvents = "none";
    }, 720);
  }

  function scratchAt(point) {
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = Math.max(28, width * 0.12);
    ctx.beginPath();
    if (lastPoint) {
      ctx.moveTo(lastPoint.x, lastPoint.y);
      ctx.lineTo(point.x, point.y);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(point.x, point.y, ctx.lineWidth / 2, 0, Math.PI * 2);
    ctx.fill();
    lastPoint = point;
    hasScratched = true;
    prompt.classList.add("is-hidden");
    emitSparkles(point.x, point.y, 3, false);
    window.clearTimeout(measureTimer);
    measureTimer = window.setTimeout(() => {
      if (!revealed && scratchedRatio() >= 0.52) finishReveal();
    }, 60);
  }

  function startScratch(event) {
    if (revealed) return;
    drawing = true;
    lastPoint = null;
    canvas.setPointerCapture?.(event.pointerId);
    scratchAt(canvasPoint(event));
  }

  function moveScratch(event) {
    if (!drawing || revealed) return;
    event.preventDefault();
    scratchAt(canvasPoint(event));
  }

  function endScratch() {
    drawing = false;
    lastPoint = null;
    window.getSelection()?.removeAllRanges();
    if (!revealed && scratchedRatio() >= 0.52) finishReveal();
  }

  canvas.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    startScratch(event);
  });
  canvas.addEventListener("pointermove", moveScratch);
  canvas.addEventListener("pointerup", endScratch);
  canvas.addEventListener("pointercancel", endScratch);
  canvas.addEventListener("touchstart", (event) => event.preventDefault(), { passive: false });
  canvas.addEventListener("touchmove", (event) => event.preventDefault(), { passive: false });

  toggle.addEventListener("click", () => {
    if (revealed) setRevealed(false, false);
    else finishReveal();
  });

  window.addEventListener("resize", () => {
    if (!revealed) paintFoil();
    else sizeCanvas(sparkleCanvas);
  });

  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(() => {
      if (!revealed && !hasScratched) paintFoil();
    });
    observer.observe(windowEl);
  }

  paintFoil();
}

function setupRoyalCalendar() {
  const board = document.getElementById("calendarBoard");
  const dayEight = document.getElementById("dayEight");
  const dayNine = document.getElementById("dayNine");
  const sealDates = document.getElementById("sealDates");
  const knot = document.getElementById("calendarKnot");
  const knotPath = document.getElementById("calendarKnotPath");
  const cardEight = document.getElementById("haldiSangeetCard");
  const cardNine = document.getElementById("weddingDayCard");
  const sparkleCanvas = document.getElementById("dateSparkle");
  const addCal = document.getElementById("weddingAddCal");
  if (!board || !dayEight || !dayNine || !sealDates || !cardEight || !cardNine) return;

  const particles = [];
  let sparkleRaf = 0;
  let width = 0;
  let height = 0;
  const sparkleCtx = sparkleCanvas ? sparkleCanvas.getContext("2d") : null;

  function placeKnot() {
    const boardRect = board.getBoundingClientRect();
    const a = dayEight.getBoundingClientRect();
    const b = dayNine.getBoundingClientRect();
    const x1 = ((a.left + a.width / 2 - boardRect.left) / boardRect.width) * 100;
    const y1 = ((a.top + a.height / 2 - boardRect.top) / boardRect.height) * 100;
    const x2 = ((b.left + b.width / 2 - boardRect.left) / boardRect.width) * 100;
    const y2 = ((b.top + b.height / 2 - boardRect.top) / boardRect.height) * 100;
    const midX = (x1 + x2) / 2;
    const midY = (y1 + y2) / 2 - 7;
    knot.setAttribute("viewBox", "0 0 100 100");
    knotPath.setAttribute(
      "d",
      `M ${x1} ${y1} C ${midX - 2} ${midY}, ${midX + 2} ${midY}, ${x2} ${y2} M ${midX} ${midY - 1.4} c -2.2 -2.4 -5.2 0.2 -2.4 2.6 c 2.2 1.8 4.6 -0.4 2.4 -2.6`
    );
  }

  function sizeSparkles() {
    if (!sparkleCanvas || !sparkleCtx) return;
    const rect = document.getElementById("royalCalendar").getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, Math.round(rect.width));
    height = Math.max(1, Math.round(rect.height));
    sparkleCanvas.width = Math.round(width * dpr);
    sparkleCanvas.height = Math.round(height * dpr);
    sparkleCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function burst(kind) {
    if (reduceMotion || !sparkleCtx) return;
    sizeSparkles();
    const originX = width / 2;
    const originY = kind === "agni" ? height * 0.42 : height * 0.36;
    for (let i = 0; i < 36; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 2.2 + 0.6;
      particles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.7,
        life: 1,
        r: Math.random() * 1.8 + 0.7,
        petal: kind === "agni" ? Math.random() > 0.4 : Math.random() > 0.7,
        color: kind === "agni" ? (Math.random() > 0.5 ? "#c45c2a" : "#f3d98b") : "#e8b84a",
      });
    }
    if (!sparkleRaf) sparkleRaf = window.requestAnimationFrame(tick);
  }

  function tick() {
    sparkleCtx.clearRect(0, 0, width, height);
    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.035;
      p.life -= 0.02;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      sparkleCtx.globalAlpha = p.life;
      sparkleCtx.fillStyle = p.color;
      sparkleCtx.beginPath();
      if (p.petal) sparkleCtx.ellipse(p.x, p.y, p.r * 1.7, p.r, 0.4, 0, Math.PI * 2);
      else sparkleCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      sparkleCtx.fill();
    }
    sparkleCtx.globalAlpha = 1;
    sparkleRaf = particles.length ? window.requestAnimationFrame(tick) : 0;
  }

  function showEight(on) {
    dayEight.classList.toggle("is-lit-marigold", on);
    dayEight.setAttribute("aria-pressed", on ? "true" : "false");
    cardEight.hidden = !on;
  }

  function showNine(on) {
    dayNine.classList.toggle("is-lit-agni", on);
    dayNine.setAttribute("aria-pressed", on ? "true" : "false");
    cardNine.hidden = !on;
  }

  dayEight.addEventListener("click", () => {
    const next = cardEight.hidden;
    showEight(next);
    if (next) burst("marigold");
  });

  dayNine.addEventListener("click", () => {
    const next = cardNine.hidden;
    showNine(next);
    if (next) burst("agni");
  });

  sealDates.addEventListener("click", () => {
    const sealed = sealDates.getAttribute("aria-pressed") !== "true";
    sealDates.setAttribute("aria-pressed", sealed ? "true" : "false");
    sealDates.textContent = sealed ? "Dates Sealed" : "Seal the Dates";
    showEight(sealed);
    showNine(sealed);
    if (sealed) {
      burst("marigold");
      burst("agni");
    }
  });

  addCal?.addEventListener("click", downloadAppleCalendar);

  placeKnot();
  window.addEventListener("resize", placeKnot);
  window.requestAnimationFrame(placeKnot);
}

window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", () => {
  updateHero();
  updateParallax();
});

updateHero();
updateParallax();
updateCountdown();
window.setInterval(updateCountdown, 1000);
setupDust();
setupReveals();
function setupKeepsakeLightbox() {
  const lightbox = document.getElementById("keepsakeLightbox");
  const image = document.getElementById("keepsakeLightboxImg");
  const caption = document.getElementById("keepsakeLightboxCaption");
  const closeBtn = document.getElementById("keepsakeClose");
  if (!lightbox || !image || !caption || !closeBtn) return;

  let lastTrigger = null;

  function openLightbox(button) {
    lastTrigger = button;
    const src = button.getAttribute("data-full");
    const label = button.getAttribute("data-caption") || "";
    const photo = button.querySelector("img");
    image.src = src;
    image.alt = photo ? photo.alt : label;
    caption.textContent = label;
    lightbox.hidden = false;
    document.body.classList.add("lightbox-open");
    closeBtn.focus();
  }

  function closeLightbox() {
    if (lightbox.hidden) return;
    lightbox.hidden = true;
    image.removeAttribute("src");
    document.body.classList.remove("lightbox-open");
    if (lastTrigger) lastTrigger.focus();
  }

  document.querySelectorAll(".keepsake").forEach((button) => {
    button.addEventListener("click", () => openLightbox(button));
  });
  closeBtn.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
  });
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeLightbox();
  });
}

function setupWeddingBlessings() {
  const form = document.getElementById("blessingForm");
  const nameInput = document.getElementById("blessingName");
  const wishInput = document.getElementById("blessingWish");
  const error = document.getElementById("blessingError");
  const thanks = document.getElementById("blessingThanks");
  const wall = document.getElementById("blessingsWall");
  const canvas = document.getElementById("blessingSparkle");
  if (!form || !nameInput || !wishInput || !wall) return;

  const storageKey = "nishika-aditya-wedding-blessings";
  const particles = [];
  let raf = 0;
  const ctx = canvas ? canvas.getContext("2d") : null;

  function readBlessings() {
    try {
      const raw = window.localStorage.getItem(storageKey);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function writeBlessings(items) {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(items));
    } catch {
      /* Keep the blessing on the wall for this visit if storage is unavailable. */
    }
  }

  function renderWall(items) {
    wall.replaceChildren();
    items.forEach((item) => {
      const card = document.createElement("article");
      card.className = "blessing-card";
      const wish = document.createElement("p");
      wish.textContent = item.wish;
      const name = document.createElement("cite");
      name.textContent = item.name;
      card.append(wish, name);
      wall.append(card);
    });
  }

  function sizeSparkles() {
    if (!canvas || !ctx) return;
    const rect = canvas.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(rect.width * ratio));
    canvas.height = Math.max(1, Math.round(rect.height * ratio));
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function burst() {
    if (reduceMotion || !canvas || !ctx) return;
    sizeSparkles();
    const rect = canvas.getBoundingClientRect();
    for (let i = 0; i < 42; i += 1) {
      particles.push({
        x: rect.width * (0.28 + Math.random() * 0.44),
        y: rect.height * 0.42,
        vx: (Math.random() - 0.5) * 3.4,
        vy: -1.2 - Math.random() * 2.6,
        life: 1,
        size: 2 + Math.random() * 3.4,
        petal: Math.random() > 0.55,
      });
    }
    if (!raf) raf = window.requestAnimationFrame(tick);
  }

  function tick() {
    if (!ctx || !canvas) return;
    const rect = canvas.getBoundingClientRect();
    ctx.clearRect(0, 0, rect.width, rect.height);
    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.045;
      p.life -= 0.018;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = Math.max(0, p.life);
      if (p.petal) {
        ctx.fillStyle = "#e2a23a";
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.size * 0.7, p.size * 1.3, 0.6, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = "#f3d98b";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.45, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    if (particles.length) {
      raf = window.requestAnimationFrame(tick);
    } else {
      raf = 0;
      ctx.clearRect(0, 0, rect.width, rect.height);
    }
  }

  renderWall(readBlessings());

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = nameInput.value.trim().slice(0, 80);
    const wish = wishInput.value.trim().slice(0, 400);
    if (!name || !wish) {
      if (error) {
        error.hidden = false;
        error.textContent = "Please share your name and a blessing.";
      }
      return;
    }
    if (error) {
      error.hidden = true;
      error.textContent = "";
    }
    const items = [{ name, wish, at: Date.now() }, ...readBlessings()].slice(0, 40);
    writeBlessings(items);
    renderWall(items);
    form.reset();
    if (thanks) {
      thanks.hidden = false;
      thanks.textContent = "Thank you. Your blessing has been received with love.";
    }
    burst();
  });
}

setupScratchReveal();
setupRoyalCalendar();
setupKeepsakeLightbox();
setupWeddingBlessings();
