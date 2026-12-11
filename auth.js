/* LymAir: регистрация, вход, подтверждение телефона/почты и личный кабинет.
 *
 * ВАЖНО: сайт статический (GitHub Pages), сервера нет. Поэтому:
 *  - аккаунты хранятся только в localStorage этого браузера;
 *  - SMS и письма не отправляются: код подтверждения показывается на экране (демо-режим);
 *  - пароль хранится как PBKDF2-хеш с солью, но это всё равно локальное демо.
 * Чтобы подтверждения и аккаунты стали настоящими, нужен бэкенд (см. функцию sendCode).
 */
(function () {
  'use strict';

  var LS_USERS = 'lymair.users.v1';
  var LS_SESSION = 'lymair.session.v1';
  var BONUS_WELCOME = 500;
  var CODE_TTL = 5 * 60 * 1000;
  var RESEND_SEC = 60;
  var MAX_ATTEMPTS = 5;

  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  /* ---------- хранилище ---------- */
  var db = {};
  var sessionId = null;
  try { db = JSON.parse(localStorage.getItem(LS_USERS)) || {}; } catch (e) { db = {}; }
  try { sessionId = localStorage.getItem(LS_SESSION) || null; } catch (e) { sessionId = null; }
  function persist() {
    try { localStorage.setItem(LS_USERS, JSON.stringify(db)); } catch (e) { /* приватный режим: работаем в памяти */ }
    try {
      if (sessionId) localStorage.setItem(LS_SESSION, sessionId); else localStorage.removeItem(LS_SESSION);
    } catch (e) { /* ignore */ }
  }
  function currentUser() { return sessionId && db[sessionId] ? db[sessionId] : null; }

  /* ---------- утилиты ---------- */
  function normPhone(raw) {
    var d = String(raw || '').replace(/\D/g, '');
    if (d.length === 11 && d[0] === '8') d = '7' + d.slice(1);
    if (d.length === 10) d = '7' + d;
    return /^7\d{10}$/.test(d) ? d : '';
  }
  function fmtPhone(d) {
    d = String(d || '');
    if (d.length !== 11) return d ? '+' + d : '';
    return '+7 (' + d.slice(1, 4) + ') ' + d.slice(4, 7) + '-' + d.slice(7, 9) + '-' + d.slice(9, 11);
  }
  function maskPhoneInput(el) {
    el.addEventListener('input', function () {
      var d = el.value.replace(/\D/g, '');
      if (d[0] === '8') d = '7' + d.slice(1);
      if (d[0] !== '7') d = '7' + d;
      d = d.slice(0, 11);
      var out = '+7';
      if (d.length > 1) out += ' (' + d.slice(1, 4);
      if (d.length >= 4) out += ')';
      if (d.length > 4) out += ' ' + d.slice(4, 7);
      if (d.length > 7) out += '-' + d.slice(7, 9);
      if (d.length > 9) out += '-' + d.slice(9, 11);
      el.value = d.length <= 1 ? '' : out;
    });
  }
  function isEmail(s) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(s || '').trim()); }
  function maskEmail(e) {
    var p = String(e).split('@');
    return (p[0].slice(0, 2) + '***@' + (p[1] || ''));
  }
  function maskPhone(d) { return d && d.length === 11 ? '+7 (' + d.slice(1, 4) + ') ***-**-' + d.slice(9, 11) : '+' + d; }
  function fullName(u) { return [u.lastName, u.firstName, u.middleName].filter(Boolean).join(' '); }
  function initials(u) { return ((u.firstName || '?')[0] + (u.lastName || '')[0]).toUpperCase(); }
  function today() { return new Date().toISOString().slice(0, 10); }
  function fmtDate(iso) {
    if (!iso) return '—';
    var p = String(iso).slice(0, 10).split('-');
    return p.length === 3 ? p[2] + '.' + p[1] + '.' + p[0] : iso;
  }
  function fmtNum(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function randHex(n) {
    var a = new Uint8Array(n);
    (window.crypto || window.msCrypto).getRandomValues(a);
    return Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
  }
  function randCode() {
    var a = new Uint32Array(1);
    window.crypto.getRandomValues(a);
    return String(a[0] % 1000000).padStart(6, '0');
  }
  function hexToBytes(h) {
    var out = new Uint8Array(h.length / 2);
    for (var i = 0; i < out.length; i++) out[i] = parseInt(h.substr(i * 2, 2), 16);
    return out;
  }
  async function hashPw(pw, saltHex) {
    if (window.crypto && crypto.subtle) {
      var enc = new TextEncoder();
      var key = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
      var bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: hexToBytes(saltHex), iterations: 150000, hash: 'SHA-256' }, key, 256);
      return 'p1:' + Array.prototype.map.call(new Uint8Array(bits), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
    }
    var h = 2166136261, s = pw + saltHex;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return 'f1:' + (h >>> 0).toString(16);
  }
  function tierOf(miles) {
    if (miles >= 15000) return { name: 'Золотой', next: null, from: 15000, to: 15000 };
    if (miles >= 5000) return { name: 'Серебряный', next: 'Золотой', from: 5000, to: 15000 };
    return { name: 'Базовый', next: 'Серебряный', from: 0, to: 5000 };
  }

  /* ---------- гость: снимок данных по умолчанию ---------- */
  var guestSnap = null;
  function snapGuest() {
    if (guestSnap) return;
    guestSnap = {
      passengerName: state.passengerName, birthDate: state.birthDate, docNumber: state.docNumber,
      phone: state.phone, email: state.email, miles: state.miles, pastFlights: state.pastFlights
    };
  }
  function fillBookingForm() {
    var map = { passengerNameInput: state.passengerName, birthDateInput: state.birthDate, docNumberInput: state.docNumber, phoneInput: state.phone, emailInput: state.email };
    Object.keys(map).forEach(function (id) { if ($(id)) $(id).value = map[id] || ''; });
  }
  function applyUser(u) {
    snapGuest();
    state.passengerName = fullName(u);
    state.birthDate = u.birth || '';
    state.docNumber = u.docNumber || '';
    state.phone = fmtPhone(u.phone);
    state.email = u.email;
    state.miles = u.miles || 0;
    state.pastFlights = [];
    if (u.payment) state.paymentMethod = u.payment;
    fillBookingForm();
  }
  function applyGuest() {
    if (!guestSnap) return;
    Object.keys(guestSnap).forEach(function (k) { state[k] = guestSnap[k]; });
    fillBookingForm();
  }
  function updateHeader() {
    var u = currentUser();
    var label = $('headerProfileLabel');
    var dot = $('profileDot');
    if (label) label.textContent = u ? u.firstName : 'Войти';
    if (dot) dot.classList.toggle('hidden', !u);
    state.profileLoggedIn = !!u;
  }

  /* ---------- коды подтверждения ---------- */
  var pending = null;       // { code, expires, attempts, channel, target, sentAt, purpose }
  var resendTimer = null;

  // Здесь должна быть отправка настоящего SMS / письма через ваш сервер.
  // Сейчас код только возвращается и показывается на экране.
  function sendCode(channel, target, purpose) {
    pending = { code: randCode(), expires: Date.now() + CODE_TTL, attempts: 0, channel: channel, target: target, sentAt: Date.now(), purpose: purpose };
    return pending.code;
  }

  /* ---------- разметка ---------- */
  function field(id, label, o) {
    o = o || {};
    var attrs = ['id="' + id + '"', 'type="' + (o.type || 'text') + '"', 'class="lym-input"'];
    if (o.value != null) attrs.push('value="' + esc(o.value) + '"');
    if (o.placeholder) attrs.push('placeholder="' + esc(o.placeholder) + '"');
    if (o.autocomplete) attrs.push('autocomplete="' + o.autocomplete + '"');
    if (o.inputmode) attrs.push('inputmode="' + o.inputmode + '"');
    if (o.maxlength) attrs.push('maxlength="' + o.maxlength + '"');
    if (o.max) attrs.push('max="' + o.max + '"');
    if (o.min) attrs.push('min="' + o.min + '"');
    return '<div class="lym-field' + (o.span ? ' lym-span-' + o.span : '') + '">' +
      '<label for="' + id + '">' + label + (o.req ? ' <span class="lym-req">*</span>' : '') + '</label>' +
      '<input ' + attrs.join(' ') + ' />' +
      (o.hint ? '<div class="lym-hint">' + o.hint + '</div>' : '') +
      '<div class="lym-err" data-err="' + id + '" role="alert"></div></div>';
  }
  function selectField(id, label, options, value, o) {
    o = o || {};
    return '<div class="lym-field' + (o.span ? ' lym-span-' + o.span : '') + '"><label for="' + id + '">' + label + (o.req ? ' <span class="lym-req">*</span>' : '') + '</label>' +
      '<select id="' + id + '" class="lym-input">' + options.map(function (x) {
        return '<option value="' + esc(x[0]) + '"' + (x[0] === value ? ' selected' : '') + '>' + esc(x[1]) + '</option>';
      }).join('') + '</select><div class="lym-err" data-err="' + id + '" role="alert"></div></div>';
  }
  function setErr(id, msg) {
    var el = document.querySelector('[data-err="' + id + '"]');
    if (el) el.textContent = msg || '';
    var inp = $(id);
    if (inp) inp.classList.toggle('is-invalid', !!msg);
  }
  function clearErrs() {
    document.querySelectorAll('#profileModalBody [data-err]').forEach(function (e) { e.textContent = ''; });
    document.querySelectorAll('#profileModalBody .is-invalid').forEach(function (e) { e.classList.remove('is-invalid'); });
  }
  function setTitle(t) {
    var el = document.querySelector('#profileModal .font-display');
    if (el) el.textContent = t;
  }
  function body() { return $('profileModalBody'); }
  function toast(m) { if (typeof showToast === 'function') showToast(m); }
  function busy(btn, on, text) {
    if (!btn) return;
    if (on) { btn.dataset.t = btn.textContent; btn.textContent = text || 'Подождите…'; btn.disabled = true; }
    else { btn.textContent = btn.dataset.t || btn.textContent; btn.disabled = false; }
  }

  var DOC_TYPES = [
    ['passport_ru', 'Паспорт РФ'], ['foreign_passport', 'Загранпаспорт РФ'],
    ['birth_cert', 'Свидетельство о рождении'], ['foreign_doc', 'Документ иностранного гражданина']
  ];
  var DOC_LABEL = {}; DOC_TYPES.forEach(function (d) { DOC_LABEL[d[0]] = d[1]; });

  function validateDoc(type, num) {
    var s = String(num || '').replace(/\s+/g, '');
    if (!s) return 'Укажите номер документа';
    if (type === 'passport_ru') return /^\d{10}$/.test(s) ? '' : 'Паспорт РФ: серия и номер — 10 цифр';
    if (type === 'foreign_passport') return /^\d{9}$/.test(s) ? '' : 'Загранпаспорт: 9 цифр';
    if (type === 'birth_cert') return /^[IVXLCivxlc]{1,5}[-–]?[А-Яа-я]{2}\d{6}$/.test(s) ? '' : 'Формат: III-АА123456';
    return s.length >= 5 ? '' : 'Слишком короткий номер';
  }
  function fmtDoc(type, num) {
    var s = String(num || '').replace(/\s+/g, '');
    if (type === 'passport_ru' && s.length === 10) return s.slice(0, 4) + ' ' + s.slice(4);
    return s;
  }
  function pwProblem(pw) {
    if (pw.length < 8) return 'Не короче 8 символов';
    if (!/[A-Za-zА-Яа-я]/.test(pw) || !/\d/.test(pw)) return 'Нужны буквы и цифры';
    return '';
  }

  /* ---------- экран: вход / регистрация ---------- */
  var loginFails = {};
  function renderAuth(tab) {
    clearInterval(resendTimer);
    pending = null;
    setTitle('ВХОД И РЕГИСТРАЦИЯ');
    var max18 = today();
    body().innerHTML =
      '<div class="lym-tabs" role="tablist">' +
        '<button type="button" role="tab" class="lym-tab' + (tab === 'login' ? ' is-active' : '') + '" data-tab="login">Вход</button>' +
        '<button type="button" role="tab" class="lym-tab' + (tab === 'register' ? ' is-active' : '') + '" data-tab="register">Регистрация</button>' +
      '</div>' + (tab === 'login' ? loginHtml() : registerHtml(max18));
    body().querySelectorAll('.lym-tab').forEach(function (b) {
      b.addEventListener('click', function () { renderAuth(b.dataset.tab); });
    });
    if (tab === 'login') bindLogin(); else bindRegister();
  }

  function loginHtml() {
    return '<form id="lymLoginForm" class="lym-card" novalidate>' +
      '<p class="lym-lead">Войдите по номеру телефона или e-mail, чтобы управлять бронированиями, баллами и данными пассажира.</p>' +
      field('lgId', 'Телефон или e-mail', { autocomplete: 'username', placeholder: '+7 (___) ___-__-__ или name@mail.ru', req: true }) +
      field('lgPw', 'Пароль', { type: 'password', autocomplete: 'current-password', req: true }) +
      '<div class="lym-err lym-err-form" data-err="lgForm" role="alert"></div>' +
      '<button type="submit" id="lgSubmit" class="lym-btn lym-btn-primary lym-btn-block">Войти</button>' +
      '<div class="lym-links"><button type="button" id="lgForgot" class="lym-link">Забыли пароль?</button>' +
      '<button type="button" id="lgToReg" class="lym-link">Нет аккаунта? Зарегистрироваться</button></div>' +
      '</form>';
  }
  function bindLogin() {
    var idEl = $('lgId');
    idEl.addEventListener('input', function () {
      // маска только если пользователь вводит телефон (а не e-mail)
      if (/^[\d+\s()-]*$/.test(idEl.value) && idEl.value.replace(/\D/g, '').length > 0 && !idEl.dataset.m) { idEl.dataset.m = ''; }
    });
    $('lgForgot').addEventListener('click', function () { renderForgot(1); });
    $('lgToReg').addEventListener('click', function () { renderAuth('register'); });
    $('lymLoginForm').addEventListener('submit', async function (ev) {
      ev.preventDefault();
      clearErrs();
      var raw = $('lgId').value.trim(), pw = $('lgPw').value;
      var ok = true;
      if (!raw) { setErr('lgId', 'Введите телефон или e-mail'); ok = false; }
      if (!pw) { setErr('lgPw', 'Введите пароль'); ok = false; }
      if (!ok) return;
      var phone = normPhone(raw), mail = raw.toLowerCase();
      var key = phone || mail;
      var f = loginFails[key] || { n: 0, until: 0 };
      if (f.until > Date.now()) { setErr('lgForm', 'Слишком много попыток. Повторите через ' + Math.ceil((f.until - Date.now()) / 1000) + ' с.'); return; }
      var btn = $('lgSubmit'); busy(btn, true, 'Проверяем…');
      var user = findUser(raw);
      var good = false;
      if (user) good = (await hashPw(pw, user.salt)) === user.pwHash;
      else await hashPw(pw, '00'.repeat(16)); // выравниваем время ответа
      busy(btn, false);
      if (!good) {
        f.n += 1;
        if (f.n >= 5) { f.until = Date.now() + 60000; f.n = 0; }
        loginFails[key] = f;
        setErr('lgForm', 'Неверный телефон, e-mail или пароль');
        return;
      }
      loginFails[key] = { n: 0, until: 0 };
      if (!user.phoneVerified && !user.emailVerified) {
        var ch = user.phone ? 'phone' : 'email';
        showVerify({ channel: ch, target: ch === 'phone' ? user.phone : user.email, purpose: 'login', userId: user.id,
          onDone: function () { finishLogin(user); }, back: function () { renderAuth('login'); } });
        return;
      }
      finishLogin(user);
    });
  }

  function findUser(raw) {
    var phone = normPhone(raw), mail = String(raw || '').trim().toLowerCase();
    var ids = Object.keys(db);
    for (var i = 0; i < ids.length; i++) {
      var u = db[ids[i]];
      if ((phone && u.phone === phone) || (isEmail(mail) && u.email === mail)) return u;
    }
    return null;
  }

  function registerHtml(max) {
    return '<form id="lymRegForm" class="lym-card" novalidate>' +
      '<div class="lym-group">Личные данные</div><div class="lym-grid">' +
      field('rgLast', 'Фамилия', { autocomplete: 'family-name', req: true }) +
      field('rgFirst', 'Имя', { autocomplete: 'given-name', req: true }) +
      field('rgMid', 'Отчество', { autocomplete: 'additional-name', hint: 'Если есть' }) +
      field('rgBirth', 'Дата рождения', { type: 'date', max: max, min: '1900-01-01', autocomplete: 'bday', req: true }) +
      selectField('rgGender', 'Пол', [['male', 'Мужской'], ['female', 'Женский']], 'male', { req: true }) +
      '</div><div class="lym-group">Документ</div><div class="lym-grid">' +
      selectField('rgDocType', 'Тип документа', DOC_TYPES, 'passport_ru', { req: true }) +
      field('rgDoc', 'Серия и номер', { placeholder: '8714 523910', inputmode: 'text', req: true, hint: 'Нужны для оформления билета; хранятся только на этом устройстве' }) +
      '</div><div class="lym-group">Контакты</div><div class="lym-grid">' +
      field('rgPhone', 'Телефон', { type: 'tel', autocomplete: 'tel', placeholder: '+7 (___) ___-__-__', req: true }) +
      field('rgEmail', 'E-mail', { type: 'email', autocomplete: 'email', placeholder: 'name@mail.ru', req: true }) +
      '</div><div class="lym-group">Пароль</div><div class="lym-grid">' +
      field('rgPw', 'Пароль', { type: 'password', autocomplete: 'new-password', req: true, hint: 'От 8 символов, буквы и цифры' }) +
      field('rgPw2', 'Повторите пароль', { type: 'password', autocomplete: 'new-password', req: true }) +
      '</div><div class="lym-group">Подтверждение</div>' +
      '<div class="lym-radio-row" role="radiogroup" aria-label="Способ подтверждения">' +
        '<label class="lym-radio"><input type="radio" name="rgVia" value="phone" checked /><span>Код по SMS на телефон</span></label>' +
        '<label class="lym-radio"><input type="radio" name="rgVia" value="email" /><span>Код на e-mail</span></label>' +
      '</div>' +
      '<label class="lym-check"><input type="checkbox" id="rgAgree" /><span>Согласен на обработку персональных данных и с правилами перевозки <span class="lym-req">*</span></span></label>' +
      '<div class="lym-err" data-err="rgAgree" role="alert"></div>' +
      '<label class="lym-check"><input type="checkbox" id="rgNews" /><span>Присылать новости и специальные предложения</span></label>' +
      '<div class="lym-err lym-err-form" data-err="rgForm" role="alert"></div>' +
      '<button type="submit" id="rgSubmit" class="lym-btn lym-btn-primary lym-btn-block">Зарегистрироваться и получить код</button>' +
      '<div class="lym-links"><button type="button" id="rgToLogin" class="lym-link">Уже есть аккаунт? Войти</button></div>' +
      '</form>';
  }
  function bindRegister() {
    maskPhoneInput($('rgPhone'));
    $('rgToLogin').addEventListener('click', function () { renderAuth('login'); });
    $('rgDocType').addEventListener('change', function () {
      var t = $('rgDocType').value;
      $('rgDoc').placeholder = t === 'passport_ru' ? '8714 523910' : t === 'foreign_passport' ? '751234567' : t === 'birth_cert' ? 'III-АА123456' : 'Номер документа';
    });
    $('lymRegForm').addEventListener('submit', async function (ev) {
      ev.preventDefault();
      clearErrs();
      var v = {
        last: $('rgLast').value.trim(), first: $('rgFirst').value.trim(), mid: $('rgMid').value.trim(),
        birth: $('rgBirth').value, gender: $('rgGender').value, docType: $('rgDocType').value, doc: $('rgDoc').value,
        phone: normPhone($('rgPhone').value), email: $('rgEmail').value.trim().toLowerCase(),
        pw: $('rgPw').value, pw2: $('rgPw2').value, agree: $('rgAgree').checked, news: $('rgNews').checked,
        via: (document.querySelector('input[name="rgVia"]:checked') || {}).value || 'phone'
      };
      var ok = true;
      var nameRe = /^[A-Za-zА-Яа-яЁё][A-Za-zА-Яа-яЁё\s'’-]{0,39}$/;
      if (!nameRe.test(v.last)) { setErr('rgLast', 'Укажите фамилию (только буквы)'); ok = false; }
      if (!nameRe.test(v.first)) { setErr('rgFirst', 'Укажите имя (только буквы)'); ok = false; }
      if (v.mid && !nameRe.test(v.mid)) { setErr('rgMid', 'Только буквы'); ok = false; }
      if (!v.birth) { setErr('rgBirth', 'Укажите дату рождения'); ok = false; }
      else if (v.birth > today() || v.birth < '1900-01-01') { setErr('rgBirth', 'Проверьте дату рождения'); ok = false; }
      var de = validateDoc(v.docType, v.doc);
      if (de) { setErr('rgDoc', de); ok = false; }
      if (!v.phone) { setErr('rgPhone', 'Введите номер полностью: +7 (XXX) XXX-XX-XX'); ok = false; }
      if (!isEmail(v.email)) { setErr('rgEmail', 'Проверьте e-mail'); ok = false; }
      var pe = pwProblem(v.pw);
      if (pe) { setErr('rgPw', pe); ok = false; }
      if (v.pw !== v.pw2) { setErr('rgPw2', 'Пароли не совпадают'); ok = false; }
      if (!v.agree) { setErr('rgAgree', 'Необходимо ваше согласие'); ok = false; }
      if (v.phone && findUser('+' + v.phone)) { setErr('rgPhone', 'Этот номер уже зарегистрирован. Войдите или восстановите пароль'); ok = false; }
      if (isEmail(v.email) && findUser(v.email)) { setErr('rgEmail', 'Этот e-mail уже зарегистрирован'); ok = false; }
      if (!ok) { var bad = document.querySelector('#profileModalBody .is-invalid'); if (bad) bad.focus(); return; }

      var btn = $('rgSubmit'); busy(btn, true, 'Создаём аккаунт…');
      var salt = randHex(16);
      var user = {
        id: 'u' + randHex(6), lastName: v.last, firstName: v.first, middleName: v.mid, birth: v.birth, gender: v.gender,
        docType: v.docType, docNumber: fmtDoc(v.docType, v.doc), phone: v.phone, email: v.email,
        phoneVerified: false, emailVerified: false, salt: salt, pwHash: await hashPw(v.pw, salt),
        miles: 0, orders: [], payment: 'sbp', news: v.news, createdAt: Date.now(), welcomed: false
      };
      busy(btn, false);
      // аккаунт сохраняем сразу, но пока он не подтверждён, войти в кабинет нельзя
      db[user.id] = user; persist();
      showVerify({ channel: v.via, target: v.via === 'phone' ? user.phone : user.email, purpose: 'register', userId: user.id,
        onDone: function () { finishLogin(user); }, back: function () { renderAuth('register'); } });
    });
  }

  /* ---------- экран: подтверждение кода ---------- */
  function showVerify(cfg) {
    clearInterval(resendTimer);
    var code = sendCode(cfg.channel, cfg.target, cfg.purpose);
    renderVerify(cfg, code);
  }
  function renderVerify(cfg, code) {
    var isPhone = cfg.channel === 'phone';
    var shown = isPhone ? maskPhone(cfg.target) : maskEmail(cfg.target);
    setTitle('ПОДТВЕРЖДЕНИЕ');
    body().innerHTML =
      '<div class="lym-card">' +
      '<h3 class="lym-h3">' + (isPhone ? 'Подтвердите телефон' : 'Подтвердите e-mail') + '</h3>' +
      '<p class="lym-lead">Мы отправили 6-значный код ' + (isPhone ? 'в SMS на ' : 'на почту ') + '<b>' + esc(shown) + '</b>. Код действует 5 минут.</p>' +
      '<div class="lym-demo" role="note"><div class="lym-demo-tag">Демо-режим</div>' +
      '<div>Сайт пока работает без сервера, поэтому ' + (isPhone ? 'SMS' : 'письмо') + ' не уходит. Ваш код: <b class="lym-demo-code" id="vDemoCode">' + esc(code) + '</b></div></div>' +
      '<div class="lym-field"><label for="vCode">Код из ' + (isPhone ? 'SMS' : 'письма') + '</label>' +
      '<input id="vCode" class="lym-input lym-code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="••••••" />' +
      '<div class="lym-err" data-err="vCode" role="alert"></div></div>' +
      '<button type="button" id="vSubmit" class="lym-btn lym-btn-primary lym-btn-block">Подтвердить</button>' +
      '<button type="button" id="vResend" class="lym-btn lym-btn-ghost lym-btn-block" disabled></button>' +
      '<div class="lym-links">' +
      (cfg.altChannel ? '<button type="button" id="vAlt" class="lym-link">Получить код ' + (isPhone ? 'на e-mail' : 'по SMS') + '</button>' : '') +
      '<button type="button" id="vBack" class="lym-link">Назад</button></div></div>';

    var input = $('vCode');
    input.focus();
    input.addEventListener('input', function () { input.value = input.value.replace(/\D/g, '').slice(0, 6); if (input.value.length === 6) submit(); });
    $('vSubmit').addEventListener('click', submit);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') submit(); });
    $('vBack').addEventListener('click', function () { clearInterval(resendTimer); pending = null; (cfg.back || function () { renderAuth('login'); })(); });
    if ($('vAlt')) $('vAlt').addEventListener('click', function () {
      var ch = isPhone ? 'email' : 'phone';
      showVerify(Object.assign({}, cfg, { channel: ch, target: cfg.targets[ch] }));
    });

    var left = Math.max(0, RESEND_SEC - Math.floor((Date.now() - pending.sentAt) / 1000));
    var rb = $('vResend');
    function tick() {
      if (left > 0) { rb.disabled = true; rb.textContent = 'Отправить код повторно через ' + left + ' с'; left -= 1; }
      else { clearInterval(resendTimer); rb.disabled = false; rb.textContent = 'Отправить код повторно'; }
    }
    tick(); resendTimer = setInterval(tick, 1000);
    rb.addEventListener('click', function () { if (!rb.disabled) { showVerify(cfg); toast('Новый код отправлен'); } });

    function submit() {
      setErr('vCode', '');
      var val = input.value.trim();
      if (!pending) { setErr('vCode', 'Запросите новый код'); return; }
      if (Date.now() > pending.expires) { setErr('vCode', 'Срок действия кода истёк. Запросите новый'); return; }
      if (pending.attempts >= MAX_ATTEMPTS) { setErr('vCode', 'Слишком много попыток. Запросите новый код'); return; }
      if (val.length !== 6) { setErr('vCode', 'Введите 6 цифр'); return; }
      if (val !== pending.code) {
        pending.attempts += 1;
        var rest = MAX_ATTEMPTS - pending.attempts;
        setErr('vCode', rest > 0 ? 'Неверный код. Осталось попыток: ' + rest : 'Неверный код. Запросите новый');
        input.value = ''; input.focus();
        return;
      }
      clearInterval(resendTimer);
      var purpose = pending.purpose;
      pending = null;
      var u = cfg.userId ? db[cfg.userId] : null;
      if (u && purpose !== 'forgot') {
        if (cfg.channel === 'phone') u.phoneVerified = true; else u.emailVerified = true;
        persist();
      }
      cfg.onDone && cfg.onDone();
    }
  }

  /* ---------- восстановление пароля ---------- */
  var forgotCtx = {};
  function renderForgot(step) {
    clearInterval(resendTimer);
    setTitle('ВОССТАНОВЛЕНИЕ ПАРОЛЯ');
    if (step === 1) {
      body().innerHTML = '<form id="fgForm" class="lym-card" novalidate>' +
        '<p class="lym-lead">Укажите телефон или e-mail, который вы использовали при регистрации. Мы отправим код подтверждения.</p>' +
        field('fgId', 'Телефон или e-mail', { req: true, autocomplete: 'username' }) +
        '<div class="lym-err lym-err-form" data-err="fgForm" role="alert"></div>' +
        '<button type="submit" class="lym-btn lym-btn-primary lym-btn-block">Получить код</button>' +
        '<div class="lym-links"><button type="button" id="fgBack" class="lym-link">Вернуться ко входу</button></div></form>';
      $('fgBack').addEventListener('click', function () { renderAuth('login'); });
      $('fgForm').addEventListener('submit', function (ev) {
        ev.preventDefault(); clearErrs();
        var raw = $('fgId').value.trim();
        if (!raw) { setErr('fgId', 'Введите телефон или e-mail'); return; }
        var u = findUser(raw);
        // не раскрываем, есть ли такой аккаунт: сообщение одинаковое
        if (!u) { setErr('fgForm', 'Если аккаунт существует, код отправлен. Проверьте данные и попробуйте снова.'); return; }
        var viaPhone = !!normPhone(raw);
        var ch = viaPhone ? 'phone' : 'email';
        forgotCtx = { userId: u.id };
        showVerify({ channel: ch, target: viaPhone ? u.phone : u.email, purpose: 'forgot', userId: u.id,
          onDone: function () { renderForgot(2); }, back: function () { renderForgot(1); } });
      });
    } else {
      body().innerHTML = '<form id="fgForm2" class="lym-card" novalidate>' +
        '<p class="lym-lead">Код подтверждён. Придумайте новый пароль.</p>' +
        field('fgPw', 'Новый пароль', { type: 'password', autocomplete: 'new-password', req: true, hint: 'От 8 символов, буквы и цифры' }) +
        field('fgPw2', 'Повторите пароль', { type: 'password', autocomplete: 'new-password', req: true }) +
        '<button type="submit" class="lym-btn lym-btn-primary lym-btn-block">Сохранить пароль</button></form>';
      $('fgForm2').addEventListener('submit', async function (ev) {
        ev.preventDefault(); clearErrs();
        var p1 = $('fgPw').value, p2 = $('fgPw2').value, ok = true;
        var pe = pwProblem(p1);
        if (pe) { setErr('fgPw', pe); ok = false; }
        if (p1 !== p2) { setErr('fgPw2', 'Пароли не совпадают'); ok = false; }
        if (!ok) return;
        var u = db[forgotCtx.userId]; if (!u) { renderAuth('login'); return; }
        u.salt = randHex(16); u.pwHash = await hashPw(p1, u.salt); persist();
        forgotCtx = {};
        renderAuth('login');
        toast('Пароль изменён. Войдите с новым паролем');
      });
    }
  }

  /* ---------- вход выполнен ---------- */
  function finishLogin(user) {
    if (!user.welcomed && (user.phoneVerified || user.emailVerified)) {
      user.welcomed = true; user.miles = (user.miles || 0) + BONUS_WELCOME;
    }
    sessionId = user.id; persist();
    applyUser(user); updateHeader();
    renderCabinet('profile');
    if (typeof showGreetingPopup === 'function') showGreetingPopup();
    toast('Добро пожаловать, ' + user.firstName + '!');
  }
  function logout() {
    sessionId = null; persist(); applyGuest(); updateHeader();
    renderAuth('login');
    toast('Вы вышли из личного кабинета');
  }

  /* ---------- личный кабинет ---------- */
  var cabTab = 'profile';
  function renderCabinet(tab) {
    var u = currentUser();
    if (!u) { renderAuth('login'); return; }
    clearInterval(resendTimer);
    cabTab = tab || cabTab;
    setTitle('ЛИЧНЫЙ КАБИНЕТ');
    var t = tierOf(u.miles || 0);
    var tabs = [['profile', 'Профиль'], ['trips', 'Поездки'], ['miles', 'Баллы и оплата'], ['security', 'Безопасность']];
    body().innerHTML =
      '<div class="lym-hero"><div class="lym-avatar" aria-hidden="true">' + esc(initials(u)) + '</div>' +
      '<div class="lym-hero-main"><div class="lym-hero-name">' + esc(fullName(u)) + '</div>' +
      '<div class="lym-hero-sub">Статус: ' + t.name + ' · ' + esc(u.email) + '</div></div>' +
      '<div class="lym-hero-miles"><div class="lym-hero-miles-n">' + fmtNum(u.miles || 0) + '</div><div class="lym-hero-miles-l">баллов</div></div></div>' +
      '<div class="lym-tabs lym-tabs-4" role="tablist">' + tabs.map(function (x) {
        return '<button type="button" role="tab" class="lym-tab' + (cabTab === x[0] ? ' is-active' : '') + '" data-ctab="' + x[0] + '">' + x[1] + '</button>';
      }).join('') + '</div><div id="cabBody"></div>';
    body().querySelectorAll('[data-ctab]').forEach(function (b) { b.addEventListener('click', function () { renderCabinet(b.dataset.ctab); }); });
    var cb = $('cabBody');
    if (cabTab === 'profile') cabProfile(cb, u);
    else if (cabTab === 'trips') cabTrips(cb, u);
    else if (cabTab === 'miles') cabMiles(cb, u, t);
    else cabSecurity(cb, u);
  }

  function verBadge(ok) {
    return ok ? '<span class="lym-badge lym-badge-ok">Подтверждён</span>' : '<span class="lym-badge lym-badge-warn">Не подтверждён</span>';
  }

  function cabProfile(cb, u) {
    cb.innerHTML =
      '<div class="lym-card"><div class="lym-group">Подтверждение контактов</div>' +
      '<div class="lym-ver-row"><div><div class="lym-ver-l">Телефон</div><div class="lym-ver-v">' + esc(fmtPhone(u.phone)) + '</div></div>' + verBadge(u.phoneVerified) +
      (u.phoneVerified ? '' : '<button type="button" class="lym-btn lym-btn-small" data-verify="phone">Подтвердить</button>') + '</div>' +
      '<div class="lym-ver-row"><div><div class="lym-ver-l">E-mail</div><div class="lym-ver-v">' + esc(u.email) + '</div></div>' + verBadge(u.emailVerified) +
      (u.emailVerified ? '' : '<button type="button" class="lym-btn lym-btn-small" data-verify="email">Подтвердить</button>') + '</div></div>' +
      '<form id="pfForm" class="lym-card" novalidate><div class="lym-group">Данные пассажира</div><div class="lym-grid">' +
      field('pfLast', 'Фамилия', { value: u.lastName, req: true }) +
      field('pfFirst', 'Имя', { value: u.firstName, req: true }) +
      field('pfMid', 'Отчество', { value: u.middleName }) +
      field('pfBirth', 'Дата рождения', { type: 'date', value: u.birth, max: today(), req: true }) +
      selectField('pfGender', 'Пол', [['male', 'Мужской'], ['female', 'Женский']], u.gender) +
      selectField('pfDocType', 'Тип документа', DOC_TYPES, u.docType) +
      field('pfDoc', 'Серия и номер', { value: u.docNumber, req: true }) +
      field('pfPhone', 'Телефон', { type: 'tel', value: fmtPhone(u.phone), req: true }) +
      field('pfEmail', 'E-mail', { type: 'email', value: u.email, req: true, span: 2 }) +
      '</div><div class="lym-hint lym-hint-block">Если вы измените телефон или e-mail, новый контакт нужно будет подтвердить кодом.</div>' +
      '<div class="lym-err lym-err-form" data-err="pfForm" role="alert"></div>' +
      '<button type="submit" class="lym-btn lym-btn-primary lym-btn-block">Сохранить изменения</button></form>' +
      '<button type="button" id="cabLogout" class="lym-btn lym-btn-ghost lym-btn-block">Выйти из кабинета</button>';
    maskPhoneInput($('pfPhone'));
    cb.querySelectorAll('[data-verify]').forEach(function (b) {
      b.addEventListener('click', function () {
        var ch = b.dataset.verify;
        showVerify({ channel: ch, target: ch === 'phone' ? u.phone : u.email, purpose: 'contact', userId: u.id,
          onDone: function () { toast(ch === 'phone' ? 'Телефон подтверждён' : 'E-mail подтверждён'); renderCabinet('profile'); },
          back: function () { renderCabinet('profile'); } });
      });
    });
    $('cabLogout').addEventListener('click', logout);
    $('pfForm').addEventListener('submit', function (ev) {
      ev.preventDefault(); clearErrs();
      var n = { last: $('pfLast').value.trim(), first: $('pfFirst').value.trim(), mid: $('pfMid').value.trim(), birth: $('pfBirth').value,
        gender: $('pfGender').value, dt: $('pfDocType').value, doc: $('pfDoc').value, phone: normPhone($('pfPhone').value), email: $('pfEmail').value.trim().toLowerCase() };
      var ok = true, nameRe = /^[A-Za-zА-Яа-яЁё][A-Za-zА-Яа-яЁё\s'’-]{0,39}$/;
      if (!nameRe.test(n.last)) { setErr('pfLast', 'Укажите фамилию'); ok = false; }
      if (!nameRe.test(n.first)) { setErr('pfFirst', 'Укажите имя'); ok = false; }
      if (n.mid && !nameRe.test(n.mid)) { setErr('pfMid', 'Только буквы'); ok = false; }
      if (!n.birth || n.birth > today()) { setErr('pfBirth', 'Проверьте дату рождения'); ok = false; }
      var de = validateDoc(n.dt, n.doc); if (de) { setErr('pfDoc', de); ok = false; }
      if (!n.phone) { setErr('pfPhone', 'Введите номер полностью'); ok = false; }
      if (!isEmail(n.email)) { setErr('pfEmail', 'Проверьте e-mail'); ok = false; }
      var other;
      if (n.phone && (other = findUser('+' + n.phone)) && other.id !== u.id) { setErr('pfPhone', 'Номер уже используется другим аккаунтом'); ok = false; }
      if (isEmail(n.email) && (other = findUser(n.email)) && other.id !== u.id) { setErr('pfEmail', 'E-mail уже используется другим аккаунтом'); ok = false; }
      if (!ok) return;
      var phoneChanged = n.phone !== u.phone, mailChanged = n.email !== u.email;
      u.lastName = n.last; u.firstName = n.first; u.middleName = n.mid; u.birth = n.birth; u.gender = n.gender;
      u.docType = n.dt; u.docNumber = fmtDoc(n.dt, n.doc);
      if (phoneChanged) { u.phone = n.phone; u.phoneVerified = false; }
      if (mailChanged) { u.email = n.email; u.emailVerified = false; }
      persist(); applyUser(u); updateHeader();
      if (phoneChanged || mailChanged) {
        var ch = phoneChanged ? 'phone' : 'email';
        toast('Данные сохранены. Подтвердите новый контакт');
        showVerify({ channel: ch, target: ch === 'phone' ? u.phone : u.email, purpose: 'contact', userId: u.id,
          onDone: function () { toast('Контакт подтверждён'); renderCabinet('profile'); }, back: function () { renderCabinet('profile'); } });
      } else { toast('Данные пассажира обновлены'); renderCabinet('profile'); }
    });
  }

  var MONTHS = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  function longDate(iso) {
    var p = String(iso).split('-'); if (p.length !== 3) return iso;
    return parseInt(p[2], 10) + ' ' + MONTHS[parseInt(p[1], 10) - 1] + ' ' + p[0];
  }
  function cabTrips(cb, u) {
    var orders = (u.orders || []).slice().sort(function (a, b) { return b.at - a.at; });
    if (!orders.length) {
      cb.innerHTML = '<div class="lym-card lym-empty"><div class="lym-empty-t">Пока нет поездок</div>' +
        '<p class="lym-lead">Оформленные билеты появятся здесь: маршрут, дата, место и посадочный талон.</p>' +
        '<button type="button" id="cabSearch" class="lym-btn lym-btn-primary">Найти рейс</button></div>';
      $('cabSearch').addEventListener('click', function () { $('profileModal').classList.add('hidden'); var s = $('search-section'); if (s) s.scrollIntoView({ behavior: 'smooth' }); });
      return;
    }
    cb.innerHTML = orders.map(function (o) {
      var upcoming = o.segments.some(function (s) { return s.date >= today(); });
      return '<div class="lym-card lym-order"><div class="lym-order-top"><div><div class="lym-order-ref">Бронь ' + esc(o.ref) + '</div>' +
        '<div class="lym-order-meta">' + esc(o.tariff) + ' · ' + fmtNum(o.total) + ' ₽' + (o.paidMiles ? ' (оплачено баллами: ' + fmtNum(o.paidMiles) + ')' : '') + '</div></div>' +
        '<span class="lym-badge ' + (upcoming ? 'lym-badge-ok' : 'lym-badge-muted') + '">' + (upcoming ? 'Предстоит' : 'Завершена') + '</span></div>' +
        o.segments.map(function (s, i) {
          return '<div class="lym-seg"><div><div class="lym-seg-r">' + esc(s.flight) + ' · ' + esc(s.fromCity) + ' → ' + esc(s.toCity) + '</div>' +
            '<div class="lym-seg-d">' + longDate(s.date) + ', ' + esc(s.dep) + ' · место ' + esc(s.seat) + '</div></div>' +
            '<button type="button" class="lym-btn lym-btn-small" data-pass="' + esc(o.ref) + ':' + i + '">Талон</button></div>';
        }).join('') + '</div>';
    }).join('');
    cb.querySelectorAll('[data-pass]').forEach(function (b) {
      b.addEventListener('click', function () {
        var parts = b.dataset.pass.split(':'), o = (u.orders || []).filter(function (x) { return x.ref === parts[0]; })[0];
        if (!o) return;
        // восстанавливаем рейсы заказа в состоянии, чтобы открыть талон
        var segs = o.segments.map(function (s) { return { flight: s.flightObj, seat: s.seat, dayOffset: s.dayOffset || 0, tripLeg: s.leg || 'out' }; });
        if (segs.every(function (s) { return s.flight; })) {
          state.segments = segs; state.passSeg = Math.min(parseInt(parts[1], 10), segs.length - 1);
          state.date = o.date || state.date;
          if (o.returnDate) state.returnDate = o.returnDate;
          if (TARIFFS[o.tariffId]) state.tariff = o.tariffId;
          $('profileModal').classList.add('hidden'); openBookingModal(3);
        }
      });
    });
  }

  function cabMiles(cb, u, t) {
    var pct = t.next ? Math.min(100, Math.round(((u.miles - t.from) / (t.to - t.from)) * 100)) : 100;
    var pay = u.payment || 'sbp';
    cb.innerHTML =
      '<div class="lym-card"><div class="lym-group">Программа лояльности</div>' +
      '<div class="lym-tier"><div><div class="lym-tier-n">' + t.name + '</div><div class="lym-tier-s">' + (t.next ? 'До статуса «' + t.next + '» — ' + fmtNum(t.to - u.miles) + ' баллов' : 'Максимальный статус') + '</div></div>' +
      '<div class="lym-tier-b">' + fmtNum(u.miles || 0) + '</div></div>' +
      '<div class="lym-progress" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100"><span style="width:' + pct + '%"></span></div>' +
      '<p class="lym-hint lym-hint-block">За каждый оплаченный перелёт начисляется 180 баллов. 1 балл = 1 ₽ при оплате билета.' + (u.welcomed ? ' Приветственный бонус ' + BONUS_WELCOME + ' баллов уже начислен.' : '') + '</p></div>' +
      '<div class="lym-card"><div class="lym-group">Способ оплаты по умолчанию</div><div class="lym-pay">' +
      [['sbp', 'СБП'], ['card', 'Карта «Мир»'], ['miles', 'Баллы']].map(function (p) {
        return '<button type="button" class="lym-pay-btn' + (pay === p[0] ? ' is-active' : '') + '" data-pay="' + p[0] + '" aria-pressed="' + (pay === p[0]) + '">' + p[1] + '</button>';
      }).join('') + '</div></div>';
    cb.querySelectorAll('[data-pay]').forEach(function (b) {
      b.addEventListener('click', function () { u.payment = b.dataset.pay; state.paymentMethod = u.payment; persist(); renderCabinet('miles'); });
    });
  }

  function cabSecurity(cb, u) {
    cb.innerHTML =
      '<form id="scForm" class="lym-card" novalidate><div class="lym-group">Смена пароля</div>' +
      field('scOld', 'Текущий пароль', { type: 'password', autocomplete: 'current-password', req: true }) +
      field('scNew', 'Новый пароль', { type: 'password', autocomplete: 'new-password', req: true, hint: 'От 8 символов, буквы и цифры' }) +
      field('scNew2', 'Повторите новый пароль', { type: 'password', autocomplete: 'new-password', req: true }) +
      '<button type="submit" class="lym-btn lym-btn-primary lym-btn-block">Изменить пароль</button></form>' +
      '<div class="lym-card lym-danger"><div class="lym-group">Удаление аккаунта</div>' +
      '<p class="lym-lead">Профиль, поездки и баллы будут удалены с этого устройства без возможности восстановления.</p>' +
      '<div id="delBox"><button type="button" id="delStart" class="lym-btn lym-btn-danger">Удалить аккаунт</button></div></div>';
    $('scForm').addEventListener('submit', async function (ev) {
      ev.preventDefault(); clearErrs();
      var o = $('scOld').value, n1 = $('scNew').value, n2 = $('scNew2').value, ok = true;
      if (!o) { setErr('scOld', 'Введите текущий пароль'); ok = false; }
      var pe = pwProblem(n1); if (pe) { setErr('scNew', pe); ok = false; }
      if (n1 !== n2) { setErr('scNew2', 'Пароли не совпадают'); ok = false; }
      if (!ok) return;
      if ((await hashPw(o, u.salt)) !== u.pwHash) { setErr('scOld', 'Неверный текущий пароль'); return; }
      u.salt = randHex(16); u.pwHash = await hashPw(n1, u.salt); persist();
      toast('Пароль изменён'); renderCabinet('security');
    });
    $('delStart').addEventListener('click', function () {
      $('delBox').innerHTML = field('delPw', 'Введите пароль для подтверждения', { type: 'password', autocomplete: 'current-password' }) +
        '<button type="button" id="delGo" class="lym-btn lym-btn-danger">Да, удалить навсегда</button> <button type="button" id="delNo" class="lym-btn lym-btn-ghost">Отмена</button>';
      $('delNo').addEventListener('click', function () { renderCabinet('security'); });
      $('delGo').addEventListener('click', async function () {
        if ((await hashPw($('delPw').value, u.salt)) !== u.pwHash) { setErr('delPw', 'Неверный пароль'); return; }
        delete db[u.id]; sessionId = null; persist(); applyGuest(); updateHeader(); renderAuth('login'); toast('Аккаунт удалён');
      });
    });
  }

  /* ---------- хук: билет оплачен ---------- */
  function onTicketIssued(order) {
    var u = currentUser();
    if (!u) return;
    var t = TARIFFS[state.tariff] || {};
    var segs = state.segments.map(function (s) {
      var f = s.flight;
      var date = typeof segDate === 'function' ? segDate(s) : state.date;
      return { flight: f.id, fromCity: CITIES[f.from], toCity: CITIES[f.to], from: f.from, to: f.to, date: date, dep: f.dep, seat: s.seat,
        dayOffset: s.dayOffset || 0, leg: s.tripLeg, flightObj: JSON.parse(JSON.stringify(f)) };
    });
    u.orders = u.orders || [];
    u.orders.push({ ref: 'LYM' + randHex(3).toUpperCase(), at: Date.now(), tariff: t.name || '', tariffId: state.tariff, total: order ? order.finalTotal : 0,
      paidMiles: order ? order.milesDiscount : 0, segments: segs, date: state.date, returnDate: state.returnDate });
    u.miles = state.miles;
    persist();
  }

  /* ---------- вход в модуль ---------- */
  function render() {
    updateHeader();
    var u = currentUser();
    if (u) renderCabinet(cabTab); else renderAuth('login');
  }

  window.renderProfileModal = render;
  window.lymAuth = { onTicketIssued: onTicketIssued, logout: logout, currentUser: currentUser };

  // восстановление сессии после перезагрузки страницы
  (function boot() {
    var u = currentUser();
    if (u) { applyUser(u); }
    else if (sessionId) { sessionId = null; persist(); }
    updateHeader();
  })();
})();
