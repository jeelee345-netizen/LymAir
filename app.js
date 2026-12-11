    const state = {
      from: 'SCW', to: 'VKT', date: '2026-12-15',
      tripType: 'oneway', returnDate: '2026-12-18', pick: { out: null, ret: null },
      activeSeg: 0, passSeg: 0,
      passengers: 1, children: 0, gender: 'male',
      segments: [{ flight: { id: 'LY-011', aircraft: 'an24', from: 'SCW', to: 'VKT', dep: '08:20', arr: '10:15', dur: '1 ч 55 мин', price: 23890, gate: 'G4', boarding: '07:40' }, seat: '4A', dayOffset: 0, tripLeg: 'out' }],
      tariff: 'light', tariffInfoTab: 'selected',
      passengerName: 'Сидоров Леонид Алексеевич', birthDate: '1992-05-14', docNumber: '8714 523910',
      phone: '+7 (912) 555-01-42', email: 'sidorov@komi.ru',
      paymentMethod: 'sbp', checkedIn: false, fleetFilter: 'all', expandedFleetId: null, fleetLayoutChoice: { ssj100: 'ssj100_biz', e175: 'e175_biz' },
      boardDir: 'dep', boardDate: 'today', boardAirport: 'SCW', boardHideCompleted: false, boardSort: 'asc', boardQuery: '', boardStatus: 'all', expandedBoardId: null, boardSpinDeg: 0,
      profileLoggedIn: false, miles: 2450,
      pastFlights: [
        { id: 'LY-013', from: 'SCW', to: 'DME', date: '18 ноя 2026', seat: '7A', tariff: 'Стандарт', milesEarned: 220 },
        { id: 'LY-015', from: 'SCW', to: 'SVX', date: '02 ноя 2026', seat: '3C', tariff: 'Премиум', milesEarned: 340 }
      ]
    };

    const $ = (id) => document.getElementById(id);
    let toastTimer = null;
    function showToast(msg) {
      const t = $('toast');
      $('toastText').textContent = msg;
      t.classList.remove('opacity-0');
      t.classList.add('opacity-100');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => { t.classList.remove('opacity-100'); t.classList.add('opacity-0'); }, 2500);
    }

    function formatRub(num) {
      return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽';
    }

    function formatShortDate(iso) {
      if (!iso) return '15 дек';
      const months = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
      const p = iso.split('-');
      return p.length === 3 ? `${parseInt(p[2], 10)} ${months[parseInt(p[1], 10) - 1] || ''}` : iso;
    }

    // ---------- время и расстояния ----------
    function toMin(t) { const p = t.split(':').map(Number); return p[0] * 60 + p[1]; }
    function fromMin(x) {
      const v = ((Math.round(x) % 1440) + 1440) % 1440;
      return String(Math.floor(v / 60)).padStart(2, '0') + ':' + String(v % 60).padStart(2, '0');
    }
    function parseDur(str) {
      const h = /(\d+)\s*ч/.exec(str), m = /(\d+)\s*мин/.exec(str);
      return (h ? parseInt(h[1], 10) * 60 : 0) + (m ? parseInt(m[1], 10) : 0);
    }
    function fmtDur(min) { const h = Math.floor(min / 60), m = min % 60; return `${h} ч ${String(m).padStart(2, '0')} мин`; }
    function distKm(a, b) {
      const R = 6371, rad = (x) => x * Math.PI / 180;
      const [la1, lo1] = CITY_COORDS[a], [la2, lo2] = CITY_COORDS[b];
      const h = Math.sin(rad(la2 - la1) / 2) ** 2 + Math.cos(rad(la1)) * Math.cos(rad(la2)) * Math.sin(rad(lo2 - lo1) / 2) ** 2;
      return R * 2 * Math.asin(Math.sqrt(h));
    }
    // Базовый тариф в одну сторону: внутри Коми — дороже за километр, магистральные маршруты — по рыночной ставке
    function baseFare(from, to) {
      const km = distKm(from, to);
      const loc = FARE_MODEL.localAirports.includes(from) && FARE_MODEL.localAirports.includes(to);
      const m = loc ? FARE_MODEL.local : FARE_MODEL.trunk;
      return Math.floor((m.base + m.perKm * km) / 100) * 100 - 10;
    }

    // Обратный рейс по шаблону прямого: вылет через ~50 минут после прилёта, то же время в пути, учёт часовых поясов
    function mirrorTemplate(list, from, to) {
      return list.map((f) => {
        const durMin = parseDur(f.dur);
        const dep = Math.ceil((toMin(f.arr) + 50) / 5) * 5;
        const arr = dep + durMin + (CITY_TZ[to] - CITY_TZ[from]) * 60;
        const num = parseInt(f.id.replace('LY-', ''), 10) + 100;
        return { ...f, id: `LY-${String(num).padStart(3, '0')}`, from, to, dep: fromMin(dep), arr: fromMin(arr), boarding: fromMin(dep - 40) };
      });
    }

    function getFlightsForRoute(from, to) {
      if (from === to) return [];
      const key = `${from}-${to}`;
      if (ROUTE_TEMPLATES[key]) return ROUTE_TEMPLATES[key].map((f) => ({ ...f, from, to }));
      const rev = `${to}-${from}`;
      if (ROUTE_TEMPLATES[rev]) return mirrorTemplate(ROUTE_TEMPLATES[rev], from, to);
      return [];   // прямых рейсов нет: такие маршруты строятся с пересадкой через Сыктывкар (getItineraries)
    }

    // ---------- поиск: в одну сторону / в обе стороны ----------
    function flightsWord(n) {
      const a = n % 10, b = n % 100;
      if (a === 1 && b !== 11) return 'рейс';
      return (a >= 2 && a <= 4 && (b < 12 || b > 14)) ? 'рейса' : 'рейсов';
    }
    function isRound() { return state.tripType === 'round'; }
    function resetPicks() { state.pick = { out: null, ret: null }; }

    function addDaysStr(str, n) { const d = new Date(`${str}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
    function segDate(seg) { return addDaysStr(seg.tripLeg === 'ret' ? state.returnDate : state.date, seg.dayOffset || 0); }
    // минуты от полуночи дня поиска по московскому времени: так можно сравнивать рейсы из разных часовых поясов
    function absStart(f) { return toMin(f.dep) - (CITY_TZ[f.from] - 3) * 60; }
    function absEnd(f) { return absStart(f) + parseDur(f.dur); }

    // Варианты перелёта: прямой рейс или (если прямых нет) пересадка через базу в Сыктывкаре одним билетом
    function getItineraries(from, to) {
      if (from === to) return [];
      const direct = getFlightsForRoute(from, to);
      if (direct.length) {
        return direct.map((f) => ({ id: f.id, segs: [f], offs: [0], price: f.price, dep: f.dep, arr: f.arr, startAbs: absStart(f), endAbs: absEnd(f), via: null, layover: 0, overnight: false }));
      }
      if (from === 'SCW' || to === 'SCW') return [];
      const first = getFlightsForRoute(from, 'SCW');
      const second = getFlightsForRoute('SCW', to);
      const res = [];
      first.forEach((f1) => {
        const end1 = absEnd(f1);
        let best = null;
        second.forEach((f2) => {                                  // в тот же день: пересадка от 1 часа до 10 часов
          const gap = absStart(f2) - end1;
          if (gap >= 60 && gap <= 600 && (!best || gap < best.gap)) best = { f2, gap, k: 0 };
        });
        if (!best) {                                              // иначе — ближайший рейс на следующий день, ночь в Сыктывкаре
          second.forEach((f2) => {
            const gap = absStart(f2) + 1440 - end1;
            if (gap >= 60 && (!best || gap < best.gap)) best = { f2, gap, k: 1 };
          });
        }
        if (!best) return;
        const s2 = absStart(best.f2) + 1440 * best.k;
        res.push({
          id: `${f1.id}+${best.f2.id}`, segs: [f1, best.f2], offs: [0, Math.floor(s2 / 1440)], price: f1.price + best.f2.price,
          dep: f1.dep, arr: best.f2.arr, startAbs: absStart(f1), endAbs: absEnd(best.f2) + 1440 * best.k,
          via: 'SCW', layover: best.gap, overnight: best.k === 1
        });
      });
      return res.sort((x, y) => x.startAbs - y.startAbs);
    }

    function buildSegments(outIt, retIt) {
      const mk = (it, leg) => it.segs.map((f, i) => ({ flight: f, seat: '4A', dayOffset: it.offs[i], tripLeg: leg }));
      return mk(outIt, 'out').concat(retIt ? mk(retIt, 'ret') : []);
    }

    function itinCardHtml(it, leg, isPicked, blockedNote) {
      const total = Math.round(it.price * (state.passengers + state.children * 0.7));
      const round = isRound();
      const first = it.segs[0], last = it.segs[it.segs.length - 1];
      const btnText = !round ? 'Выбрать рейс и место' : (isPicked ? 'Выбрано ✓' : 'Выбрать');
      const btnCls = blockedNote
        ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
        : (isPicked ? 'bg-[#1D4ED8] text-white' : 'bg-[#111827] hover:bg-[#1F2937] text-white');
      const dur = it.segs.length === 1 ? first.dur : fmtDur(it.endAbs - it.startAbs);
      const arrDay = Math.floor((it.endAbs + (CITY_TZ[last.to] - 3) * 60) / 1440);
      const tag = it.segs.length === 1
        ? `${first.id} • ${AIRCRAFT_CABINS[first.aircraft || 'an24'].shortName}`
        : `${it.segs.map((x) => x.id).join(' + ')} • через ${CITIES[it.via]}`;
      const legsBlock = it.segs.length === 1 ? '' : `
            <div class="rounded-xl bg-[#F0F7FF] border border-[#D6E8FF] p-3 text-[11px] space-y-1.5">
              ${it.segs.map((x, i) => `<div class="flex justify-between gap-2"><span class="font-bold">${x.id} • ${AIRCRAFT_CABINS[x.aircraft || 'an24'].shortName}</span><span>${x.dep} ${x.from} → ${x.arr} ${x.to}${it.offs[i] > 0 ? ' (+1 день)' : ''}</span></div>`).join('')}
              <div class="font-bold ${it.overnight ? 'text-[#B45309]' : 'text-[#1D4ED8]'}">Пересадка в ${CITIES[it.via].replace('Сыктывкар', 'Сыктывкаре')}: ${fmtDur(it.layover)}${it.overnight ? ' • с ночёвкой' : ''}</div>
            </div>`;
      return `
          <div class="lym-flight-card bg-white rounded-2xl p-5 border ${isPicked ? 'border-[#1D4ED8] ring-2 ring-[#1D4ED8]/30' : 'border-[#D6E8FF]'} shadow-sm hover:border-[#1D4ED8] transition space-y-4">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-bold px-3 py-1 rounded-full bg-[#D6E8FF] text-[#111827]">${tag}</span>
              <span class="text-lg font-extrabold text-[#111827] whitespace-nowrap">${formatRub(total)}</span>
            </div>
            <div class="flex items-center justify-between">
              <div>
                <div class="text-xl font-extrabold">${it.dep}</div>
                <div class="text-xs font-semibold text-[#1D4ED8]">${first.from} • ${CITIES[first.from]}</div>
              </div>
              <div class="flex-1 px-4 flex flex-col items-center">
                <div class="text-[11px] font-medium text-[#1D4ED8] mb-2">${dur}</div>
                <div class="w-full h-[2px] bg-[#D6E8FF] relative">
                  <span class="lym-route-icon">
                    <svg class="lym-route-plane" width="17" height="17" viewBox="0 0 24 24" fill="#1D4ED8" aria-hidden="true"><path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" transform="rotate(90 12 12)"/></svg>
                  </span>
                </div>
              </div>
              <div class="text-right">
                <div class="text-xl font-extrabold">${it.arr}${arrDay > 0 ? `<span class="text-xs align-top text-[#B45309]"> +${arrDay}</span>` : ''}</div>
                <div class="text-xs font-semibold text-[#1D4ED8]">${last.to} • ${CITIES[last.to]}</div>
              </div>
            </div>
            ${legsBlock}
            ${blockedNote ? `<div class="text-[11px] font-semibold text-[#B45309]">${blockedNote}</div>` : ''}
            <button type="button" data-flight-id="${it.id}" data-leg="${leg}" ${blockedNote ? 'disabled' : ''} class="choose-flight-btn w-full py-2.5 rounded-xl ${btnCls} text-xs font-bold transition">
              ${btnText}
            </button>
          </div>
        `;
    }

    function legHeading(text, sub) {
      return `<div class="md:col-span-2 flex items-baseline justify-between pt-2"><h3 class="font-display text-xl text-[#111827]">${text}</h3><span class="text-xs font-bold text-[#1D4ED8]">${sub}</span></div>`;
    }
    function hubNote(its) {
      return its.length && its[0].via
        ? `<div class="md:col-span-2 bg-white rounded-2xl p-4 border border-[#D6E8FF] text-xs font-semibold text-[#1D4ED8]">Прямых рейсов по этому маршруту нет: все рейсы LymAir выполняются через базу в Сыктывкаре. Пересадка оформляется одним билетом.</div>`
        : '';
    }

    function renderFlights(animateRoute = false) {
      const container = $('flightsContainer');
      const outIts = getItineraries(state.from, state.to);
      if (state.from === state.to) {
        $('resultsCount').textContent = '0 рейсов';
        container.innerHTML = `<div class="md:col-span-2 bg-white rounded-2xl p-6 border border-[#D6E8FF] text-center text-sm font-bold">Города отправления и прилёта совпадают — выберите другой маршрут.</div>`;
        return;
      }
      if (outIts.length === 0) {
        $('resultsCount').textContent = '0 рейсов';
        container.innerHTML = `<div class="md:col-span-2 bg-white rounded-2xl p-6 border border-[#D6E8FF] text-center text-sm font-bold">На выбранный маршрут рейсов нет.</div>`;
        return;
      }
      const round = isRound();
      if (!round) {
        $('resultsCount').textContent = `${outIts.length} ${flightsWord(outIts.length)}`;
        container.innerHTML = hubNote(outIts) + outIts.map((it) => itinCardHtml(it, 'out', false, '')).join('');
      } else {
        const retIts = getItineraries(state.to, state.from);
        const out = outIts.find((i) => i.id === state.pick.out) || null;
        const days = Math.round((new Date(`${state.returnDate}T00:00:00Z`) - new Date(`${state.date}T00:00:00Z`)) / 86400000);
        const retOk = (r) => (out && r.startAbs + 1440 * days < out.endAbs + 60) ? 'Время вылета не позволяет выполнить требуемый интервал после рейса в пункт назначения' : '';
        const total = outIts.length + retIts.length;
        $('resultsCount').textContent = `${total} ${flightsWord(total)}`;
        const retPicked = retIts.find((r) => r.id === state.pick.ret && !retOk(r)) || null;
        if (state.pick.ret && !retPicked) state.pick.ret = null;
        const sum = out && retPicked ? Math.round((out.price + retPicked.price) * (state.passengers + state.children * 0.7)) : 0;
        container.innerHTML =
          legHeading(`В пункт назначения: ${CITIES[state.from]} → ${CITIES[state.to]}`, formatShortDate(state.date)) +
          hubNote(outIts) +
          outIts.map((it) => itinCardHtml(it, 'out', it.id === state.pick.out, '')).join('') +
          legHeading(`Обратный рейс: ${CITIES[state.to]} → ${CITIES[state.from]}`, formatShortDate(state.returnDate)) +
          retIts.map((it) => itinCardHtml(it, 'ret', it.id === state.pick.ret, retOk(it))).join('') +
          `<div class="md:col-span-2 bg-[#111827] text-white rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
             <div class="text-xs">
               <div class="font-bold text-[#93C5FD] uppercase tracking-wider text-[10px]">Выбранный маршрут</div>
               <div class="mt-1 font-bold">${out ? `В пункт назначения ${out.segs.map((x) => x.id).join(' + ')}, ${out.dep}` : 'Выберите рейс в пункт назначения'} &nbsp;•&nbsp; ${retPicked ? `Обратный рейс ${retPicked.segs.map((x) => x.id).join(' + ')}, ${retPicked.dep}` : 'выберите обратный рейс'}</div>
             </div>
             <div class="flex items-center gap-3">
               <div class="text-lg font-extrabold">${sum ? formatRub(sum) : '—'}</div>
               <button id="roundContinueBtn" type="button" ${sum ? '' : 'disabled'} class="px-5 py-2.5 rounded-xl ${sum ? 'bg-[#1D4ED8] hover:bg-[#1E40AF] text-white' : 'bg-white/15 text-white/50 cursor-not-allowed'} text-xs font-extrabold transition">Выбрать места и оформить</button>
             </div>
           </div>`;
        const cont = $('roundContinueBtn');
        if (cont && sum) cont.addEventListener('click', () => {
          state.segments = buildSegments(out, retPicked); state.activeSeg = 0; state.passSeg = 0;
          openBookingModal(1);
        });
      }

      if (animateRoute) {
        container.querySelectorAll('.lym-route-plane').forEach((plane) => plane.classList.add('is-traveling'));
      }

      container.querySelectorAll('.choose-flight-btn:not(:disabled)').forEach((btn) => {
        btn.addEventListener('click', () => {
          const leg = btn.dataset.leg;
          if (!isRound()) {
            const picked = outIts.find((i) => i.id === btn.dataset.flightId);
            if (picked) { state.segments = buildSegments(picked, null); state.activeSeg = 0; state.passSeg = 0; openBookingModal(1); }
            return;
          }
          if (leg === 'out') { state.pick.out = btn.dataset.flightId; state.pick.ret = null; }
          else state.pick.ret = btn.dataset.flightId;
          renderFlights();
        });
      });
    }

    function updateBoardTimestamp() {
      const el = $('boardUpdatedAt');
      if (!el) return;
      let nowStr = '';
      try {
        nowStr = new Date().toLocaleTimeString('ru-RU', { timeZone: 'Europe/Moscow', hour: '2-digit', minute: '2-digit', second: '2-digit' });
      } catch (_) {
        const d = new Date();
        nowStr = [d.getHours(), d.getMinutes(), d.getSeconds()].map((n) => String(n).padStart(2, '0')).join(':');
      }
      el.textContent = nowStr;
    }

    // ---------- Онлайн-табло: расписание, борта и статусы считаются из шаблонов рейсов и текущего времени ----------
    const MSK_MS = 3 * 3600 * 1000;
    const MONTHS_SHORT = ['Янв', 'Фев', 'Мар', 'Апр', 'Мая', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'];
    const BOARD_OFFSETS = { yesterday: -1, today: 0, tomorrow: 1 };
    let BOARD_SCHEDULE = null;
    let boardStatusDate = null;
    const previousBoardStatuses = new Map();

    function hash01(str) {                         // детерминированное «случайное» число 0..1: на один день картина стабильна
      let h = 2166136261;
      for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
      h ^= h >>> 13; h = Math.imul(h, 1274126177); h ^= h >>> 16;
      return (h >>> 0) / 4294967296;
    }
    function dayInfo(offset) {
      const m = new Date(Date.now() + MSK_MS);     // «сегодня» по Москве
      const dt = new Date(Date.UTC(m.getUTCFullYear(), m.getUTCMonth(), m.getUTCDate() + offset));
      return { key: dt.toISOString().slice(0, 10), y: dt.getUTCFullYear(), mo: dt.getUTCMonth(), d: dt.getUTCDate() };
    }
    function dayLabel(offset) { const di = dayInfo(offset); return `${String(di.d).padStart(2, '0')} ${MONTHS_SHORT[di.mo]}`; }
    function updateBoardDateLabels() {
      Object.keys(BOARD_OFFSETS).forEach((k) => {
        const el = document.querySelector(`.board-date-btn[data-board-date="${k}"] .d-sub`);
        if (el) el.textContent = dayLabel(BOARD_OFFSETS[k]);
      });
    }

    // Полное суточное расписание: каждый шаблонный рейс из хаба + обратный рейс тем же бортом
    function buildBoardSchedule() {
      const list = [];
      const used = {};
      Object.keys(ROUTE_TEMPLATES).forEach((key) => {
        const [from, to] = key.split('-');
        ROUTE_TEMPLATES[key].forEach((f) => {
          const tails = AIRCRAFT_TAILS[f.aircraft];
          const n = used[f.aircraft] || 0;
          used[f.aircraft] = n + 1;
          const tail = (f.reg && tails.find((t) => t.reg === f.reg)) || tails[n % tails.length];
          const ret = mirrorTemplate([f], to, from)[0];
          list.push({ ...f, from, to, tail, leg: 'out', pairId: f.id });
          list.push({ ...ret, tail, leg: 'ret', pairId: f.id });
        });
      });
      return list;
    }

    function computeBoardDay(offset) {
      if (!BOARD_SCHEDULE) BOARD_SCHEDULE = buildBoardSchedule();
      const di = dayInfo(offset);
      const now = Date.now();
      const badWx = hash01(di.key + '|wx') < 0.3;  // в ~30% суток над Коми туман или метель
      const north = ['SCW', 'UCT', 'VKT', 'PEX', 'USK', 'NNM', 'ARH', 'MMK', 'SLY', 'NUX', 'SGC'];
      const hhmm = (ms, city) => {
        if (!Number.isFinite(ms) || !Number.isFinite(CITY_TZ[city])) return '—';
        return fromMin(ms / 60000 + CITY_TZ[city] * 60);
      };

      const chains = {};
      BOARD_SCHEDULE.forEach((f) => {
        const [h, m] = f.dep.split(':').map(Number);
        const depMs = Date.UTC(di.y, di.mo, di.d, h, m) - CITY_TZ[f.from] * 3600000;
        (chains[f.tail.reg] = chains[f.tail.reg] || []).push({ f, depMs, durMin: parseDur(f.dur) });
      });

      const result = [];
      Object.values(chains).forEach((chain) => {
        chain.sort((a, b) => a.depMs - b.depMs);
        let prev = null;
        chain.forEach((it) => {
          const f = it.f;
          let cancelled = hash01(`${f.pairId}|${di.key}|x`) < (badWx ? 0.025 : 0.003);
          let delay = 0, reason = '';
          const pDelay = (badWx && (north.includes(f.from) || north.includes(f.to))) ? 0.4 : 0.10;
          if (!cancelled && hash01(`${f.id}|${di.key}|a`) < pDelay) {
            const steps = [15, 20, 25, 30, 40, 45, 60, 75, 90];
            delay = steps[Math.floor(hash01(`${f.id}|${di.key}|b`) * steps.length)];
            const list = BOARD_REASONS[badWx ? 'bad' : 'normal'];
            reason = list[Math.floor(hash01(`${f.id}|${di.key}|c`) * list.length)];
          }
          let actualDep = it.depMs + delay * 60000;
          if (prev && !prev.cancelled && prev.actualArr + 40 * 60000 > actualDep) {   // борт не успевает: задержка по цепочке
            actualDep = prev.actualArr + 40 * 60000;
            reason = 'Ожидание прибытия воздушного судна по предыдущему рейсу';
          }
          if (prev && prev.cancelled) cancelled = true;                            // борт не вылетал — обратный рейс тоже отменён
          if (cancelled) reason = prev && prev.cancelled ? 'Рейс отменён: воздушное судно не выполнило предыдущий рейс' : (badWx ? 'Отмена по метеоусловиям: туман, видимость ниже минимума' : 'Отмена по техническим причинам');
          const actualArr = actualDep + it.durMin * 60000;
          const delayMin = Math.round((actualDep - it.depMs) / 60000);

          const announced = now >= it.depMs - 150 * 60000;             // задержку объявляют за ~2,5 часа до вылета
          const cancelShown = cancelled && now >= it.depMs - 360 * 60000;
          let status, label;
          if (cancelShown) { status = 'cancelled'; label = 'Отменён'; }
          else if (now >= actualArr) { status = 'arrived'; label = 'Прибыл'; }
          else if (now >= actualDep) { status = 'in_air'; label = 'В воздухе'; }
          else if (delayMin >= 15 && announced) { status = 'delayed'; label = `Задержан на +${delayMin} мин`; }
          else if (now >= actualDep - 40 * 60000) { status = 'boarding'; label = 'Идёт посадка'; }
          else { status = 'scheduled'; label = 'По расписанию'; }

          const progress = status === 'in_air' ? Math.min(99, Math.max(1, Math.round((now - actualDep) / (actualArr - actualDep) * 100))) : (status === 'arrived' ? 100 : 0);
          const remain = Math.max(1, Math.round((actualArr - now) / 60000));
          const aircraft = `${AIRCRAFT_TYPE_NAME[f.aircraft]} «${f.tail.name}»`;
          const shown = announced || now >= actualDep;                // до объявления задержки показываем плановое время
          const arrStr = hhmm(shown ? actualArr : it.depMs + it.durMin * 60000, f.to), depStr = hhmm(shown ? actualDep : it.depMs, f.from);
          let location;
          if (status === 'cancelled') location = 'Рейс отменён. Пассажирам предлагается перебронирование на ближайший рейс или возврат билета.';
          else if (status === 'arrived') location = `Прибыл в ${CITIES[f.to]} (${f.to}) в ${arrStr}`;
          else if (status === 'in_air') location = `В воздухе • пройдено ${progress}% пути, до ${CITIES[f.to]} осталось ~${remain} мин (посадка в ${arrStr})`;
          else if (status === 'boarding') location = `Идёт посадка в аэропорту ${CITIES[f.from]} (${f.from}), выход ${f.gate}`;
          else if (status === 'delayed') location = `Борт ${f.tail.reg} в аэропорту ${CITIES[f.from]} (${f.from}) • вылет ожидается в ${depStr}`;
          else location = `Борт ${f.tail.reg} «${f.tail.name}» готовится к вылету из аэропорта ${CITIES[f.from]} (${f.from})`;
          const prevLeg = prev
            ? `Предыдущий рейс борта: ${prev.f.id} ${prev.f.from} → ${prev.f.to}, ${prev.cancelled ? 'отменён' : (prev.actualArrMs > now ? 'ожидаемое прибытие ' : 'прибытие ') + hhmm(prev.actualArrMs, prev.f.to)}`
            : 'Первый рейс борта в этих сутках';

          const rec = {
            id: f.id, from: f.from, to: f.to, aircraft, reg: f.tail.reg, gate: f.gate,
            schedDep: f.dep, actualDep: depStr, schedArr: f.arr, actualArr: arrStr,
            status, statusLabel: label, delayMin: shown ? delayMin : 0, progress, location, prevLeg, reason: (shown || cancelShown) ? reason : '',
            f, actualArrMs: actualArr, cancelled
          };
          prev = rec;
          result.push(rec);
        });
      });
      return result;
    }

    function getBoardItemsForDate() {
      return computeBoardDay(BOARD_OFFSETS[state.boardDate] ?? 0);
    }

    function renderFlightBoard() {
      const ap = state.boardAirport;
      const q = state.boardQuery.trim().toLowerCase();
      const isArr = state.boardDir === 'arr';
      const boardItems = getBoardItemsForDate();
      const currentDate = dayInfo(BOARD_OFFSETS[state.boardDate] ?? 0).key;
      if (boardStatusDate !== currentDate) {
        previousBoardStatuses.clear();
        boardStatusDate = currentDate;
      }
      const changedStatuses = new Set();
      boardItems.forEach((item) => {
        const previous = previousBoardStatuses.get(item.id);
        if (previous !== undefined && previous !== item.status) changedStatuses.add(item.id);
        previousBoardStatuses.set(item.id, item.status);
      });
      const matchesAirport = (item) => ap === 'ALL' || (isArr ? item.to === ap : item.from === ap);

      document.querySelectorAll('.board-tab-btn').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.boardDir === state.boardDir);
      });
      document.querySelectorAll('.board-date-btn').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.boardDate === state.boardDate);
      });

      const hideBtn = $('boardHideCompletedBtn');
      if (hideBtn) {
        hideBtn.classList.toggle('on', state.boardHideCompleted);
        hideBtn.setAttribute('aria-checked', String(state.boardHideCompleted));
      }

      const sortSel = $('boardSortSelect');
      if (sortSel) {
        sortSel.options[0].textContent = isArr ? 'Время прибытия по возрастанию' : 'Время отправления по возрастанию';
        sortSel.options[1].textContent = isArr ? 'Время прибытия по убыванию' : 'Время отправления по убыванию';
      }

      const airportItems = boardItems.filter(matchesAirport);
      const statusFilters = [
        { id: 'all', label: 'Все рейсы', matches: () => true },
        { id: 'scheduled', label: 'По расписанию', matches: (item) => item.status === 'scheduled' },
        { id: 'delayed', label: 'Задержаны', matches: (item) => item.status === 'delayed' },
        { id: 'cancelled', label: 'Отменены', matches: (item) => item.status === 'cancelled' },
        { id: 'active', label: 'Посадка / в пути', matches: (item) => item.status === 'boarding' || item.status === 'in_air' }
      ];
      const filterContainer = $('boardStatusFilters');
      if (filterContainer) {
        filterContainer.innerHTML = statusFilters.map((filter) => {
          const count = airportItems.filter(filter.matches).length;
          const active = state.boardStatus === filter.id;
          return `<button type="button" class="board-status-filter ${active ? 'active' : ''}" data-board-status="${filter.id}" aria-pressed="${active}">
            <span>${filter.label}</span><span class="board-status-count">${count}</span>
          </button>`;
        }).join('');
        filterContainer.querySelectorAll('[data-board-status]').forEach((button) => {
          button.addEventListener('click', () => {
            state.boardStatus = button.dataset.boardStatus;
            state.expandedBoardId = null;
            renderFlightBoard();
          });
        });
      }

      let filtered = airportItems.filter((item) => {
        if (state.boardHideCompleted && item.status === 'arrived') return false;
        if (!statusFilters.find((filter) => filter.id === state.boardStatus)?.matches(item)) return false;
        if (!q) return true;
        const hay = `${item.id} ${item.from} ${item.to} ${CITIES[item.from]} ${CITIES[item.to]} ${item.aircraft} ${item.reg}`.toLowerCase();
        return hay.includes(q);
      });

      filtered.sort((a, b) => {
        const ta = toMin(isArr ? a.schedArr : a.schedDep);
        const tb = toMin(isArr ? b.schedArr : b.schedDep);
        return state.boardSort === 'desc' ? tb - ta : ta - tb;
      });

      const container = $('boardContainer');
      if (filtered.length === 0) {
        const statusFilter = statusFilters.find((filter) => filter.id === state.boardStatus);
        container.innerHTML = `<div class="bg-white border border-[#D6E8FF] rounded-2xl p-6 text-center text-xs font-bold text-[#111827]">Рейсов${statusFilter && statusFilter.id !== 'all' ? ` со статусом «${statusFilter.label.toLowerCase()}»` : ''} по выбранным параметрам не найдено. Измените дату, аэропорт, поиск или фильтр статуса.</div>`;
        return;
      }

      container.innerHTML = filtered.map((item) => {
        const sched = isArr ? item.schedArr : item.schedDep;
        const actual = isArr ? item.actualArr : item.actualDep;
        const factLabel = isArr
          ? (item.status === 'arrived' ? 'Факт' : 'Расчёт')
          : (item.status === 'in_air' || item.status === 'arrived' ? 'Факт' : 'Расчёт');
        const isOpen = state.expandedBoardId === item.id;
        const inFlight = item.progress > 0 && item.progress < 100;
        const badgeText = (!isArr && item.status === 'in_air') ? 'Отправлен • в воздухе' : item.statusLabel;

        return `
          <button type="button" data-board-card="${item.id}" class="board-card board-card-${item.status}" aria-expanded="${isOpen}" aria-label="${item.id}, ${CITIES[item.from]} — ${CITIES[item.to]}, ${badgeText}, ${actual}">
            <div class="board-card-summary">
              <div class="board-card-route">
                <div class="board-card-identity">
                  <span class="board-flight-id">${item.id}</span>
                  <span class="board-badge badge-${item.status} ${changedStatuses.has(item.id) ? 'is-status-changed' : ''}">${badgeText}</span>
                </div>
                <div class="board-route-cities">
                  <span>${CITIES[item.from]}</span><span class="board-route-arrow" aria-hidden="true">→</span><span>${CITIES[item.to]}</span>
                </div>
              </div>
              <div class="board-card-times">
                <div class="board-time-cell">
                  <span class="board-time-label">План</span>
                  <strong>${sched}</strong>
                </div>
                <div class="board-time-cell">
                  <span class="board-time-label">${factLabel}</span>
                  <strong class="${item.status === 'cancelled' ? 'is-cancelled' : (actual !== sched ? 'is-delayed' : '')}">${actual}</strong>
                </div>
              </div>
              <svg class="board-chevron ${isOpen ? 'open' : ''}" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polyline points="6 9 12 15 18 9"/>
              </svg>
            </div>

            ${isOpen ? `
              <div class="board-details-anim board-details">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <span class="font-bold text-[#111827]">${item.aircraft}</span>
                  <span class="text-[11px] font-bold px-2 py-0.5 rounded bg-[#F0F7FF] border border-[#D6E8FF] text-[#1D4ED8]">${item.reg} • Выход ${item.gate}</span>
                </div>
                <div class="text-[#111827]">${item.location}</div>
                ${inFlight ? `
                  <div class="flex items-center gap-2 pt-0.5">
                    <span class="text-[10px] font-bold text-[#1D4ED8]">${item.from}</span>
                    <div class="flex-1 h-1.5 bg-[#D6E8FF] rounded-full overflow-hidden">
                      <div class="h-full bg-[#1D4ED8] rounded-full" style="width:${item.progress}%"></div>
                    </div>
                    <span class="text-[10px] font-bold text-[#1D4ED8]">${item.progress}%</span>
                    <span class="text-[10px] font-bold text-[#1D4ED8]">${item.to}</span>
                  </div>
                ` : ''}
                <div class="text-[11px] text-[#1D4ED8]">${item.prevLeg}</div>
                ${item.reason ? `<div class="text-[11px] font-semibold ${item.status === 'cancelled' ? 'text-[#991B1B] bg-[#FEE2E2]/50' : 'text-[#92400E] bg-[#FEF3C7]/60'} rounded-lg px-2.5 py-1.5">Причина: ${item.reason}</div>` : ''}
              </div>
            ` : ''}
          </button>
        `;
      }).join('');

      container.querySelectorAll('[data-board-card]').forEach((card) => {
        card.addEventListener('click', () => {
          const id = card.dataset.boardCard;
          state.expandedBoardId = state.expandedBoardId === id ? null : id;
          renderFlightBoard();
        });
      });
    }

    function renderTariffsOverview() {
      $('tariffsOverviewGrid').innerHTML = Object.values(TARIFFS).map((t) => `
        <div class="bg-[#F0F7FF] rounded-2xl p-5 border border-[#D6E8FF] flex flex-col justify-between space-y-4">
          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <h3 class="font-display text-xl text-[#111827]">${t.name}</h3>
              <span class="px-2.5 py-0.5 rounded-full bg-[#111827] text-white text-[10px] font-bold">${t.extra === 0 ? 'Базовый' : '+' + formatRub(t.extra)}</span>
            </div>
            <div class="text-[11px] font-bold text-[#1D4ED8]">${t.badge}</div>
            <ul class="space-y-1.5 text-xs text-[#111827]/90 pt-2">
              <li><span class="font-bold">Ручная кладь:</span> ${t.carryOn}</li>
              <li><span class="font-bold">Багаж:</span> ${t.baggage}</li>
              <li><span class="font-bold">На борту:</span> ${t.onboard}</li>
              <li><span class="font-bold">Условия:</span> ${t.privileges}</li>
            </ul>
          </div>
          <a href="#search-section" class="block text-center py-2 rounded-xl bg-white border border-[#D6E8FF] hover:border-[#1D4ED8] text-xs font-bold text-[#111827] transition">Выбрать рейс</a>
        </div>
      `).join('');
    }

    function renderCheckinBox() {
      const sg = state.segments;
      const f = sg[0].flight;
      const tObj = TARIFFS[state.tariff] || TARIFFS.light;
      const pnr = `LYM${f.id.replace('LY-', '')}`;
      const safePassengerName = escapeHtml(state.passengerName);
      $('checkinPnrInput').value = pnr;
      $('checkinSurnameInput').value = state.passengerName.trim().split(/\s+/)[0] || 'Сидоров';
      $('checkinResultBox').innerHTML = `
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div class="font-bold text-[#111827]">Бронирование ${pnr} • ${sg.map((x) => x.flight.id).join(' + ')} (${CITIES[f.from]} → ${CITIES[sg.filter((x) => x.tripLeg === 'out').slice(-1)[0].flight.to]})</div>
            <div class="text-[11px] text-[#1D4ED8] mt-0.5">Пассажир: ${safePassengerName} • Место ${sg[0].seat} • Тариф «${tObj.name}»${sg.slice(1).map((x) => ` • ${x.flight.id}: место ${x.seat}`).join('')}</div>
          </div>
          <button id="completeCheckinBtn" type="button" class="shrink-0 px-4 py-2 rounded-xl ${state.checkedIn ? 'bg-[#111827] text-white' : 'bg-[#009B3A] text-white'} font-bold text-xs transition">
            ${state.checkedIn ? 'Открыть талон' : 'Подтвердить регистрацию'}
          </button>
        </div>
      `;
      $('completeCheckinBtn').addEventListener('click', () => {
        if (!state.checkedIn) {
          state.checkedIn = true;
          renderCheckinBox();
          showToast('Онлайн-регистрация завершена! Посадочный талон готов');
        } else {
          openBookingModal(3);
        }
      });
    }

    function renderFleetCabinPreview(acId) {
      const variants = acId === 'ssj100'
        ? [{ key: 'ssj100', label: '«Сыктывкар» (Эконом)' }, { key: 'ssj100_biz', label: '«Ухта» (с Бизнес-классом)' }]
        : (acId === 'e175'
          ? [{ key: 'e175', label: '«Воркута» (Эконом)' }, { key: 'e175_biz', label: '«Усинск» (с Бизнес-классом)' }]
          : null);
      const activeKey = variants ? (state.fleetLayoutChoice[acId] || variants[1].key) : acId;
      const cab = AIRCRAFT_CABINS[activeKey];
      if (!cab) return '';

      const variantSwitcher = variants ? `
        <div class="grid grid-cols-2 gap-1.5">
          ${variants.map((v) => `
            <button type="button" data-fleet-var="${acId}:${v.key}" class="fleet-var-btn py-1.5 px-2 rounded-lg text-[10px] font-bold border transition ${activeKey === v.key ? 'bg-[#111827] text-white border-[#111827]' : 'bg-white text-[#111827] border-[#D6E8FF]'}">
              ${v.label}
            </button>
          `).join('')}
        </div>
      ` : '';

      let rowsHtml = `<div class="text-[9px] font-bold uppercase text-[#1D4ED8] text-center pb-1">▲ Нос / Кабина пилотов</div>`;
      if (cab.bizRows) {
        rowsHtml += `<div class="text-[10px] font-bold uppercase text-[#111827] text-center bg-[#111827]/10 rounded py-0.5 mb-1">Бизнес-класс (ряды 1–${cab.bizRows})</div>`;
        rowsHtml += `<div class="grid ${cab.bizGridClass} gap-1 text-center text-[10px] font-bold text-[#1D4ED8] mb-1">${cab.bizCols.map((c) => `<div>${c}</div>`).join('')}</div>`;
        for (let r = 1; r <= cab.bizRows; r++) {
          rowsHtml += `<div class="grid ${cab.bizGridClass} gap-1 items-center">`;
          for (const c of cab.bizCols) {
            if (!c) rowsHtml += `<div class="text-center text-[10px] font-bold text-[#111827]">${r}</div>`;
            else rowsHtml += `<div class="h-6 rounded text-[9px] font-bold flex items-center justify-center bg-[#111827] text-[#F0F7FF] border border-[#111827]">${r}${c}</div>`;
          }
          rowsHtml += `</div>`;
        }
        rowsHtml += `<div class="text-[9px] font-bold uppercase text-[#1D4ED8] text-center border-t border-dashed border-[#93C5FD] pt-1.5 mt-1">Перегородка / Кухня</div>`;
      }

      const startRow = cab.ecoRowStart || (cab.bizRows ? cab.bizRows + 1 : 1);
      if (cab.bizRows) {
        rowsHtml += `<div class="text-[10px] font-bold uppercase text-[#1D4ED8] text-center">Эконом-класс (ряды ${startRow}–${cab.rows})</div>`;
      }
      rowsHtml += `<div class="grid ${cab.gridClass} gap-1 text-center text-[10px] font-bold text-[#1D4ED8] mb-1">${cab.cols.map((c) => `<div>${c}</div>`).join('')}</div>`;
      for (let r = startRow; r <= cab.rows; r++) {
        if (cab.exitRows && cab.exitRows.includes(r)) {
          rowsHtml += `<div class="text-[9px] font-bold uppercase text-[#009B3A] text-center bg-[#009B3A]/10 rounded py-0.5">◀ Аварийный выход (ряд ${r}) ▶</div>`;
        }
        const allowed = cab.rowOverrides && cab.rowOverrides[r];
        rowsHtml += `<div class="grid ${cab.gridClass} gap-1 items-center">`;
        for (const c of cab.cols) {
          if (!c) rowsHtml += `<div class="text-center text-[10px] font-bold text-[#1D4ED8]">${r}</div>`;
          else if (allowed && !allowed.includes(c)) rowsHtml += `<div class="h-6"></div>`;
          else rowsHtml += `<div class="h-6 rounded text-[9px] font-bold flex items-center justify-center border bg-white border-[#93C5FD] text-[#111827]">${r}${c}</div>`;
        }
        rowsHtml += `</div>`;
      }
      rowsHtml += `<div class="text-[9px] font-bold uppercase text-[#1D4ED8]/80 text-center pt-1">WC / Хвостовая часть</div>`;

      return `
        <div class="bg-[#F0F7FF] border border-[#D6E8FF] rounded-2xl p-3.5 space-y-2.5">
          ${variantSwitcher}
          <div class="flex items-center justify-between text-[11px]">
            <span class="font-bold text-[#111827]">${cab.label}</span>
          </div>
          <div class="max-w-[270px] mx-auto space-y-1">
            ${rowsHtml}
          </div>
        </div>
      `;
    }

    function renderFleet() {
      const items = state.fleetFilter === 'all' ? FLEET_DATA : FLEET_DATA.filter((a) => a.category === state.fleetFilter);
      const previousFrames = new Map(
        Array.from($('fleetContainer').querySelectorAll('.fleet-aircraft-frame'), (frame) => [frame.dataset.aircraft, frame])
      );
      document.querySelectorAll('.fleet-filter-btn').forEach((btn) => {
        const active = btn.dataset.fleetFilter === state.fleetFilter;
        btn.className = active
          ? 'fleet-filter-btn px-3.5 py-1.5 rounded-lg bg-[#111827] text-[#F0F7FF] text-xs font-bold transition'
          : 'fleet-filter-btn px-3.5 py-1.5 rounded-lg text-[#1D4ED8] text-xs font-bold transition';
      });
      $('fleetContainer').innerHTML = items.map((a) => {
        const isOpen = state.expandedFleetId === a.id;
        return `
        <div class="bg-white rounded-3xl p-5 border ${isOpen ? 'border-[#1D4ED8] ring-2 ring-[#1D4ED8]/15' : 'border-[#D6E8FF]'} shadow-sm space-y-3 transition">
          <button type="button" data-fleet-toggle="${a.id}" aria-expanded="${isOpen}" class="fleet-toggle-btn w-full text-left space-y-3 cursor-pointer">
            <div class="flex items-start justify-between gap-2">
              <div>
                <div class="font-display text-xl text-[#111827]">${a.model}</div>
                <div class="text-xs font-semibold text-[#1D4ED8]">${a.names}</div>
              </div>
              <span class="shrink-0 px-3 py-1 rounded-full bg-[#111827] text-white text-xs font-bold">${a.count} ${a.count === 1 ? 'борт' : 'борта'}</span>
            </div>
            <div class="fleet-aircraft-frame bg-[#F0F7FF] border border-[#D6E8FF] rounded-2xl overflow-hidden" data-view="${isOpen ? 'top' : 'side'}" data-aircraft="${a.id}">
              <img src="${a.img}" alt="${a.model} в ливрее LymAir, вид сбоку" class="fleet-aircraft-image fleet-aircraft-image-side" ${isOpen ? 'aria-hidden="true"' : ''} />
              <img src="${a.topImg}" alt="${a.model} в ливрее LymAir, вид сверху" class="fleet-aircraft-image fleet-aircraft-image-top" loading="lazy" decoding="async" ${isOpen ? '' : 'aria-hidden="true"'} />
            </div>
          </button>
          <p class="text-xs text-[#111827]/85">${a.desc}</p>
          <div class="grid grid-cols-3 gap-2 bg-[#F0F7FF] border border-[#D6E8FF] rounded-xl p-2.5 text-center text-xs">
            <div><div class="text-[10px] uppercase text-[#1D4ED8] font-semibold">Салон</div><div class="font-bold mt-0.5">${a.seats}</div></div>
            <div><div class="text-[10px] uppercase text-[#1D4ED8] font-semibold">Дальность</div><div class="font-bold mt-0.5">${a.range}</div></div>
            <div><div class="text-[10px] uppercase text-[#1D4ED8] font-semibold">Скорость</div><div class="font-bold mt-0.5">${a.speed}</div></div>
          </div>
          ${isOpen ? `
            <div class="pt-2 border-t border-[#D6E8FF] space-y-3">
              <p class="text-xs text-[#111827]/90 leading-relaxed">${a.details}</p>
              ${renderFleetCabinPreview(a.id)}
            </div>
          ` : ''}
          <div class="flex items-center justify-between gap-2 pt-1">
            <button type="button" data-fleet-toggle="${a.id}" aria-expanded="${isOpen}" class="fleet-toggle-btn px-3 py-1.5 rounded-xl bg-[#D6E8FF] hover:bg-[#BFDBFE] text-[#111827] text-xs font-bold transition">
              ${isOpen ? 'Скрыть схему ▲' : 'Описание и схема мест ▼'}
            </button>
            <button type="button" data-fleet-pick="${a.id}" class="fleet-pick-btn shrink-0 px-3.5 py-1.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-bold transition">Найти рейс</button>
          </div>
        </div>
      `;}).join('');

      $('fleetContainer').querySelectorAll('.fleet-aircraft-frame').forEach((frame) => {
        const previous = previousFrames.get(frame.dataset.aircraft);
        if (previous) {
          previous.dataset.view = frame.dataset.view;
          frame.replaceWith(previous);
        }
      });

      void $('fleetContainer').offsetWidth;
      requestAnimationFrame(() => {
        $('fleetContainer').querySelectorAll('.fleet-aircraft-frame').forEach((frame) => {
          const showTop = frame.dataset.view === 'top';
          frame.classList.toggle('is-expanded', showTop);
          const side = frame.querySelector('.fleet-aircraft-image-side');
          const top = frame.querySelector('.fleet-aircraft-image-top');
          side.classList.toggle('is-visible', !showTop);
          top.classList.toggle('is-visible', showTop);
          if (showTop) {
            side.setAttribute('aria-hidden', 'true');
            top.removeAttribute('aria-hidden');
          } else {
            side.removeAttribute('aria-hidden');
            top.setAttribute('aria-hidden', 'true');
          }
        });
      });

      $('fleetContainer').querySelectorAll('.fleet-var-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const [ac, key] = btn.dataset.fleetVar.split(':');
          state.fleetLayoutChoice[ac] = key;
          renderFleet();
        });
      });

      $('fleetContainer').querySelectorAll('.fleet-toggle-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.fleetToggle;
          state.expandedFleetId = state.expandedFleetId === id ? null : id;
          renderFleet();
        });
      });

      $('fleetContainer').querySelectorAll('.fleet-pick-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.fleetPick;
          if (id === 'ssj100') { state.from = 'SCW'; state.to = 'DME'; }
          else if (id === 'e175') { state.from = 'SCW'; state.to = 'SVX'; }
          else if (id === 'e145') { state.from = 'SCW'; state.to = 'ARH'; }
          else if (id === 'an24') { state.from = 'SCW'; state.to = 'VKT'; }
          else { state.from = 'SCW'; state.to = 'PEX'; }
          $('fromSelect').value = state.from;
          $('toSelect').value = state.to;
          syncAirportPickers();
          renderFlights();
          document.getElementById('search-section').scrollIntoView({ behavior: 'smooth' });
        });
      });
    }

    function getOrderTotal() {
      const freeFront = state.tariff === 'premium' || state.tariff === 'business';
      const tariffExtra = (TARIFFS[state.tariff] || TARIFFS.light).extra;
      const k = state.passengers + state.children * 0.7;
      const legs = state.segments.map((x) => ({ f: x.flight, seat: x.seat }));
      let sum = 0;
      const seatExtras = [];
      legs.forEach((l) => {
        const cab = AIRCRAFT_CABINS[l.f.aircraft || 'an24'];
        const ecoStart = cab.ecoRowStart || 1;
        const row = parseInt(l.seat, 10) || ecoStart;
        const isFront = cab.bizRows ? (row <= cab.bizRows || row <= ecoStart) : (row <= 2);
        const se = (isFront && !freeFront) ? 600 : 0;
        seatExtras.push(se);
        sum += (l.f.price + tariffExtra + se) * k;
      });
      const baseTotal = Math.round(sum);
      const milesDiscount = state.paymentMethod === 'miles' ? Math.min(state.miles, baseTotal) : 0;
      return { baseTotal, milesDiscount, finalTotal: Math.max(0, baseTotal - milesDiscount), seatExtra: seatExtras[0], seatExtras };
    }

    function renderLegTabs(elId, active, onPick) {
      const el = $(elId);
      if (!el) return;
      if (state.segments.length < 2) { el.classList.add('hidden'); el.innerHTML = ''; return; }
      el.classList.remove('hidden');
      el.innerHTML = state.segments.map((x, i) => `<button type="button" data-seg="${i}" class="leg-tab px-3 py-1.5 rounded-lg text-xs font-bold ${i === active ? 'bg-[#111827] text-white' : 'bg-[#D6E8FF] text-[#111827]'}">${x.tripLeg === 'ret' ? 'Обратный рейс' : 'Рейс в пункт назначения'} • ${x.flight.from} → ${x.flight.to}</button>`).join('');
      el.querySelectorAll('.leg-tab').forEach((bt) => bt.addEventListener('click', () => onPick(parseInt(bt.dataset.seg, 10))));
    }

    function renderModalStep1() {
      state.activeSeg = Math.min(state.activeSeg, state.segments.length - 1);
      const seg = state.segments[state.activeSeg];
      const f = seg.flight;
      renderLegTabs('legTabs', state.activeSeg, (i) => { state.activeSeg = i; renderModalStep1(); });
      const cabin = AIRCRAFT_CABINS[f.aircraft || 'an24'];
      $('mFlightCode').textContent = `Рейс ${f.id} • ${cabin.shortName}`;
      $('mFrom').textContent = f.from;
      $('mTo').textContent = f.to;
      $('mDate').textContent = `${formatShortDate(segDate(seg))} 2026`;
      $('mTime').textContent = `${f.dep} — ${f.arr}`;
      $('seatAircraftLabel').textContent = `Салон • ${cabin.label}`;

      $('modalTariffButtons').innerHTML = Object.values(TARIFFS).map((t) => {
        const active = t.id === state.tariff;
        return `
          <button type="button" data-tariff="${t.id}" class="m-tariff-btn p-2.5 rounded-xl border ${active ? 'border-2 border-[#111827] bg-[#D6E8FF]/45' : 'border-[#D6E8FF] bg-white'} text-left transition">
            <div class="text-xs font-bold">${t.name}</div>
            <div class="text-[10px] text-[#1D4ED8]">${t.extra === 0 ? 'Базовый' : '+' + formatRub(t.extra)}</div>
          </button>
        `;
      }).join('');

      $('modalTariffButtons').querySelectorAll('.m-tariff-btn').forEach((b) => {
        b.addEventListener('click', () => { state.tariff = b.dataset.tariff; renderModalStep1(); });
      });

      const panel = $('tariffInfoPanel');
      if (state.tariffInfoTab === 'selected') {
        $('tariffTabSelected').className = 'px-2.5 py-1 rounded-md text-[10px] font-bold bg-[#1D4ED8] text-white';
        $('tariffTabCompare').className = 'px-2.5 py-1 rounded-md text-[10px] font-bold text-[#1D4ED8]';
        const t = TARIFFS[state.tariff];
        panel.innerHTML = `
          <div class="font-bold text-[#111827] mb-1">Тариф «${t.name}» — ${t.badge}</div>
          <div class="space-y-1 text-[11px]">
            <div><b>Ручная кладь:</b> ${t.carryOn}</div>
            <div><b>Багаж:</b> ${t.baggage}</div>
            <div><b>На борту:</b> ${t.onboard}</div>
            <div><b>Условия:</b> ${t.privileges}</div>
          </div>
        `;
      } else {
        $('tariffTabCompare').className = 'px-2.5 py-1 rounded-md text-[10px] font-bold bg-[#1D4ED8] text-white';
        $('tariffTabSelected').className = 'px-2.5 py-1 rounded-md text-[10px] font-bold text-[#1D4ED8]';
        panel.innerHTML = `
          <div class="overflow-x-auto">
            <table class="w-full text-[10px] text-left">
              <thead><tr class="border-b border-[#D6E8FF]"><th>Услуга</th><th>Базовый</th><th>Расширенный</th><th>Премиум</th><th>Бизнес</th></tr></thead>
              <tbody class="divide-y divide-[#D6E8FF]/60">
                <tr><td class="py-1 font-bold">Ручная кладь</td><td>10 кг</td><td>10 кг</td><td>10 кг</td><td>15 кг</td></tr>
                <tr><td class="py-1 font-bold">Багаж</td><td>—</td><td>1×23 кг</td><td>1×23 кг</td><td>2×32 кг</td></tr>
                <tr><td class="py-1 font-bold">VIP-залы</td><td>—</td><td>—</td><td>—</td><td>Да</td></tr>
                <tr><td class="py-1 font-bold">Обмен/возврат</td><td>Доступен</td><td>Доступен</td><td>Без штрафа</td><td>Без штрафа</td></tr>
              </tbody>
            </table>
          </div>
        `;
      }

      const validSeats = [];
      if (cabin.bizRows) {
        for (let r = 1; r <= cabin.bizRows; r++) {
          for (const c of cabin.bizCols) if (c) validSeats.push(`${r}${c}`);
        }
      }
      const startRow = cabin.ecoRowStart || (cabin.bizRows ? cabin.bizRows + 1 : 1);
      for (let r = startRow; r <= cabin.rows; r++) {
        const allowed = cabin.rowOverrides && cabin.rowOverrides[r];
        for (const c of cabin.cols) {
          if (c && (!allowed || allowed.includes(c))) validSeats.push(`${r}${c}`);
        }
      }
      if (!validSeats.includes(seg.seat) || cabin.occupied.has(seg.seat)) {
        const ecoPref = validSeats.find((s) => parseInt(s, 10) >= startRow && !cabin.occupied.has(s));
        seg.seat = ecoPref || validSeats.find((s) => !cabin.occupied.has(s)) || validSeats[0];
      }

      $('seatColHeaders').className = `grid ${cabin.gridClass} gap-1.5 text-center text-[11px] font-bold text-[#1D4ED8] max-w-xs mx-auto`;
      $('seatColHeaders').innerHTML = cabin.cols.map((c) => `<div>${c}</div>`).join('');

      let gridHtml = '';
      if (cabin.bizRows) {
        gridHtml += `<div class="text-[10px] font-bold uppercase text-[#111827] text-center bg-[#111827]/10 rounded py-0.5 mb-1">Бизнес-класс (ряды 1–${cabin.bizRows})</div>`;
        gridHtml += `<div class="grid ${cabin.bizGridClass} gap-1.5 text-center text-[10px] font-bold text-[#1D4ED8] mb-1">${cabin.bizCols.map((c) => `<div>${c}</div>`).join('')}</div>`;
        for (let r = 1; r <= cabin.bizRows; r++) {
          gridHtml += `<div class="grid ${cabin.bizGridClass} gap-1.5 items-center">`;
          for (const c of cabin.bizCols) {
            if (!c) { gridHtml += `<div class="text-center text-[11px] font-bold text-[#111827]">${r}</div>`; continue; }
            const code = `${r}${c}`;
            const occ = cabin.occupied.has(code);
            const sel = seg.seat === code;
            const cls = occ ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : (sel ? 'bg-[#1D4ED8] text-white' : 'bg-[#111827] text-[#F0F7FF] hover:bg-[#1F2937]');
            gridHtml += `<button type="button" data-seat="${code}" ${occ ? 'disabled' : ''} class="seat-btn h-8 rounded-lg text-[11px] font-bold ${cls}">${occ ? '×' : code}</button>`;
          }
          gridHtml += `</div>`;
        }
        gridHtml += `<div class="text-[10px] font-bold uppercase text-[#1D4ED8] text-center border-t border-dashed border-[#93C5FD] pt-1.5 mt-1">Эконом-класс (ряды ${startRow}–${cabin.rows})</div>`;
      }
      for (let r = startRow; r <= cabin.rows; r++) {
        if (cabin.exitRows && cabin.exitRows.includes(r)) {
          gridHtml += `<div class="text-[9px] font-bold uppercase text-[#009B3A] text-center bg-[#009B3A]/10 rounded py-0.5">◀ Аварийный выход (ряд ${r}) ▶</div>`;
        }
        const allowed = cabin.rowOverrides && cabin.rowOverrides[r];
        gridHtml += `<div class="grid ${cabin.gridClass} gap-1.5 items-center">`;
        for (const c of cabin.cols) {
          if (!c) { gridHtml += `<div class="text-center text-[11px] font-bold text-[#1D4ED8]">${r}</div>`; continue; }
          if (allowed && !allowed.includes(c)) { gridHtml += `<div class="h-8"></div>`; continue; }
          const code = `${r}${c}`;
          const occ = cabin.occupied.has(code);
          const sel = seg.seat === code;
          const cls = occ ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : (sel ? 'bg-[#1D4ED8] text-white' : 'bg-[#D6E8FF] text-[#111827] hover:bg-[#BFDBFE]');
          gridHtml += `<button type="button" data-seat="${code}" ${occ ? 'disabled' : ''} class="seat-btn h-8 rounded-lg text-[11px] font-bold ${cls}">${occ ? '×' : code}</button>`;
        }
        gridHtml += `</div>`;
      }
      $('seatGrid').innerHTML = gridHtml;
      $('seatGrid').querySelectorAll('.seat-btn:not(:disabled)').forEach((b) => {
        b.addEventListener('click', () => {
          const previousSeat = seg.seat;
          seg.seat = b.dataset.seat;
          renderModalStep1();
          const selected = Array.from($('seatGrid').querySelectorAll('.seat-btn')).find((seat) => seat.dataset.seat === seg.seat);
          if (selected) {
            if (seg.seat !== previousSeat) selected.classList.add('lym-seat-selected');
            selected.focus();
          }
        });
      });

      const { baseTotal, seatExtras } = getOrderTotal();
      const seatExtra = seatExtras[state.activeSeg] || 0;
      $('selectedSeatLabel').textContent = `${seg.seat}${seatExtra ? ' (+600 ₽)' : ''}`;
      $('totalPriceLabel').textContent = formatRub(baseTotal);
    }

    function renderModalStep2() {
      const { baseTotal, milesDiscount, finalTotal } = getOrderTotal();
      $('payTotalLabel').textContent = formatRub(finalTotal);
      $('payMilesInfo').textContent = `Доступно ${state.miles}`;
      $('genderMaleBtn').className = state.gender === 'male' ? 'p-2 rounded-xl border-2 border-[#111827] bg-[#D6E8FF]/50 text-xs font-bold' : 'p-2 rounded-xl border border-[#D6E8FF] bg-white text-xs font-bold';
      $('genderFemaleBtn').className = state.gender === 'female' ? 'p-2 rounded-xl border-2 border-[#111827] bg-[#D6E8FF]/50 text-xs font-bold' : 'p-2 rounded-xl border border-[#D6E8FF] bg-white text-xs font-bold';
      document.querySelectorAll('.pay-method-btn').forEach((b) => {
        const active = b.dataset.pay === state.paymentMethod;
        b.className = active ? 'pay-method-btn p-3 rounded-xl border-2 border-[#111827] bg-[#D6E8FF]/40 text-left text-xs' : 'pay-method-btn p-3 rounded-xl border border-[#D6E8FF] bg-white text-left text-xs';
      });
      if (state.paymentMethod === 'sbp') {
        $('paymentDetailsBox').textContent = 'Мгновенная оплата по QR-коду через СБП без комиссии.';
      } else if (state.paymentMethod === 'card') {
        $('paymentDetailsBox').textContent = 'Оплата банковской картой Мир / Visa / Mastercard (•••• 8890).';
      } else {
        $('paymentDetailsBox').textContent = `Спишется ${milesDiscount} миль, доплата составит ${formatRub(finalTotal)}.`;
      }
    }

    function renderModalStep3() {
      state.passSeg = Math.min(state.passSeg, state.segments.length - 1);
      const seg = state.segments[state.passSeg];
      const f = seg.flight;
      const seat = seg.seat;
      renderLegTabs('passLegTabs', state.passSeg, (i) => { state.passSeg = i; renderModalStep3(); });
      const tObj = TARIFFS[state.tariff];
      $('passFlightNum').textContent = f.id;
      $('passFromCode').textContent = f.from;
      $('passFromCity').textContent = CITIES[f.from];
      $('passToCode').textContent = f.to;
      $('passToCity').textContent = CITIES[f.to];
      $('passDuration').textContent = f.dur;
      $('passDate').textContent = formatShortDate(segDate(seg));
      $('passDepTime').textContent = f.dep;
      $('passBoardingTime').textContent = f.boarding;
      const _np = state.passengerName.trim().split(/\s+/); $('passPassenger').textContent = _np.length >= 2 ? `${_np[0]} ${_np[1]}` : (state.passengerName || 'Сидоров Леонид');
      $('passTariff').textContent = tObj.name;
      $('passGate').textContent = f.gate;
      $('passSeat').textContent = seat;
      $('passZone').textContent = tObj.zone;
      const code = `LYM-${f.id.replace('LY-', '')}-${f.from}-${f.to}-${seat}`;
      $('passCodeText').textContent = code;
      const svg = $('qrSvg');
      let hash = 0;
      for (let i = 0; i < code.length; i++) hash = ((hash << 5) - hash) + code.charCodeAt(i);
      const rects = [];
      for (let r = 0; r < 21; r++) {
        for (let c = 0; c < 21; c++) {
          const isF = (r < 7 && c < 7) || (r < 7 && c >= 14) || (r >= 14 && c < 7);
          if (isF) {
            const r0 = r < 7 ? r : r - 14, c0 = c < 7 ? c : c - 14;
            if (r0 === 0 || r0 === 6 || c0 === 0 || c0 === 6 || (r0 >= 2 && r0 <= 4 && c0 >= 2 && c0 <= 4)) {
              rects.push(`<rect x="${c}" y="${r}" width="1" height="1" fill="#111827"/>`);
            }
          } else if (Math.abs(Math.sin((r * 31 + c * 17 + hash) * 0.71)) > 0.48) {
            rects.push(`<rect x="${c}" y="${r}" width="1" height="1" fill="#111827"/>`);
          }
        }
      }
      svg.innerHTML = rects.join('');
    }

    function openBookingModal(step) {
      $('bookingModal').classList.remove('hidden');
      [1, 2, 3].forEach((s) => {
        const stepEl = $(`modalStep${s}`);
        stepEl.classList.toggle('hidden', s !== step);
        if (s === step) {
          stepEl.classList.remove('lym-step-enter');
          void stepEl.offsetWidth;
          stepEl.classList.add('lym-step-enter');
        }
        $(`stepBadge${s}`).className = s === step
          ? 'px-2.5 py-1 rounded-lg bg-[#1D4ED8] text-white'
          : 'px-2.5 py-1 rounded-lg bg-[#D6E8FF] text-[#111827]';
      });
      if (step === 1) renderModalStep1();
      if (step === 2) renderModalStep2();
      if (step === 3) renderModalStep3();
    }

    function escapeHtml(value) {
      return String(value == null ? '' : value).replace(/[&<>"']/g, (char) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      })[char]);
    }

    function renderProfileModal() {
      const body = $('profileModalBody');
      const dot = $('profileDot');
      if (!state.profileLoggedIn) {
        dot.classList.add('hidden');
        body.innerHTML = `
          <div class="bg-white rounded-2xl p-5 border border-[#D6E8FF] space-y-3">
            <p class="text-xs text-[#1D4ED8]">Введите телефон или e-mail и код доступа, чтобы управлять милями, способами оплаты и бронированиями.</p>
            <div class="bg-[#F0F7FF] border border-[#D6E8FF] rounded-xl px-3 py-2">
              <label for="loginContactInput" class="block text-[10px] font-bold uppercase text-[#1D4ED8]">Телефон или E-mail</label>
              <input id="loginContactInput" type="text" value="${state.phone}" class="w-full bg-transparent text-xs font-bold focus:outline-none mt-0.5" />
            </div>
            <div class="bg-[#F0F7FF] border border-[#D6E8FF] rounded-xl px-3 py-2">
              <label for="loginCodeInput" class="block text-[10px] font-bold uppercase text-[#1D4ED8]">Код доступа</label>
              <input id="loginCodeInput" type="password" value="4821" class="w-full bg-transparent text-xs font-bold focus:outline-none mt-0.5" />
            </div>
            <button id="profileLoginBtn" type="button" class="w-full py-3 rounded-xl bg-[#1D4ED8] text-white font-extrabold text-xs">Войти в личный кабинет</button>
          </div>
        `;
        $('profileLoginBtn').addEventListener('click', () => {
          state.profileLoggedIn = true;
          renderProfileModal();
          showGreetingPopup();
          showToast('Вы вошли в личный кабинет LymAir');
        });
        return;
      }

      dot.classList.remove('hidden');
      const f = state.segments[0].flight;
      const milesStr = state.miles.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
      body.innerHTML = `
        <div class="bg-[#111827] text-white rounded-2xl p-4 flex items-center justify-between">
          <div>
            <div class="text-[10px] uppercase text-[#60A5FA] font-bold">Бонусные баллы</div>
            <div class="font-display text-3xl">${milesStr}</div>
          </div>
          <div class="text-right">
            <div class="font-bold text-sm">${state.passengerName}</div>
            <button id="profileLogoutBtn" type="button" class="mt-1 px-2.5 py-1 rounded-lg bg-white/15 text-[10px] font-bold">Выйти</button>
          </div>
        </div>
        <div class="bg-white rounded-2xl p-4 border border-[#D6E8FF] space-y-2.5 text-xs">
          <div class="font-bold text-[#1D4ED8] uppercase text-[10px]">Данные пассажира</div>
          <input id="profNameInput" type="text" value="${state.passengerName}" class="w-full bg-[#F0F7FF] border border-[#D6E8FF] rounded-xl px-3 py-2 font-bold" />
          <div class="grid grid-cols-2 gap-2">
            <input id="profPhoneInput" type="tel" value="${state.phone}" class="bg-[#F0F7FF] border border-[#D6E8FF] rounded-xl px-3 py-2 font-bold" />
            <input id="profEmailInput" type="email" value="${state.email}" class="bg-[#F0F7FF] border border-[#D6E8FF] rounded-xl px-3 py-2 font-bold" />
          </div>
          <button id="profSaveBtn" type="button" class="w-full py-2 rounded-xl bg-[#D6E8FF] font-bold">Сохранить данные</button>
        </div>
        <div class="bg-white rounded-2xl p-4 border border-[#D6E8FF] space-y-2 text-xs">
          <div class="font-bold text-[#1D4ED8] uppercase text-[10px]">Способ оплаты по умолчанию</div>
          <div class="grid grid-cols-3 gap-2">
            <button type="button" data-prof-pay="sbp" class="prof-pay-btn p-2 rounded-xl border ${state.paymentMethod === 'sbp' ? 'border-2 border-[#111827] bg-[#D6E8FF]/40' : 'border-[#D6E8FF]'} font-bold">СБП</button>
            <button type="button" data-prof-pay="card" class="prof-pay-btn p-2 rounded-xl border ${state.paymentMethod === 'card' ? 'border-2 border-[#111827] bg-[#D6E8FF]/40' : 'border-[#D6E8FF]'} font-bold">Карта Мир</button>
            <button type="button" data-prof-pay="miles" class="prof-pay-btn p-2 rounded-xl border ${state.paymentMethod === 'miles' ? 'border-2 border-[#111827] bg-[#D6E8FF]/40' : 'border-[#D6E8FF]'} font-bold">Мили</button>
          </div>
        </div>
        <div class="bg-white rounded-2xl p-4 border border-[#D6E8FF] space-y-2 text-xs">
          <div class="font-bold text-[#1D4ED8] uppercase text-[10px]">Мои полёты</div>
          <div class="p-3 rounded-xl bg-[#F0F7FF] border border-[#93C5FD] flex items-center justify-between">
            <div><div class="font-bold">${f.id} • ${CITIES[f.from]} → ${CITIES[f.to]}</div><div class="text-[11px] text-[#1D4ED8]">${formatShortDate(segDate(state.segments[0]))} • Место ${state.segments[0].seat}</div></div>
            <button id="profPassBtn" type="button" class="px-3 py-1.5 rounded-lg bg-[#111827] text-white text-[11px] font-bold">Талон</button>
          </div>
          ${state.pastFlights.map((pf) => `<div class="p-2.5 rounded-xl border border-[#D6E8FF] flex justify-between"><span>${pf.id} • ${CITIES[pf.from]} → ${CITIES[pf.to]} (${pf.date})</span><span class="font-bold text-[#1D4ED8]">+${pf.milesEarned} миль</span></div>`).join('')}
        </div>
      `;
      $('profileLogoutBtn').addEventListener('click', () => { state.profileLoggedIn = false; renderProfileModal(); });
      $('profSaveBtn').addEventListener('click', () => {
        state.passengerName = $('profNameInput').value.trim() || state.passengerName;
        state.phone = $('profPhoneInput').value.trim() || state.phone;
        state.email = $('profEmailInput').value.trim() || state.email;
        $('passengerNameInput').value = state.passengerName;
        $('phoneInput').value = state.phone;
        $('emailInput').value = state.email;
        showToast('Данные пассажира обновлены');
      });
      body.querySelectorAll('.prof-pay-btn').forEach((b) => b.addEventListener('click', () => { state.paymentMethod = b.dataset.profPay; renderProfileModal(); }));
      $('profPassBtn').addEventListener('click', () => { $('profileModal').classList.add('hidden'); openBookingModal(3); });
    }

    // ---- Фоновое слайд-шоу пейзажей Республики Коми ----
    function initHeroSlideshow() {
      const slides = Array.from(document.querySelectorAll('.lym-hero-slide'));
      if (slides.length < 2) return;
      const reduceMotion = window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduceMotion) return;

      let activeIndex = slides.findIndex((slide) => slide.classList.contains('is-active'));
      if (activeIndex < 0) {
        activeIndex = 0;
        slides[0].classList.add('is-active');
      }

      window.setInterval(() => {
        slides[activeIndex].classList.remove('is-active');
        activeIndex = (activeIndex + 1) % slides.length;
        slides[activeIndex].classList.add('is-active');
      }, 8000);
    }

    // ---- Поиск аэропортов: анимированный список с фильтром по городу, аэропорту и IATA ----
    const airportPickerRefs = {};

    function normalizeAirportQuery(value) {
      return String(value || '').toLocaleLowerCase('ru').replace(/ё/g, 'е').trim();
    }

    function syncAirportPicker(key) {
      const ref = airportPickerRefs[key];
      if (!ref) return;
      const airport = ref.airportByCode.get(ref.select.value);
      if (!airport) return;
      ref.cityEl.textContent = airport.city;
      ref.metaEl.textContent = `${airport.airport} · ${airport.code}`;
      if (!ref.panel.hidden) ref.renderOptions(ref.search.value);
    }

    function syncAirportPickers() {
      syncAirportPicker('from');
      syncAirportPicker('to');
    }

    function initAirportPickers() {
      const airportList = (Array.isArray(AIRPORTS) ? AIRPORTS : []).filter((airport) => NETWORK_CODES.has(airport.code));
      const groupOrder = [
        'Коми и Север',
        'Москва и Северо-Запад',
        'Поволжье и Урал',
        'Юг и Северный Кавказ',
        'Сибирь',
        'Дальний Восток'
      ];
      const airportByCode = new Map(airportList.map((airport) => [airport.code, airport]));

      const makeGroup = (container, title, records, key, ref) => {
        if (!records.length) return;
        const heading = document.createElement('div');
        heading.className = 'airport-group-label';
        heading.textContent = title;
        container.appendChild(heading);

        records.forEach((airport) => {
          const selected = airport.code === ref.select.value;
          const option = document.createElement('button');
          option.type = 'button';
          option.className = 'airport-option';
          option.dataset.airportCode = airport.code;
          option.setAttribute('role', 'option');
          option.setAttribute('aria-selected', String(selected));

          const main = document.createElement('span');
          main.className = 'airport-option-main';
          const city = document.createElement('span');
          city.className = 'airport-option-city';
          city.textContent = airport.city;
          const airportName = document.createElement('span');
          airportName.className = 'airport-option-airport';
          airportName.textContent = `${airport.airport} · ${airport.region}`;
          main.append(city, airportName);

          const side = document.createElement('span');
          side.className = 'airport-option-side';
          const code = document.createElement('span');
          code.className = 'airport-option-code';
          code.textContent = airport.code;
          const check = document.createElement('span');
          check.className = 'airport-option-check';
          check.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>';
          side.append(code, check);
          option.append(main, side);
          option.addEventListener('click', () => {
            ref.select.value = airport.code;
            ref.select.dispatchEvent(new Event('change', { bubbles: true }));
            ref.close();
            ref.trigger.focus();
          });
          container.appendChild(option);
        });
      };

      ['from', 'to'].forEach((key) => {
        const select = $(`${key}Select`);
        const picker = document.querySelector(`[data-airport-picker="${key}"]`);
        const trigger = $(`${key}AirportTrigger`);
        const panel = $(`${key}AirportPanel`);
        const search = $(`${key}AirportSearch`);
        const options = $(`${key}AirportOptions`);
        const cityEl = $(`${key}AirportValue`);
        const metaEl = $(`${key}AirportMeta`);
        if (!select || !picker || !trigger || !panel || !search || !options) return;

        const previousCode = select.value;
        select.innerHTML = '';
        airportList.forEach((airport) => {
          const option = document.createElement('option');
          option.value = airport.code;
          option.textContent = `${airport.city} — ${airport.airport} (${airport.code})`;
          select.appendChild(option);
        });
        select.value = airportByCode.has(previousCode) ? previousCode : (key === 'from' ? 'SCW' : 'VKT');

        const ref = {
          select, picker, trigger, panel, search, options, cityEl, metaEl, airportByCode,
          close: () => {
            panel.hidden = true;
            picker.classList.remove('is-open');
            trigger.setAttribute('aria-expanded', 'false');
          },
          renderOptions: (rawQuery) => {
            const query = normalizeAirportQuery(rawQuery);
            const matches = airportList.filter((airport) => {
              const haystack = normalizeAirportQuery([
                airport.city, airport.airport, airport.code, airport.region, airport.group
              ].join(' '));
              return !query || haystack.includes(query);
            });

            options.innerHTML = '';
            if (!matches.length) {
              const empty = document.createElement('div');
              empty.className = 'airport-empty';
              empty.textContent = 'Ничего не найдено. Попробуйте название города, аэропорта или трёхбуквенный код IATA.';
              options.appendChild(empty);
              return;
            }

            if (!query) {
              const popular = matches.filter((airport) => airport.featured);
              makeGroup(options, 'Популярные аэропорты', popular, key, ref);
              const popularCodes = new Set(popular.map((airport) => airport.code));
              groupOrder.forEach((group) => {
                const groupItems = matches.filter((airport) => airport.group === group && !popularCodes.has(airport.code));
                makeGroup(options, group, groupItems, key, ref);
              });
            } else {
              groupOrder.forEach((group) => {
                const groupItems = matches.filter((airport) => airport.group === group);
                makeGroup(options, group, groupItems, key, ref);
              });
            }
          }
        };
        airportPickerRefs[key] = ref;

        trigger.addEventListener('click', () => {
          if (!panel.hidden) {
            ref.close();
            return;
          }
          Object.keys(airportPickerRefs).forEach((otherKey) => {
            if (otherKey !== key) airportPickerRefs[otherKey].close();
          });
          panel.hidden = false;
          picker.classList.add('is-open');
          trigger.setAttribute('aria-expanded', 'true');
          search.value = '';
          ref.renderOptions('');
          requestAnimationFrame(() => search.focus());
        });

        search.addEventListener('input', () => ref.renderOptions(search.value));
        search.addEventListener('keydown', (event) => {
          if (event.key === 'Enter') {
            event.preventDefault();
            const first = options.querySelector('button[data-airport-code]');
            if (first) first.click();
          } else if (event.key === 'ArrowDown') {
            event.preventDefault();
            const first = options.querySelector('button[data-airport-code]');
            if (first) first.focus();
          } else if (event.key === 'Escape') {
            ref.close();
            trigger.focus();
          }
        });
        select.addEventListener('change', () => syncAirportPicker(key));
      });

      document.addEventListener('pointerdown', (event) => {
        Object.values(airportPickerRefs).forEach((ref) => {
          if (!ref.picker.contains(event.target)) ref.close();
        });
      });
      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') Object.values(airportPickerRefs).forEach((ref) => ref.close());
      });
      syncAirportPickers();
    }

    // Event Bindings
    const brandMark = document.querySelector('.lym-brand-mark');
    const brandSnowflake = brandMark && brandMark.querySelector('img');
    const brandLink = brandMark && brandMark.closest('a');
    if (brandMark && brandSnowflake && brandLink) {
      brandLink.addEventListener('click', (event) => {
        if (!brandMark.contains(event.target) && event.detail !== 0) return;
        brandSnowflake.classList.remove('is-spinning');
        void brandSnowflake.offsetWidth;
        brandSnowflake.classList.add('is-spinning');
      });
    }

    const fleetPhotoTrack = $('fleetPhotoTrack');
    const fleetPhotoSlides = fleetPhotoTrack.querySelectorAll('.lym-airport-aircraft');
    const fleetPhotoPrev = $('fleetPhotoPrev');
    const fleetPhotoNext = $('fleetPhotoNext');
    function currentFleetPhotoIndex() {
      return Math.max(0, Math.min(fleetPhotoSlides.length - 1, Math.round(fleetPhotoTrack.scrollLeft / fleetPhotoTrack.clientWidth)));
    }
    function updateFleetPhotoControls() {
      const index = currentFleetPhotoIndex();
      fleetPhotoPrev.disabled = index === 0;
      fleetPhotoNext.disabled = index === fleetPhotoSlides.length - 1;
      const count = `${index + 1} / ${fleetPhotoSlides.length}`;
      if ($('fleetPhotoCount').textContent !== count) $('fleetPhotoCount').textContent = count;
    }
    function scrollFleetPhoto(direction) {
      const next = Math.max(0, Math.min(fleetPhotoSlides.length - 1, currentFleetPhotoIndex() + direction));
      fleetPhotoTrack.scrollTo({ left: next * fleetPhotoTrack.clientWidth });
    }
    fleetPhotoPrev.addEventListener('click', () => scrollFleetPhoto(-1));
    fleetPhotoNext.addEventListener('click', () => scrollFleetPhoto(1));
    fleetPhotoTrack.addEventListener('scroll', updateFleetPhotoControls, { passive: true });
    fleetPhotoTrack.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        scrollFleetPhoto(event.key === 'ArrowLeft' ? -1 : 1);
      }
    });
    window.addEventListener('resize', updateFleetPhotoControls);
    updateFleetPhotoControls();

    $('mobileMenuBtn').addEventListener('click', () => $('mobileMenu').classList.toggle('hidden'));
    document.querySelectorAll('.mobile-nav-link').forEach((a) => a.addEventListener('click', () => $('mobileMenu').classList.add('hidden')));
    $('fromSelect').addEventListener('change', (e) => { state.from = e.target.value; resetPicks(); renderFlights(true); });
    $('toSelect').addEventListener('change', (e) => { state.to = e.target.value; resetPicks(); renderFlights(true); });
    $('dateInput').addEventListener('change', (e) => {
      state.date = e.target.value;
      $('returnDateInput').min = state.date;
      if (state.returnDate < state.date) { state.returnDate = state.date; $('returnDateInput').value = state.date; }
      renderFlights();
    });
    $('returnDateInput').addEventListener('change', (e) => {
      state.returnDate = e.target.value < state.date ? state.date : e.target.value;
      $('returnDateInput').value = state.returnDate;
      state.pick.ret = null;
      renderFlights();
    });
    function setTripType(t) {
      state.tripType = t;
      resetPicks();
      const round = t === 'round';
      $('tripOneWayBtn').className = 'px-3.5 py-1.5 rounded-lg ' + (round ? 'text-[#111827]' : 'bg-[#111827] text-white');
      $('tripRoundBtn').className = 'px-3.5 py-1.5 rounded-lg ' + (round ? 'bg-[#111827] text-white' : 'text-[#111827]');
      $('tripOneWayBtn').setAttribute('aria-pressed', String(!round));
      $('tripRoundBtn').setAttribute('aria-pressed', String(round));
      $('returnDateWrap').classList.toggle('hidden', !round);
      $('returnDateWrap').classList.toggle('flex', round);
      renderFlights();
    }
    $('tripOneWayBtn').addEventListener('click', () => setTripType('oneway'));
    $('tripRoundBtn').addEventListener('click', () => setTripType('round'));
    let swapSpinDeg = 0;
    $('swapBtn').addEventListener('click', () => {
      swapSpinDeg += 180;
      const swapSvg = $('swapBtn').querySelector('svg');
      if (swapSvg) swapSvg.style.transform = `rotate(${swapSpinDeg}deg)`;
      [state.from, state.to] = [state.to, state.from];
      $('fromSelect').value = state.from; $('toSelect').value = state.to;
      syncAirportPickers();
      resetPicks();
      renderFlights(true);
    });
    $('paxMinus').addEventListener('click', () => { if (state.passengers > 1) { state.passengers--; $('paxCount').textContent = state.passengers; renderFlights(); } });
    $('paxPlus').addEventListener('click', () => { if (state.passengers < 4) { state.passengers++; $('paxCount').textContent = state.passengers; renderFlights(); } });
    $('childMinus').addEventListener('click', () => { if (state.children > 0) { state.children--; $('childCount').textContent = state.children; renderFlights(); } });
    $('childPlus').addEventListener('click', () => { if (state.children < 3) { state.children++; $('childCount').textContent = state.children; renderFlights(); } });
    $('searchBtn').addEventListener('click', () => { renderFlights(); showToast(isRound() ? `Найдены рейсы ${state.from} ⇄ ${state.to}` : `Найдены рейсы ${state.from} → ${state.to}`); });
    document.querySelectorAll('.quick-route').forEach((b) => b.addEventListener('click', () => {
      const [from, to] = b.dataset.quick.split('-');
      state.from = from; state.to = to;
      $('fromSelect').value = from; $('toSelect').value = to;
      syncAirportPickers();
      resetPicks();
      renderFlights(true);
    }));

    $('findBookingBtn').addEventListener('click', () => { renderCheckinBox(); showToast('Бронирование найдено'); });
    document.querySelectorAll('.fleet-filter-btn').forEach((b) => b.addEventListener('click', () => { state.fleetFilter = b.dataset.fleetFilter; renderFleet(); }));

    $('closeBookingModal').addEventListener('click', () => $('bookingModal').classList.add('hidden'));
    $('tariffTabSelected').addEventListener('click', () => { state.tariffInfoTab = 'selected'; renderModalStep1(); });
    $('tariffTabCompare').addEventListener('click', () => { state.tariffInfoTab = 'compare'; renderModalStep1(); });
    $('toStep2Btn').addEventListener('click', () => openBookingModal(2));
    $('backToStep1Btn').addEventListener('click', () => openBookingModal(1));
    $('genderMaleBtn').addEventListener('click', () => { state.gender = 'male'; renderModalStep2(); });
    $('genderFemaleBtn').addEventListener('click', () => { state.gender = 'female'; renderModalStep2(); });
    $('passengerNameInput').addEventListener('input', (e) => { state.passengerName = e.target.value; });
    $('birthDateInput').addEventListener('change', (e) => { state.birthDate = e.target.value; });
    $('docNumberInput').addEventListener('input', (e) => { state.docNumber = e.target.value; });
    $('phoneInput').addEventListener('input', (e) => { state.phone = e.target.value; });
    $('emailInput').addEventListener('input', (e) => { state.email = e.target.value; });
    document.querySelectorAll('.pay-method-btn').forEach((b) => b.addEventListener('click', () => { state.paymentMethod = b.dataset.pay; renderModalStep2(); }));
    $('issueTicketBtn').addEventListener('click', () => {
      const orderSnap = getOrderTotal();
      const { milesDiscount } = orderSnap;
      if (state.paymentMethod === 'miles') state.miles = Math.max(0, state.miles - milesDiscount) + 180;
      else state.miles += 180;
      if (window.lymAuth) window.lymAuth.onTicketIssued(orderSnap);
      renderCheckinBox();
      openBookingModal(3);
      showToast('Билет оплачен! Посадочный талон сформирован (+180 миль)');
    });

    $('profileOpenBtn').addEventListener('click', () => { $('profileModal').classList.remove('hidden'); renderProfileModal(); });
    $('loyaltyProfileBtn').addEventListener('click', () => $('profileOpenBtn').click());
    $('closeProfileModal').addEventListener('click', () => $('profileModal').classList.add('hidden'));

    initHeroSlideshow();
    initAirportPickers();

    // список аэропортов на табло строится по сети маршрутов
    (function initBoardAirports() {
      const sel = $('boardAirportSelect');
      if (!sel) return;
      const codes = [...NETWORK_CODES];
      const label = (c) => `${(AIRPORTS.find((a) => a.code === c) || {}).city || CITIES[c]} (${c})`;
      const rest = codes.filter((c) => c !== 'SCW').sort((x, y) => label(x).localeCompare(label(y), 'ru'));
      sel.innerHTML = `<option value="ALL">Все аэропорты (${codes.length})</option>` +
        ['SCW', ...rest].map((c) => `<option value="${c}"${c === 'SCW' ? ' selected' : ''}>${label(c)}</option>`).join('');
    })();
    renderFlights();
    renderTariffsOverview();
    renderCheckinBox();
    renderFleet();
    $('aboutFleetCount').textContent = FLEET_DATA.reduce((total, aircraft) => total + aircraft.count, 0);
    $('aboutFleetTypes').textContent = FLEET_DATA.length;

    // ---- Онлайн-табло ----
          document.querySelectorAll('.board-tab-btn').forEach((b) => b.addEventListener('click', () => { state.boardDir = b.dataset.boardDir; state.expandedBoardId = null; renderFlightBoard(); }));
    document.querySelectorAll('.board-date-btn').forEach((b) => b.addEventListener('click', () => { state.boardDate = b.dataset.boardDate; state.expandedBoardId = null; renderFlightBoard(); }));
    $('boardAirportSelect').addEventListener('change', (e) => { state.boardAirport = e.target.value; renderFlightBoard(); });
    $('boardSearchInput').addEventListener('input', (e) => { state.boardQuery = e.target.value; renderFlightBoard(); });
    $('boardHideCompletedBtn').addEventListener('click', () => { state.boardHideCompleted = !state.boardHideCompleted; renderFlightBoard(); });
    $('boardSortSelect').addEventListener('change', (e) => { state.boardSort = e.target.value; renderFlightBoard(); });
    $('boardRefreshBtn').addEventListener('click', () => {
      state.boardSpinDeg += 360;
      const icon = $('boardRefreshIcon');
      if (icon) {
        icon.style.transition = 'transform 0.45s ease';
        icon.style.transform = `rotate(${state.boardSpinDeg}deg)`;
      }
      updateBoardTimestamp();
      renderFlightBoard();
      showToast('Онлайн-табло обновлено');
    
    });

    updateBoardTimestamp();
    updateBoardDateLabels();
    renderFlightBoard();
    setInterval(() => { updateBoardTimestamp(); updateBoardDateLabels(); renderFlightBoard(); }, 30000);

