// Demo: để null thì không chặn theo vị trí.
// Khi dùng thật: { lat: 10.0, lng: 107.0, radius: 150 } (radius tính bằng mét)
const RESTAURANT_LOCATION = null;
const theme = localStorage.getItem('jnt-theme');
if (theme === 'dark') document.documentElement.dataset.theme = 'dark';
