const WA = '6283804913967';
const STORAGE_KEY = 'aspire_merch_draft_v1';
const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);

const PRODUCTS = {
  kaos: {
    value: 'Kaos',
    title: 'Kaos distro & custom apparel',
    desc: 'Desain siap pakai bergaya streetwear atau custom, satuan maupun partai. Reguler/oversized, sablon dan DTF rapi.',
    tags: ['Dipakai', 'Event'],
    priceLabel: 'Mulai Rp50.000',
    unitPrice: 50000,
    images: [
      { src: 'img/kaos1.webp', alt: 'Kaos hitam grafis putih', note: 'Desain: Kaos hitam grafis putih' },
      { src: 'img/kaos2.webp', alt: 'Kaos putih grafis retro', note: 'Desain: Kaos putih grafis retro' },
      { src: 'img/kaos3.webp', alt: 'Kaos washed grafis biru ungu', note: 'Desain: Kaos washed grafis biru ungu' }
    ]
  },
  totebag: {
    value: 'Totebag',
    title: 'Totebag kanvas & blacu',
    desc: 'Finishing sablon/DTF yang kuat untuk harian, event, dan branding.',
    tags: ['Dipakai', 'Event'],
    priceLabel: 'Mulai Rp20.000',
    unitPrice: 20000,
    images: [{ src: 'img/tote.webp', alt: 'Totebag kanvas dengan ilustrasi garis', note: '' }]
  },
  lanyard: {
    value: 'Lanyard & ID Card',
    title: 'Lanyard & ID card',
    desc: 'Cetak dua sisi, pilihan card holder. Untuk BEM, panitia, komunitas, dan kantor.',
    tags: ['Event'],
    priceLabel: 'Mulai Rp15.000',
    unitPrice: 15000,
    images: [{ src: 'img/lanyard.webp', alt: 'Lanyard dan ID card custom', note: '' }]
  },
  tumbler: {
    value: 'Tumbler',
    title: 'Tumbler & botol minum',
    desc: 'Stainless steel, grafis minimalis dan presisi.',
    tags: ['Aksesori'],
    priceLabel: 'Harga menyesuaikan jumlah & spesifikasi',
    unitPrice: null,
    images: [{ src: 'img/tumbler.webp', alt: 'Tumbler hitam custom', note: '' }]
  },
  topi: {
    value: 'Topi',
    title: 'Topi baseball & trucker',
    desc: 'Bordir atau cetak rapi, siluet modern.',
    tags: ['Dipakai', 'Aksesori'],
    priceLabel: 'Harga menyesuaikan jumlah & spesifikasi',
    unitPrice: null,
    images: [{ src: 'img/topi.webp', alt: 'Topi trucker hitam bordir', note: '' }]
  },
  stiker: {
    value: 'Stiker & Keychain',
    title: 'Stiker & keychain',
    desc: 'Vinyl die-cut tahan air dan akrilik custom.',
    tags: ['Aksesori', 'Event'],
    priceLabel: 'Harga menyesuaikan jumlah & spesifikasi',
    unitPrice: null,
    images: [{ src: 'img/stiker.webp', alt: 'Set stiker dan gantungan kunci', note: '' }]
  }
};

const BASE_PRICES = Object.values(PRODUCTS).reduce((acc, p) => {
  acc[p.value] = p.unitPrice;
  return acc;
}, {});

const STEPS = [
  {
    badge: 'Tahap 1 dari 4 · Konsultasi awal',
    text: 'Siapkan nama produk, perkiraan jumlah, dan referensi gambar (kalau ada). Belum perlu file final atau pembayaran di tahap ini.'
  },
  {
    badge: 'Tahap 2 dari 4 · Penyesuaian mockup',
    text: 'Tim memvisualisasikan desain ke produk pilihanmu. Kamu bisa mengajukan maksimal 2–3 kali revisi minor sampai benar-benar pas.'
  },
  {
    badge: 'Tahap 3 dari 4 · Produksi / pre-order',
    text: 'Setelah desain disetujui dan DP diterima, proses cetak dimulai dengan estimasi pengerjaan 7–14 hari kerja.'
  },
  {
    badge: 'Tahap 4 dari 4 · QC & pengiriman',
    text: 'Pesanan dicek satu per satu sebelum dikemas rapi dan dikirim ke seluruh Indonesia lewat ekspedisi terpercaya.'
  }
];

