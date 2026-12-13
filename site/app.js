// 다운로드 수 표시 (버튼 주소는 index.html 에 고정: releases/latest/download)
(function(){
  var REPO='marony2784-a11y/poe2-helper';
  var OLD=107; // 지운 옛 릴리스에서 받은 수 (v0.9.0: 107). 앞으로는 옛 릴리스를 지우지 않아요
  var m=document.getElementById('dlmeta');
  function mb(n){return Math.round(n/1048576)+'MB';}
  fetch('https://api.github.com/repos/'+REPO+'/releases?per_page=100').then(function(r){return r.json();}).then(function(list){
    if(!Array.isArray(list)||!list.length) return;
    var total=OLD; list.forEach(function(rel){(rel.assets||[]).forEach(function(x){total+=x.download_count||0;});});
    var rel=list.find(function(r){return !r.draft&&!r.prerelease&&(r.assets||[]).some(function(x){return /\.zip$/i.test(x.name);});});
    if(!rel) return;
    var z=rel.assets.find(function(x){return /\.zip$/i.test(x.name);});
    m.textContent='Windows 10/11 · '+rel.tag_name+' · '+mb(z.size)+' · 지금까지 '+total.toLocaleString('ko-KR')+'번 받았어요';
  }).catch(function(){});
})();
// 소통방 버튼은 링크가 정해질 때까지 숨겨 둬요 (#community 는 display:none)
// 맨 위 "최신 버전" 상자: 공지 파일(notice.json)에서 버전·날짜·내용을 가져와요
(function(){
  fetch('/notice.json?v='+Date.now()).then(function(r){return r.json();}).then(function(n){
    if(!n||!n.latest) return;
    var v=document.getElementById('newVer'), d=document.getElementById('newDate'), box=document.getElementById('whatsnew');
    if(!v||!box) return;
    var shown=(v.textContent.match(/[\d.]+/)||[''])[0];
    v.textContent='최신 '+n.latest;
    if(d) d.textContent=n.date?'('+n.date+')':'';
    if(n.latest!==shown&&n.latestNote){ // 홈페이지 글보다 새 버전이면 공지 내용으로 바꿔 보여 줘요
      var ul=box.querySelector('ul'); if(ul){ul.innerHTML='';n.latestNote.split(/,\s*/).forEach(function(t){var li=document.createElement('li');li.textContent=t;ul.appendChild(li);});}
    }
  }).catch(function(){});
})();
