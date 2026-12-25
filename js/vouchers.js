// Voucher demo: sửa hoặc thêm mã tại đây. Mỗi đơn dùng 1 mã.
const has = (cart, re) => cart.some(i => re.test(i.name));
const VOUCHERS = [
  { code: 'CHAOBAN', title: 'Giảm 10%, tối đa 50.000 ₫', rule: 'Đơn từ 100.000 ₫', min: 100000, percent: 10, max: 50000 },
  { code: 'LAUVUI', title: 'Giảm 15%, tối đa 70.000 ₫', rule: 'Đơn từ 250.000 ₫, có món lẩu', min: 250000, percent: 15, max: 70000, ok: c => has(c, /^Lẩu/) },
  { code: 'NGOTNGAO', title: 'Giảm 30.000 ₫', rule: 'Đơn từ 150.000 ₫, có món tráng miệng', min: 150000, amount: 30000, ok: c => has(c, /^(Chè|Kem|Thạch)/) },
  { code: 'NHOM4', title: 'Giảm 80.000 ₫', rule: 'Bàn từ 4 người, đơn từ 500.000 ₫', min: 500000, amount: 80000, ok: (c, t) => t.people >= 4 }
];
