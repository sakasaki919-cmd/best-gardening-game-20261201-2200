/* Mouse and keyboard input for Moonpetal Garden.
   Clicks hit the seed shop, the tool bar, the End Day button, the soil
   plots and the pests; the watering can follows the cursor while the
   water tool is selected. Keys: 1-5 buy and select a seed, W water,
   H harvest, Q squash, M mute, Enter ends the day. */
(function () {
  'use strict';

  function canvasPos(canvas, event) {
    var rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * window.MG.LAYOUT.W,
      y: ((event.clientY - rect.top) / rect.height) * window.MG.LAYOUT.H,
    };
  }

  function handleClick(state, canvas, event) {
    var pos = canvasPos(canvas, event);
    window.MG.mouse = pos;
    if (state.showTitle) {
      state.showTitle = false;
      state.message = 'Plant a seed, then water it each day.';
      return;
    }
    if (state.gameOver) return;
    var pestIndex = window.MG.pestAt(state, pos.x, pos.y);
    if (pestIndex >= 0) {
      if (window.MG.squashPest(state, pestIndex)) window.MG.sound.playSquash();
      return;
    }
    var seedIndex = window.MG.seedButtonAt(pos.x, pos.y);
    if (seedIndex >= 0) {
      var crop = window.MG.CROPS[seedIndex];
      if (state.selectedSeed === crop.id && state.tool === 'plant' && state.seeds[crop.id] > 0) {
        state.message = crop.name + ' already selected.';
      } else if (window.MG.buySeed(state, crop.id)) {
        window.MG.sound.playPlant();
      } else {
        state.message = 'Not enough coins for ' + crop.name + ' seeds.';
      }
      return;
    }
    var tool = window.MG.toolAt(pos.x, pos.y);
    if (tool) {
      if (tool === 'endday') {
        if (window.MG.endDay(state)) {
          window.MG.sound.playEndDay();
          if (state.gameOver) window.MG.sound.playGameOver();
        }
      } else if (tool === 'mute') {
        window.MG.sound.setMuted(!window.MG.sound.isMuted());
      } else {
        state.tool = tool;
        state.message = 'Tool: ' + tool + '.';
      }
      return;
    }
    var plotIndex = window.MG.plotIndexAt(pos.x, pos.y);
    if (plotIndex >= 0) {
      if (state.tool === 'plant') {
        if (window.MG.plant(state, plotIndex)) window.MG.sound.playPlant();
      } else if (state.tool === 'water') {
        if (window.MG.water(state, plotIndex)) window.MG.sound.playWater();
      } else if (state.tool === 'harvest') {
        if (window.MG.harvest(state, plotIndex)) window.MG.sound.playHarvest();
      } else if (state.tool === 'squash') {
        state.message = 'Click a pest to squash it.';
      }
    }
  }

  function handleKey(state, event) {
    if (state.showTitle) {
      if (event.key === 'Enter' || event.key === ' ') {
        state.showTitle = false;
        state.message = 'Plant a seed, then water it each day.';
      }
      return;
    }
    if (state.gameOver) return;
    var key = event.key;
    if (key >= '1' && key <= '5') {
      var crop = window.MG.CROPS[Number(key) - 1];
      if (crop) {
        if (window.MG.buySeed(state, crop.id)) window.MG.sound.playPlant();
        else state.message = 'Not enough coins for ' + crop.name + ' seeds.';
      }
    } else if (key === 'w' || key === 'W') {
      state.tool = 'water';
    } else if (key === 'h' || key === 'H') {
      state.tool = 'harvest';
    } else if (key === 'q' || key === 'Q') {
      state.tool = 'squash';
    } else if (key === 'm' || key === 'M') {
      window.MG.sound.setMuted(!window.MG.sound.isMuted());
    } else if (key === 'Enter') {
      if (window.MG.endDay(state)) {
        window.MG.sound.playEndDay();
        if (state.gameOver) window.MG.sound.playGameOver();
      }
    }
  }

  function attachInput(state, canvas) {
    window.MG.mouse = { x: 640, y: 400 };
    canvas.addEventListener('mousemove', function (event) {
      window.MG.mouse = canvasPos(canvas, event);
    });
    canvas.addEventListener('click', function (event) {
      handleClick(state, canvas, event);
    });
    window.addEventListener('keydown', function (event) {
      handleKey(state, event);
    });
  }

  window.MG = window.MG || {};
  window.MG.attachInput = attachInput;
  window.MG.handleClick = handleClick;
  window.MG.handleKey = handleKey;
})();