// ---- Анимации появления при скролле и рендере ----
    function initLymAnimations() {
      const revealSelectors = [
        '#board-section',
        '#tariffs-section',
        '#news-section',
        '#checkin-section',
        '#fleet-section',
        '#about-section',
        'footer'
      ];
      const revealTargets = [];
      revealSelectors.forEach((sel) => {
        const el = document.querySelector(sel);
        if (el) revealTargets.push(el);
      });
      document.querySelectorAll('#tariffsOverviewGrid > div').forEach((card, idx) => {
        card.style.setProperty('--lym-delay', `${idx * 70}ms`);
        revealTargets.push(card);
      });

      revealTargets.forEach((el) => el.classList.add('lym-reveal'));

      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

        revealTargets.forEach((el) => io.observe(el));
      } else {
        revealTargets.forEach((el) => el.classList.add('is-visible'));
      }

      const animateChildren = (containerId, childSelector) => {
        const box = $(containerId);
        if (!box) return;
        const applyStagger = () => {
          box.querySelectorAll(childSelector).forEach((el, idx) => {
            if (!el.classList.contains('lym-card-enter')) {
              el.style.setProperty('--lym-delay', `${Math.min(idx, 8) * 55}ms`);
              el.classList.add('lym-card-enter');
            }
          });
        };
        applyStagger();
        new MutationObserver(applyStagger).observe(box, { childList: true });
      };

      animateChildren('flightsContainer', ':scope > div');
      animateChildren('boardList', '.board-card');
      animateChildren('fleetGrid', ':scope > div');
    }

    initLymAnimations();
    // ---- Микро-анимация счётчиков и времени обновления табло ----
    function popElement(el) {
      if (!el) return;
      el.classList.remove('lym-num-pop');
      void el.offsetWidth;
      el.classList.add('lym-num-pop');
    }

    ['paxMinus', 'paxPlus', 'childMinus', 'childPlus'].forEach((id) => {
      const btn = $(id);
      if (btn) btn.addEventListener('click', () => {
        popElement($('paxCount'));
        popElement($('childCount'));
      });
    });

    const boardRefreshBtnEl = $('boardRefreshBtn');
    if (boardRefreshBtnEl) {
      boardRefreshBtnEl.addEventListener('click', () => {
        const ts = $('boardUpdatedAt');
        if (ts) {
          ts.classList.remove('lym-flash');
          void ts.offsetWidth;
          ts.classList.add('lym-flash');
        }
      });
    }

    // ---- Приветствие по времени суток при входе в личный кабинет ----
    let greetingTimer = null;
    function getFirstName(fullName) {
      const parts = String(fullName || '').trim().split(/\s+/).filter(Boolean);
      if (parts.length >= 2) return parts[1];
      return parts[0] || 'пассажир';
    }

    function getTimeOfDayGreeting() {
      const hour = new Date().getHours();
      if (hour >= 5 && hour < 12) return { text: 'Доброе утро', icon: '🌅' };
      if (hour >= 12 && hour < 17) return { text: 'Добрый день', icon: '☀️' };
      if (hour >= 17 && hour < 23) return { text: 'Добрый вечер', icon: '🌆' };
      return { text: 'Доброй ночи', icon: '🌙' };
    }

    function showGreetingPopup() {
      const banner = $('lymGreetingBanner');
      const textEl = $('lymGreetingText');
      const iconEl = $('lymGreetingIcon');
      if (!banner || !textEl) return;

      const { text, icon } = getTimeOfDayGreeting();
      const firstName = getFirstName(state.passengerName);
      if (iconEl) iconEl.textContent = icon;
      textEl.textContent = `${text}, ${firstName}!`;

      banner.classList.add('is-visible');
      clearTimeout(greetingTimer);
      greetingTimer = setTimeout(() => {
        banner.classList.remove('is-visible');
      }, 4500);
    }

    const greetingBannerEl = $('lymGreetingBanner');
    if (greetingBannerEl) {
      greetingBannerEl.addEventListener('click', () => {
        greetingBannerEl.classList.remove('is-visible');
        clearTimeout(greetingTimer);
      });
    }

    window.dispatchEvent(new Event('lymair:app-ready'));
