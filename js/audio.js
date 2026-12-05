/**
 * CyberSafe Platform - Procedural Web Audio Engine
 * No external sound files needed. 100% lightweight synthesized effects.
 */

const CyberAudio = (function() {
  let audioCtx = null;
  let isMuted = false;

  function initContext() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
  }

  function playTone(freq, duration, type = 'sine', gainVal = 0.15) {
    if (isMuted) return;
    try {
      initContext();
      if (!audioCtx) return;

      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

      gain.gain.setValueAtTime(gainVal, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (e) {
      console.warn("Audio play error", e);
    }
  }

  return {
    isMuted: function() {
      return isMuted;
    },
    toggleMute: function() {
      isMuted = !isMuted;
      return isMuted;
    },
    setMute: function(muted) {
      isMuted = muted;
    },
    click: function() {
      playTone(800, 0.05, 'triangle', 0.08);
    },
    correct: function() {
      if (isMuted) return;
      initContext();
      if (!audioCtx) return;
      // Arpeggio chime
      const now = audioCtx.currentTime;
      [523.25, 659.25, 783.99, 1046.50].forEach((freq, i) => {
        setTimeout(() => {
          playTone(freq, 0.18, 'sine', 0.12);
        }, i * 70);
      });
    },
    wrong: function() {
      if (isMuted) return;
      initContext();
      if (!audioCtx) return;
      playTone(180, 0.25, 'sawtooth', 0.15);
      setTimeout(() => {
        playTone(140, 0.35, 'sawtooth', 0.15);
      }, 120);
    },
    levelUp: function() {
      if (isMuted) return;
      initContext();
      if (!audioCtx) return;
      const notes = [440, 554.37, 659.25, 880];
      notes.forEach((freq, i) => {
        setTimeout(() => {
          playTone(freq, 0.25, 'triangle', 0.15);
        }, i * 90);
      });
    },
    badge: function() {
      if (isMuted) return;
      initContext();
      if (!audioCtx) return;
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
      notes.forEach((freq, i) => {
        setTimeout(() => {
          playTone(freq, 0.3, 'sine', 0.18);
        }, i * 80);
      });
    },
    alarm: function() {
      if (isMuted) return;
      initContext();
      if (!audioCtx) return;
      playTone(880, 0.15, 'square', 0.06);
      setTimeout(() => playTone(700, 0.15, 'square', 0.06), 160);
    }
  };
})();
