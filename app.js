const $=s=>document.querySelector(s), modal=$('#modal'),inside=$('#inside');
const escapeHTML=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
function updateThemeButton(){
  const dark=document.body.classList.contains('dark');
  $('#theme').innerHTML=icon(dark?'sun':'moon');
  $('#theme').setAttribute('aria-label',dark?'切换浅色模式':'切换深色模式');
}
$('#theme').onclick=()=>{
  const dark=document.body.classList.toggle('dark');
  try{localStorage.setItem('rf-theme',dark?'dark':'light')}catch{}
  updateThemeButton();
};
updateThemeButton();
function show(html,light=false){
modal.classList.toggle('light',light);inside.innerHTML=html;if(!modal.open)modal.showModal();modal.scrollTop=0}
$('.close').onclick=()=>modal.close();
modal.onclick=e=>{const r=modal.getBoundingClientRect();if(e.target===modal&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))modal.close()};
function picture(i){
i=(i+gallery.length)%gallery.length;
const {src,alt='',character='',artist='',date='',note=''}=gallery[i];
const fields=[['character','角色',character],['credit','画师',artist],['date','约稿日期',date],['details','备注',note]];
const info=fields.filter(([, ,value])=>value.trim()).map(([id,label,value])=>
  '<div><dt>'+label+'</dt><dd class="'+id+'">'+escapeHTML(value)+'</dd></div>'
).join('');
const sidebar=info?'<aside><h2>'+icon('paw')+'约稿信息</h2><dl>'+info+'</dl></aside>':'';
show('<div class="art-view"><img src="'+escapeHTML(src)+'" alt="'+escapeHTML(alt)+'">'+sidebar+'</div><div class="actions"><button aria-label="上一张">←</button><span aria-live="polite">'+(i+1)+' / '+gallery.length+'</span><button aria-label="下一张">→</button></div>',true);
let b=inside.querySelectorAll('button');b[0].onclick=()=>picture(i-1);b[1].onclick=()=>picture(i+1)}
document.addEventListener('keydown',e=>{if(modal.open&&modal.classList.contains('light')&&['ArrowRight','ArrowLeft'].includes(e.key))inside.querySelectorAll('button')[Number(e.key==='ArrowRight')].click()})
function render(){
let page=location.hash.slice(1)||'home';
if(!['home','about','gallery','study','journal'].includes(page)){
  location.replace('./404.html');
  return;
}
const home=page==='home';
$('#hero').hidden=!home;
document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+page));
const section=(id,sym,name,body)=>'<section><div class="row"><h2>'+icon(sym)+name+'</h2>'+(home?'<a class="more" href="#'+id+'">查看全部 '+icon('arrow')+'</a>':'')+'</div>'+body+'</section>';
const photos=section('gallery','pic',home?'最新约稿':'约稿画廊','<div class="grid">'+gallery.slice(0,home?4:undefined).map(({src,alt},i)=>'<button class="tile" data-photo="'+i+'" aria-haspopup="dialog"><img alt="'+escapeHTML(alt||('查看第 '+(i+1)+' 张约稿'))+'" src="'+escapeHTML(src)+'"></button>').join('')+'</div>');
const study=section('study','book','学习资料',resources.slice(0,home?3:undefined).map(([name,url])=>'<a class="entry" target="_blank" rel="noopener" href="'+escapeHTML(url)+'">'+escapeHTML(name)+' ↗</a>').join('')||'<div class="empty">还没有分享学习资料。</div>');
const journal=section('journal','pen','碎碎念',publicDiary.slice(0,home?3:undefined).map((d,i)=>'<button class="entry" data-post="'+i+'">'+escapeHTML(d.date)+'<b>'+escapeHTML(d.title)+'</b></button>').join('')||'<div class="empty">还没有公开的碎碎念。</div>');
const paragraphs=lines=>lines.map(line=>'<p>'+escapeHTML(line)+'</p>').join('');
const facts=profile.facts.map(([label,value])=>
  '<div><dt>'+escapeHTML(label)+'</dt><dd>'+escapeHTML(value)+'</dd></div>'
).join('');
const about=`
  <div class="profile">
    <img src="assets/portrait.png" alt="戴着黑框眼镜的崔铭哲">
    <div>
      <h2>${icon('paw')}${escapeHTML(profile.title)}</h2>
      ${paragraphs(profile.intro)}
      <a class="primary" href="#gallery">去看画廊 ${icon('arrow')}</a>
    </div>
  </div>
  <section class="profile-data">
    <div class="row"><h2>${icon('book')}崔铭哲的资料</h2></div>
    <dl class="facts">${facts}</dl>
  </section>
  <section class="profile-extras">
    <div class="row"><h2>${icon('pen')}杂碎设定</h2></div>
    <ol class="setting-list" role="list">
      ${profile.extras.map((text,i)=>`
        <li>
          <span class="setting-number" aria-hidden="true">#${String(i+1).padStart(2,'0')}</span>
          <p>${escapeHTML(text)}</p>
        </li>`).join('')}
    </ol>
  </section>`;
$('#content').innerHTML=({home:photos+'<div class="cols">'+study+journal+'</div>',gallery:photos,study,journal,about})[page];
window.scrollTo(0,0)}
$('#content').onclick=e=>{let b=e.target.closest('button');if(!b)return;if(b.dataset.photo!==undefined)return picture(+b.dataset.photo);let d=publicDiary[b.dataset.post];show('<small>'+escapeHTML(d.date)+'</small><h2>'+escapeHTML(d.title)+'</h2><p class="post">'+escapeHTML(d.body)+'</p>')};
window.onhashchange=()=>{modal.close();render()};render();
