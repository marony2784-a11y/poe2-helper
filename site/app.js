// 다운로드 수 표시 (버튼 주소는 index.html 에 고정: releases/latest/download)
(function(){
  var REPO='marony2784-a11y/poe2-helper';
  var m=document.getElementById('dlmeta');
  function mb(n){return Math.round(n/1048576)+'MB';}
  fetch('https://api.github.com/repos/'+REPO+'/releases?per_page=100').then(function(r){return r.json();}).then(function(list){
    if(!Array.isArray(list)||!list.length) return;
    var total=0; list.forEach(function(rel){(rel.assets||[]).forEach(function(x){total+=x.download_count||0;});});
    var rel=list.find(function(r){return !r.draft&&!r.prerelease&&(r.assets||[]).some(function(x){return /\.zip$/i.test(x.name);});});
    if(!rel) return;
    var z=rel.assets.find(function(x){return /\.zip$/i.test(x.name);});
    m.textContent='Windows 10/11 · '+rel.tag_name+' · '+mb(z.size)+' · 지금까지 '+total.toLocaleString('ko-KR')+'번 받았어요';
  }).catch(function(){});
})();
// 소통방 버튼은 링크가 정해질 때까지 숨겨 둬요 (#community 는 display:none)
