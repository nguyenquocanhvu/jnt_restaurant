(() => {
const $ = id => document.getElementById(id), gate = $('gate');
const read = () => JSON.parse(sessionStorage.getItem('jnt-table') || 'null');
function show() {
  const t = read();
  document.body.classList.toggle('ordering', !!t);
  $('tableInfo').textContent = t ? `Bàn ${t.table}, ${t.people} người` : 'Bạn đang xem thực đơn.';
  if (sessionStorage.getItem('jnt-receipt') && !$('billLink')) $('tableInfo').insertAdjacentHTML('afterend', '<a class="ghost" id="billLink" href="order.html">Xem hóa đơn</a>');
  $('startOrder').textContent = t ? 'Đổi bàn' : 'Gọi món tại bàn';
}
function open() {
  $('gateAsk').hidden = false; $('gateForm').hidden = true;
  $('gateMsg').textContent = 'Bạn muốn gọi món tại bàn hay chỉ xem thực đơn?';
  gate.showModal();
}
function form(msg) {
  $('gateAsk').hidden = true; $('gateForm').hidden = false; $('gateMsg').textContent = msg;
  const t = read();
  $('table').value = t?.table || new URLSearchParams(location.search).get('ban') || '';
  $('people').value = t?.people || '';
}
function meters(a, b) {
  const r = Math.PI / 180, x = (b.lng - a.lng) * r * Math.cos((a.lat + b.lat) * r / 2), y = (b.lat - a.lat) * r;
  return Math.hypot(x, y) * 6371000;
}
function fail(msg) { $('gateMsg').textContent = msg; }
$('locate').onclick = () => {
  const demo = !RESTAURANT_LOCATION;
  const skip = () => form('Chế độ demo: chưa kiểm tra được vị trí, mời bạn nhập thông tin bàn.');
  if (!navigator.geolocation) return demo ? skip() : fail('Thiết bị không hỗ trợ định vị. Bạn vẫn có thể xem thực đơn.');
  fail('Đang xác định vị trí…');
  navigator.geolocation.getCurrentPosition(p => {
    if (demo) return form('Đã nhận vị trí (chế độ demo). Mời bạn nhập thông tin bàn.');
    const d = meters({ lat: p.coords.latitude, lng: p.coords.longitude }, RESTAURANT_LOCATION);
    d <= RESTAURANT_LOCATION.radius ? form('Bạn đang ở quán. Mời nhập thông tin bàn.') : fail('Bạn đang ở ngoài quán nên chỉ xem được thực đơn.');
  }, () => demo ? skip() : fail('Chưa lấy được vị trí. Hãy cho phép định vị rồi thử lại.'), { enableHighAccuracy: true, timeout: 8000 });
};
$('gateForm').onsubmit = e => {
  e.preventDefault();
  sessionStorage.setItem('jnt-table', JSON.stringify({ table: +$('table').value, people: +$('people').value }));
  gate.close(); show();
};
document.querySelectorAll('[data-view]').forEach(b => b.onclick = () => {
  sessionStorage.removeItem('jnt-table'); sessionStorage.setItem('jnt-view', '1'); gate.close(); show();
});
$('startOrder').onclick = open;
show();
if (!read() && !sessionStorage.getItem('jnt-view')) open();
})();
