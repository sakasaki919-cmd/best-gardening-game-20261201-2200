/* Synthesized sounds for Moonpetal Garden, WebAudio only, no audio files.
   Everything is guarded: no AudioContext is created until the first user
   gesture, every call is wrapped so a headless run without audio still
   plays the game silently, and a mute toggle silences it all. */
(function () {
  'use strict';

  var ctx = null;
  var muted = false;

  function audio() {
    if (muted) return null;
    try {
      if (!ctx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
      }
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    } catch (err) {
      return null;
    }
  }

  function tone(freq, dur, type, gain, when) {
    var ac = audio();
    if (!ac) return;
    try {
      var osc = ac.createOscillator();
      var g = ac.createGain();
      osc.type = type || 'sine';
      osc.frequency.value = freq;
      var t = ac.currentTime + (when || 0);
      g.gain.setValueAtTime(gain || 0.08, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(g);
      g.connect(ac.destination);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    } catch (err) {
      /* silent: sound must never break the game */
    }
  }

  function playPlant() {
    tone(392, 0.12, 'triangle', 0.07);
    tone(523, 0.14, 'triangle', 0.06, 0.08);
  }

  function playWater() {
    tone(880, 0.08, 'sine', 0.05);
    tone(660, 0.1, 'sine', 0.05, 0.07);
    tone(520, 0.12, 'sine', 0.05, 0.14);
  }

  function playHarvest() {
    tone(523, 0.1, 'triangle', 0.08);
    tone(659, 0.1, 'triangle', 0.08, 0.09);
    tone(784, 0.16, 'triangle', 0.08, 0.18);
  }

  function playSquash() {
    tone(180, 0.12, 'square', 0.05);
    tone(90, 0.14, 'square', 0.05, 0.06);
  }

  function playEndDay() {
    tone(330, 0.14, 'sine', 0.06);
    tone(262, 0.2, 'sine', 0.06, 0.12);
  }

  function playGameOver() {
    tone(392, 0.2, 'triangle', 0.07);
    tone(330, 0.2, 'triangle', 0.07, 0.18);
    tone(262, 0.34, 'triangle', 0.07, 0.36);
  }

  function setMuted(value) {
    muted = !!value;
  }

  function isMuted() {
    return muted;
  }

  window.MG = window.MG || {};
  window.MG.sound = {
    playPlant: playPlant,
    playWater: playWater,
    playHarvest: playHarvest,
    playSquash: playSquash,
    playEndDay: playEndDay,
    playGameOver: playGameOver,
    setMuted: setMuted,
    isMuted: isMuted,
  };
})();
