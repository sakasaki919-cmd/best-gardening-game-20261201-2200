/* The catalogue of Moonpetal Garden: five original crops and three seasons.
   Each crop has a grow time in watered days, a seed price and a harvest
   payout. Each season doubles the payout of one featured crop, so the
   player has to choose what to plant now against what the season rewards. */
(function () {
  'use strict';

  var CROPS = [
    {
      id: 'moonpetal',
      name: 'Moonpetal',
      days: 2,
      seedPrice: 3,
      payout: 8,
      petal: '#c9b8ff',
      core: '#ffe9a8',
      leaf: '#4da96b',
      blurb: 'Fast cheap flower',
    },
    {
      id: 'berry',
      name: 'Starberry',
      days: 3,
      seedPrice: 6,
      payout: 15,
      petal: '#ff7d9c',
      core: '#ffd166',
      leaf: '#3f9e57',
      blurb: 'Mid berry',
    },
    {
      id: 'carrot',
      name: 'Ember Carrot',
      days: 4,
      seedPrice: 9,
      payout: 22,
      petal: '#ff9a3d',
      core: '#ffb347',
      leaf: '#57a773',
      blurb: 'Slow carrot',
    },
    {
      id: 'melon',
      name: 'Dusk Melon',
      days: 5,
      seedPrice: 15,
      payout: 40,
      petal: '#7ee081',
      core: '#d8ffd0',
      leaf: '#2f8f4e',
      blurb: 'Long melon, Summer bonus',
    },
    {
      id: 'turnip',
      name: 'Frost Turnip',
      days: 4,
      seedPrice: 10,
      payout: 25,
      petal: '#e8f1ff',
      core: '#b7c9ff',
      leaf: '#6fae7d',
      blurb: 'Hardy turnip, Autumn bonus',
    },
  ];

  var SEASONS = [
    { name: 'Spring', featured: 'moonpetal', tint: '#8fd0a5' },
    { name: 'Summer', featured: 'melon', tint: '#ffd166' },
    { name: 'Autumn', featured: 'turnip', tint: '#e07840' },
  ];

  var DAYS_PER_SEASON = 7;
  var TOTAL_DAYS = 21;
  var START_COINS = 30;
  var START_HEARTS = 3;

  function cropById(id) {
    for (var i = 0; i < CROPS.length; i++) {
      if (CROPS[i].id === id) return CROPS[i];
    }
    return null;
  }

  function seasonOf(day) {
    var index = Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
    return SEASONS[index];
  }

  function seasonDay(day) {
    return ((day - 1) % DAYS_PER_SEASON) + 1;
  }

  function seasonBonusOf(cropId, day) {
    return seasonOf(day).featured === cropId ? 2 : 1;
  }

  function allCropIds() {
    return CROPS.map(function (crop) {
      return crop.id;
    });
  }

  window.MG = window.MG || {};
  window.MG.CROPS = CROPS;
  window.MG.SEASONS = SEASONS;
  window.MG.DAYS_PER_SEASON = DAYS_PER_SEASON;
  window.MG.TOTAL_DAYS = TOTAL_DAYS;
  window.MG.START_COINS = START_COINS;
  window.MG.START_HEARTS = START_HEARTS;
  window.MG.cropById = cropById;
  window.MG.seasonOf = seasonOf;
  window.MG.seasonDay = seasonDay;
  window.MG.seasonBonusOf = seasonBonusOf;
  window.MG.allCropIds = allCropIds;
})();
