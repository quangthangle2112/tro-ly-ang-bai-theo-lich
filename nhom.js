// ---------- ĐĂNG NHÓM: TÍNH (trợ lý 21:20 dùng lại khối này) ----------
let groups={},gposts={};   // gposts: "YYYY-MM-DD" -> {date,items:[{gid,time,lot,k,posted,text?}]}
const NGHI=7;              // một lô không lặp lại trong cùng nhóm dưới 7 ngày
const moiNgay=()=>Math.min(10,Math.max(1,+((settings.nhom||{}).moiNgay)||3));
function gioNhom(n){const T=(settings.slots&&settings.slots.length?settings.slots:["11:30","20:00"]).slice().sort();return n<=T.length?T.slice(-n):[...Array(n)].map((_,i)=>T[i%T.length]).sort()}
const cachNgay=(a,b)=>Math.abs(Date.parse(a)-Date.parse(b))/864e5;
const coGia=l=>/\d/.test((l.v||{}).gia||"");
// Lượt đã đăng, cộng lượt đang chờ từ hôm nay trở đi. Bài quá ngày mà không đăng thì không tính.
function luotNhom(today){const out=[];for(const [d,g] of Object.entries(gposts))for(const it of g.items||[])if(it.posted||d>=today)out.push({...it,date:d});return out}
function soanNgay(date,today,gioNay){
  const keep=((gposts[date]||{}).items||[]).filter(x=>x.posted),hist=luotNhom(today).filter(x=>x.date!==date||x.posted),ly=[];
  const cuoi=g=>hist.filter(x=>x.gid===g.id).map(x=>x.date).sort().pop()||"";
  const G=Object.values(groups).filter(g=>g.bat!==false&&!g.cam&&!keep.some(x=>x.gid===g.id)).sort((a,b)=>cuoi(a).localeCompare(cuoi(b))||(a.tao||0)-(b.tao||0)||a.id.localeCompare(b.id));
  const L=Object.values(lots).filter(l=>(l.status||"Đang bán")==="Đang bán"&&(l.v||{}).gia);
  let T=gioNhom(moiNgay());keep.forEach(x=>{const i=T.indexOf(x.time);if(i>=0)T.splice(i,1)});
  if(date===today)T=T.filter(t=>t>gioNay);
  if(!G.length&&!keep.length)ly.push("Chưa có nhóm nào đăng được.");
  if(!L.length)ly.push("Kho chưa có lô Đang bán có giá.");
  if(date===today&&!T.length)ly.push("Hôm nay đã qua hết khung giờ.");
  const moi=[];
  if(L.length)for(const g of G){if(moi.length>=T.length)break;
    const dem=id=>hist.concat(moi).filter(x=>x.lot===id).length,nay=id=>moi.concat(keep).filter(x=>x.lot===id).length;
    const c=L.filter(l=>!g.gia||coGia(l)),d=c.filter(l=>!hist.some(x=>x.gid===g.id&&x.lot===l.id&&cachNgay(x.date,date)<NGHI)).sort((a,b)=>nay(a.id)-nay(b.id)||dem(a.id)-dem(b.id)||(a.updated||0)-(b.updated||0));
    if(!c.length){ly.push(`${g.ten}: nhóm bắt ghi giá, chưa có lô nào ghi giá bằng số.`);continue}
    if(!d.length){ly.push(`${g.ten}: lô đang có đã đăng ở đây trong ${NGHI} ngày.`);continue}
    moi.push({gid:g.id,time:T[moi.length],lot:d[0].id,k:dem(d[0].id),posted:false})}
  return{items:keep.concat(moi).sort((a,b)=>a.time.localeCompare(b.time)),ly}}
// Bản ngắn cho nhóm: tiêu đề đổi theo lượt, 3 tiện ích xoay vòng, pháp lý, giá, chữ ký.
function tinNhom(it){if(it.text)return it.text;const l=lots[it.lot];if(!l)return"";const v=l.v||{},k=it.k||0;
  const td=post(l,k).text.split("\n")[0],all=list(l.sel).out,co=all.filter(x=>!td.includes(x.t)),u=co.length?co:all,r=u.length?k%u.length:0;
  const ti=u.slice(r).concat(u.slice(0,r)).slice(0,3).map(x=>x.m<=50&&!x.txt.endsWith("p")?`Ngay sát ${x.t}`:`Cách ${x.t} ${x.txt}`);
  const pl=((l.chip||{}).phaply||[]).filter(x=>!td.startsWith(x)).join(", "),gia=v.gia?`Giá: ${v.gia}`:"";
  const than=[[...ti,pl,gia],[pl,...ti,gia],[gia,...ti,pl]][k%3].filter(Boolean);
  return [td,"",...than,"",(settings.ky||KY_MD).trim()].join("\n")}
