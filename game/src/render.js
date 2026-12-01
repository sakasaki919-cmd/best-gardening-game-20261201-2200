/* Canvas rendering for Moonpetal Garden.
   One fixed 1280 by 800 scene: a moonlit night garden with a 5 by 4 bed
   of soil plots on the left, a season calendar and inventory panel on the
   right, and a seed shop plus tool bar along the bottom. The HUD shows
   coins, score, three hearts, and the day plus season on every frame. */
(function () {
  'use strict';

  var W = 1280;
  var H = 800;

  var LAYOUT = {
    W: W,
    H: H,
    gardenX: 36,
    gardenY: 92,
    plotW: 140,
    plotH: 108,
    gapX: 12,
    gapY: 12,
    panelX: 816,
    panelY: 92,
    panelW: 424,
    panelH: 468,
    seedY: 584,
    seedH: 76,
    toolY: 672,
    toolH: 76,
    msgY: 766,
  };

  function plotRect(col, row) {
    return {
      x: LAYOUT.gardenX + col * (LAYOUT.plotW + LAYOUT.gapX),
      y: LAYOUT.gardenY + row * (LAYOUT.plotH + LAYOUT.gapY),
      w: LAYOUT.plotW,
      h: LAYOUT.plotH,
    };
  }

  function plotIndexAt(x, y) {
    for (var row = 0; row < window.MG.ROWS; row++) {
      for (var col = 0; col < window.MG.COLS; col++) {
        var r = plotRect(col, row);
        if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) {
          return row * window.MG.COLS + col;
        }
      }
    }
    return -1;
  }

  function seedButtonRect(i) {
    return { x: 36 + i * 158, y: LAYOUT.seedY, w: 148, h: LAYOUT.seedH };
  }

  function seedButtonAt(x, y) {
    for (var i = 0; i < window.MG.CROPS.length; i++) {
      var r = seedButtonRect(i);
      if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return i;
    }
    return -1;
  }

  function toolRect(name) {
    var map = {
      water: { x: 36, y: LAYOUT.toolY, w: 150, h: LAYOUT.toolH },
      harvest: { x: 200, y: LAYOUT.toolY, w: 150, h: LAYOUT.toolH },
      squash: { x: 364, y: LAYOUT.toolY, w: 150, h: LAYOUT.toolH },
      mute: { x: 528, y: LAYOUT.toolY, w: 110, h: LAYOUT.toolH },
      endday: { x: 1040, y: LAYOUT.toolY, w: 200, h: LAYOUT.toolH },
    };
    return map[name];
  }

  function toolAt(x, y) {
    var names = ['water', 'harvest', 'squash', 'mute', 'endday'];
    for (var i = 0; i < names.length; i++) {
      var r = toolRect(names[i]);
      if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return names[i];
    }
    return null;
  }

  function pestAt(state, x, y) {
    for (var i = 0; i < state.pests.length; i++) {
      var pest = state.pests[i];
      var col = pest.plot % window.MG.COLS;
      var row = Math.floor(pest.plot / window.MG.COLS);
      var r = plotRect(col, row);
      var px = r.x + 20 + pest.x * (r.w - 40);
      var py = r.y + 20 + pest.y * (r.h - 40);
      if (Math.abs(x - px) < 26 && Math.abs(y - py) < 22) return i;
    }
    return -1;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawBackground(ctx, state, time) {
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0d1338');
    g.addColorStop(0.55, '#1a2350');
    g.addColorStop(1, '#0b1026');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    var i;
    var rng = window.MG.makeRng(99);
    ctx.fillStyle = '#ffffff';
    for (i = 0; i < 70; i++) {
      var sx = rng.next() * W;
      var sy = rng.next() * 300;
      ctx.globalAlpha = 0.25 + rng.next() * 0.6;
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.globalAlpha = 1;
    for (i = 0; i < 8; i++) {
      var fx = (rng.next() * W + time * 0.012 * (i % 3 + 1)) % W;
      var fy = 420 + rng.next() * 320;
      ctx.globalAlpha = 0.35 + 0.35 * Math.sin(time / 500 + i * 2);
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath();
      ctx.arc(fx, fy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawMoon(ctx) {
    var halo = ctx.createRadialGradient(1236, 44, 8, 1236, 44, 80);
    halo.addColorStop(0, 'rgba(253, 246, 216, 0.35)');
    halo.addColorStop(1, 'rgba(253, 246, 216, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(1236, 44, 80, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(1236, 44, 30, 0, Math.PI * 2);
    ctx.fillStyle = '#fdf6d8';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(1226, 38, 26, 0, Math.PI * 2);
    ctx.fillStyle = '#0d1338';
    ctx.fill();
  }

  function drawCrop(ctx, crop, stage, cx, cy, time) {
    var leaf = crop.leaf;
    ctx.strokeStyle = leaf;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    if (stage === 0) {
      ctx.fillStyle = '#e8dcc0';
      ctx.beginPath();
      ctx.arc(cx - 8, cy + 18, 3, 0, Math.PI * 2);
      ctx.arc(cx + 6, cy + 20, 3, 0, Math.PI * 2);
      ctx.arc(cx + 14, cy + 16, 3, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    ctx.beginPath();
    ctx.moveTo(cx, cy + 22);
    ctx.lineTo(cx, cy - 6 - stage * 6);
    ctx.stroke();
    ctx.fillStyle = leaf;
    ctx.beginPath();
    ctx.ellipse(cx - 12, cy + 6, 12, 5, -0.5, 0, Math.PI * 2);
    ctx.ellipse(cx + 12, cy + 8, 12, 5, 0.5, 0, Math.PI * 2);
    ctx.fill();
    if (stage === 1) return;
    if (stage === 2) {
      ctx.beginPath();
      ctx.ellipse(cx - 8, cy - 8, 10, 6, -0.4, 0, Math.PI * 2);
      ctx.ellipse(cx + 9, cy - 10, 10, 6, 0.4, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    var sway = Math.sin(time / 700 + cx) * 2;
    var hx = cx + sway;
    var hy = cy - 14 - stage * 6;
    if (crop.id === 'melon') {
      ctx.fillStyle = crop.petal;
      ctx.beginPath();
      ctx.arc(hx, hy + 10, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#2f8f4e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(hx, hy + 10, 20, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
    } else if (crop.id === 'carrot') {
      ctx.fillStyle = crop.petal;
      ctx.beginPath();
      ctx.moveTo(hx - 10, hy - 2);
      ctx.lineTo(hx + 10, hy - 2);
      ctx.lineTo(hx, hy + 22);
      ctx.closePath();
      ctx.fill();
    } else if (crop.id === 'turnip') {
      ctx.fillStyle = crop.petal;
      ctx.beginPath();
      ctx.arc(hx, hy + 8, 15, 0, Math.PI * 2);
      ctx.fill();
    } else if (crop.id === 'berry') {
      ctx.fillStyle = crop.petal;
      ctx.beginPath();
      ctx.arc(hx - 9, hy + 4, 7, 0, Math.PI * 2);
      ctx.arc(hx + 9, hy + 4, 7, 0, Math.PI * 2);
      ctx.arc(hx, hy + 12, 7, 0, Math.PI * 2);
      ctx.fill();
    } else {
      for (var p = 0; p < 5; p++) {
        var a = (p / 5) * Math.PI * 2 - Math.PI / 2;
        ctx.fillStyle = crop.petal;
        ctx.beginPath();
        ctx.arc(hx + Math.cos(a) * 11, hy + Math.sin(a) * 11, 8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = crop.core;
      ctx.beginPath();
      ctx.arc(hx, hy, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    if (stage === 4) {
      ctx.strokeStyle = '#ffe9a8';
      ctx.globalAlpha = 0.6 + 0.4 * Math.sin(time / 300);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(hx, hy + 6, 30, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  function drawPlots(ctx, state, time) {
    for (var row = 0; row < window.MG.ROWS; row++) {
      for (var col = 0; col < window.MG.COLS; col++) {
        var index = row * window.MG.COLS + col;
        var plot = state.plots[index];
        var r = plotRect(col, row);
        ctx.fillStyle = plot.watered ? '#4a3220' : '#5d4128';
        roundRect(ctx, r.x, r.y, r.w, r.h, 12);
        ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,0.18)';
        ctx.fillRect(r.x + 8, r.y + r.h - 22, r.w - 16, 4);
        ctx.fillRect(r.x + 8, r.y + r.h - 12, r.w - 16, 4);
        if (plot.watered) {
          ctx.fillStyle = '#7ec8ff';
          ctx.beginPath();
          ctx.arc(r.x + 18, r.y + 16, 4, 0, Math.PI * 2);
          ctx.arc(r.x + r.w - 20, r.y + 22, 4, 0, Math.PI * 2);
          ctx.arc(r.x + r.w / 2, r.y + 12, 3, 0, Math.PI * 2);
          ctx.fill();
        }
        if (plot.crop) {
          var crop = window.MG.cropById(plot.crop);
          drawCrop(ctx, crop, window.MG.stageOf(plot), r.x + r.w / 2, r.y + r.h / 2 - 6, time);
          if (window.MG.isRipe(plot)) {
            ctx.fillStyle = '#ffe9a8';
            ctx.font = 'bold 13px Georgia, serif';
            ctx.textAlign = 'center';
            ctx.fillText('READY', r.x + r.w / 2, r.y + 20);
          }
        }
        if (window.MG.mouse && !state.gameOver && !state.showTitle) {
          var mx = window.MG.mouse.x;
          var my = window.MG.mouse.y;
          if (mx >= r.x && mx < r.x + r.w && my >= r.y && my < r.y + r.h) {
            ctx.strokeStyle = 'rgba(255, 233, 168, 0.85)';
            ctx.lineWidth = 2;
            roundRect(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 10);
            ctx.stroke();
          }
        }
      }
    }
    state.pests.forEach(function (pest) {
      var col2 = pest.plot % window.MG.COLS;
      var row2 = Math.floor(pest.plot / window.MG.COLS);
      var pr = plotRect(col2, row2);
      var px = pr.x + 20 + pest.x * (pr.w - 40);
      var py = pr.y + 20 + pest.y * (pr.h - 40);
      ctx.fillStyle = '#2b2b33';
      ctx.beginPath();
      ctx.ellipse(px, py, 15, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7a1f2b';
      ctx.beginPath();
      ctx.arc(px - 13, py, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#2b2b33';
      ctx.lineWidth = 2;
      for (var l = 0; l < 3; l++) {
        ctx.beginPath();
        ctx.moveTo(px - 6 + l * 6, py + 8);
        ctx.lineTo(px - 10 + l * 6, py + 16);
        ctx.stroke();
      }
      ctx.fillStyle = '#ff5d5d';
      ctx.font = 'bold 11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('PEST!', px, py - 18);
    });
  }

  function drawHud(ctx, state) {
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(8, 12, 34, 0.85)';
    ctx.fillRect(0, 0, W, 64);
    ctx.fillStyle = '#e8ecff';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('MOONPETAL GARDEN', 36, 42);
    var season = window.MG.seasonOf(state.day);
    ctx.font = '18px Georgia, serif';
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText('Day ' + state.day + ' / ' + window.MG.TOTAL_DAYS + '  ·  ' + season.name, 430, 41);
    ctx.fillStyle = '#ffd166';
    ctx.fillText('Coins: ' + state.coins, 700, 41);
    ctx.fillStyle = '#c9b8ff';
    ctx.fillText('Score: ' + state.score, 850, 41);
    for (var i = 0; i < window.MG.START_HEARTS; i++) {
      var hx = 1060 + i * 36;
      ctx.fillStyle = i < state.hearts ? '#ff5d7a' : 'rgba(255,93,122,0.25)';
      ctx.beginPath();
      ctx.arc(hx, 36, 9, 0, Math.PI * 2);
      ctx.arc(hx + 14, 36, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(hx - 7, 40);
      ctx.lineTo(hx + 21, 40);
      ctx.lineTo(hx + 7, 58);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#e8ecff';
    ctx.font = '15px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('Hearts', 1044, 41);
    ctx.textAlign = 'left';
  }

  function drawPanel(ctx, state) {
    var p = LAYOUT;
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(10, 16, 44, 0.85)';
    roundRect(ctx, p.panelX, p.panelY, p.panelW, p.panelH, 14);
    ctx.fill();
    ctx.strokeStyle = 'rgba(201, 184, 255, 0.35)';
    ctx.lineWidth = 1;
    roundRect(ctx, p.panelX, p.panelY, p.panelW, p.panelH, 14);
    ctx.stroke();
    var season = window.MG.seasonOf(state.day);
    ctx.fillStyle = '#e8ecff';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText(season.name + ' — Season Calendar', p.panelX + 20, p.panelY + 34);
    var dayInSeason = window.MG.seasonDay(state.day);
    for (var d = 1; d <= window.MG.DAYS_PER_SEASON; d++) {
      var cx = p.panelX + 20 + (d - 1) * 57;
      var cy = p.panelY + 52;
      var isCurrent = d === dayInSeason;
      var isPast = d < dayInSeason;
      ctx.fillStyle = isCurrent ? season.tint : isPast ? '#3a4470' : '#232c5c';
      roundRect(ctx, cx, cy, 48, 48, 8);
      ctx.fill();
      ctx.fillStyle = isCurrent ? '#101736' : '#e8ecff';
      ctx.font = 'bold 18px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(d), cx + 24, cy + 31);
      if (isPast) {
        ctx.strokeStyle = '#8fd0a5';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cx + 14, cy + 36);
        ctx.lineTo(cx + 22, cy + 43);
        ctx.lineTo(cx + 35, cy + 28);
        ctx.stroke();
      }
      ctx.textAlign = 'left';
    }
    var featured = window.MG.cropById(season.featured);
    ctx.fillStyle = featured.petal;
    ctx.beginPath();
    ctx.arc(p.panelX + 32, p.panelY + 132, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8ecff';
    ctx.font = '16px Georgia, serif';
    ctx.fillText(
      'Featured: ' + featured.name + ' pays double (' + featured.payout * 2 + ' coins)',
      p.panelX + 48,
      p.panelY + 138
    );
    ctx.fillStyle = '#8fa0d8';
    ctx.font = '14px Georgia, serif';
    ctx.fillText(
      'Plant now for the season bonus — crops carry over between days.',
      p.panelX + 20,
      p.panelY + 164
    );
    ctx.strokeStyle = 'rgba(201, 184, 255, 0.25)';
    ctx.beginPath();
    ctx.moveTo(p.panelX + 20, p.panelY + 182);
    ctx.lineTo(p.panelX + p.panelW - 20, p.panelY + 182);
    ctx.stroke();
    ctx.fillStyle = '#e8ecff';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText('Seed & Harvest Inventory', p.panelX + 20, p.panelY + 214);
    var y = p.panelY + 244;
    window.MG.CROPS.forEach(function (crop) {
      ctx.fillStyle = crop.petal;
      ctx.beginPath();
      ctx.arc(p.panelX + 30, y - 5, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8ecff';
      ctx.font = '16px Georgia, serif';
      ctx.fillText(crop.name, p.panelX + 46, y);
      ctx.fillStyle = '#ffd166';
      ctx.fillText('seeds ' + state.seeds[crop.id], p.panelX + 220, y);
      ctx.fillStyle = '#8fd0a5';
      ctx.fillText('harvested ' + state.harvested[crop.id], p.panelX + 310, y);
      y += 30;
    });
    ctx.fillStyle = '#8fa0d8';
    ctx.font = '14px Georgia, serif';
    ctx.fillText('Watered crops grow one stage each night.', p.panelX + 20, p.panelY + 424);
    ctx.fillText('Pests left overnight eat a crop and cost a heart.', p.panelX + 20, p.panelY + 446);
  }

  function drawToolbar(ctx, state) {
    var p = LAYOUT;
    ctx.textAlign = 'left';
    window.MG.CROPS.forEach(function (crop, i) {
      var r = seedButtonRect(i);
      var selected = state.tool === 'plant' && state.selectedSeed === crop.id;
      ctx.fillStyle = selected ? '#3a2f6e' : 'rgba(10, 16, 44, 0.85)';
      roundRect(ctx, r.x, r.y, r.w, r.h, 10);
      ctx.fill();
      ctx.strokeStyle = selected ? '#c9b8ff' : 'rgba(201, 184, 255, 0.3)';
      ctx.lineWidth = selected ? 3 : 1;
      roundRect(ctx, r.x, r.y, r.w, r.h, 10);
      ctx.stroke();
      ctx.fillStyle = crop.petal;
      ctx.beginPath();
      ctx.arc(r.x + 20, r.y + 22, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8ecff';
      ctx.font = 'bold 15px Georgia, serif';
      ctx.fillText(crop.name, r.x + 34, r.y + 27);
      ctx.fillStyle = '#ffd166';
      ctx.font = '14px Georgia, serif';
      ctx.fillText(crop.seedPrice + ' coins · own ' + state.seeds[crop.id], r.x + 14, r.y + 52);
      ctx.fillStyle = '#8fa0d8';
      ctx.fillText('grows ' + crop.days + 'd · pays ' + crop.payout, r.x + 14, r.y + 68);
    });
    var tools = [
      { name: 'water', label: 'Watering Can (W)' },
      { name: 'harvest', label: 'Harvest (H)' },
      { name: 'squash', label: 'Squash Pest (Q)' },
    ];
    tools.forEach(function (t) {
      var r = toolRect(t.name);
      var selected = state.tool === t.name;
      ctx.fillStyle = selected ? '#3a2f6e' : 'rgba(10, 16, 44, 0.85)';
      roundRect(ctx, r.x, r.y, r.w, r.h, 10);
      ctx.fill();
      ctx.strokeStyle = selected ? '#c9b8ff' : 'rgba(201, 184, 255, 0.3)';
      ctx.lineWidth = selected ? 3 : 1;
      roundRect(ctx, r.x, r.y, r.w, r.h, 10);
      ctx.stroke();
      ctx.fillStyle = '#e8ecff';
      ctx.font = 'bold 16px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(t.label, r.x + r.w / 2, r.y + 44);
      ctx.textAlign = 'left';
    });
    var mute = toolRect('mute');
    ctx.fillStyle = 'rgba(10, 16, 44, 0.85)';
    roundRect(ctx, mute.x, mute.y, mute.w, mute.h, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(201, 184, 255, 0.3)';
    roundRect(ctx, mute.x, mute.y, mute.w, mute.h, 10);
    ctx.stroke();
    ctx.fillStyle = '#e8ecff';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(window.MG.sound.isMuted() ? 'Unmute (M)' : 'Mute (M)', mute.x + mute.w / 2, mute.y + 44);
    ctx.textAlign = 'left';
    var end = toolRect('endday');
    ctx.fillStyle = state.gameOver ? '#3a4470' : '#2f6e4a';
    roundRect(ctx, end.x, end.y, end.w, end.h, 10);
    ctx.fill();
    ctx.strokeStyle = '#8fd0a5';
    ctx.lineWidth = 2;
    roundRect(ctx, end.x, end.y, end.w, end.h, 10);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('End Day (Enter)', end.x + end.w / 2, end.y + 45);
    ctx.textAlign = 'left';
    var toolName =
      state.tool === 'plant'
        ? 'Planting: ' + window.MG.cropById(state.selectedSeed).name
        : state.tool === 'water'
          ? 'Tool: Watering Can'
          : state.tool === 'harvest'
            ? 'Tool: Harvest'
            : 'Tool: Squash Pest';
    ctx.fillStyle = '#e8ecff';
    ctx.font = '16px Georgia, serif';
    ctx.fillText(toolName + '   —   ' + state.message, 36, p.msgY);
  }

  function drawWateringCan(ctx, x, y) {
    ctx.save();
    ctx.translate(x + 14, y - 10);
    ctx.fillStyle = '#7ec8ff';
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7ec8ff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-14, -4);
    ctx.lineTo(-30, -14);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-30, -14);
    ctx.lineTo(-36, -6);
    ctx.stroke();
    ctx.fillStyle = '#a8d8ff';
    ctx.beginPath();
    ctx.arc(-36, -4, 3, 0, Math.PI * 2);
    ctx.arc(-31, 2, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawOverlay(ctx, state) {
    ctx.fillStyle = 'rgba(6, 9, 26, 0.72)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(13, 19, 56, 0.97)';
    roundRect(ctx, 340, 170, 600, 440, 18);
    ctx.fill();
    ctx.strokeStyle = '#c9b8ff';
    ctx.lineWidth = 2;
    roundRect(ctx, 340, 170, 600, 440, 18);
    ctx.stroke();
    ctx.textAlign = 'center';
    if (state.showTitle) {
      ctx.fillStyle = '#c9b8ff';
      ctx.font = 'bold 44px Georgia, serif';
      ctx.fillText('MOONPETAL', 640, 260);
      ctx.fillText('GARDEN', 640, 312);
      ctx.fillStyle = '#ffe9a8';
      ctx.font = '19px Georgia, serif';
      ctx.fillText('A moonlit garden game — plant, water, harvest.', 640, 356);
      ctx.fillStyle = '#e8ecff';
      ctx.font = '17px Georgia, serif';
      ctx.fillText('Buy seeds, plant them, water each day,', 640, 402);
      ctx.fillText('harvest ripe crops for coins. Squash pests', 640, 428);
      ctx.fillText('before nightfall or lose a heart.', 640, 454);
      ctx.fillStyle = '#8fd0a5';
      ctx.font = 'bold 20px Georgia, serif';
      ctx.fillText('21 days · 3 seasons · Click anywhere to start', 640, 516);
      ctx.fillStyle = '#8fa0d8';
      ctx.font = '15px Georgia, serif';
      ctx.fillText('Keys: 1–5 seeds · W water · H harvest · Q squash · Enter end day', 640, 556);
    } else if (state.gameOver) {
      ctx.fillStyle = '#c9b8ff';
      ctx.font = 'bold 40px Georgia, serif';
      ctx.fillText(state.won ? 'SEASON COMPLETE!' : 'GAME OVER', 640, 260);
      ctx.fillStyle = '#ffe9a8';
      ctx.font = 'bold 30px Georgia, serif';
      ctx.fillText('Final Score: ' + state.score, 640, 330);
      ctx.fillStyle = '#e8ecff';
      ctx.font = '19px Georgia, serif';
      ctx.fillText('Coins earned: ' + state.score + '   ·   Days played: ' + Math.min(state.day, 21), 640, 384);
      var totalHarvest = 0;
      window.MG.CROPS.forEach(function (crop) {
        totalHarvest += state.harvested[crop.id];
      });
      ctx.fillText('Crops harvested: ' + totalHarvest + '   ·   Hearts left: ' + state.hearts, 640, 416);
      ctx.fillStyle = '#8fd0a5';
      ctx.font = '19px Georgia, serif';
      ctx.fillText('Thank you for tending the Moonpetal Garden.', 640, 480);
      ctx.fillStyle = '#8fa0d8';
      ctx.font = '15px Georgia, serif';
      ctx.fillText('Refresh the page to plant a new garden.', 640, 524);
    }
    ctx.textAlign = 'left';
  }

  function render(ctx, state, time) {
    drawBackground(ctx, state, time);
    drawPlots(ctx, state, time);
    drawPanel(ctx, state);
    drawToolbar(ctx, state);
    drawHud(ctx, state);
    drawMoon(ctx);
    if (state.tool === 'water' && !state.gameOver && window.MG.mouse) {
      drawWateringCan(ctx, window.MG.mouse.x, window.MG.mouse.y);
    }
    if (state.showTitle || state.gameOver) drawOverlay(ctx, state);
  }

  window.MG = window.MG || {};
  window.MG.LAYOUT = LAYOUT;
  window.MG.plotRect = plotRect;
  window.MG.plotIndexAt = plotIndexAt;
  window.MG.seedButtonAt = seedButtonAt;
  window.MG.toolAt = toolAt;
  window.MG.pestAt = pestAt;
  window.MG.render = render;
})();
