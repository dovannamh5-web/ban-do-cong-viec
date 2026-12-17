#!/usr/bin/env node
// BẢN ĐỒ CÔNG VIỆC 1.0: giữ CLAUDE.md luôn đúng với mã của một thư mục dự án.
// An toàn theo thiết kế: chỉ đọc file mã (.js .ps1 .bat .cmd .py), bỏ thư mục nhạy cảm/.bak/symlink,
// không mạng, không AI, chỉ ghi giữa 2 dấu mốc trong tệp đích (sao lưu 1 lần/ngày).
// Dùng:  node ban-do-cong-viec.js [--ghi | --kiem | --hook] [--goc <thư mục dự án>]
//   (không tham số: in bản đồ ra màn hình, không ghi gì)
const fs = require('fs'), path = require('path');
const arg = process.argv.slice(2);
const gi = arg.indexOf('--goc');
const ROOT = path.resolve(gi >= 0 ? arg[gi + 1] : path.join(__dirname, '..'));
let cfg = {};
try { cfg = JSON.parse(fs.readFileSync(path.join(__dirname, 'ban-do-cong-viec.json'), 'utf8')); } catch {}
const DENY = new Set(['secrets', 'secret', '.git', '.claude', 'node_modules', 'venv', '.venv', '__pycache__', 'log', 'logs', 'media', 'graphify-out', path.basename(__dirname), ...(cfg.loai_tru || [])]);
const OK_EXT = new Set(['.js', '.ps1', '.bat', '.cmd', '.py', ...(cfg.duoi_file || [])]);
const TARGET = path.join(ROOT, cfg.tep_ghi || 'CLAUDE.md');
const A = '<!-- BAN-DO-CONG-VIEC:BAT-DAU (tự động, đừng sửa tay) -->', B = '<!-- BAN-DO-CONG-VIEC:KET-THUC -->';
const BAD = (n) => DENY.has(n) || /\.bak|^chrome-profile|^\.env|\.key$|\.pem$/i.test(n);

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isSymbolicLink() || BAD(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (OK_EXT.has(path.extname(e.name))) out.push(p);
  }
  return out;
}
const rel = (p) => path.relative(ROOT, p).replace(/\\/g, '/');
const uniq = (a) => [...new Set(a)];
const all = (s, re) => uniq([...s.matchAll(re)].map((m) => m[1]));

function build() {
  const files = walk(ROOT).filter((p) => path.resolve(p).startsWith(ROOT + path.sep));
  const info = files.map((p) => {
    const s = fs.readFileSync(p, 'utf8'), ext = path.extname(p);
    return {
      f: rel(p), lines: s.split('\n').length, s,
      routes: ext === '.js' ? all(s, /p === '(\/[^']+)'/g) : [],
      env: ext === '.js' ? all(s, /process\.env\.([A-Z_0-9]+)/g).filter((v) => !/^(USERPROFILE|LOCALAPPDATA|APPDATA|PATH)$/.test(v)) : [],
      ports: ext === '.js' ? all(s, /\|\| (\d{4,5})\b/g) : [],
      funcs: ext === '.ps1' ? all(s, /^function ([\w-]+)/gm) : ext === '.py' ? all(s, /^def (\w+)/gm) : all(s, /^(?:async )?function (\w+)/gm),
    };
  });
  const dup = (n) => info.filter((x) => path.basename(x.f) === n).length > 1;
  const keys = info.map((i) => (dup(path.basename(i.f)) ? i.f.replace('/', '\\') : path.basename(i.f)));
  for (const i of info) i.dung = uniq(keys.filter((k, n) => info[n].f !== i.f && i.s.includes(k)));
  const L = ['## Bản đồ mã (tự động)', '_Sinh bởi Bản đồ công việc (`ban-do-cong-viec\\ban-do-cong-viec.js --ghi`). Đừng sửa tay khối này._', '',
    '| File | Dòng | Hàm chính | Gọi/nhắc tới file |', '|---|---|---|---|'];
  for (const i of info) L.push(`| \`${i.f}\` | ${i.lines} | ${i.funcs.slice(0, 8).map((x) => '`' + x + '`').join(' ') || '-'}${i.funcs.length > 8 ? ` +${i.funcs.length - 8}` : ''} | ${i.dung.join(', ') || '-'} |`);
  for (const i of info) if (i.ports.length || i.env.length) L.push('', `- \`${i.f}\`: cổng mặc định ${i.ports.join(', ') || '-'}; biến môi trường ${i.env.join(', ') || '-'}`);
  const api = info.flatMap((i) => i.routes);
  if (api.length) L.push('', `Đường dẫn API (${api.length}): ${api.map((r) => '`' + r + '`').join(' ')}`);
  for (const f of cfg.danh_sach_json || []) { // chỉ lấy trường "id", không đọc giá trị khác
    try { const d = JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8')); const arr = Array.isArray(d) ? d : Object.values(d).find(Array.isArray) || [];
      L.push('', `${f}: ${arr.map((x) => (x && x.id) || '?').join(', ')}`); } catch { L.push('', `${f}: không đọc được`); }
  }
  return { text: L.join('\n'), info };
}

