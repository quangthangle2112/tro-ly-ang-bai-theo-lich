// Soạn bài nhóm cho một ngày, dùng chính mã của app. Bài anh tự đăng, không gửi đi đâu.
// node soan_nhom.mjs <index.html> <lots.txt> <settings.txt> <groups.txt> <gposts.txt> <ngày cần soạn> <hôm nay>   (giờ VN, YYYY-MM-DD)
import fs from "node:fs";import vm from "node:vm";
const [,,html,fl,fs_,fg,fp,date,today]=process.argv;
const rows=f=>fs.readFileSync(f,"utf8").split("\n").map(l=>{try{return JSON.parse(l.slice(l.indexOf("{")))}catch{return null}}).filter(x=>x&&x.id&&x.data);
const src=fs.readFileSync(html,"utf8"),cut=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);if(i<0||j<0)throw Error("App đã đổi cấu trúc, không thấy: "+a);return src.slice(i,j)};
const map=(f,id)=>Object.fromEntries(rows(f).map(r=>[r.id,id?{id:r.id,...r.data}:r.data]));
const settings=map(fs_).main;if(!settings)throw Error("Không đọc được settings/main");
const code=cut("const NHOM=","const TPL=")+cut("const KY_MD=","const TT=")+`let settings=${JSON.stringify(settings)},lots=${JSON.stringify(map(fl,1))};`+cut("const extra=()","// ---------- lưu trữ")
 +cut("// ---------- ĐĂNG NHÓM: TÍNH","// ---------- ĐĂNG NHÓM: MÀN HÌNH")+`;groups=${JSON.stringify(map(fg,1))};gposts=${JSON.stringify(map(fp))};globalThis.R={soanNgay,tinNhom}`;
const ctx=vm.createContext({});vm.runInContext(code,ctx,{timeout:3000});const {soanNgay,tinNhom}=ctx.R,daCo=!!map(fp)[date],r=soanNgay(date,today,"00:00");
console.log(JSON.stringify({daCo,ghi:{date,items:r.items},ly:r.ly,xem:r.items.map(i=>({nhom:i.gid,gio:i.time,tin:tinNhom(i)}))},null,1));