const formatRupiah = n => 'Rp' + Math.round(n).toLocaleString('id-ID');

// Toast helper
let toastTimer;
const showToast = msg => {
  const el = $('#toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
};

// ===== NAVBAR PILL, MOBILE MENU, ADAPTIVE DARK, SCROLL-SPY =====
const bar = $('#navbar');
const burger = $('.burger');
const nav = $('#menu');
const progress = $('#progress');
const navLinks = $$('.nav-links a');
const indicator = $('.nav-indicator');
const trackedSections = ['katalog', 'proses', 'faq'].map(id => document.getElementById(id)).filter(Boolean);
const darkBands = $$('.dark-band');

const toggleMenu = open => {
  nav.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? 'Tutup menu navigasi' : 'Buka menu navigasi');
};
burger.addEventListener('click', () => toggleMenu(!nav.classList.contains('open')));
nav.addEventListener('click', e => {
  if (e.target.closest('a')) toggleMenu(false);
});
document.addEventListener('click', e => {
  if (nav.classList.contains('open') && !e.target.closest('.nav-pill')) toggleMenu(false);
});

const moveIndicator = () => {
  if (!indicator) return;
  const active = $('.nav-links a.is-active');
  if (!active || window.innerWidth <= 880) {
    indicator.style.opacity = '0';
    return;
  }
  indicator.style.width = `${active.offsetWidth}px`;
  indicator.style.transform = `translateX(${active.offsetLeft}px)`;
  indicator.style.opacity = '1';
};

const onScroll = () => {
  const y = window.scrollY;
  bar.classList.toggle('scrolled', y > 12);

  // Progress bar atas
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  progress.style.transform = `scaleX(${Math.min(1, y / maxScroll)})`;

  // Adaptasi warna pill saat melintasi section gelap
  const probeY = 44;
  let overDark = false;
  darkBands.forEach(sec => {
    const r = sec.getBoundingClientRect();
    if (r.top <= probeY && r.bottom >= probeY) overDark = true;
  });
  bar.classList.toggle('on-dark', overDark);

  // Scroll-spy link aktif
  let activeId = '';
  const spyY = y + 160;
  trackedSections.forEach(sec => {
    if (sec.offsetTop <= spyY && sec.offsetTop + sec.offsetHeight > spyY) activeId = sec.id;
  });
  navLinks.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === `#${activeId}`));
  moveIndicator();
};

window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', () => {
  if (window.innerWidth > 880) toggleMenu(false);
  onScroll();
});
if (document.fonts && document.fonts.ready) document.fonts.ready.then(moveIndicator);
onScroll();

// ===== SPOTLIGHT HOVER PADA TILE GELAP =====
if (window.matchMedia('(hover: hover)').matches) {
  $$('.tile').forEach(tile => {
    tile.addEventListener('pointermove', e => {
      const r = tile.getBoundingClientRect();
      tile.style.setProperty('--mx', `${e.clientX - r.left}px`);
      tile.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });
}

// ===== FILTER KATALOG + HITUNG OTOMATIS =====
const grid = $('#product-grid');
const cards = $$('.card');
const filterBtns = $$('.filters button');
const filterStatus = $('#filter-status');

filterBtns.forEach(btn => {
  const f = btn.dataset.f;
  const count = f === 'all'
    ? cards.length
    : [...cards].filter(c => c.dataset.c.split(' ').includes(f)).length;
  const badge = btn.querySelector('.count');
  if (badge) badge.textContent = count;

  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    grid.classList.toggle('filtered', f !== 'all');
    let shown = 0;
    cards.forEach(c => {
      const match = f === 'all' || c.dataset.c.split(' ').includes(f);
      c.hidden = !match;
      if (match) {
        shown++;
        c.classList.remove('is-entering');
        void c.offsetWidth;
        c.classList.add('is-entering', 'show');
      }
    });
    const label = btn.childNodes[0].textContent.trim();
    filterStatus.textContent = f === 'all'
      ? `Menampilkan ${shown} produk`
      : `Menampilkan ${shown} produk di "${label}"`;
  });
});

