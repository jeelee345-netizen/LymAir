const CITIES = {
      SCW: 'Сыктывкар',
      UCT: 'Ухта',
      VKT: 'Воркута',
      PEX: 'Печора',
      USK: 'Усинск',
      DME: 'Москва (Домодедово)',
      LED: 'Санкт-Петербург',
      SVX: 'Екатеринбург',
      CEK: 'Челябинск',
      NNM: 'Нарьян-Мар',
      ARH: 'Архангельск',
      PKV: 'Псков'
    };

    const AIRCRAFT_CABINS = {
      ssj100: { label: 'SSJ-100 «Сыктывкар» (Эконом 2+3)', shortName: 'SSJ-100', cols: ['A', 'B', '', 'C', 'D', 'E'], gridClass: 'grid-cols-6', rows: 10, occupied: new Set(['1A', '1D', '2B', '3C', '4A', '5D', '6B', '7E']) },
      ssj100_biz: { label: 'SSJ-100 «Ухта» (Бизнес 2+2 + Эконом 2+3)', shortName: 'SSJ-100 Бизнес', bizRows: 3, bizCols: ['A', 'B', '', 'C', 'D'], bizGridClass: 'grid-cols-5', cols: ['A', 'B', '', 'C', 'D', 'E'], gridClass: 'grid-cols-6', rows: 10, occupied: new Set(['1A', '2C', '4B', '5E', '6C', '8A']) },
      e175: { label: 'Embraer 175 «Воркута» (Эконом 2+2)', shortName: 'E175', cols: ['A', 'B', '', 'C', 'D'], gridClass: 'grid-cols-5', rows: 10, occupied: new Set(['1A', '1C', '2B', '3C', '5A', '6D', '7B']) },
      e175_biz: { label: 'Embraer 175 «Усинск» (Бизнес 1+2 + Эконом 2+2)', shortName: 'E175 Бизнес', bizRows: 3, bizCols: ['A', '', 'B', 'C'], bizGridClass: 'grid-cols-4', cols: ['A', 'B', '', 'C', 'D'], gridClass: 'grid-cols-5', rows: 10, occupied: new Set(['1B', '2A', '4C', '5D', '7A', '8B']) },
      an24: { label: 'Ан-24 «Печора» (2+2)', shortName: 'Ан-24', cols: ['A', 'B', '', 'C', 'D'], gridClass: 'grid-cols-5', rows: 9, occupied: new Set(['1B', '2A', '2C', '4D', '5B', '7A']) },
      let410: { label: 'L-410 «Сосногорск» (1+2)', shortName: 'L-410', cols: ['A', '', 'B', 'C'], gridClass: 'grid-cols-4', rows: 7, occupied: new Set(['1B', '2A', '3C', '5B']) }
    };

    const TARIFFS = {
      light: {
        id: 'light', name: 'Лёгкий', extra: 0, badge: 'Базовый тариф',
        carryOn: '1 место до 10 кг (55×40×25 см) + личная сумка до 5 кг',
        baggage: 'Не включён (оформляется отдельно от 1 800 ₽)',
        onboard: 'Таёжный чай с морошкой или брусникой, питьевая вода',
        privileges: 'Возврат и обмен билета (с доплатой); стандартный выбор мест',
        zone: '2'
      },
      standard: {
        id: 'standard', name: 'Стандарт', extra: 1400, badge: 'Оптимальный выбор',
        carryOn: '1 место до 10 кг (55×40×25 см) + личная сумка до 5 кг',
        baggage: '1 место до 23 кг (до 203 см по сумме трёх измерений)',
        onboard: 'Горячий северный чай, вода, лёгкий перекус на борту',
        privileges: 'Возврат и обмен билета без штрафа за 24 ч до вылета; +180 миль',
        zone: '2'
      },
      premium: {
        id: 'premium', name: 'Премиум', extra: 2900, badge: 'Повышенный комфорт',
        carryOn: '1 место до 10 кг (55×40×25 см) + портплед или рюкзак до 5 кг',
        baggage: '1 место до 23 кг (до 203 см) + 1 комплект лыж или сноуборда',
        onboard: 'Премиальное обслуживание: горячее северное питание, напитки, плед и дорожный набор',
        privileges: 'Возврат и обмен без штрафа; бесплатный выбор мест в первых рядах',
        zone: '1'
      },
      business: {
        id: 'business', name: 'Бизнес', extra: 5500, badge: 'Максимум привилегий',
        carryOn: '1 место до 15 кг (55×40×25 см) + личная сумка до 5 кг',
        baggage: '2 места до 32 кг каждое (до 203 см по сумме трёх измерений)',
        onboard: 'Премиальное обслуживание: авторское меню Коми, напитки, плед и подушка',
        privileges: 'Возврат и обмен без ограничений; VIP-залы, приоритет при регистрации и посадке',
        zone: 'VIP'
      }
    };

    const ROUTE_TEMPLATES = {
      'SCW-VKT': [
        { id: 'LY-011', aircraft: 'an24', dep: '08:20', arr: '10:15', dur: '1 ч 55 мин', price: 4900, gate: 'G4', boarding: '07:40' },
        { id: 'LY-012', aircraft: 'let410', dep: '17:45', arr: '20:10', dur: '2 ч 25 мин', price: 5300, gate: 'G2', boarding: '17:05' }
      ],
      'SCW-DME': [
        { id: 'LY-013', aircraft: 'ssj100', dep: '07:10', arr: '09:05', dur: '1 ч 55 мин', price: 5400, gate: 'G1', boarding: '06:30' },
        { id: 'LY-014', aircraft: 'ssj100_biz', dep: '19:30', arr: '21:25', dur: '1 ч 55 мин', price: 6200, gate: 'G5', boarding: '18:50' }
      ],
      'SCW-SVX': [{ id: 'LY-015', aircraft: 'e175', dep: '09:40', arr: '13:20', dur: '1 ч 40 мин', price: 5800, gate: 'G3', boarding: '09:00' }],
      'SCW-CEK': [{ id: 'LY-016', aircraft: 'e175_biz', dep: '13:15', arr: '17:10', dur: '1 ч 55 мин', price: 6300, gate: 'G2', boarding: '12:35' }],
      'SCW-ARH': [{ id: 'LY-017', aircraft: 'e175', dep: '10:30', arr: '12:10', dur: '1 ч 40 мин', price: 4600, gate: 'B1', boarding: '09:50' }],
      'SCW-NNM': [{ id: 'LY-018', aircraft: 'e175', dep: '12:00', arr: '13:55', dur: '1 ч 55 мин', price: 5100, gate: 'B3', boarding: '11:20' }],
      'SCW-PKV': [{ id: 'LY-019', aircraft: 'e175', dep: '14:20', arr: '16:50', dur: '2 ч 30 мин', price: 5900, gate: 'B2', boarding: '13:40' }],
      'UCT-LED': [{ id: 'LY-020', aircraft: 'ssj100', dep: '11:00', arr: '13:15', dur: '2 ч 15 мин', price: 6100, gate: 'B2', boarding: '10:20' }]
    };

    const FLEET_DATA = [
      {
        id: 'ssj100',
        img: 'images/ssj100.jpg',
        model: 'Sukhoi Superjet 100', count: 2, category: 'main',
        names: '«Сыктывкар» (RA-89140), «Ухта» (RA-89141)',
        seats: '98 / 87 мест (Бизнес)', range: '3 048 км', speed: '840 км/ч',
        routes: 'Москва (Домодедово), С.-Петербург',
        desc: 'Магистральные борта для быстрых межрегиональных рейсов за пределы республики.',
        details: 'Современный ближнемагистральный лайнер с просторным салоном, увеличенными багажными полками и низким уровнем шума. Выполняет рейсы в Москву (Домодедово) и Санкт-Петербург.'
      },
      {
        id: 'e175',
        img: 'images/e175.jpg',
        model: 'Embraer 175', count: 2, category: 'main',
        names: '«Воркута» (RA-02175), «Усинск» (RA-02176)',
        seats: '78 / 73 мест (Бизнес)', range: '3 700 км', speed: '870 км/ч',
        routes: 'Екатеринбург, Челябинск, Архангельск, Нарьян-Мар, Псков',
        desc: 'Комфортные региональные лайнеры для вылетов за пределы Республики Коми.',
        details: 'Компоновка 2+2 без среднего кресла обеспечивает каждому пассажиру место у окна или у прохода. Оптимален для полётов на Урал и Северо-Запад.'
      },
      {
        id: 'an24',
        img: 'images/an24.jpg',
        model: 'Ан-24', count: 2, category: 'regional',
        names: '«Печора» (RA-46511), «Инта» (RA-46512)',
        seats: '48 мест (2+2)', range: '1 850 км', speed: '460 км/ч',
        routes: 'Сыктывкар ↔ Воркута, Ухта, Усинск',
        desc: 'Проверенные турбовинтовые самолёты для регулярных рейсов внутри республики.',
        details: 'Надёжный северный труженик, приспособленный к коротким и заснеженным ВПП. Соединяет Сыктывкар с Воркутой, Ухтой и Усинском.'
      },
      {
        id: 'let410',
        img: 'images/let410.jpg',
        model: 'L-410 (Let 410)', count: 4, category: 'regional',
        names: '«Сосногорск», «Емва», «Микунь», «Вуктыл»',
        seats: '19 мест (1+2)', range: '1 520 км', speed: '405 км/ч',
        routes: 'Полёты по республике и короткие ВПП',
        desc: 'Маневренные самолёты для местных воздушных линий Республики Коми.',
        details: 'Компактный двухмоторный самолёт с широкими окнами и компоновкой 1+2, способный садиться на небольшие аэродромы и грунтовые полосы.'
      }
    ];

    const state = {
      from: 'SCW', to: 'VKT', date: '2026-12-15',
      passengers: 1, children: 0, gender: 'male',
      selectedFlight: { id: 'LY-011', aircraft: 'an24', from: 'SCW', to: 'VKT', dep: '08:20', arr: '10:15', dur: '1 ч 55 мин', price: 4900, gate: 'G4', boarding: '07:40' },
      tariff: 'light', tariffInfoTab: 'selected', selectedSeat: '4A',
      passengerName: 'Алексей Морозов', birthDate: '1992-05-14', docNumber: '8714 523910',
      phone: '+7 (912) 555-01-42', email: 'morozov@komi.ru',
      paymentMethod: 'sbp', checkedIn: false, fleetFilter: 'all', expandedFleetId: null, fleetLayoutChoice: { ssj100: 'ssj100_biz', e175: 'e175_biz' },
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

    function getFlightsForRoute(from, to) {
      if (from === to) return [];
      const key = `${from}-${to}`;
      if (ROUTE_TEMPLATES[key]) return ROUTE_TEMPLATES[key].map((f) => ({ ...f, from, to }));
      const seed = (from.charCodeAt(0) + to.charCodeAt(1)) % 5;
      const basePrice = 4200 + seed * 650;
      const isLong = ['DME', 'LED', 'SVX', 'CEK'].includes(from) || ['DME', 'LED', 'SVX', 'CEK'].includes(to);
      const isShort = from === 'PEX' || to === 'PEX';
      return [
        { id: `LY-${String(21 + seed * 2).padStart(3, '0')}`, aircraft: isLong ? 'ssj100' : (isShort ? 'let410' : 'an24'), from, to, dep: '09:15', arr: '11:05', dur: '1 ч 50 мин', price: basePrice, gate: `G${(seed % 5) + 1}`, boarding: '08:35' },
        { id: `LY-${String(22 + seed * 2).padStart(3, '0')}`, aircraft: isLong ? 'e175' : (isShort ? 'an24' : 'let410'), from, to, dep: '18:10', arr: '20:00', dur: '1 ч 50 мин', price: basePrice + 750, gate: `G${((seed + 2) % 5) + 1}`, boarding: '17:30' }
      ];
    }

    function renderFlights() {
      const container = $('flightsContainer');
      const flights = getFlightsForRoute(state.from, state.to);
      if (flights.length === 0) {
        $('resultsCount').textContent = '0 рейсов';
        container.innerHTML = `<div class="md:col-span-2 bg-white rounded-2xl p-6 border border-[#D6E8FF] text-center text-sm font-bold">Города отправления и прилёта совпадают — выберите другой маршрут.</div>`;
        return;
      }
      $('resultsCount').textContent = `${flights.length} ${flights.length === 1 ? 'рейс' : 'рейса'}`;
      container.innerHTML = flights.map((fl) => {
        const total = Math.round(fl.price * (state.passengers + state.children * 0.7));
        const cab = AIRCRAFT_CABINS[fl.aircraft || 'an24'];
        return `
          <div class="bg-white rounded-2xl p-5 border border-[#D6E8FF] shadow-sm hover:border-[#1D4ED8] transition space-y-4">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold px-3 py-1 rounded-full bg-[#D6E8FF] text-[#111827]">${fl.id} • ${cab.shortName}</span>
              <span class="text-lg font-extrabold text-[#111827]">${formatRub(total)}</span>
            </div>
            <div class="flex items-center justify-between">
              <div>
                <div class="text-xl font-extrabold">${fl.dep}</div>
                <div class="text-xs font-semibold text-[#1D4ED8]">${fl.from} • ${CITIES[fl.from]}</div>
              </div>
              <div class="flex-1 px-4 flex flex-col items-center">
                <div class="text-[11px] font-medium text-[#1D4ED8] mb-2">${fl.dur}</div>
                <div class="w-full h-[2px] bg-[#D6E8FF] relative">
                  <span class="absolute left-1/2 -top-2.5 -translate-x-1/2 bg-white px-1">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#1D4ED8" stroke-width="2.2" stroke-linecap="square"><line x1="4" y1="12" x2="19" y2="12"/><polyline points="14,7 19,12 14,17"/></svg>
                  </span>
                </div>
              </div>
              <div class="text-right">
                <div class="text-xl font-extrabold">${fl.arr}</div>
                <div class="text-xs font-semibold text-[#1D4ED8]">${fl.to} • ${CITIES[fl.to]}</div>
              </div>
            </div>
            <button type="button" data-flight-id="${fl.id}" class="choose-flight-btn w-full py-2.5 rounded-xl bg-[#111827] hover:bg-[#1F2937] text-white text-xs font-bold transition">
              Выбрать рейс и место
            </button>
          </div>
        `;
      }).join('');

      container.querySelectorAll('.choose-flight-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const picked = flights.find((f) => f.id === btn.dataset.flightId);
          if (picked) {
            state.selectedFlight = picked;
            openBookingModal(1);
          }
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
      const f = state.selectedFlight;
      const tObj = TARIFFS[state.tariff] || TARIFFS.light;
      const pnr = `LYM${f.id.replace('LY-', '')}`;
      $('checkinPnrInput').value = pnr;
      $('checkinSurnameInput').value = state.passengerName.trim().split(/\s+/).pop() || 'Морозов';
      $('checkinResultBox').innerHTML = `
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div class="font-bold text-[#111827]">Бронирование ${pnr} • ${f.id} (${CITIES[f.from]} → ${CITIES[f.to]})</div>
            <div class="text-[11px] text-[#1D4ED8] mt-0.5">Пассажир: ${state.passengerName} • Место ${state.selectedSeat} • Тариф «${tObj.name}»</div>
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

      let rowsHtml = '';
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
        rowsHtml += `<div class="text-[10px] font-bold uppercase text-[#1D4ED8] text-center pt-1.5">Эконом-класс</div>`;
      }

      const startRow = cab.bizRows ? cab.bizRows + 1 : 1;
      rowsHtml += `<div class="grid ${cab.gridClass} gap-1 text-center text-[10px] font-bold text-[#1D4ED8] mb-1">${cab.cols.map((c) => `<div>${c}</div>`).join('')}</div>`;
      for (let r = startRow; r <= cab.rows; r++) {
        rowsHtml += `<div class="grid ${cab.gridClass} gap-1 items-center">`;
        for (const c of cab.cols) {
          if (!c) rowsHtml += `<div class="text-center text-[10px] font-bold text-[#1D4ED8]">${r}</div>`;
          else rowsHtml += `<div class="h-6 rounded text-[9px] font-bold flex items-center justify-center border bg-white border-[#93C5FD] text-[#111827]">${r}${c}</div>`;
        }
        rowsHtml += `</div>`;
      }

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
          <button type="button" data-fleet-toggle="${a.id}" class="fleet-toggle-btn w-full text-left space-y-3 cursor-pointer">
            <div class="flex items-start justify-between gap-2">
              <div>
                <div class="font-display text-xl text-[#111827]">${a.model}</div>
                <div class="text-xs font-semibold text-[#1D4ED8]">${a.names}</div>
              </div>
              <span class="shrink-0 px-3 py-1 rounded-full bg-[#111827] text-white text-xs font-bold">${a.count} ${a.count === 1 ? 'борт' : 'борта'}</span>
            </div>
            <div class="bg-[#F0F7FF] border border-[#D6E8FF] rounded-2xl overflow-hidden">
              <img src="${a.img}" alt="Ливрея LymAir — ${a.model}" class="w-full h-auto block" />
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
            <button type="button" data-fleet-toggle="${a.id}" class="fleet-toggle-btn px-3 py-1.5 rounded-xl bg-[#D6E8FF] hover:bg-[#BFDBFE] text-[#111827] text-xs font-bold transition">
              ${isOpen ? 'Скрыть схему ▲' : 'Описание и схема мест ▼'}
            </button>
            <button type="button" data-fleet-pick="${a.id}" class="fleet-pick-btn shrink-0 px-3.5 py-1.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-bold transition">Найти рейс</button>
          </div>
        </div>
      `;}).join('');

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
          else if (id === 'an24') { state.from = 'SCW'; state.to = 'VKT'; }
          else { state.from = 'SCW'; state.to = 'PEX'; }
          $('fromSelect').value = state.from;
          $('toSelect').value = state.to;
          renderFlights();
          document.getElementById('search-section').scrollIntoView({ behavior: 'smooth' });
        });
      });
    }

    function getOrderTotal() {
      const f = state.selectedFlight;
      const row = parseInt(state.selectedSeat, 10) || 4;
      const freeFront = state.tariff === 'premium' || state.tariff === 'business';
      const seatExtra = (row <= 2 && !freeFront) ? 600 : 0;
      const tariffExtra = (TARIFFS[state.tariff] || TARIFFS.light).extra;
      const baseTotal = Math.round((f.price + tariffExtra + seatExtra) * (state.passengers + state.children * 0.7));
      const milesDiscount = state.paymentMethod === 'miles' ? Math.min(state.miles, baseTotal) : 0;
      return { baseTotal, milesDiscount, finalTotal: Math.max(0, baseTotal - milesDiscount), seatExtra };
    }

    function renderModalStep1() {
      const f = state.selectedFlight;
      const cabin = AIRCRAFT_CABINS[f.aircraft || 'an24'];
      $('mFlightCode').textContent = `Рейс ${f.id} • ${cabin.shortName}`;
      $('mFrom').textContent = f.from;
      $('mTo').textContent = f.to;
      $('mDate').textContent = `${formatShortDate(state.date)} 2026`;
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
              <thead><tr class="border-b border-[#D6E8FF]"><th>Услуга</th><th>Лёгкий</th><th>Стандарт</th><th>Премиум</th><th>Бизнес</th></tr></thead>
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

      if (parseInt(state.selectedSeat, 10) > cabin.rows || !cabin.cols.includes(state.selectedSeat.slice(-1)) || cabin.occupied.has(state.selectedSeat)) {
        state.selectedSeat = cabin.occupied.has('3A') ? '4A' : '3A';
      }

      $('seatColHeaders').className = `grid ${cabin.gridClass} gap-1.5 text-center text-[11px] font-bold text-[#1D4ED8] max-w-xs mx-auto`;
      $('seatColHeaders').innerHTML = cabin.cols.map((c) => `<div>${c}</div>`).join('');

      let gridHtml = '';
      if (cabin.bizRows) {
        gridHtml += `<div class="text-[10px] font-bold uppercase text-[#111827] text-center bg-[#111827]/10 rounded py-0.5 mb-1">Бизнес-класс</div>`;
        for (let r = 1; r <= cabin.bizRows; r++) {
          gridHtml += `<div class="grid ${cabin.bizGridClass} gap-1.5 items-center">`;
          for (const c of cabin.bizCols) {
            if (!c) { gridHtml += `<div class="text-center text-[11px] font-bold text-[#111827]">${r}</div>`; continue; }
            const code = `${r}${c}`;
            const occ = cabin.occupied.has(code);
            const sel = state.selectedSeat === code;
            const cls = occ ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : (sel ? 'bg-[#1D4ED8] text-white' : 'bg-[#111827] text-[#F0F7FF] hover:bg-[#1F2937]');
            gridHtml += `<button type="button" data-seat="${code}" ${occ ? 'disabled' : ''} class="seat-btn h-8 rounded-lg text-[11px] font-bold ${cls}">${occ ? '×' : code}</button>`;
          }
          gridHtml += `</div>`;
        }
        gridHtml += `<div class="text-[10px] font-bold uppercase text-[#1D4ED8] text-center pt-1.5">Эконом-класс</div>`;
      }
      const startRow = cabin.bizRows ? cabin.bizRows + 1 : 1;
      for (let r = startRow; r <= cabin.rows; r++) {
        gridHtml += `<div class="grid ${cabin.gridClass} gap-1.5 items-center">`;
        for (const c of cabin.cols) {
          if (!c) { gridHtml += `<div class="text-center text-[11px] font-bold text-[#1D4ED8]">${r}</div>`; continue; }
          const code = `${r}${c}`;
          const occ = cabin.occupied.has(code);
          const sel = state.selectedSeat === code;
          const cls = occ ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : (sel ? 'bg-[#1D4ED8] text-white' : 'bg-[#D6E8FF] text-[#111827] hover:bg-[#BFDBFE]');
          gridHtml += `<button type="button" data-seat="${code}" ${occ ? 'disabled' : ''} class="seat-btn h-8 rounded-lg text-[11px] font-bold ${cls}">${occ ? '×' : code}</button>`;
        }
        gridHtml += `</div>`;
      }
      $('seatGrid').innerHTML = gridHtml;
      $('seatGrid').querySelectorAll('.seat-btn:not(:disabled)').forEach((b) => {
        b.addEventListener('click', () => { state.selectedSeat = b.dataset.seat; renderModalStep1(); });
      });

      const { baseTotal, seatExtra } = getOrderTotal();
      $('selectedSeatLabel').textContent = `${state.selectedSeat}${seatExtra ? ' (+600 ₽)' : ''}`;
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
      const f = state.selectedFlight;
      const tObj = TARIFFS[state.tariff];
      $('passFlightNum').textContent = f.id;
      $('passFromCode').textContent = f.from;
      $('passFromCity').textContent = CITIES[f.from];
      $('passToCode').textContent = f.to;
      $('passToCity').textContent = CITIES[f.to];
      $('passDuration').textContent = f.dur;
      $('passDate').textContent = formatShortDate(state.date);
      $('passDepTime').textContent = f.dep;
      $('passBoardingTime').textContent = f.boarding;
      $('passPassenger').textContent = state.passengerName;
      $('passTariff').textContent = tObj.name;
      $('passGate').textContent = f.gate;
      $('passSeat').textContent = state.selectedSeat;
      $('passZone').textContent = tObj.zone;
      const code = `LYM-${f.id.replace('LY-', '')}-${f.from}-${f.to}-${state.selectedSeat}`;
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
        $(`modalStep${s}`).classList.toggle('hidden', s !== step);
        $(`stepBadge${s}`).className = s === step
          ? 'px-2.5 py-1 rounded-lg bg-[#1D4ED8] text-white'
          : 'px-2.5 py-1 rounded-lg bg-[#D6E8FF] text-[#111827]';
      });
      if (step === 1) renderModalStep1();
      if (step === 2) renderModalStep2();
      if (step === 3) renderModalStep3();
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
          showToast('Вы вошли в личный кабинет LymAir');
        });
        return;
      }

      dot.classList.remove('hidden');
      const f = state.selectedFlight;
      const milesStr = state.miles.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
      body.innerHTML = `
        <div class="bg-[#111827] text-white rounded-2xl p-4 flex items-center justify-between">
          <div>
            <div class="text-[10px] uppercase text-[#60A5FA] font-bold">Северные мили</div>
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
            <div><div class="font-bold">${f.id} • ${CITIES[f.from]} → ${CITIES[f.to]}</div><div class="text-[11px] text-[#1D4ED8]">${formatShortDate(state.date)} • Место ${state.selectedSeat}</div></div>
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

    // Event Bindings
    $('mobileMenuBtn').addEventListener('click', () => $('mobileMenu').classList.toggle('hidden'));
    document.querySelectorAll('.mobile-nav-link').forEach((a) => a.addEventListener('click', () => $('mobileMenu').classList.add('hidden')));
    $('fromSelect').addEventListener('change', (e) => { state.from = e.target.value; renderFlights(); });
    $('toSelect').addEventListener('change', (e) => { state.to = e.target.value; renderFlights(); });
    $('dateInput').addEventListener('change', (e) => { state.date = e.target.value; });
    $('swapBtn').addEventListener('click', () => {
      [state.from, state.to] = [state.to, state.from];
      $('fromSelect').value = state.from; $('toSelect').value = state.to;
      renderFlights();
    });
    $('paxMinus').addEventListener('click', () => { if (state.passengers > 1) { state.passengers--; $('paxCount').textContent = state.passengers; renderFlights(); } });
    $('paxPlus').addEventListener('click', () => { if (state.passengers < 4) { state.passengers++; $('paxCount').textContent = state.passengers; renderFlights(); } });
    $('childMinus').addEventListener('click', () => { if (state.children > 0) { state.children--; $('childCount').textContent = state.children; renderFlights(); } });
    $('childPlus').addEventListener('click', () => { if (state.children < 3) { state.children++; $('childCount').textContent = state.children; renderFlights(); } });
    $('searchBtn').addEventListener('click', () => { renderFlights(); showToast(`Найдены рейсы ${state.from} → ${state.to}`); });
    document.querySelectorAll('.quick-route').forEach((b) => b.addEventListener('click', () => {
      const [from, to] = b.dataset.quick.split('-');
      state.from = from; state.to = to;
      $('fromSelect').value = from; $('toSelect').value = to;
      renderFlights();
    }));

    $('findBookingBtn').addEventListener('click', () => { renderCheckinBox(); showToast('Бронирование найдено'); });
    document.querySelectorAll('.fleet-filter-btn').forEach((b) => b.addEventListener('click', () => { state.fleetFilter = b.dataset.fleetFilter; renderFleet(); }));
    $('supportBtn').addEventListener('click', () => showToast('Служба поддержки LymAir работает круглосуточно'));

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
      const { milesDiscount } = getOrderTotal();
      if (state.paymentMethod === 'miles') state.miles = Math.max(0, state.miles - milesDiscount) + 180;
      else state.miles += 180;
      renderCheckinBox();
      openBookingModal(3);
      showToast('Билет оплачен! Посадочный талон сформирован (+180 миль)');
    });

    $('profileOpenBtn').addEventListener('click', () => { $('profileModal').classList.remove('hidden'); renderProfileModal(); });
    $('closeProfileModal').addEventListener('click', () => $('profileModal').classList.add('hidden'));

    renderFlights();
    renderTariffsOverview();
    renderCheckinBox();
    renderFleet();
