/* =========================================================
   جامعة وادي النيل — ملف الجافاسكريبت
   1) الوضع الفاتح/الداكن   2) قائمة الجوال   3) السلايدر
   4) اقرأ المزيد           5) العدادات        6) بحث الكليات
   7) التحقق من نموذج التواصل
   كل جزء مستقل، ويتأكد أن العنصر موجود في الصفحة قبل ما يشتغل.
   ========================================================= */

/* ---------- 1) الوضع الفاتح / الداكن ---------- */
const themeBtn = document.getElementById('themeToggle');

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  if (themeBtn) themeBtn.textContent = theme === 'dark' ? '☀' : '☾';
}

// نقرأ الاختيار المحفوظ، وإن لم يوجد نستخدم إعداد جهاز المستخدم
let savedTheme = null;
try { savedTheme = localStorage.getItem('theme'); } catch (e) { /* التخزين غير متاح */ }
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
applyTheme(savedTheme || (prefersDark ? 'dark' : 'light'));

if (themeBtn) {
  themeBtn.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem('theme', next); } catch (e) { /* تجاهل */ }
  });
}

/* ---------- 2) قائمة الجوال ---------- */
const menuBtn = document.getElementById('menuToggle');
const mainNav = document.getElementById('mainNav');

if (menuBtn && mainNav) {
  menuBtn.addEventListener('click', () => {
    const isOpen = mainNav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(isOpen));
    menuBtn.textContent = isOpen ? '✕' : '☰';
  });
}

/* ---------- 3) عارض الصور (Slider) ---------- */
const slider = document.getElementById('slider');

if (slider) {
  const slides = slider.querySelectorAll('.slide');
  const dotsBox = document.getElementById('sliderDots');
  let current = 0;
  let timer = null;

  // إنشاء نقاط التنقل حسب عدد الشرائح
  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', 'الانتقال إلى الشريحة ' + (i + 1));
    dot.addEventListener('click', () => { showSlide(i); restartAuto(); });
    dotsBox.appendChild(dot);
  });
  const dots = dotsBox.querySelectorAll('button');

  function showSlide(index) {
    // (index + length) % length تجعل الترقيم يدور: بعد الأخيرة الأولى
    current = (index + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle('active', i === current));
    dots.forEach((d, i) => d.classList.toggle('active', i === current));
  }

  function startAuto() { timer = setInterval(() => showSlide(current + 1), 5000); }
  function stopAuto() { clearInterval(timer); }
  function restartAuto() { stopAuto(); startAuto(); }

  document.getElementById('sliderNext').addEventListener('click', () => { showSlide(current + 1); restartAuto(); });
  document.getElementById('sliderPrev').addEventListener('click', () => { showSlide(current - 1); restartAuto(); });

  // التشغيل التلقائي يتوقف عند وقوف الماوس على السلايدر
  slider.addEventListener('mouseenter', stopAuto);
  slider.addEventListener('mouseleave', startAuto);

  showSlide(0);
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) startAuto();
}

/* ---------- 4) إظهار / إخفاء المحتوى (اقرأ المزيد) ---------- */
const readMoreBtn = document.getElementById('readMoreBtn');
const moreText = document.getElementById('moreText');

if (readMoreBtn && moreText) {
  readMoreBtn.addEventListener('click', () => {
    const willShow = moreText.hidden;     // hidden = true يعني مخفي حاليًا
    moreText.hidden = !willShow;
    readMoreBtn.textContent = willShow ? 'اقرأ أقل' : 'اقرأ المزيد';
    readMoreBtn.setAttribute('aria-expanded', String(willShow));
  });
}

/* ---------- 5) عدّاد الأرقام ---------- */
const counters = document.querySelectorAll('.stat-num');

function runCounter(el) {
  const target = Number(el.dataset.target);
  const duration = 1600;                  // مدة العد بالملي ثانية
  const startTime = performance.now();

  function tick(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);   // بطء تدريجي في النهاية
    el.textContent = Math.round(target * eased).toLocaleString('ar-EG');
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

if (counters.length) {
  // نبدأ العد لما يظهر العنصر على الشاشة فعلًا
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) { runCounter(entry.target); obs.unobserve(entry.target); }
    });
  }, { threshold: 0.4 });
  counters.forEach(c => observer.observe(c));
}

/* ---------- 6) شريط بحث الكليات ---------- */
const searchInput = document.getElementById('collegeSearch');

if (searchInput) {
  const cards = document.querySelectorAll('.college-card');
  const noResults = document.getElementById('noResults');

  searchInput.addEventListener('input', () => {
    const q = searchInput.value.trim().toLowerCase();
    let visible = 0;
    cards.forEach(card => {
      const match = card.textContent.toLowerCase().includes(q);
      card.hidden = !match;
      if (match) visible++;
    });
    noResults.hidden = visible !== 0;
  });
}

/* ---------- 7) التحقق من نموذج التواصل ---------- */
const form = document.getElementById('contactForm');

if (form) {
  const rules = {
    name:    v => v.trim().length >= 3 ? '' : 'اكتب اسمك (3 أحرف على الأقل).',
    email:   v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'اكتب بريدًا إلكترونيًا صحيحًا مثل name@example.com.',
    subject: v => v !== '' ? '' : 'اختر موضوع الرسالة.',
    message: v => v.trim().length >= 10 ? '' : 'اكتب رسالتك (10 أحرف على الأقل).'
  };

  function validateField(name) {
    const input = form.elements[name];
    const error = rules[name](input.value);
    document.getElementById(name + 'Error').textContent = error;
    input.closest('.field').classList.toggle('invalid', error !== '');
    input.setAttribute('aria-invalid', String(error !== ''));
    return error === '';
  }

  // تحقق فوري عند الخروج من الحقل، وتصحيح الخطأ أثناء الكتابة
  Object.keys(rules).forEach(name => {
    const input = form.elements[name];
    input.addEventListener('blur', () => validateField(name));
    input.addEventListener('input', () => {
      if (input.closest('.field').classList.contains('invalid')) validateField(name);
    });
  });

  form.addEventListener('submit', event => {
    event.preventDefault();               // نمنع إعادة تحميل الصفحة
    const success = document.getElementById('formSuccess');
    success.hidden = true;

    // نتحقق من كل الحقول (بدون توقف عند أول خطأ ليظهر كل شيء مرة واحدة)
    const results = Object.keys(rules).map(validateField);
    if (results.includes(false)) {
      form.querySelector('.invalid input, .invalid select, .invalid textarea').focus();
      return;
    }

    success.textContent = 'شكرًا ' + form.elements.name.value.trim() + '، وصلت رسالتك وسنرد عليك قريبًا.';
    success.hidden = false;
    form.reset();
  });
}
