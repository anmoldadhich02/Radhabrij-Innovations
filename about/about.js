/**
 * RadhaBrij Innovations — Meet the Founders Interactive Controller
 */

document.addEventListener("DOMContentLoaded", () => {
  // 1. Mobile Menu Drawer
  const burgerBtn = document.getElementById("mobileBurgerBtn");
  const mobileOverlay = document.getElementById("mobileOverlay");

  if (burgerBtn && mobileOverlay) {
    burgerBtn.addEventListener("click", () => {
      const isExpanded = burgerBtn.getAttribute("aria-expanded") === "true";
      burgerBtn.setAttribute("aria-expanded", !isExpanded);
      mobileOverlay.hidden = isExpanded;
    });

    mobileOverlay.addEventListener("click", (e) => {
      if (e.target === mobileOverlay || e.target.tagName === "A") {
        burgerBtn.setAttribute("aria-expanded", "false");
        mobileOverlay.hidden = true;
      }
    });
  }

  // 2. Dialog Modal ("Hear from our founders")
  const modal = document.getElementById("foundersModal");
  const openModalBtn = document.getElementById("openModalBtn");
  const closeModalBtn = document.getElementById("closeModalBtn");

  if (modal && openModalBtn) {
    openModalBtn.addEventListener("click", () => {
      if (typeof modal.showModal === "function") {
        modal.showModal();
      } else {
        modal.setAttribute("open", "");
      }
      document.body.style.overflow = "hidden";
    });
  }

  function closeModal() {
    if (!modal) return;
    if (typeof modal.close === "function") {
      modal.close();
    } else {
      modal.removeAttribute("open");
    }
    document.body.style.overflow = "";
    stopAudioSimulation();
  }

  if (closeModalBtn) {
    closeModalBtn.addEventListener("click", closeModal);
  }

  if (modal) {
    modal.addEventListener("click", (e) => {
      const rect = modal.getBoundingClientRect();
      const isInDialog = (
        rect.top <= e.clientY &&
        e.clientY <= rect.top + rect.height &&
        rect.left <= e.clientX &&
        e.clientX <= rect.left + rect.width
      );
      if (!isInDialog) {
        closeModal();
      }
    });

    modal.addEventListener("cancel", () => {
      document.body.style.overflow = "";
      stopAudioSimulation();
    });
  }

  // 3. Audio Waveform Simulator
  const audioToggleBtn = document.getElementById("audioToggleBtn");
  const playIcon = document.getElementById("playIcon");
  const audioTime = document.getElementById("audioTime");
  const waveform = document.getElementById("modalWaveform");

  let isPlaying = false;
  let audioTimer = null;
  let currentSec = 0;
  const maxSec = 102; // 1:42

  function fmtTime(s) {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec < 10 ? "0" : ""}${sec}`;
  }

  function stopAudioSimulation() {
    isPlaying = false;
    clearInterval(audioTimer);
    if (playIcon) playIcon.textContent = "▶";
    if (waveform) {
      waveform.querySelectorAll("span").forEach(s => s.style.animationPlayState = "paused");
    }
  }

  function startAudioSimulation() {
    isPlaying = true;
    if (playIcon) playIcon.textContent = "⏸";
    if (waveform) {
      waveform.querySelectorAll("span").forEach(s => s.style.animationPlayState = "running");
    }

    audioTimer = setInterval(() => {
      currentSec++;
      if (currentSec > maxSec) {
        currentSec = 0;
        stopAudioSimulation();
      }
      if (audioTime) {
        audioTime.textContent = `${fmtTime(currentSec)} / 1:42`;
      }
    }, 1000);
  }

  if (audioToggleBtn) {
    // start paused
    if (waveform) {
      waveform.querySelectorAll("span").forEach(s => s.style.animationPlayState = "paused");
    }

    audioToggleBtn.addEventListener("click", () => {
      if (isPlaying) {
        stopAudioSimulation();
      } else {
        startAudioSimulation();
      }
    });
  }
});
