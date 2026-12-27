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
