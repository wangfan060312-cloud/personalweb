const hostname = location.hostname;
if (hostname === 'fan-wang.top' || hostname.endsWith('.fan-wang.top')) {
  for (const link of document.querySelectorAll('a[data-domain]')) {
    link.href = `https://${link.dataset.domain}/`;
  }
}