// ---------- ĐĂNG NHÓM: MÀN HÌNH ----------
let gEdit="";
const gioNay=()=>{const d=new Date();return String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")};
const dangGo=box=>{const a=document.activeElement;return a&&box.contains(a)&&(a.tagName==="TEXTAREA"||a.type==="text")};
function linkNhom(s){const m=String(s).match(/https?:\/\/[^\s|]+|(?:[a-z]+\.)?facebook\.com\/[^\s|]+/i);if(!m)return null;let u;try{u=new URL(/^http/i.test(m[0])?m[0]:"https://"+m[0])}catch(e){return null}
  if(!/(^|\.)facebook\.com$/i.test(u.hostname))return null;const p=u.pathname.match(/^\/(groups|share\/g)\/([\w.-]+)/);if(!p||/^(feed|joins|discover|create)$/.test(p[2]))return null;
  return{raw:m[0],key:p[2],link:`https://www.facebook.com/${p[1]}/${p[2]}`}}
function renderNhom(){const t0=ymd(new Date()),t1=ymd(addD(new Date(),1)),G=Object.values(groups).sort((a,b)=>(a.tao||0)-(b.tao||0)||a.id.localeCompare(b.id));
  const on=G.filter(g=>g.bat!==false&&!g.cam).length;$("gSo").textContent=G.length?`${G.length} nhóm, ${on} nhóm đang đăng`:"chưa có nhóm nào";
  document.querySelector(".gw").classList.toggle("moi",!G.length);$("gN").innerHTML=[1,2,3,4,5,6,7,8,9,10].map(n=>`<option${n===moiNgay()?" selected":""}>${n}</option>`).join("");$("gGio").textContent="Giờ đăng: "+gioNhom(moiNgay()).join(" · ");
  if(!dangGo($("gBai")))$("gBai").innerHTML=[t0,t1].map(date=>{const items=((gposts[date]||{}).items||[]).slice().sort((a,b)=>a.posted-b.posted||a.time.localeCompare(b.time)),xong=items.filter(x=>x.posted).length;
    return `<section data-d="${date}"><h2>${date===t0?"Hôm nay":"Ngày mai"} <small>${fmtD(date)}${items.length?` · đã đăng ${xong}/${items.length}`:""}</small></h2>
    <div class="bar"><button class="btn o s gsoan" type="button">${items.length?"Soạn lại bài chưa đăng":"Soạn bài"}</button></div>
    ${items.length?`<div class="gb">${items.map(it=>cardNhom(date,it)).join("")}</div>`:`<p class="hint">${date===t0?"Chưa có bài nhóm cho hôm nay.":"Trợ lý tự soạn lúc 21:20. Muốn xem ngay thì bấm \"Soạn bài\"."}</p>`}</section>`}).join("");
  if(!dangGo($("gDs")))$("gDs").innerHTML=G.length?G.map(g=>{const h=Object.values(gposts).flatMap(d=>(d.items||[]).filter(x=>x.posted&&x.gid===g.id).map(()=>d.date)).sort();
    return `<div class="gn${g.bat===false||g.cam?" off":""}" data-id="${esc(g.id)}"><input type="text" class="gten" value="${esc(g.ten)}" aria-label="Tên nhóm"><small>${h.length?`Đã đăng ${h.length} bài, gần nhất ${fmtD(h[h.length-1])}`:"Chưa đăng bài nào"}${g.hoi?` · ${+g.hoi} khách hỏi`:""}</small>
    <div class="chips"><button type="button" class="c" data-f="bat" aria-pressed="${g.bat!==false}">Đăng</button><button type="button" class="c" data-f="gia" aria-pressed="${!!g.gia}">Bắt ghi giá</button><button type="button" class="c" data-f="cam" aria-pressed="${!!g.cam}">Cấm môi giới</button></div>
    <div class="bar"><a class="btn o s" href="${esc(g.link)}" target="_blank" rel="noopener">Mở nhóm</a><button type="button" class="btn o s ghoi">+1 khách hỏi</button><button type="button" class="btn o s gxoa">Xóa</button></div></div>`}).join(""):`<p class="hint">Dán link nhóm vào ô phía trên rồi bấm "Thêm nhóm".</p>`}
function cardNhom(date,it){const g=groups[it.gid],l=lots[it.lot],key=date+"|"+it.gid,het=!l||((l.status||"Đang bán")!=="Đang bán");
  const us=l?photoUrls(l):[],m=us.length?(it.k||0)%us.length:0,ph=us.slice(m).concat(us.slice(0,m)).slice(0,6);
  const head=`<div class="gh"><b class="tm">${esc(it.time)}</b><span><b>${esc(g?g.ten:"Nhóm đã xóa")}</b><small>${l?esc(ten(l)):"Lô không còn trong kho"}</small></span></div>`;
  if(it.posted)return `<div class="card done" data-g="${esc(it.gid)}">${head}<div class="bar"><span class="tag ok">Đã đăng</span><button type="button" class="btn o s gdone">Bỏ đánh dấu</button></div></div>`;
  if(!g||het)return `<div class="card" data-g="${esc(it.gid)}">${head}<div class="warn">${!g?"Nhóm này đã bị xóa.":l?"Lô "+esc(l.status.toLowerCase())+", không đăng nữa.":"Lô đã bị xóa khỏi kho."}</div><div class="bar"><button type="button" class="btn o s gbo">Bỏ bài này</button></div></div>`;
  const t=tinNhom(it),w=[];if(g.gia&&!coGia(l))w.push("Nhóm này bắt ghi giá nhưng lô chưa có giá bằng số.");if(!us.length)w.push("Lô chưa có ảnh, thêm ở Kho lô.");
  return `<div class="card" data-g="${esc(it.gid)}">${head}${ph.length?`<div class="ph">${ph.map((u,i)=>`<figure class="${i?"":"cov"}"><img src="${u}" alt="Ảnh ${i+1}">${i?"":"<figcaption>Ảnh bìa</figcaption>"}</figure>`).join("")}</div>`:""}
  ${gEdit===key?`<textarea class="gtxt" rows="11" aria-label="Sửa tin">${esc(t)}</textarea>`:`<div class="paper">${esc(t)}</div>`}${w.length?`<div class="warn">${w.join(" ")}</div>`:""}
  <div class="bar">${gEdit===key?`<button type="button" class="btn s gluu">Lưu chữ</button><button type="button" class="btn o s ghuy">Hủy</button>`:`<a class="btn gmo" href="${esc(g.link)}" target="_blank" rel="noopener">Copy tin và mở nhóm</a>${ph.length?`<button type="button" class="btn o ganh">Copy ảnh bìa</button>`:""}<button type="button" class="btn o gdone">Đã đăng</button><button type="button" class="btn o s gcp">Chỉ copy tin</button><button type="button" class="btn o s gsua">Sửa chữ</button><button type="button" class="btn o s gbo">Bỏ bài này</button>`}</div><div class="msg" role="status"></div></div>`}
const luuGP=(date,items)=>{gposts[date]={date,items};save("gposts/"+date,gposts[date]);renderNhom()};
$("gThem").value=ls.get("gthem","");$("gThem").addEventListener("input",()=>ls.set("gthem",$("gThem").value));
$("gAdd").addEventListener("click",()=>{const loi=[];let ok=0,trung=0;for(const s of $("gThem").value.split("\n")){if(!s.trim())continue;const k=linkNhom(s);if(!k){loi.push(s);continue}
    const id="g"+k.key.replace(/[^\w-]/g,"_");if(groups[id]){trung++;continue}
    const t=s.replace(k.raw,"").replace(/^[\s|:.,\-–\d)]+(?=\D)|[\s|:,\-–]+$/g,"").trim();groups[id]={id,ten:t||"Nhóm "+k.key,link:k.link,bat:true,gia:false,cam:false,hoi:0,tao:Date.now()+ok};luuG(id);ok++}
  $("gThem").value=loi.join("\n");ls.set("gthem",$("gThem").value);
  $("gMsg").textContent=[ok?`Đã thêm ${ok} nhóm.`:"",trung?`${trung} nhóm đã có sẵn.`:"",loi.length?`${loi.length} dòng còn lại không phải link nhóm Facebook, link đúng có dạng facebook.com/groups/…`:""].filter(Boolean).join(" ")||"Dán ít nhất một link nhóm.";renderNhom()});