// ===== STEPPER PROSES INTERAKTIF =====
const stepBtns = $$('.step-btn');
const stepsFill = $('#steps-fill');
const stepBadge = $('#step-badge');
const stepDetail = $('#step-detail');

const selectStep = idx => {
  const safe = Math.max(0, Math.min(STEPS.length - 1, idx));
  stepBtns.forEach((b, i) => {
    const active = i === safe;
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-selected', String(active));
  });
  if (stepsFill) stepsFill.style.width = `${((safe + 1) / STEPS.length) * 100}%`;
  stepBadge.textContent = STEPS[safe].badge;
  stepDetail.textContent = STEPS[safe].text;
};
stepBtns.forEach((btn, i) => {
  btn.addEventListener('click', () => selectStep(i));
  btn.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); selectStep((i + 1) % STEPS.length); stepBtns[(i + 1) % STEPS.length].focus(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); selectStep((i - 1 + STEPS.length) % STEPS.length); stepBtns[(i - 1 + STEPS.length) % STEPS.length].focus(); }
  });
});

// ===== TANGGAL HARI KERJA HELPER =====
const addWorkingDays = (start, days) => {
  const d = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  let added = 0;
  while (added < days) {
    d.setDate(d.getDate() + 1);
    const day = d.getDay();
    if (day !== 0 && day !== 6) added++;
  }
  return d;
};
const diffWorkingDays = (start, target) => {
  const s = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const t = new Date(target.getFullYear(), target.getMonth(), target.getDate());
  if (t < s) return -1;
  let count = 0;
  const cur = new Date(s);
  while (cur < t) {
    cur.setDate(cur.getDate() + 1);
    const day = cur.getDay();
    if (day !== 0 && day !== 6) count++;
  }
  return count;
};
const fmtDateID = d => new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long' }).format(d);
const fmtISODate = d => {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
};

const today = new Date();
const minDateInput = $('#tanggal');
if (minDateInput) minDateInput.min = fmtISODate(today);

const etaChip = $('#eta-chip');
if (etaChip) {
  const d7 = addWorkingDays(today, 7);
  const d14 = addWorkingDays(today, 14);
  etaChip.textContent = `Pesan hari ini → estimasi selesai sekitar ${fmtDateID(d7)} – ${fmtDateID(d14)}`;
}
const yearEl = $('#year');
if (yearEl) yearEl.textContent = String(today.getFullYear());

// ===== FORM PENYUSUN PESANAN =====
const form = $('#form');
const produkEl = $('#produk');
const jumlahEl = $('#jumlah');
const tanggalEl = $('#tanggal');
const catatanEl = $('#catatan');
const dateHint = $('#date-hint');
const estVal = $('#estimate-value');
const estNote = $('#estimate-note');
const previewEl = $('#preview');
const qtyChips = $$('.qty-chips button');

const getDesain = () => form.querySelector('input[name="desain"]:checked')?.value || 'Saya sudah punya desain';

const buildMessage = () => {
  const qty = parseInt(jumlahEl.value, 10);
  const lines = [
    'Halo Aspire Merch, saya mau tanya harga.',
    `Produk: ${produkEl.value}`,
    `Jumlah: ${qty > 0 ? qty + ' pcs' : '-' }`,
    `Desain: ${getDesain()}`
  ];
  if (tanggalEl.value) {
    const dt = new Date(tanggalEl.value + 'T00:00:00');
    if (!Number.isNaN(dt.getTime())) lines.push(`Target tanggal: ${fmtDateID(dt)} ${dt.getFullYear()}`);
  }
  if (catatanEl.value.trim()) lines.push(`Catatan: ${catatanEl.value.trim()}`);
  return lines.join('\n');
};

const saveDraft = () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      produk: produkEl.value,
      jumlah: jumlahEl.value,
      desain: getDesain(),
      tanggal: tanggalEl.value,
      catatan: catatanEl.value
    }));
  } catch { /* abaikan bila storage tidak tersedia */ }
};

