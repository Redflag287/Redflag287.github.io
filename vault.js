(()=>{
const storage='rf-journal-v1',enc=new TextEncoder(),bytes=n=>crypto.getRandomValues(new Uint8Array(n));
let key,salt,entries,source,last=0,taps=0,timer,session=0;
const lock=()=>{session++;key=salt=entries=source=null;clearTimeout(timer);inside.replaceChildren()};
modal.addEventListener('close',lock);
window.addEventListener('pagehide',()=>{modal.close();lock()});
function reset(){clearTimeout(timer);if(key)timer=setTimeout(()=>modal.close(),600000)}
for(let evt of ['input','click','keydown'])modal.addEventListener(evt,reset);
$('#mark').onclick=()=>{
const now=Date.now();taps=now-last<800?taps+1:1;last=now;
if(taps===5){taps=0;login()}
};
function login(backup){
try{source=localStorage.getItem(storage)}catch{return show('无法访问浏览器存储。')}
const raw=backup||source;
show('<h2>私人日记</h2><p>'+(backup?'输入备份的口令，验证后恢复。':raw?'输入口令解锁本机日记。':'首次使用请设置独立长口令。忘记口令无法找回，清除浏览器数据前请导出加密备份。')+'</p><form id="login"><input type="password" id="pass" aria-label="口令" placeholder="口令（至少 12 个字符）" required minlength="12" autocomplete="off">'+(raw?'':'<input type="password" id="repeat" placeholder="再次输入口令" required autocomplete="off">')+'<p id="error" role="alert"></p><button class="primary">'+(raw?'解锁':'创建日记本')+'</button></form><div class="actions"><label>从加密备份恢复<input id="restore" type="file" accept=".json" hidden></label></div>');
$('#restore').onchange=async e=>{const f=e.target.files[0];if(f&&f.size<30000000){const data=await f.text();if(modal.open)login(data)}};
$('#login').onsubmit=async e=>{
e.preventDefault();const pw=$('#pass').value,stamp=session;
if(!raw&&pw!==$('#repeat').value)return $('#error').textContent='两次输入不一致';
e.target.querySelector('button').disabled=true;
try{
const data=raw?JSON.parse(raw):null;
const s=raw?new Uint8Array(data.salt):bytes(16);
const base=await crypto.subtle.importKey('raw',enc.encode(pw),'PBKDF2',false,['deriveKey']);
const k=await crypto.subtle.deriveKey({name:'PBKDF2',salt:s,iterations:600000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
const list=raw?JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:new Uint8Array(data.iv)},k,new Uint8Array(data.cipher)))):publicDiary.map(d=>({...d,open:true}));
if(!Array.isArray(list)||stamp!==session||!modal.open)return;
if(backup&&source&&!confirm('恢复将覆盖本浏览器的日记，请确认已备份。继续吗？'))return login();
salt=s;key=k;entries=list;
if(!raw||backup)await save(list);else dashboard()
}catch(err){if(stamp!==session)return;key=null;entries=null;$('#error').textContent=raw?'口令错误或备份无效。':'创建失败，请使用支持 Web Crypto 的浏览器和 HTTPS。';e.target.querySelector('button').disabled=false}
}}
async function save(list){
const iv=bytes(12),stamp=session;
const cipher=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(JSON.stringify(list))));
if(stamp!==session||!modal.open)return;
if(localStorage.getItem(storage)!==source)throw Error('conflict');
const value=JSON.stringify({salt:[...salt],iv:[...iv],cipher:[...cipher]});
localStorage.setItem(storage,value);source=value;entries=list;dashboard()
}
function download(name,data){
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/octet-stream'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
function dashboard(){
reset();show('<h2>我的日记</h2><div class="actions"><button class="primary" id="new">写日记</button><button id="backup">加密备份</button><button id="export">导出公开版</button><button id="lock">锁定</button></div><p><small>仅保存在当前浏览器，闲置 10 分钟自动锁定。公开版需替换网站的 diary.js 后重新发布。</small></p>'+entries.map((d,i)=>'<button class="entry" data-i="'+i+'">'+escapeHTML(d.date)+' · '+(d.open===true?'公开版':'私密')+'<b>'+escapeHTML(d.title)+'</b></button>').join(''));
$('#new').onclick=()=>edit(-1);$('#lock').onclick=()=>modal.close();
inside.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>edit(+b.dataset.i));
$('#backup').onclick=()=>download('RF-backup-'+Date.now()+'.json',source);
$('#export').onclick=()=>{
const posts=entries.filter(x=>x.open===true).map(({title,date,body})=>({title,date,body}));
if(confirm('将导出 '+posts.length+' 篇明文日记，替换网站的全部公开日记。请核对标题：\n'+posts.map(d=>d.title).join('\n')))download('diary.js','window.publicDiary = '+JSON.stringify(posts)+';')
}}
function edit(i){
const d=entries[i]||{title:'',date:new Date().toLocaleDateString('sv-SE'),body:''};
show('<h2>写日记</h2><form id="editor"><input id="title" placeholder="标题" required maxlength="100"><input id="date" type="date" required><textarea id="body" placeholder="今天发生了什么？" required></textarea><select id="scope"><option value="private">私密 · 仅本机加密保存</option><option value="public">公开 · 纳入下次公开导出</option></select><small>请及时保存。关闭或闲置 10 分钟会丢弃未保存的修改。已公开的内容可能留在 Git 历史中。</small><div class="actions"><button class="primary">保存</button><button type="button" id="cancel">取消</button>'+(i>=0?'<button type="button" id="delete">删除</button>':'')+'</div></form>');
for(let field of ['title','date','body'])$('#'+field).value=d[field];
$('#scope').value=d.open===true?'public':'private';
const commit=list=>save(list).catch(()=>alert('保存失败，可能空间不足或其他页面已修改日记。请先保留草稿。'));
$('#cancel').onclick=dashboard;
if(i>=0)$('#delete').onclick=()=>{if(confirm('确定删除这篇日记？'))commit(entries.filter((_,n)=>n!==i))};
$('#editor').onsubmit=e=>{e.preventDefault();const list=entries.slice(),item={title:$('#title').value,date:$('#date').value,body:$('#body').value,open:$('#scope').value==='public'};if(i<0)list.unshift(item);else list[i]=item;commit(list.sort((a,b)=>b.date.localeCompare(a.date)))}
}
})();
