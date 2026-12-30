// Đọc app + dữ liệu, xuất hàng đợi bài cần hẹn (JSON). Chữ của tin lấy từ chính hàm post() trong app.
// node soan_hang_doi.mjs <index.html> <lots.txt> <days.txt> <settings.txt> [số ngày=3] [bây giờ ISO]
import fs from "node:fs";import vm from "node:vm";
const [,,html,fl,fd,fs_,n="3",nowS]=process.argv,now=nowS?new Date(nowS):new Date();
const rows=f=>fs.readFileSync(f,"utf8").split("\n").map(l=>{const i=l.indexOf('{');try{return JSON.parse(l.slice(i))}catch{return null}}).filter(x=>x&&x.id&&x.data);
const src=fs.readFileSync(html,"utf8");
const cut=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);if(i<0||j<0)throw Error("App đã đổi cấu trúc, không thấy: "+a);return src.slice(i,j)};
const lots={},days={};rows(fl).forEach(r=>lots[r.id]={id:r.id,...r.data});rows(fd).forEach(r=>days[r.id]=r.data);
const settings=(rows(fs_).find(r=>r.id==="main")||{}).data;if(!settings)throw Error("Không đọc được settings/main");
const code=cut("const NHOM=","const TPL=")+cut("const KY_MD=","const TT=")+`let settings=${JSON.stringify(settings)},lots=${JSON.stringify(lots)},days=${JSON.stringify(days)};`
 +cut("const extra=()","// ---------- lưu trữ")+cut("let ed=null;","const ban=")+cut("const allDates=","const fmtD=")+";globalThis.R={post,kOf,list,ten}";
const ctx=vm.createContext({});vm.runInContext(code,ctx,{timeout:3000});const {post,kOf,list,ten}=ctx.R;
const vn=t=>new Date(t.getTime()+7*36e5).toISOString().slice(0,10),end=vn(new Date(now.getTime()+(+n-1)*864e5)),out=[];
for(const date of Object.keys(days).sort()){if(date<vn(now)||date>end)continue;
 for(const s of days[date].slots){if(!s.lot||s.posted)continue;const at=new Date(`${date}T${s.time}:00+07:00`),l=lots[s.lot],chan=[],nhac=[];
  const e={date,time:s.time,dueAt:at.toISOString(),lot:s.lot,slotKey:`${date}_${s.time.replace(":","")}_${s.lot}`};
  if(!l){out.push({...e,chan:["Lô không còn trong kho"]});continue}
  const k=kOf(date,s.time,s.lot),r=post(l,k),v=l.v||{},ph=l.photos||[];
  if((l.status||"Đang bán")!=="Đang bán")chan.push("Lô "+l.status);
  if(at-now<15*6e4)chan.push("Đã quá giờ hoặc còn dưới 15 phút, không đăng bù");
  if(!v.gia)chan.push("Chưa có giá");
  if(!list(l.sel).out.length&&!v.dt)chan.push("Tin gần như trống");
  if(!/\d{4}[ .]?\d{3}[ .]?\d{3}/.test(settings.ky||""))chan.push("Chữ ký thiếu số điện thoại");
  if(!ph.length)nhac.push("Chưa có ảnh");
  if(/x{2,}/i.test(r.text))chan.push("Tin có chữ \"xxx\" (Buffer biến thành link web), ghi giá thật hoặc Liên hệ");
  if(v.giam)nhac.push(`"Giảm ${v.giam}% thị trường" cần có căn cứ so sánh`);
  if(r.bad.length)nhac.push("Thiếu khoảng cách (không hiện trong tin): "+r.bad.join(", "));
  const c=ph.length?Math.min(l.cover||0,ph.length-1):0,o=ph.length?[ph[c],...ph.filter((_,i)=>i!==c)]:[],m=o.length?k%o.length:0;
  if(/uỷ ban/.test(r.text)&&!list(l.sel).out.some(o=>/ủy ban|uỷ ban|ubnd/i.test(o.t)))nhac.push("Tin nhắc uỷ ban nhưng chưa đo khoảng cách tới uỷ ban");
  out.push({...e,ten:ten(l),lan:k+1,anh:o.slice(m).concat(o.slice(0,m)),chan,nhac,text:r.text})}}
console.log(JSON.stringify(out,null,1));