const loadDraft = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const d = JSON.parse(raw);
    if (d.produk && [...produkEl.options].some(o => o.value === d.produk)) produkEl.value = d.produk;
    if (d.jumlah && parseInt(d.jumlah, 10) >= 1) jumlahEl.value = d.jumlah;
    if (d.desain) {
      const radio = [...form.querySelectorAll('input[name="desain"]')].find(r => r.value === d.desain);
      if (radio) radio.checked = true;
    }
    if (d.tanggal) tanggalEl.value = d.tanggal;
    if (typeof d.catatan === 'string') catatanEl.value = d.catatan;
  } catch { /* abaikan */ }
};

const updateOrder = () => {
  const qty = Math.max(0, parseInt(jumlahEl.value, 10) || 0);
  qtyChips.forEach(b => b.classList.toggle('is-selected', Number(b.dataset.q) === qty));

  // Estimasi kasar hanya untuk item dengan harga dasar yang tersedia
  const unit = BASE_PRICES[produkEl.value];
  if (unit && qty > 0) {
    estVal.textContent = `Mulai ${formatRupiah(unit * qty)}`;
    estNote.textContent = `Perkiraan dari ${formatRupiah(unit)}/pcs; harga final dikonfirmasi lewat WhatsApp.`;
  } else if (!unit) {
    estVal.textContent = 'Konfirmasi via WhatsApp';
    estNote.textContent = 'Harga menyesuaikan jumlah, bahan, dan spesifikasi cetak.';
  } else {
    estVal.textContent = 'Masukkan jumlah';
    estNote.textContent = 'Minimal 1 pcs untuk mulai menghitung perkiraan awal.';
  }

  // Indikator tanggal acara
  dateHint.className = 'date-hint';
  if (!tanggalEl.value) {
    dateHint.textContent = '';
  } else {
    const target = new Date(tanggalEl.value + 'T00:00:00');
    const workDays = diffWorkingDays(today, target);
    if (workDays < 0) {
      dateHint.textContent = 'Tanggal sudah lewat — pilih tanggal mendatang.';
      dateHint.classList.add('err');
    } else if (workDays < 10) {
      dateHint.textContent = `Sekitar ${workDays} hari kerja — konfirmasi slot cepat lewat WA.`;
      dateHint.classList.add('warn');
    } else {
      dateHint.textContent = `Sekitar ${workDays} hari kerja — aman untuk estimasi 7–14 hari kerja.`;
      dateHint.classList.add('ok');
    }
  }

  previewEl.textContent = buildMessage();
  saveDraft();
};

const highlightForm = () => {
  form.classList.remove('pulse-highlight');
  void form.offsetWidth;
  form.classList.add('pulse-highlight');
};

form.addEventListener('input', updateOrder);
form.addEventListener('change', updateOrder);

$('#qty-minus').addEventListener('click', () => {
  const next = Math.max(1, (parseInt(jumlahEl.value, 10) || 1) - 1);
  jumlahEl.value = String(next);
  updateOrder();
});
$('#qty-plus').addEventListener('click', () => {
  const next = Math.min(10000, (parseInt(jumlahEl.value, 10) || 0) + 1);
  jumlahEl.value = String(next);
  updateOrder();
});
qtyChips.forEach(btn => btn.addEventListener('click', () => {
  jumlahEl.value = btn.dataset.q;
  updateOrder();
}));

form.addEventListener('submit', e => {
  e.preventDefault();
  const qty = parseInt(jumlahEl.value, 10);
  if (!qty || qty < 1) {
    jumlahEl.focus();
    showToast('Masukkan jumlah minimal 1 pcs ya.');
    return;
  }
  const url = `https://wa.me/${WA}?text=${encodeURIComponent(buildMessage())}`;
  window.open(url, '_blank', 'noopener,noreferrer');
  showToast('Membuka WhatsApp…');
});

$('#copy-btn').addEventListener('click', async () => {
  const text = buildMessage();
  try {
    await navigator.clipboard.writeText(text);
    showToast('Pesan berhasil disalin!');
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    showToast('Pesan berhasil disalin!');
  }
});

