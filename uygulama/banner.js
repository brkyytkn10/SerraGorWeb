/*
 * Ana sayfada uygulama tanıtımı.
 * - iPhone Safari: Apple'ın kendi üst bandı çıkar (sayfadaki apple-itunes-app etiketi); burada bir şey eklenmez.
 * - iPhone'da diğer tarayıcılar (Instagram, Chrome…): üstte kapatılabilir "İndir" bandı.
 * - Bilgisayar: sol altta kapatılabilir küçük kart (QR kod ve App Store bağlantısı).
 * - Android: uygulama yalnızca iPhone için olduğundan gösterilmez.
 * Kapatınca 30 gün görünmez (yalnızca bu tarayıcıda, localStorage).
 */
(function () {
  var STORE = 'https://apps.apple.com/tr/app/id6842944981';
  var KEY = 'dotw-uygulama-bandi';
  var DAYS = 30;
  try {
    var closed = Number(localStorage.getItem(KEY) || 0);
    if (closed && Date.now() - closed < DAYS * 864e5) return;
  } catch (e) { /* gizli sekme: her seferinde gösterilir */ }

  var ua = navigator.userAgent;
  var ios = /iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var android = /Android/.test(ua);
  var otherIosBrowser = /CriOS|FxiOS|EdgiOS|OPiOS|Instagram|FBAN|FBAV|Line\/|GSA\//.test(ua);
  var desktop = !ios && !android && window.matchMedia('(min-width: 901px) and (hover: hover)').matches;

  if (android || (ios && !otherIosBrowser)) return;
  if (!ios && !desktop) return;

  var css = '' +
    '.dotw-band{display:flex;align-items:center;gap:10px;padding:10px 12px 10px 8px;background:#fbf8f3;border-bottom:1px solid #e8e1d6;font-family:inherit;animation:dotwDown .35s ease-out}' +
    '.dotw-band .x{border:0;background:none;width:28px;height:28px;font-size:20px;line-height:1;color:#8a8478;cursor:pointer}' +
    '.dotw-band img{width:44px;height:44px;border-radius:11px;box-shadow:0 1px 3px rgba(0,0,0,.15)}' +
    '.dotw-band .t{flex:1;min-width:0;line-height:1.25}' +
    '.dotw-band b{display:block;font-size:14px;color:#1f2a24}' +
    '.dotw-band span{display:block;font-size:12px;color:#6b665c;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.dotw-band a{background:#24594F;color:#fff;font-weight:600;font-size:14px;padding:8px 16px;border-radius:999px;text-decoration:none}' +
    '.dotw-card{position:fixed;left:24px;bottom:24px;z-index:999;width:300px;background:#fffdf9;border-radius:20px;padding:18px;box-shadow:0 18px 50px rgba(20,40,30,.22);border:1px solid #ece5d9;font-family:inherit;animation:dotwUp .5s cubic-bezier(.2,.9,.3,1.2)}' +
    '.dotw-card .x{position:absolute;top:8px;right:8px;border:0;background:#f2ede4;width:28px;height:28px;border-radius:50%;font-size:17px;line-height:1;color:#6b665c;cursor:pointer}' +
    '.dotw-card .x:hover{background:#e7e0d4}' +
    '.dotw-card .h{display:flex;align-items:center;gap:12px;padding-right:24px}' +
    '.dotw-card .h img{width:48px;height:48px;border-radius:12px;box-shadow:0 1px 3px rgba(0,0,0,.15)}' +
    '.dotw-card .h b{display:block;font-size:15px;color:#1f2a24}' +
    '.dotw-card .h span{font-size:12.5px;color:#6b665c}' +
    '.dotw-card p{margin:12px 0 14px;font-size:13.5px;line-height:1.45;color:#3d4640}' +
    '.dotw-card .r{display:flex;align-items:center;gap:14px}' +
    '.dotw-card .r img.q{width:76px;height:76px;border-radius:8px;background:#fff;padding:4px;border:1px solid #ece5d9}' +
    '.dotw-card .r a.s img{height:40px;display:block}' +
    '.dotw-card .r a.m{display:block;margin-top:8px;font-size:12.5px;color:#24594F}' +
    '@keyframes dotwDown{from{transform:translateY(-100%);opacity:0}to{transform:none;opacity:1}}' +
    '@keyframes dotwUp{from{transform:translateY(30px);opacity:0}to{transform:none;opacity:1}}' +
    '@media (prefers-reduced-motion:reduce){.dotw-band,.dotw-card{animation:none}}';
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  function close(el) {
    try { localStorage.setItem(KEY, String(Date.now())); } catch (e) { /* yok say */ }
    el.remove();
  }

  var icon = '/uygulama/img/app-icon.png';
  var el = document.createElement(ios ? 'div' : 'aside');
  if (ios) {
    el.className = 'dotw-band';
    el.setAttribute('role', 'region');
    el.setAttribute('aria-label', 'Uygulamayı indirin');
    el.innerHTML =
      '<button class="x" type="button" aria-label="Kapat">×</button>' +
      '<img src="' + icon + '" alt="">' +
      '<div class="t"><b>Diet on the World</b><span>Etiket okuyucu ve tarifler · Ücretsiz</span></div>' +
      '<a href="' + STORE + '" rel="noopener">İndir</a>';
    document.body.insertBefore(el, document.body.firstChild);
  } else {
    el.className = 'dotw-card';
    el.setAttribute('aria-label', 'iPhone uygulamamız');
    el.innerHTML =
      '<button class="x" type="button" aria-label="Kapat">×</button>' +
      '<div class="h"><img src="' + icon + '" alt=""><div><b>Diet on the World</b><span>iPhone uygulamamız · Ücretsiz</span></div></div>' +
      '<p>Paketli ürünün etiketini okutun, tarifleri adım adım pişirin, her gün bir beslenme bilgisi okuyun.</p>' +
      '<div class="r"><img class="q" src="/uygulama/img/app-store-qr.svg" alt="App Store bağlantısının QR kodu">' +
      '<div><a class="s" href="' + STORE + '" target="_blank" rel="noopener"><img src="https://toolbox.marketingtools.apple.com/api/v2/badges/download-on-the-app-store/black/tr-tr" alt="App Store\'dan indirin"></a>' +
      '<a class="m" href="/uygulama/">Uygulamayı tanıyın →</a></div></div>';
    // Sayfa açılır açılmaz değil, biraz okuduktan sonra
    setTimeout(function () { document.body.appendChild(el); }, 2500);
  }
  el.querySelector('.x').addEventListener('click', function () { close(el); });
})();
