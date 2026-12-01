/* Boot and main loop for Moonpetal Garden.
   Reads ?shot= and ?seed= from the URL, builds the state (a screenshot
   state when one is requested), wires input, then draws every animation
   frame. Pests drift inside their plots while the game runs. The loop is
   driven by requestAnimationFrame and draws the same scene the
   screenshots capture. */
(function () {
  'use strict';

  function boot() {
    var canvas = document.getElementById('garden');
    if (!canvas || !canvas.getContext) {
      var fallback = document.getElementById('fallback');
      if (fallback) fallback.hidden = false;
      return;
    }
    var ctx = canvas.getContext('2d');
    var params = new URLSearchParams(window.location.search);
    var shot = params.get('shot') || '';
    var seed = parseInt(params.get('seed') || '1', 10);
    if (isNaN(seed)) seed = 1;
    var state = window.MG.createState(seed);
    state = window.MG.applyShot(state, shot);
    window.MG.attachInput(state, canvas);
    window.MG.state = state;

    var last = performance.now();
    var lastTitle = 0;
    function frame(now) {
      var dt = Math.min(50, now - last);
      last = now;
      if (now - lastTitle > 1000) {
        lastTitle = now;
        document.title =
          'Moonpetal Garden — Day ' + state.day + ' · Score ' + state.score;
      }
      state.pests.forEach(function (pest) {
        if (tabHidden) return;
        pest.x += pest.vx * dt;
        pest.y += pest.vy * dt;
        if (pest.x < 0.05 || pest.x > 0.95) pest.vx = -pest.vx;
        if (pest.y < 0.05 || pest.y > 0.95) pest.vy = -pest.vy;
      });
      window.MG.render(ctx, state, now);
      requestAnimationFrame(frame);
    }
    var tabHidden = false;
    document.addEventListener('visibilitychange', function () {
      tabHidden = document.hidden;
    });
    requestAnimationFrame(frame);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
