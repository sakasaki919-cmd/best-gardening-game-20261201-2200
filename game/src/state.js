/* Game state and the day cycle for Moonpetal Garden.
   A garden is 5 by 4 soil plots. Planting costs a seed, watering marks a
   plot watered for the day, and at End Day every watered crop grows one
   stage. Five stages run seed, sprout, leafy, bloom, ripe; a crop is ripe
   when its watered days reach its grow time. Pests left alive overnight
   eat a crop and cost one heart; zero hearts ends the game early, and the
   game also ends after day 21. */
(function () {
  'use strict';

  var COLS = 5;
  var ROWS = 4;
  var PLOT_COUNT = COLS * ROWS;

  function emptyPlot() {
    return { crop: null, wateredDays: 0, watered: false };
  }

  function createState(seed) {
    var seeds = {};
    var harvested = {};
    window.MG.CROPS.forEach(function (crop) {
      seeds[crop.id] = 0;
      harvested[crop.id] = 0;
    });
    seeds.moonpetal = 2;
    seeds.berry = 1;
    seeds.carrot = 1;

    var plots = [];
    for (var i = 0; i < PLOT_COUNT; i++) plots.push(emptyPlot());

    return {
      seed: seed,
      rng: window.MG.makeRng(seed),
      day: 1,
      coins: window.MG.START_COINS,
      score: 0,
      hearts: window.MG.START_HEARTS,
      seeds: seeds,
      harvested: harvested,
      plots: plots,
      pests: [],
      selectedSeed: 'moonpetal',
      tool: 'plant',
      gameOver: false,
      won: false,
      showTitle: true,
      message: 'Welcome to Moonpetal Garden!',
      lastHarvest: null,
    };
  }

  function stageOf(plot) {
    if (!plot.crop) return -1;
    var crop = window.MG.cropById(plot.crop);
    if (plot.wateredDays >= crop.days) return 4;
    return Math.min(4, Math.floor((plot.wateredDays * 5) / crop.days));
  }

  function isRipe(plot) {
    if (!plot.crop) return false;
    return plot.wateredDays >= window.MG.cropById(plot.crop).days;
  }

  function payoutOf(state, cropId) {
    var crop = window.MG.cropById(cropId);
    var season = window.MG.seasonOf(state.day);
    return season.featured === cropId ? crop.payout * 2 : crop.payout;
  }

  function totalHarvested(state) {
    var total = 0;
    window.MG.CROPS.forEach(function (crop) {
      total += state.harvested[crop.id];
    });
    return total;
  }

  function ripeCount(state) {
    var count = 0;
    state.plots.forEach(function (plot) {
      if (isRipe(plot)) count += 1;
    });
    return count;
  }

  function plant(state, index) {
    if (state.gameOver || index < 0 || index >= PLOT_COUNT) return false;
    var plot = state.plots[index];
    if (plot.crop) return false;
    var cropId = state.selectedSeed;
    if (!cropId || state.seeds[cropId] <= 0) return false;
    state.seeds[cropId] -= 1;
    plot.crop = cropId;
    plot.wateredDays = 0;
    plot.watered = false;
    state.message = 'Planted ' + window.MG.cropById(cropId).name + '. Water it!';
    return true;
  }

  function buySeed(state, cropId) {
    if (state.gameOver) return false;
    var crop = window.MG.cropById(cropId);
    if (!crop || state.coins < crop.seedPrice) return false;
    state.coins -= crop.seedPrice;
    state.seeds[cropId] += 1;
    state.selectedSeed = cropId;
    state.tool = 'plant';
    state.message = 'Bought a ' + crop.name + ' seed for ' + crop.seedPrice + ' coins.';
    return true;
  }

  function water(state, index) {
    if (state.gameOver || index < 0 || index >= PLOT_COUNT) return false;
    var plot = state.plots[index];
    if (!plot.crop || plot.watered) return false;
    plot.watered = true;
    state.message = 'Watered the ' + window.MG.cropById(plot.crop).name + '.';
    return true;
  }

  function harvest(state, index) {
    if (state.gameOver || index < 0 || index >= PLOT_COUNT) return false;
    var plot = state.plots[index];
    if (!isRipe(plot)) return false;
    var cropId = plot.crop;
    var payout = payoutOf(state, cropId);
    state.coins += payout;
    state.score += payout;
    state.harvested[cropId] += 1;
    state.lastHarvest = { crop: cropId, payout: payout };
    state.plots[index] = emptyPlot();
    state.message =
      'Harvested ' + window.MG.cropById(cropId).name + ' for ' + payout + ' coins!';
    return true;
  }

  function squashPest(state, pestIndex) {
    if (state.gameOver || pestIndex < 0 || pestIndex >= state.pests.length) return false;
    var pest = state.pests[pestIndex];
    state.pests.splice(pestIndex, 1);
    state.score += 2;
    state.message = 'Squashed a pest! +2 score.';
    return true;
  }

  function spawnPest(state) {
    var planted = [];
    for (var i = 0; i < PLOT_COUNT; i++) {
      if (state.plots[i].crop) planted.push(i);
    }
    if (planted.length === 0) return;
    var plotIndex = planted[state.rng.int(0, planted.length - 1)];
    var pest = {
      plot: plotIndex,
      x: state.rng.next(),
      y: state.rng.next(),
      vx: (state.rng.next() - 0.5) * 0.02,
      vy: (state.rng.next() - 0.5) * 0.02,
    };
    state.pests.push(pest);
  }

  function endDay(state) {
    if (state.gameOver) return false;
    var i;
    var plot;
    for (i = 0; i < PLOT_COUNT; i++) {
      plot = state.plots[i];
      if (plot.crop && plot.watered) plot.wateredDays += 1;
      plot.watered = false;
    }
    var eaten = 0;
    state.pests.forEach(function (pest) {
      plot = state.plots[pest.plot];
      if (plot.crop) {
        state.plots[pest.plot] = emptyPlot();
        eaten += 1;
      }
      state.hearts -= 1;
    });
    state.pests = [];
    if (eaten > 0) {
      state.message = 'Pests ate ' + eaten + ' crop' + (eaten > 1 ? 's' : '') + ' overnight!';
    } else if (state.hearts < window.MG.START_HEARTS) {
      state.message = 'A pest roamed free overnight. A heart is lost.';
    } else {
      state.message = 'A quiet night. The garden grows.';
    }
    state.day += 1;
    if (state.hearts <= 0) {
      state.hearts = 0;
      state.gameOver = true;
      state.won = false;
      state.message = 'The pests overran the garden...';
      return true;
    }
    if (state.day > window.MG.TOTAL_DAYS) {
      state.gameOver = true;
      state.won = true;
      state.message = 'Season complete! Final score: ' + state.score;
      return true;
    }
    var chance = 0.25 + 0.1 * (window.MG.seasonOf(state.day).name === 'Autumn' ? 1 : 0);
    if (state.rng.chance(chance)) spawnPest(state);
    if (state.rng.chance(0.35) && state.pests.length < 2) spawnPest(state);
    return true;
  }

  window.MG = window.MG || {};
  window.MG.COLS = COLS;
  window.MG.ROWS = ROWS;
  window.MG.PLOT_COUNT = PLOT_COUNT;
  window.MG.createState = createState;
  window.MG.stageOf = stageOf;
  window.MG.isRipe = isRipe;
  window.MG.payoutOf = payoutOf;
  window.MG.plant = plant;
  window.MG.buySeed = buySeed;
  window.MG.water = water;
  window.MG.harvest = harvest;
  window.MG.squashPest = squashPest;
  window.MG.spawnPest = spawnPest;
  window.MG.endDay = endDay;
  window.MG.totalHarvested = totalHarvested;
  window.MG.ripeCount = ripeCount;
})();
