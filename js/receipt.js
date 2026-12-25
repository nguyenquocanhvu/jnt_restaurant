const vnd = n => n.toLocaleString('vi-VN') + ' ₫';
const loadReceipt = () => JSON.parse(sessionStorage.getItem('jnt-receipt') || 'null');
const saveReceipt = r => sessionStorage.setItem('jnt-receipt', JSON.stringify(r));
const sumLines = r => r.lines.reduce((s, i) => s + i.price * i.qty, 0);

function showReceipt(r) {
  const box = document.getElementById('done');
  const row = (a, b, c = '') => `<div class="line ${c}"><span>${a}</span><span>${b}</span></div>`;
  box.innerHTML = `<h2>Hóa đơn ${r.id}</h2><p>Bàn ${r.table}, ${r.people} người</p>`
    + r.lines.map(i => row(`${i.name} × ${i.qty}`, vnd(i.price * i.qty))).join('')
    + (r.off ? row(`Voucher ${r.codes.join(', ')}`, '−' + vnd(r.off)) : '')
    + row('Thanh toán', vnd(sumLines(r) - r.off), 'sum')
    + (r.paid
      ? `<p class="paid">Đã thanh toán (${r.paid.method}) lúc ${r.paid.time}</p>`
      : `<p><label>Hình thức thanh toán<select class="field" id="method"><option>Tiền mặt</option><option>Chuyển khoản</option></select></label></p>
         <p id="ask" hidden>Nhân viên đã nhận đủ tiền? Bấm lần nữa để xác nhận.</p>
         <button class="btn" id="pay">Xác nhận đã thanh toán</button>`)
    + `<p class="actions"><button class="btn" id="png">Lưu đơn (.png)</button> <a class="ghost" href="index.html#menu">${r.paid ? 'Về thực đơn' : 'Gọi thêm món'}</a></p>`;
  document.getElementById('png').onclick = () => savePng(r);
  const pay = document.getElementById('pay');
  if (pay) pay.onclick = () => {
    const ask = document.getElementById('ask');
    if (ask.hidden) { ask.hidden = false; return; }
    r.paid = { method: document.getElementById('method').value, time: new Date().toLocaleString('vi-VN') };
    saveReceipt(r); showReceipt(r);
  };
}

function savePng(r) {
  const W = 720, rows = [], c = document.createElement('canvas'), g = c.getContext('2d');
  const add = (left, right = '', size = 24, bold = false) => {
    g.font = `${bold ? 700 : 400} ${size}px sans-serif`;
    const max = right ? 440 : 640;
    let text = '';
    for (const word of String(left).split(/\s+/)) {
      if (text && g.measureText(text + ' ' + word).width > max) { rows.push([text, '', size, bold]); text = word; }
      else text = text ? text + ' ' + word : word;
    }
    rows.push([text, right, size, bold]);
  };
  const rule = () => rows.push(['-'.repeat(70), '', 24, false]);
  add('JN&T Restaurant', '', 38, true);
  add('Xuân Lộc, Đồng Nai');
  add(`Hóa đơn ${r.id}`);
  add(`Bàn ${r.table}, ${r.people} người`);
  if (r.name) add(`Khách: ${r.name}`);
  rule();
  r.lines.forEach(i => add(`${i.name} × ${i.qty}`, vnd(i.price * i.qty)));
  rule();
  add('Tạm tính', vnd(sumLines(r)));
  if (r.off) add(`Voucher ${r.codes.join(', ')}`, '−' + vnd(r.off));
  add('Thanh toán', vnd(sumLines(r) - r.off), 30, true);
  r.notes.forEach(n => add(`Ghi chú: ${n}`, '', 20));
  rule();
  add(r.paid ? 'ĐÃ THANH TOÁN' : 'CHƯA THANH TOÁN', '', 34, true);
  if (r.paid) add(`${r.paid.method}, ${r.paid.time}`);
  add('Bản demo, không có giá trị như hóa đơn thuế', '', 18);
  c.width = W;
  c.height = rows.reduce((h, row) => h + row[2] * 1.7, 80);
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, c.height);
  let y = 40;
  for (const [left, right, size, bold] of rows) {
    y += size * 1.7;
    g.font = `${bold ? 700 : 400} ${size}px sans-serif`;
    g.fillStyle = left === 'ĐÃ THANH TOÁN' ? '#14703f' : left === 'CHƯA THANH TOÁN' ? '#b72d1a' : '#17231c';
    g.textAlign = 'left'; g.fillText(left, 40, y - size * .5);
    g.textAlign = 'right'; g.fillText(right, W - 40, y - size * .5);
  }
  c.toBlob(blob => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `hoa-don-${r.id}-ban-${r.table}.png`;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }, 'image/png');
}
