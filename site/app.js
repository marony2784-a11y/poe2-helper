// 다운로드 버튼과 누적 다운로드 수 (GitHub 릴리스에서 읽어 옴)
(function(){
  var REPO='marony2784-a11y/poe2-helper';
  var a=document.getElementById('dl'), m=document.getElementById('dlmeta');
  function mb(n){return Math.round(n/1048576)+'MB';}
  fetch('https://api.github.com/repos/'+REPO+'/releases?per_page=100').then(function(r){return r.json();}).then(function(list){
    if(!Array.isArray(list)||!list.length) return;
    var total=0; list.forEach(function(rel){(rel.assets||[]).forEach(function(x){total+=x.download_count||0;});});
    var rel=list.find(function(r){return !r.draft&&!r.prerelease&&(r.assets||[]).some(function(x){return /\.zip$/i.test(x.name);});});
    if(!rel) return;
    var z=rel.assets.find(function(x){return /\.zip$/i.test(x.name);});
    a.href=z.browser_download_url; a.classList.remove('off');
    a.textContent='무료 다운로드 ('+rel.tag_name+')';
    m.textContent='Windows 10/11 · '+mb(z.size)+' · 지금까지 '+total.toLocaleString('ko-KR')+'번 받았어요';
  }).catch(function(){});
})();
// 소통방 (notice.json 의 community 주소가 있으면 보여 줘요)
fetch('notice.json?v=' + Date.now()).then(function (r) { return r.json(); }).then(function (n) {
  if (!n || !n.community) return;
  var b = document.getElementById('commBtn');
  b.href = n.community; if (n.communityLabel) b.textContent = n.communityLabel + ' 들어가기';
  document.getElementById('community').style.display = '';
}).catch(function () {});

