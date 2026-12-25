(() => {
const $ = id => document.getElementById(id), money = n => n.toLocaleString('vi-VN') + ' ₫';
const table = JSON.parse(sessionStorage.getItem('jnt-table') || 'null');
let cart = JSON.parse(sessionStorage.getItem('jnt-order') || '[]'), chosen = sessionStorage.getItem('jnt-voucher');
const subtotal = () => cart.reduce((s, i) => s + i.price * i.qty, 0);
const eligible = v => subtotal() >= v.min && (!v.ok || v.ok(cart, table));
const discount = v => v.amount || Math.min(v.max, Math.floor(subtotal() * v.percent / 100000) * 1000);
function render() {
  const ready = table && cart.length;
  $('empty').hidden = !!ready; $('checkout').hidden = !ready;
  const r = !cart.length && loadReceipt();
  $('done').hidden = !r;
  if (r) { $('empty').hidden = true; showReceipt(r); }
  if (!ready) return;
  $('tableInfo').textContent = `Bàn ${table.table}, ${table.people} người`;
  $('items').innerHTML = cart.map((i, n) => `<div class="line"><span>${i.name}<br><small>${money(i.price)}</small></span><span><button type="button" data-n="${n}" data-d="-1" aria-label="Bớt ${i.name}">−</button> ${i.qty} <button type="button" data-n="${n}" data-d="1" aria-label="Thêm ${i.name}">+</button></span></div>`).join('');
  let v = VOUCHERS.find(x => x.code === chosen);
  if (v && !eligible(v)) { $('msg').textContent = `Đã bỏ mã ${v.code} vì đơn không còn đủ điều kiện.`; v = null; chosen = null; }
  $('vouchers').innerHTML = VOUCHERS.map(x => `<button type="button" class="voucher" data-code="${x.code}" aria-pressed="${x === v}" ${eligible(x) ? '' : 'disabled'}><b>${x.code}</b>: ${x.title}<small>${x.rule}</small></button>`).join('');
  const off = v ? discount(v) : 0;
  $('sub').textContent = money(subtotal()); $('off').textContent = off ? '−' + money(off) : money(0); $('total').textContent = money(subtotal() - off);
  sessionStorage.setItem('jnt-order', JSON.stringify(cart));
  sessionStorage.setItem('jnt-voucher', chosen || '');
}
$('items').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  const i = cart[b.dataset.n]; i.qty += +b.dataset.d;
  if (i.qty < 1) cart.splice(b.dataset.n, 1);
  $('msg').textContent = ''; render(); sessionStorage.setItem('jnt-order', JSON.stringify(cart));
};
$('vouchers').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  chosen = chosen === b.dataset.code ? null : b.dataset.code;
  $('msg').textContent = chosen ? `Đã áp dụng ${chosen}.` : 'Đã bỏ mã.'; render();
};
function apply() {
  const v = VOUCHERS.find(x => x.code === $('code').value.trim().toUpperCase());
  if (!v) $('msg').textContent = 'Mã không tồn tại. Hãy kiểm tra lại.';
  else if (!eligible(v)) $('msg').textContent = `Chưa đủ điều kiện: ${v.rule}.`;
  else { chosen = v.code; $('msg').textContent = `Đã áp dụng ${v.code}.`; render(); }
}
$('apply').onclick = apply;
$('code').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); apply(); } };
$('orderForm').onsubmit = e => {
  e.preventDefault();
  const old = loadReceipt();
  const r = old && !old.paid && old.table === table.table ? old
    : { id: 'JNT' + Date.now().toString().slice(-8), table: table.table, lines: [], off: 0, codes: [], notes: [] };
  const v = VOUCHERS.find(x => x.code === chosen);
  r.people = table.people;
  r.lines.push(...cart.map(({ name, price, qty }) => ({ name, price, qty })));
  if (v) { r.off += discount(v); r.codes.push(v.code); }
  if ($('name').value.trim()) r.name = $('name').value.trim();
  if ($('note').value.trim()) r.notes.push($('note').value.trim());
  saveReceipt(r);
  cart = []; chosen = null;
  ['jnt-order', 'jnt-voucher'].forEach(k => sessionStorage.removeItem(k));
  $('orderForm').reset(); render();
};
render();
})();