function luuG(id){const {id:_,...b}=groups[id];save("groups/"+id,b)}
$("gN").addEventListener("change",e=>{settings.nhom={...(settings.nhom||{}),moiNgay:+e.target.value};save("settings/main",settings);renderNhom()});
$("gDs").addEventListener("change",e=>{const b=e.target.closest(".gn");if(!b||!e.target.matches(".gten"))return;const g=groups[b.dataset.id];if(!g)return;g.ten=e.target.value.trim()||g.ten;luuG(g.id)});
$("gDs").addEventListener("click",async e=>{const b=e.target.closest(".gn"),g=b&&groups[b.dataset.id];if(!g)return;const f=e.target.closest("[data-f]");
  if(f){const k=f.dataset.f;g[k]=k==="bat"?g.bat===false:!g[k];luuG(g.id);renderNhom()}
  if(e.target.closest(".ghoi")){g.hoi=(+g.hoi||0)+1;luuG(g.id);renderNhom()}
  if(e.target.closest(".gxoa")&&await ask(`Xóa nhóm "${g.ten}" khỏi danh sách? Nhóm trên Facebook không bị ảnh hưởng.`)){delete groups[g.id];del("groups/"+g.id);renderNhom()}});
$("gBai").addEventListener("click",async e=>{const sec=e.target.closest("section");if(!sec)return;const date=sec.dataset.d;
  if(e.target.closest(".gsoan")){const co=((gposts[date]||{}).items||[]).some(x=>!x.posted&&x.text);if(co&&!await ask("Soạn lại sẽ bỏ các bài anh đã sửa chữ. Tiếp tục?"))return;
    const r=soanNgay(date,ymd(new Date()),gioNay());gEdit="";if(r.items.length||gposts[date])luuGP(date,r.items);$("gKq").textContent=(r.items.length?"":"Chưa soạn được bài. ")+r.ly.join(" ");return}
  const c=e.target.closest(".card");if(!c)return;const items=(gposts[date].items||[]).map(x=>({...x})),it=items.find(x=>x.gid===c.dataset.g);if(!it)return;const msg=c.querySelector(".msg"),has=s=>e.target.closest(s);
  if(has(".gmo"))copy(tinNhom(it),msg,"Đã copy tin. Sang nhóm: dán chữ, thêm ảnh, bấm Đăng, rồi quay lại bấm \"Đã đăng\".");
  if(has(".gcp"))copy(tinNhom(it),msg,"Đã copy tin.");
  if(has(".ganh"))copyAnh(c.querySelector(".ph img"),msg);
  if(has(".gdone")){if(it.posted)it.posted=false;else{it.text=tinNhom(it);it.posted=true}luuGP(date,items)}
  if(has(".gbo"))luuGP(date,items.filter(x=>x!==it));
  if(has(".gsua")){gEdit=date+"|"+it.gid;renderNhom();const a=$("gBai").querySelector(".gtxt");if(a)a.focus()}
  if(has(".ghuy")){gEdit="";document.activeElement.blur();renderNhom()}
  if(has(".gluu")){const v=c.querySelector(".gtxt").value.trim();gEdit="";document.activeElement.blur();if(v)it.text=v;luuGP(date,items)}});
async function copyAnh(img,el){try{const c=document.createElement("canvas");c.width=img.naturalWidth;c.height=img.naturalHeight;c.getContext("2d").drawImage(img,0,0);
    await navigator.clipboard.write([new ClipboardItem({"image/png":new Promise((r,j)=>c.toBlob(b=>b?r(b):j(Error("ảnh")),"image/png"))})]);el.textContent="Đã copy ảnh bìa. Dán vào bài trong nhóm."}
  catch(e){el.textContent="Máy không cho copy ảnh. Bấm giữ ảnh rồi chọn Lưu ảnh."}}
setInterval(()=>{if(!$("v-nhom").hidden)renderNhom()},60000);
// ---------- hết ĐĂNG NHÓM ----------