// Klik tombol "Pesan" di katalog -> pilih produk & highlight form
$$('[data-p]').forEach(a => a.addEventListener('click', () => {
  produkEl.value = a.dataset.p;
  updateOrder();
  setTimeout(highlightForm, 350);
}));

loadDraft();
updateOrder();

// ===== QUICK VIEW MODAL =====
const modal = $('#modal');
const modalImg = $('#modal-img');
const modalThumbs = $('#modal-thumbs');
const modalTags = $('#modal-tags');
const modalTitle = $('#modal-title');
const modalDesc = $('#modal-desc');
const modalPrice = $('#modal-price');
const modalSelect = $('#modal-select');

let activeProduct = null;
let activeShotIdx = 0;
let lastFocused = null;

const setModalShot = idx => {
  if (!activeProduct) return;
  activeShotIdx = idx;
  const img = activeProduct.images[idx] || activeProduct.images[0];
  modalImg.src = img.src;
  modalImg.alt = img.alt;
  $$('#modal-thumbs button').forEach((b, i) => b.classList.toggle('is-active', i === idx));
};

const openModal = (id, shotIdx = 0) => {
  const prod = PRODUCTS[id];
  if (!prod) return;
  activeProduct = prod;
  lastFocused = document.activeElement;

  modalTitle.textContent = prod.title;
  modalDesc.textContent = prod.desc;
  modalPrice.textContent = prod.priceLabel;
  modalTags.innerHTML = prod.tags.map(t => `<span>${t}</span>`).join('');

  if (prod.images.length > 1) {
    modalThumbs.hidden = false;
    modalThumbs.innerHTML = prod.images.map((im, i) =>
      `<button type="button" aria-label="Pilih foto ${i + 1}: ${im.alt}"><img src="${im.src}" alt=""></button>`
    ).join('');
    $$('#modal-thumbs button').forEach((b, i) => b.addEventListener('click', () => setModalShot(i)));
  } else {
    modalThumbs.hidden = true;
    modalThumbs.innerHTML = '';
  }
  setModalShot(shotIdx);

  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  $('.modal-close').focus();
};

const closeModal = (restoreFocus = true) => {
  if (modal.hidden) return;
  modal.hidden = true;
  document.body.style.overflow = '';
  if (restoreFocus && lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
};

$$('[data-detail]').forEach(el => {
  el.addEventListener('click', () => openModal(el.dataset.detail, Number(el.dataset.shot || 0)));
});
$$('[data-close]').forEach(el => el.addEventListener('click', () => closeModal(true)));

modalSelect.addEventListener('click', () => {
  if (!activeProduct) return;
  produkEl.value = activeProduct.value;
  const shotNote = activeProduct.images[activeShotIdx]?.note;
  if (shotNote) catatanEl.value = shotNote;
  updateOrder();
  closeModal(false);
  $('#pesan').scrollIntoView({ behavior: 'smooth' });
  setTimeout(highlightForm, 450);
  showToast(`${activeProduct.value} dipilih ke form pesanan`);
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (!modal.hidden) closeModal(true);
    else if (nav.classList.contains('open')) toggleMenu(false);
  }
});

// ===== SCROLL REVEAL =====
const revealEls = $$('.reveal');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(entries => {
    entries.filter(x => x.isIntersecting).forEach((x, i) => {
      x.target.style.setProperty('--d', `${Math.min(i, 4) * 0.08}s`);
      x.target.classList.add('show');
      io.unobserve(x.target);
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

  revealEls.forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.92) el.classList.add('show');
    else io.observe(el);
  });
} else {
  revealEls.forEach(el => el.classList.add('show'));
}

// ===== SEMBUNYIKAN TOMBOL MELAYANG SAAT FORM / FOOTER TERLIHAT =====
const floatCta = $('#float-cta');
const visibleGuards = new Set();
const guardObs = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) visibleGuards.add(entry.target.id);
    else visibleGuards.delete(entry.target.id);
  });
  floatCta.classList.toggle('off', visibleGuards.size > 0);
}, { threshold: 0.05 });
guardObs.observe($('#pesan'));
guardObs.observe($('#site-footer'));

// Agar :active aktif di Safari iOS
document.addEventListener('touchstart', () => {}, { passive: true });