function tenMoi(dir, out = new Set()) { // chỉ lấy TÊN file để đối chiếu, không đọc nội dung
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) { if (e.isSymbolicLink() || /^(secrets|secret|\.git|node_modules|chrome-profile)/.test(e.name)) continue; if (e.isDirectory()) tenMoi(path.join(dir, e.name), out); else out.add(e.name); }
  return out;
}
function kiem(info) {
  const ten = tenMoi(ROOT), phan = fs.readFileSync(TARGET, 'utf8').split(A)[0], loi = [];
  for (const m of phan.matchAll(/`([\w./\\-]+\.(?:js|ps1|bat|cmd|py))`/g)) if (!ten.has(path.basename(m[1]))) loi.push(`${path.basename(TARGET)} nhắc file không còn: ${m[1]}`);
  for (const i of info) if (!phan.includes(path.basename(i.f))) loi.push(`File mã chưa được mô tả trong ${path.basename(TARGET)}: ${i.f}`);
  return loi;
}
function ghi(text) { // trả về true nếu có thay đổi
  const khoi = `${A}\n${text}\n${B}`;
  const md = fs.existsSync(TARGET) ? fs.readFileSync(TARGET, 'utf8') : `# ${path.basename(ROOT)}\n`;
  const moi = md.includes(A) && md.includes(B) ? md.slice(0, md.indexOf(A)) + khoi + md.slice(md.indexOf(B) + B.length) : md.trimEnd() + '\n\n' + khoi + '\n';
  if (moi === md) return false;
  if (fs.existsSync(TARGET)) { const bk = TARGET + '.bak-' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + '-ban-do'; if (!fs.existsSync(bk)) fs.copyFileSync(TARGET, bk); }
  fs.writeFileSync(TARGET, moi); return true;
}

const { text, info } = build(), mode = arg[0];
if (mode === '--kiem') { const l = kiem(info); console.log(l.length ? l.join('\n') : 'Tệp mô tả khớp với mã.'); process.exit(l.length ? 1 : 0); }
else if (mode === '--ghi') console.log(ghi(text) ? `Đã cập nhật khối bản đồ trong ${path.basename(TARGET)}` : 'Bản đồ đã đúng, không đổi gì.');
else if (mode === '--hook') { // dùng cho hook Stop của Claude Code: tự làm mới khối, chỉ báo lỗi phần viết tay
  let inp = ''; try { inp = fs.readFileSync(0, 'utf8'); } catch {}
  let j = {}; try { j = JSON.parse(inp); } catch {}
  ghi(text);
  if (j.stop_hook_active) process.exit(0); // chống lặp vô hạn
  const l = kiem(info);
  if (l.length) { console.error('Bản đồ công việc: cập nhật phần viết tay của ' + path.basename(TARGET) + ' cho khớp mã:\n' + l.join('\n')); process.exit(2); }
} else console.log(text);
