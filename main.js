// オープニング制御とスクロール連動の表示アニメーション。
(function () {
  var body = document.body;
  var intro = document.getElementById('intro');

  // ヒーローの文字を表示開始する合図（body.ready）
  function ready() {
    body.classList.add('ready');
  }

  // オープニングを閉じる。多重実行しても安全にしておく
  function closeIntro() {
    if (!intro || intro.dataset.done) return;
    intro.dataset.done = '1';
    intro.classList.add('out');
    setTimeout(ready, 350);
    setTimeout(function () { intro.remove(); }, 1300);
    try { sessionStorage.setItem('introSeen', '1'); } catch (e) {}
  }

  var seen = false;
  try { seen = sessionStorage.getItem('introSeen') === '1'; } catch (e) {}

  // 確認用モード: URL末尾に ?intro を付けると、オープニングだけを毎回再生して閉じずに残す。
  // さらに &t=2.9 のように秒数を付けると、その時点のコマで停止する（スクリーンショット用）。
  var q = new URLSearchParams(location.search);
  if (intro && q.has('intro')) {
    if (q.has('t')) {
      var ms = parseFloat(q.get('t')) * 1000;
      intro.getAnimations({ subtree: true }).forEach(function (a) { a.pause(); a.currentTime = ms; });
    }
    return; // 自動で閉じない・スキップしない。ページ本体のアニメーションも動かさない
  }

  // 同じ訪問中の2回目以降や、動きを減らす設定のときは省略する
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!intro || seen || reduce) {
    if (intro) intro.remove();
    ready();
  } else {
    setTimeout(closeIntro, 5200);        // 自動で閉じる（ロゴ描画と文字の表示が終わってから）
    intro.addEventListener('click', closeIntro); // クリックでスキップ
  }

  // スクロールに合わせて要素をふわっと表示
  var items = document.querySelectorAll('.rv');
  if (!('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('in'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
  items.forEach(function (el) { io.observe(el); });
})();
