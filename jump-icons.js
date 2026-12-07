// Side jump nav: a small drawing per section instead of the same coffee bean.
(() => {
  const nav = document.getElementById('jump');
  if (!nav) return;
  const tin = '<rect x="5" y="9" width="14" height="12.5" rx="1.6" fill="#4f6a2e"/><rect x="5" y="13" width="14" height="4" fill="#e9e2cc"/><rect x="4.4" y="8" width="15.2" height="2.2" rx="1" fill="#3c5222"/><path d="M6 8.4C8 4.6 16 4.6 18 8.4Z" fill="#9bbd5f"/><rect x="12.5" y="1.2" width="10" height="3" rx="1.2" transform="rotate(28 17.5 2.7)" fill="#3c5222"/>';
  const I = {
    home: '<path d="M12 .8 23.2 12 12 23.2 .8 12Z" fill="#d9b27c"/><g transform="translate(7.6 7.6) rotate(-45)"><ellipse rx="3.3" ry="5" fill="#7a4520" stroke="#4a2810" stroke-width=".8"/><path d="M0-4C1.5-1.3-1.5 1.3 0 4" stroke="#f3e3c8" stroke-width="1" fill="none"/></g><g transform="translate(16.4 7.6) rotate(45)"><ellipse rx="3.3" ry="5" fill="#7a4520" stroke="#4a2810" stroke-width=".8"/><path d="M0-4C1.5-1.3-1.5 1.3 0 4" stroke="#f3e3c8" stroke-width="1" fill="none"/></g><g transform="translate(7.6 16.4) rotate(45)"><ellipse rx="3.3" ry="5" fill="#7a4520" stroke="#4a2810" stroke-width=".8"/><path d="M0-4C1.5-1.3-1.5 1.3 0 4" stroke="#f3e3c8" stroke-width="1" fill="none"/></g><g transform="translate(16.4 16.4) rotate(-45)"><ellipse rx="3.3" ry="5" fill="#7a4520" stroke="#4a2810" stroke-width=".8"/><path d="M0-4C1.5-1.3-1.5 1.3 0 4" stroke="#f3e3c8" stroke-width="1" fill="none"/></g>',
    story: '<path d="M1.5 7v13.5Q7 18.6 12 21q5-2.4 10.5-.5V7" fill="#8a4b2a"/><path d="M2.5 5.5Q7 4.3 12 6.8V19.5Q7 17.2 2.5 18.4Z" fill="#f7f0e2"/><path d="M21.5 5.5Q17 4.3 12 6.8V19.5Q17 17.2 21.5 18.4Z" fill="#efe3cc"/><path d="M4.5 9q3-.6 5.5.9M4.5 12q3-.6 5.5.9M14 9.9q2.5-1.5 5.5-.9M14 12.9q2.5-1.5 5.5-.9" stroke="#c4a27e" stroke-width=".9" fill="none"/>',
    signatures: '<path d="M13 8.5 16.5 1.5" stroke="#8a4b2a" stroke-width="1.6" stroke-linecap="round"/><path d="M6.2 9h11.6l-1.5 12.6H7.7Z" fill="#c98a4f"/><path d="M6.2 9h11.6l-.4 3.6H6.6Z" fill="#f3e7cf"/><rect x="5" y="7" width="14" height="2.2" rx="1" fill="#f7f3ec" stroke="#cbb79c" stroke-width=".6"/><path d="M4 1.5l.8 1.9 1.9.8-1.9.8L4 6.9l-.8-1.9-1.9-.8 1.9-.8Z" fill="#e0a458"/>',
    menu: '<rect x="5" y="2.5" width="14" height="19" rx="1.6" fill="#f7f3ec" stroke="#5a3a26" stroke-width="1.2"/><path d="M8.5 6.8h7" stroke="#5a3a26" stroke-width="1.6" stroke-linecap="round"/><path d="M8 10.5h8M8 13.5h8M8 16.5h5.5" stroke="#b08a6a" stroke-width="1" stroke-linecap="round"/>',
    'matcha-bar': tin,
    gallery: '<g transform="rotate(-8 12 12)"><rect x="3.5" y="3.5" width="17" height="18" rx="1" fill="#fff" stroke="#cbbba6" stroke-width=".8"/><rect x="5.5" y="5.5" width="13" height="10.5" fill="#9cc0d6"/><circle cx="15" cy="8.5" r="1.6" fill="#f2d27a"/><path d="M5.5 16l4-5 3 3.2 2-2 3.9 3.8Z" fill="#6b8a4c"/></g>',
    visit: '<path d="M12 22.5S4.5 14.5 4.5 9.2a7.5 7.5 0 0 1 15 0c0 5.3-7.5 13.3-7.5 13.3Z" fill="#b5452f"/><circle cx="12" cy="9.2" r="3" fill="#f7f3ec"/>',
    // matcha page
    mhero: tin,
    ritual: '<rect x="10.6" y="13.5" width="2.8" height="9" rx="1.2" fill="#c9a06a"/><path d="M12 14C5.5 11 6.5 1.5 12 1.5S18.5 11 12 14Z" fill="#efe3c4" stroke="#b08a50" stroke-width="1"/><path d="M12 14C9 10.5 9.3 3 12 1.5M12 14c3-3.5 2.7-11 0-12.5M12 14V1.5" stroke="#b08a50" stroke-width=".8" fill="none"/>',
    mmenu: '<path d="M2.5 11h19c0 6-4.2 10.5-9.5 10.5S2.5 17 2.5 11Z" fill="#5a3a26"/><ellipse cx="12" cy="11" rx="9.5" ry="2.4" fill="#8fb05a"/><path d="M8 11q2-1.6 4 0t4 0" stroke="#d9e6b8" stroke-width=".9" fill="none"/><path d="M15.5 3.5l4 5.5" stroke="#c9a06a" stroke-width="1.6" stroke-linecap="round"/>',
    mdeals: '<path d="M2.5 12.2 11.8 2.8H21.2v9.4L12 21.5Z" fill="#e0a458"/><circle cx="17.2" cy="6.8" r="1.6" fill="#f7f3ec"/><text x="11.6" y="15.6" font-size="7.5" font-weight="800" font-family="Manrope,sans-serif" fill="#5a3a26" text-anchor="middle">%</text>'
  };
  let n = 0;
  nav.querySelectorAll('a').forEach(a => {
    const svg = I[a.getAttribute('href').slice(1)];
    if (svg) { a.querySelector('i').innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${svg}</svg>`; n++; }
  });
  console.assert(n === nav.querySelectorAll('a').length, 'jump-icons: a section has no icon');
  nav.classList.add('ico');
})();
