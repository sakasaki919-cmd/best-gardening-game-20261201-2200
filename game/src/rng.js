/* Seeded random numbers for Moonpetal Garden.
   One small deterministic generator (mulberry32) plus the few helpers the
   game needs, so a fixed seed always grows the same garden. */
(function () {
  'use strict';

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function makeRng(seed) {
    var next = mulberry32(seed);
    return {
      next: next,
      int: function (min, max) {
        return min + Math.floor(next() * (max - min + 1));
      },
      pick: function (items) {
        return items[Math.floor(next() * items.length)];
      },
      chance: function (p) {
        return next() < p;
      },
    };
  }

  window.MG = window.MG || {};
  window.MG.makeRng = makeRng;
})();
