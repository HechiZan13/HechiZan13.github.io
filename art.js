// 背景のアート演出: 流れ場(フローフィールド)に沿って光の粒が動き、軌跡が残る。
// ・マウスの近くでは粒が押しのけられ、光の渦ができる
// ・スクロールするほど映像は静かになり、文字が読みやすくなる
// 外部ライブラリは使わず Canvas 2D のみ。動きを減らす設定の人には静止画1枚だけ描く。
(function () {
  var c = document.getElementById('art');
  if (!c) return;
  var ctx = c.getContext('2d');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var base = parseFloat(c.dataset.base || '1');   // ページごとの基準の明るさ
  var W = 0, H = 0, dpr = 1, parts = [], t = 0;
  var mouse = { x: -9999, y: -9999, on: false };
  var BG = 'rgba(17,18,27,';                        // 背景色(style.css の --bg と合わせる)

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    c.width = W * dpr; c.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = BG + '1)'; ctx.fillRect(0, 0, W, H);
    var n = Math.max(500, Math.min(1700, Math.floor(W * H / 1700)));
    parts = [];
    for (var i = 0; i < n; i++) parts.push(spawn({}));
  }

  function spawn(p) {
    p.x = Math.random() * W; p.y = Math.random() * H;
    p.life = 160 + Math.random() * 320;
    p.h = 195 + Math.random() * 70;               // 青〜藍の範囲の色相
    return p;
  }

  // 流れ場: 3つの波を重ねてなめらかな向きを返す
  function angle(x, y) {
    return (Math.sin(x * 0.0017 + t * 0.12) +
            Math.cos(y * 0.0021 - t * 0.10) +
            Math.sin((x + y) * 0.0011 + t * 0.07)) * 1.25;
  }

  function step() {
    // 背景を少しずつ塗り重ねて、粒の軌跡をゆっくり消す
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = BG + '0.045)';
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineWidth = 1.4;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i], a = angle(p.x, p.y);
      var vx = Math.cos(a) * 1.6, vy = Math.sin(a) * 1.6;
      if (mouse.on) {                              // マウスから遠ざかる力
        var dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < 48000) {
          var f = (1 - d2 / 48000) * 4.2, d = Math.sqrt(d2) + 0.01;
          vx += (dx / d) * f + (-dy / d) * f * 0.6;  // 押しのけ + 少し回転
          vy += (dy / d) * f + (dx / d) * f * 0.6;
        }
      }
      var nx = p.x + vx, ny = p.y + vy;
      ctx.strokeStyle = 'hsla(' + p.h + ',80%,72%,0.6)';
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(nx, ny); ctx.stroke();
      p.x = nx; p.y = ny;
      if (--p.life < 0 || p.x < -20 || p.x > W + 20 || p.y < -20 || p.y > H + 20) spawn(p);
    }
    t += 0.016;
  }

  function loop() { step(); requestAnimationFrame(loop); }

  // スクロールで映像を静かにする(下へ行くほど暗く)
  function onScroll() {
    var k = Math.max(0.5, 1 - window.scrollY / (H * 1.4));
    c.style.opacity = (base * k).toFixed(3);
  }

  window.addEventListener('resize', resize);
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('pointermove', function (e) {
    mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = true;
    document.documentElement.style.setProperty('--mx', e.clientX + 'px');
    document.documentElement.style.setProperty('--my', e.clientY + 'px');
  }, { passive: true });
  window.addEventListener('pointerleave', function () { mouse.on = false; });

  resize(); onScroll();
  if (reduce) { for (var i = 0; i < 260; i++) step(); }   // 静止画1枚だけ
  else loop();
})();
