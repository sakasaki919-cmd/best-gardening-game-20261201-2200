/* Deterministic screenshot states for Moonpetal Garden.
   The page reads ?shot=start|play|end&seed=1. Every state uses seed 1 so
   the screenshots are reproducible: start shows the title overlay on a
   fresh day-1 garden; play shows a mid-game Summer day-9 garden with
   crops at several stages, watered plots, one pest and the watering can
   selected; end shows the game-over overlay with a final score. The play
   and end states are built from fixed placements, never from a live
   random draw, so the same seed always renders the same picture. */
(function () {
  'use strict';

  function buildPlayState() {
    var state = window.MG.createState(1);
    state.showTitle = false;
    state.day = 9;
    state.coins = 87;
    state.score = 142;
    state.hearts = 3;
    state.seeds = { moonpetal: 3, berry: 2, carrot: 1, melon: 1, turnip: 0 };
    state.harvested = { moonpetal: 6, berry: 3, carrot: 2, melon: 0, turnip: 1 };
    var garden = [
      ['moonpetal', 2, true],
      ['berry', 3, true],
      ['carrot', 2, false],
      ['melon', 1, true],
      ['turnip', 3, false],
      ['moonpetal', 2, true],
      ['berry', 1, false],
      ['carrot', 4, true],
      ['melon', 3, true],
      ['turnip', 0, false],
      ['moonpetal', 2, false],
      ['berry', 3, true],
      ['carrot', 1, false],
      ['melon', 4, true],
      ['turnip', 2, true],
      ['moonpetal', 0, false],
      ['berry', 2, true],
      ['carrot', 3, false],
      ['melon', 2, true],
      ['turnip', 4, true],
    ];
    garden.forEach(function (cell, i) {
      var crop = window.MG.cropById(cell[0]);
      var wantedStage = cell[1];
      var wateredDays = wantedStage === 4 ? crop.days : Math.ceil((wantedStage * crop.days) / 5);
      state.plots[i] = { crop: cell[0], wateredDays: wateredDays, watered: cell[2] };
    });
    state.pests = [{ plot: 7, x: 0.55, y: 0.45, vx: 0.01, vy: 0.01 }];
    state.selectedSeed = 'melon';
    state.tool = 'water';
    state.message = 'Day 9 — Summer. Water the thirsty crops!';
    window.MG.mouse = { x: 620, y: 300 };
    return state;
  }

  function buildEndState() {
    var state = window.MG.createState(1);
    state.showTitle = false;
    state.day = 21;
    state.coins = 210;
    state.score = 486;
    state.hearts = 1;
    state.seeds = { moonpetal: 1, berry: 0, carrot: 2, melon: 0, turnip: 1 };
    state.harvested = { moonpetal: 14, berry: 9, carrot: 7, melon: 3, turnip: 5 };
    var garden = [
      ['moonpetal', 2, false],
      ['berry', 3, false],
      ['carrot', 4, false],
      ['melon', 2, false],
      ['turnip', 4, false],
      ['moonpetal', 4, false],
      ['berry', 1, false],
      ['carrot', 2, false],
      ['melon', 4, false],
      ['turnip', 3, false],
      ['moonpetal', 0, false],
      ['berry', 4, false],
      ['carrot', 3, false],
      ['melon', 1, false],
      ['turnip', 2, false],
      ['moonpetal', 3, false],
      ['berry', 2, false],
      ['carrot', 4, false],
      ['melon', 3, false],
      ['turnip', 4, false],
    ];
    garden.forEach(function (cell, i) {
      var crop = window.MG.cropById(cell[0]);
      var wantedStage = cell[1];
      var wateredDays = wantedStage === 4 ? crop.days : Math.ceil((wantedStage * crop.days) / 5);
      state.plots[i] = { crop: cell[0], wateredDays: wateredDays, watered: false };
    });
    state.pests = [];
    state.gameOver = true;
    state.won = true;
    state.message = 'Season complete! Final score: 486';
    return state;
  }

  function applyShot(state, shot) {
    if (shot === 'play') return buildPlayState();
    if (shot === 'end') return buildEndState();
    return state;
  }

  window.MG = window.MG || {};
  window.MG.applyShot = applyShot;
  window.MG.buildPlayState = buildPlayState;
  window.MG.buildEndState = buildEndState;
})();
