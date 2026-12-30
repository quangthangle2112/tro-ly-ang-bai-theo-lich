s=open('app_goc.html').read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:50]); s=s.replace(a,b)
r('<title>App đăng tin đất</title>','<title>App đăng tin đất</title>\n<meta name="claude:search" content="Công cụ cho môi giới đất: soạn tin bán đất từ phiếu lô, giữ kho lô kèm ảnh, xếp lịch đăng theo ngày và giờ, soạn bài ngắn cho từng nhóm Facebook để copy rồi mở nhóm. Có bốn thẻ Soạn tin, Kho lô, Lịch đăng, Đăng nhóm. Nền trắng, điểm nhấn đỏ.">')
r('[hidden]{display:none!important}','''.gw{grid-template-columns:minmax(0,1fr) 360px}
@media(max-width:960px){.gw{grid-template-columns:minmax(0,1fr)}}
@media(max-width:600px){nav{gap:0;justify-content:space-between}nav a{padding:10px 4px;font-size:14px}}
@media(max-width:960px){.gw.moi aside{order:-1}}
.gb{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));align-items:start}
.gh{display:flex;gap:12px;align-items:baseline}.gh .tm{font-size:20px;color:var(--red)}.gh small,.gn small{display:block;color:var(--mut);font-size:13px}
.card.done .tm{color:var(--mut)}.card>.bar{margin:0}
.gn{border-top:1px solid var(--line);padding:12px 0;display:grid;gap:8px}.gn .bar{margin:0}.gn.off .gten{color:var(--mut)}.gn .c{font-size:14px;padding:6px 12px}
[hidden]{display:none!important}''')
r('data-v="lich">3. Lịch đăng</a>','data-v="lich">3. Lịch đăng</a><a href="#nhom" data-v="nhom">4. Đăng nhóm</a>')
r('</main>\n',open('nhom.html').read()+'</main>\n')
r('// ---------- CLAUDE TRONG APP',open('nhom.js').read()+'// ---------- CLAUDE TRONG APP')
r('const v=["soan","kho","lich"]','const v=["soan","kho","lich","nhom"]')
r('["soan","kho","lich"].forEach','["soan","kho","lich","nhom"].forEach')
r('$("mb").classList.toggle("show",v==="soan")}','$("mb").classList.toggle("show",v==="soan");if(v==="nhom")renderNhom()}')
r('ls.set("days",days)}','ls.set("days",days);ls.set("groups",groups);ls.set("gposts",gposts)}')
r('days=ls.get("days",{});\nfillForm();renderKho();renderLich();route();','days=ls.get("days",{});groups=ls.get("groups",{});gposts=ls.get("gposts",{});\nfillForm();renderKho();renderLich();renderNhom();route();')
r('renderKho();renderLich();ready()},err);','renderKho();renderLich();renderNhom();ready()},err);')
r('drawTi();renderSoan();renderLich();ready()},err);','drawTi();renderSoan();renderLich();renderNhom();ready()},err);')
r('first.d=1;renderLich();ready()},err);','''first.d=1;renderLich();ready()},err);
  db.collection("groups").onSnapshot(s=>{groups={};s.docs.forEach(d=>groups[d.id]={id:d.id,...JSON.parse(JSON.stringify(d.data()))});renderNhom()},err);
  db.collection("gposts").orderBy("date","desc").limit(60).onSnapshot(s=>{gposts={};s.docs.forEach(d=>gposts[d.id]=JSON.parse(JSON.stringify(d.data())));renderNhom()},err);''')
open('index.html','w').write(s)
