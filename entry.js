// 출퇴근 앱 입구. 개인 열쇠는 주소의 # 뒤에만 있어서 이 페이지를 올린 서버로는 가지 않아요.
(function () {
  'use strict';
  var APP = 'https://script.google.com/macros/s/AKfycbxZ7SSzctFStNxbJWV2visd7L1YZqyx19DLqOTqjjcJ7bfzlyp8O48etSurER8K8hJIOw/exec';
  var $ = function (id) { return document.getElementById(id); };
  var ua = navigator.userAgent;
  var m = /^#k=([0-9a-f]{32})$/.exec(location.hash);

  function box(h, p, label, href) {
    $('h').textContent = h; $('p').textContent = p;
    if (href) { $('go').textContent = label; $('go').href = href; $('go').hidden = false; }
    $('box').hidden = false;
  }
  // 다른 사람 링크로 바꿔 열어도 바로 바뀌게
  addEventListener('hashchange', function () { location.reload(); });

  if (!m) return box('링크를 다시 열어 주세요', '카톡으로 받은 내 링크를 눌러 주세요.');

  // 카카오톡 안에서는 홈 화면에 추가할 수 없어서 폰의 인터넷 앱으로 넘김
  if (/KAKAOTALK/i.test(ua)) {
    var out = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(location.href);
    box('인터넷 앱에서 열어 주세요', '카카오톡 안에서는 홈 화면에 추가할 수 없어요.', '인터넷 앱으로 열기', out);
    addEventListener('load', function () { setTimeout(function () { location.href = out; }, 300); });
    return;
  }

  var f = document.createElement('iframe');
  f.id = 'app'; f.title = '출퇴근'; f.allow = 'geolocation *'; f.referrerPolicy = 'no-referrer';
  f.src = APP + '?k=' + m[1] + '&f=1';

  // 앱이 다 그려질 때까지 로고를 보여 줌. 앱이 신호를 안 보내도 화면이 온 뒤 1.5초면 걷음
  // 숫자는 잰 값이 아니라 어림. 이 폰에서 지난번에 열린 시간에 맞춰 올라가고, 앱이 뜨면 바로 100%
  var t0 = Date.now(), took = 3000, over = false;
  try { took = Math.min(Math.max(Number(localStorage.getItem('took')) || took, 800), 15000); } catch (e) {}
  // 숫자만큼 로고가 위에서 아래로 채워짐
  var show = function (n, say) {
    $('pct').textContent = n + '%'; $('say').textContent = say;
    $('fill').style.clipPath = 'inset(0 0 ' + (100 - n) + '% 0)';
  };
  var step = setInterval(function () {
    var n = Math.floor(96 * (1 - Math.exp(-2.2 * (Date.now() - t0) / took)));
    show(n, n < 40 ? '연결 중' : '불러오는 중');
  }, 50);
  var ready = function () {
    if (over) return;
    over = true; clearInterval(step);
    show(100, '불러오는 중');
    $('wait').className = 'done';
    setTimeout(function () { $('wait').hidden = true; }, 280);
    try { localStorage.setItem('took', Date.now() - t0); } catch (e) {}
  };
  addEventListener('message', function (e) {
    if (e.data === 'attend-ready' && /^https:\/\/[a-z0-9-]+\.googleusercontent\.com$/.test(e.origin)) ready();
  });
  f.onload = function () { setTimeout(ready, 1500); };
  $('wait').hidden = false;
  document.body.appendChild(f);

  // 홈 화면에서 연 게 아니면 추가하는 법을 한 줄로 알려 줌
  var home = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  var off = false;
  try { off = localStorage.getItem('tip') === 'off'; } catch (e) {}
  if (!home && !off) {
    $('tipt').textContent = '홈 화면에 추가하면 편해요';
    $('tips').textContent = /iPhone|iPad|iPod/.test(ua) ? '공유 단추 → 홈 화면에 추가 → 추가 (공유가 안 보이면 ··· 먼저)'
      : /SamsungBrowser/.test(ua) ? '메뉴(줄 세 개) → 현재 페이지 추가 → 홈 화면'
      : '메뉴(점 세 개) → 홈 화면에 추가';
    $('tip').hidden = false;
    $('x').onclick = function () { $('tip').hidden = true; try { localStorage.setItem('tip', 'off'); } catch (e) {} };
  }
})();
