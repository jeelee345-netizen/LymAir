const CITIES = {
      SCW: 'Сыктывкар', UCT: 'Ухта', VKT: 'Воркута', PEX: 'Печора', USK: 'Усинск',
      DME: 'Москва', SVO: 'Москва', VKO: 'Москва', ZIA: 'Жуковский',
      LED: 'Санкт-Петербург', SVX: 'Екатеринбург', CEK: 'Челябинск',
      NNM: 'Нарьян-Мар', ARH: 'Архангельск', PKV: 'Псков',
      ABA: 'Абакан', ASF: 'Астрахань', BAX: 'Барнаул', BQS: 'Благовещенск',
      VVO: 'Владивосток', OGZ: 'Владикавказ', VOG: 'Волгоград', VGD: 'Вологда',
      GRV: 'Грозный', IJK: 'Ижевск', IKT: 'Иркутск', IWA: 'Иваново',
      KZN: 'Казань', KGD: 'Калининград', KEJ: 'Кемерово', KVX: 'Киров',
      KMW: 'Кострома', KRR: 'Краснодар', KJA: 'Красноярск', MQF: 'Магнитогорск',
      MCX: 'Махачкала', MRV: 'Минеральные Воды', MMK: 'Мурманск',
      NBC: 'Набережные Челны', NJC: 'Нижневартовск', GOJ: 'Нижний Новгород',
      NOZ: 'Новокузнецк', OVB: 'Новосибирск', NSK: 'Норильск', NUX: 'Новый Уренгой',
      OMS: 'Омск', REN: 'Оренбург', OSW: 'Орск', PEE: 'Пермь', PES: 'Петрозаводск',
      PKC: 'Петропавловск-Камчатский', PEZ: 'Пенза', KUF: 'Самара',
      SKX: 'Саранск', GSV: 'Саратов', AER: 'Сочи', STW: 'Ставрополь',
      SGC: 'Сургут', SLY: 'Салехард', TOF: 'Томск', TJM: 'Тюмень',
      UUD: 'Улан-Удэ', ULV: 'Ульяновск', UFA: 'Уфа', KHV: 'Хабаровск',
      HMA: 'Ханты-Мансийск', CSY: 'Чебоксары', HTA: 'Чита',
      ESL: 'Элиста', UUS: 'Южно-Сахалинск', YKS: 'Якутск', IAR: 'Ярославль',
      CEE: 'Череповец', NAL: 'Нальчик', IGT: 'Магас', GDX: 'Магадан', KYZ: 'Кызыл'
    };

    // Действующие аэропорты для выбора в поиске. В справочник включены города,
    // по которым есть регулярные пассажирские рейсы в актуальном расписании.
    const AIRPORTS = [
      { code: 'SCW', city: 'Сыктывкар', airport: 'Аэропорт Сыктывкар', region: 'Республика Коми', group: 'Коми и Север', featured: true },
      { code: 'UCT', city: 'Ухта', airport: 'Аэропорт Ухта', region: 'Республика Коми', group: 'Коми и Север' },
      { code: 'VKT', city: 'Воркута', airport: 'Аэропорт Воркута', region: 'Республика Коми', group: 'Коми и Север' },
      { code: 'PEX', city: 'Печора', airport: 'Аэропорт Печора', region: 'Республика Коми', group: 'Коми и Север' },
      { code: 'USK', city: 'Усинск', airport: 'Аэропорт Усинск', region: 'Республика Коми', group: 'Коми и Север' },
      { code: 'NNM', city: 'Нарьян-Мар', airport: 'Аэропорт Нарьян-Мар', region: 'Ненецкий АО', group: 'Коми и Север' },
      { code: 'ARH', city: 'Архангельск', airport: 'Талаги', region: 'Архангельская область', group: 'Коми и Север' },
      { code: 'MMK', city: 'Мурманск', airport: 'Аэропорт Мурманск', region: 'Мурманская область', group: 'Коми и Север' },
      { code: 'SLY', city: 'Салехард', airport: 'Аэропорт Салехард', region: 'ЯНАО', group: 'Коми и Север' },

      { code: 'DME', city: 'Москва', airport: 'Домодедово', region: 'Московская область', group: 'Москва и Северо-Запад', featured: true },
      { code: 'SVO', city: 'Москва', airport: 'Шереметьево', region: 'Московская область', group: 'Москва и Северо-Запад', featured: true },
      { code: 'VKO', city: 'Москва', airport: 'Внуково', region: 'Московская область', group: 'Москва и Северо-Запад' },
      { code: 'ZIA', city: 'Жуковский', airport: 'Жуковский', region: 'Московская область', group: 'Москва и Северо-Запад' },
      { code: 'LED', city: 'Санкт-Петербург', airport: 'Пулково', region: 'Ленинградская область', group: 'Москва и Северо-Запад', featured: true },
      { code: 'KGD', city: 'Калининград', airport: 'Храброво', region: 'Калининградская область', group: 'Москва и Северо-Запад' },
      { code: 'PKV', city: 'Псков', airport: 'Кресты', region: 'Псковская область', group: 'Москва и Северо-Запад' },
      { code: 'IWA', city: 'Иваново', airport: 'Южный', region: 'Ивановская область', group: 'Москва и Северо-Запад' },
      { code: 'KMW', city: 'Кострома', airport: 'Сокеркино', region: 'Костромская область', group: 'Москва и Северо-Запад' },
      { code: 'VGD', city: 'Вологда', airport: 'Аэропорт Вологда', region: 'Вологодская область', group: 'Москва и Северо-Запад' },
      { code: 'IAR', city: 'Ярославль', airport: 'Туношна', region: 'Ярославская область', group: 'Москва и Северо-Запад' },
      { code: 'PES', city: 'Петрозаводск', airport: 'Бесовец', region: 'Республика Карелия', group: 'Москва и Северо-Запад' },
      { code: 'CEE', city: 'Череповец', airport: 'Аэропорт Череповец', region: 'Вологодская область', group: 'Москва и Северо-Запад' },

      { code: 'PEE', city: 'Пермь', airport: 'Большое Савино', region: 'Пермский край', group: 'Поволжье и Урал' },
      { code: 'KZN', city: 'Казань', airport: 'Казань', region: 'Республика Татарстан', group: 'Поволжье и Урал', featured: true },
      { code: 'SVX', city: 'Екатеринбург', airport: 'Кольцово', region: 'Свердловская область', group: 'Поволжье и Урал', featured: true },
      { code: 'CEK', city: 'Челябинск', airport: 'Баландино', region: 'Челябинская область', group: 'Поволжье и Урал' },
      { code: 'IJK', city: 'Ижевск', airport: 'Аэропорт Ижевск', region: 'Удмуртская Республика', group: 'Поволжье и Урал' },
      { code: 'KVX', city: 'Киров', airport: 'Победилово', region: 'Кировская область', group: 'Поволжье и Урал' },
      { code: 'KUF', city: 'Самара', airport: 'Курумоч', region: 'Самарская область', group: 'Поволжье и Урал', featured: true },
      { code: 'UFA', city: 'Уфа', airport: 'Уфа', region: 'Республика Башкортостан', group: 'Поволжье и Урал', featured: true },
      { code: 'ULV', city: 'Ульяновск', airport: 'Баратаевка', region: 'Ульяновская область', group: 'Поволжье и Урал' },
      { code: 'CSY', city: 'Чебоксары', airport: 'Аэропорт Чебоксары', region: 'Чувашская Республика', group: 'Поволжье и Урал' },
      { code: 'GOJ', city: 'Нижний Новгород', airport: 'Стригино', region: 'Нижегородская область', group: 'Поволжье и Урал' },
      { code: 'PEZ', city: 'Пенза', airport: 'Аэропорт Пенза', region: 'Пензенская область', group: 'Поволжье и Урал' },
      { code: 'REN', city: 'Оренбург', airport: 'Центральный', region: 'Оренбургская область', group: 'Поволжье и Урал' },
      { code: 'OSW', city: 'Орск', airport: 'Аэропорт Орск', region: 'Оренбургская область', group: 'Поволжье и Урал' },
      { code: 'MQF', city: 'Магнитогорск', airport: 'Аэропорт Магнитогорск', region: 'Челябинская область', group: 'Поволжье и Урал' },
      { code: 'NBC', city: 'Набережные Челны', airport: 'Бегишево', region: 'Республика Татарстан', group: 'Поволжье и Урал' },
      { code: 'GSV', city: 'Саратов', airport: 'Гагарин', region: 'Саратовская область', group: 'Поволжье и Урал' },
      { code: 'SKX', city: 'Саранск', airport: 'Аэропорт Саранск', region: 'Республика Мордовия', group: 'Поволжье и Урал' },

      { code: 'ASF', city: 'Астрахань', airport: 'Нариманово', region: 'Астраханская область', group: 'Юг и Северный Кавказ' },
      { code: 'OGZ', city: 'Владикавказ', airport: 'Беслан', region: 'Республика Северная Осетия — Алания', group: 'Юг и Северный Кавказ' },
      { code: 'VOG', city: 'Волгоград', airport: 'Гумрак', region: 'Волгоградская область', group: 'Юг и Северный Кавказ' },
      { code: 'GRV', city: 'Грозный', airport: 'Северный', region: 'Чеченская Республика', group: 'Юг и Северный Кавказ' },
      { code: 'KRR', city: 'Краснодар', airport: 'Пашковский', region: 'Краснодарский край', group: 'Юг и Северный Кавказ', featured: true },
      { code: 'MCX', city: 'Махачкала', airport: 'Уйташ', region: 'Республика Дагестан', group: 'Юг и Северный Кавказ' },
      { code: 'MRV', city: 'Минеральные Воды', airport: 'Минеральные Воды', region: 'Ставропольский край', group: 'Юг и Северный Кавказ' },
      { code: 'AER', city: 'Сочи', airport: 'Сочи', region: 'Краснодарский край', group: 'Юг и Северный Кавказ', featured: true },
      { code: 'STW', city: 'Ставрополь', airport: 'Шпаковское', region: 'Ставропольский край', group: 'Юг и Северный Кавказ' },
      { code: 'ESL', city: 'Элиста', airport: 'Аэропорт Элиста', region: 'Республика Калмыкия', group: 'Юг и Северный Кавказ' },
      { code: 'NAL', city: 'Нальчик', airport: 'Аэропорт Нальчик', region: 'Кабардино-Балкарская Республика', group: 'Юг и Северный Кавказ' },
      { code: 'IGT', city: 'Магас', airport: 'Аэропорт Магас', region: 'Республика Ингушетия', group: 'Юг и Северный Кавказ' },

      { code: 'ABA', city: 'Абакан', airport: 'Аэропорт Абакан', region: 'Республика Хакасия', group: 'Сибирь' },
      { code: 'BAX', city: 'Барнаул', airport: 'Михайловка', region: 'Алтайский край', group: 'Сибирь' },
      { code: 'KEJ', city: 'Кемерово', airport: 'Аэропорт Кемерово', region: 'Кемеровская область — Кузбасс', group: 'Сибирь' },
      { code: 'KJA', city: 'Красноярск', airport: 'Емельяново', region: 'Красноярский край', group: 'Сибирь', featured: true },
      { code: 'OVB', city: 'Новосибирск', airport: 'Толмачёво', region: 'Новосибирская область', group: 'Сибирь', featured: true },
      { code: 'NOZ', city: 'Новокузнецк', airport: 'Спиченково', region: 'Кемеровская область — Кузбасс', group: 'Сибирь' },
      { code: 'NSK', city: 'Норильск', airport: 'Алыкель', region: 'Красноярский край', group: 'Сибирь' },
      { code: 'NUX', city: 'Новый Уренгой', airport: 'Аэропорт Новый Уренгой', region: 'ЯНАО', group: 'Сибирь' },
      { code: 'OMS', city: 'Омск', airport: 'Омск-Центральный', region: 'Омская область', group: 'Сибирь' },
      { code: 'TOF', city: 'Томск', airport: 'Богашёво', region: 'Томская область', group: 'Сибирь' },
      { code: 'TJM', city: 'Тюмень', airport: 'Рощино', region: 'Тюменская область', group: 'Сибирь' },
      { code: 'SGC', city: 'Сургут', airport: 'Аэропорт Сургут', region: 'ХМАО — Югра', group: 'Сибирь' },
      { code: 'HMA', city: 'Ханты-Мансийск', airport: 'Аэропорт Ханты-Мансийск', region: 'ХМАО — Югра', group: 'Сибирь' },
      { code: 'KYZ', city: 'Кызыл', airport: 'Аэропорт Кызыл', region: 'Республика Тыва', group: 'Сибирь' },
      { code: 'GDX', city: 'Магадан', airport: 'Сокол', region: 'Магаданская область', group: 'Дальний Восток' },

      { code: 'BQS', city: 'Благовещенск', airport: 'Игнатьево', region: 'Амурская область', group: 'Дальний Восток' },
      { code: 'VVO', city: 'Владивосток', airport: 'Кневичи', region: 'Приморский край', group: 'Дальний Восток', featured: true },
      { code: 'IKT', city: 'Иркутск', airport: 'Аэропорт Иркутск', region: 'Иркутская область', group: 'Дальний Восток' },
      { code: 'UUD', city: 'Улан-Удэ', airport: 'Байкал', region: 'Республика Бурятия', group: 'Дальний Восток' },
      { code: 'HTA', city: 'Чита', airport: 'Кадала', region: 'Забайкальский край', group: 'Дальний Восток' },
      { code: 'YKS', city: 'Якутск', airport: 'Аэропорт Якутск', region: 'Республика Саха (Якутия)', group: 'Дальний Восток' },
      { code: 'KHV', city: 'Хабаровск', airport: 'Новый', region: 'Хабаровский край', group: 'Дальний Восток', featured: true },
      { code: 'UUS', city: 'Южно-Сахалинск', airport: 'Хомутово', region: 'Сахалинская область', group: 'Дальний Восток' },
      { code: 'PKC', city: 'Петропавловск-Камчатский', airport: 'Елизово', region: 'Камчатский край', group: 'Дальний Восток' }
    ];

    const AIRCRAFT_CABINS = {
      ssj100: {
        label: 'SSJ-100 «Сыктывкар» (98 мест • Эконом 2+3)',
        shortName: 'SSJ-100',
        cols: ['A', 'C', '', 'D', 'E', 'F'],
        gridClass: 'grid-cols-6',
        ecoRowStart: 1,
        rows: 20,
        rowOverrides: { 1: ['D', 'E', 'F'] },
        exitRows: [],
        occupied: new Set(['1D', '2A', '3F', '4C', '5E', '6D', '8A', '10F', '12C', '14E', '17A', '19D'])
      },
      ssj100_biz: {
        label: 'SSJ-100 «Ухта» (87 мест • Бизнес 2+2 + Эконом 2+3)',
        shortName: 'SSJ-100 Бизнес',
        bizRows: 3,
        bizCols: ['A', 'C', '', 'D', 'F'],
        bizGridClass: 'grid-cols-5',
        cols: ['A', 'C', '', 'D', 'E', 'F'],
        gridClass: 'grid-cols-6',
        ecoRowStart: 6,
        rows: 20,
        exitRows: [],
        occupied: new Set(['1A', '2F', '6C', '7E', '9A', '11D', '14F', '16C', '18E'])
      },
      e175: {
        label: 'Embraer 175 «Воркута» (78 мест • Эконом 2+2)',
        shortName: 'E175',
        cols: ['A', 'B', '', 'C', 'D'],
        gridClass: 'grid-cols-5',
        ecoRowStart: 1,
        rows: 20,
        rowOverrides: { 1: ['C', 'D'] },
        exitRows: [],
        occupied: new Set(['1C', '2B', '4A', '6D', '8C', '11B', '14A', '17D', '19C'])
      },
      e175_biz: {
        label: 'Embraer 175 «Усинск» (76 мест • Бизнес 1+2 + Эконом 2+2)',
        shortName: 'E175 Бизнес',
        bizRows: 4,
        bizCols: ['A', '', 'C', 'D'],
        bizGridClass: 'grid-cols-4',
        cols: ['A', 'B', '', 'C', 'D'],
        gridClass: 'grid-cols-5',
        ecoRowStart: 7,
        rows: 22,
        exitRows: [],
        occupied: new Set(['1C', '2A', '7B', '9D', '12A', '15C', '18B', '20D'])
      },
      e145: {
        label: 'Embraer 145 «Усть-Цильма» RA-02145 (50 мест • 1+2)',
        shortName: 'E145',
        cols: ['A', '', 'B', 'C'],
        gridClass: 'grid-cols-4',
        ecoRowStart: 1,
        rows: 17,
        rowOverrides: { 1: ['B', 'C'] },
        exitRows: [12],
        occupied: new Set(['1B', '3A', '5C', '8B', '11A', '14C', '16B'])
      },
      an24: {
        label: 'Ан-24 «Печора» (48 мест • 2+2)',
        shortName: 'Ан-24',
        cols: ['A', 'B', '', 'C', 'D'],
        gridClass: 'grid-cols-5',
        ecoRowStart: 1,
        rows: 12,
        exitRows: [],
        occupied: new Set(['1B', '2A', '4D', '6C', '8B', '10A', '11D'])
      },
      let410: {
        label: 'L-410 «Сосногорск» RA-67611 (19 мест • 1+2)',
        shortName: 'L-410',
        cols: ['A', '', 'B', 'C'],
        gridClass: 'grid-cols-4',
        ecoRowStart: 1,
        rows: 7,
        rowOverrides: { 7: ['A'] },
        exitRows: [],
        occupied: new Set(['1B', '2A', '4C', '6B'])
      }
    };

    const TARIFFS = {
      light: {
        id: 'light', name: 'Базовый', extra: 0, badge: 'Базовые услуги',
        carryOn: '1 место до 10 кг (55×40×25 см) + личная сумка до 5 кг',
        baggage: 'Не включён (оформляется отдельно от 1 800 ₽)',
        onboard: 'Горячий чай и питьевая вода',
        privileges: 'Возврат и обмен билета с доплатой; стандартный выбор места',
        zone: '2'
      },
      standard: {
        id: 'standard', name: 'Расширенный', extra: 1400, badge: 'Расширенный набор',
        carryOn: '1 место до 10 кг (55×40×25 см) + личная сумка до 5 кг',
        baggage: '1 место до 23 кг (до 203 см по сумме трёх измерений)',
        onboard: 'Горячий чай, питьевая вода и лёгкое питание',
        privileges: 'Возврат и обмен билета без штрафа за 24 ч до вылета; +180 миль',
        zone: '2'
      },
      premium: {
        id: 'premium', name: 'Премиум', extra: 2900, badge: 'Повышенный уровень',
        carryOn: '1 место до 10 кг (55×40×25 см) + рюкзак или личная сумка до 5 кг',
        baggage: '1 место до 23 кг (до 203 см) + 1 комплект лыж или сноуборда',
        onboard: 'Горячее питание, напитки, плед и набор для полёта',
        privileges: 'Возврат и обмен без штрафа; бесплатный выбор мест в первых рядах',
        zone: '1'
      },
      business: {
        id: 'business', name: 'Бизнес', extra: 5500, badge: 'Бизнес-класс',
        carryOn: '1 место до 15 кг (55×40×25 см) + личная сумка до 5 кг',
        baggage: '2 места до 32 кг каждое (до 203 см по сумме трёх измерений)',
        onboard: 'Комплексное питание, напитки, плед и подушка',
        privileges: 'Возврат и обмен без ограничений; VIP-залы, приоритет при регистрации и посадке',
        zone: 'VIP'
      }
    };

    const ROUTE_TEMPLATES = {
      'SCW-VKT': [
        { id: 'LY-011', aircraft: 'an24', reg: 'RA-46511', dep: '08:20', arr: '10:15', dur: '1 ч 55 мин', price: 23890, gate: 'G4', boarding: '07:40' },
        { id: 'LY-012', aircraft: 'let410', reg: 'RA-67611', dep: '17:45', arr: '20:10', dur: '2 ч 25 мин', price: 24990, gate: 'G2', boarding: '17:05' }
      ],
      'SCW-DME': [
        { id: 'LY-013', aircraft: 'ssj100', reg: 'RA-89140', dep: '07:10', arr: '09:05', dur: '1 ч 55 мин', price: 7390, gate: 'G1', boarding: '06:30' },
        { id: 'LY-014', aircraft: 'ssj100_biz', reg: 'RA-89141', dep: '18:30', arr: '20:25', dur: '1 ч 55 мин', price: 8290, gate: 'G5', boarding: '17:50' }
      ],
      'SCW-SVX': [{ id: 'LY-015', aircraft: 'e175', reg: 'RA-02175', dep: '09:40', arr: '13:20', dur: '1 ч 40 мин', price: 6390, gate: 'G3', boarding: '09:00' }],
      'SCW-CEK': [{ id: 'LY-016', aircraft: 'e175_biz', reg: 'RA-02176', dep: '13:15', arr: '17:10', dur: '1 ч 55 мин', price: 7590, gate: 'G2', boarding: '12:35' }],
      'SCW-ARH': [{ id: 'LY-017', aircraft: 'e145', reg: 'RA-02145', dep: '10:30', arr: '12:10', dur: '1 ч 40 мин', price: 5490, gate: 'B1', boarding: '09:50' }],
      'SCW-NNM': [{ id: 'LY-018', aircraft: 'e145', reg: 'RA-02146', dep: '12:00', arr: '13:55', dur: '1 ч 55 мин', price: 5790, gate: 'B3', boarding: '11:20' }],
      'SCW-PKV': [{ id: 'LY-019', aircraft: 'e175', reg: 'RA-02175', dep: '15:10', arr: '17:40', dur: '2 ч 30 мин', price: 8790, gate: 'B2', boarding: '14:30' }],
      'SCW-LED': [{ id: 'LY-021', aircraft: 'ssj100', reg: 'RA-89140', dep: '13:30', arr: '15:20', dur: '1 ч 50 мин', price: 7990, gate: 'G2', boarding: '12:50' }],
      'SCW-UCT': [
        { id: 'LY-025', aircraft: 'an24', reg: 'RA-46512', dep: '09:30', arr: '10:30', dur: '1 ч 00 мин', price: 13590, gate: 'G6', boarding: '08:50' },
        { id: 'LY-026', aircraft: 'let410', reg: 'RA-67612', dep: '16:10', arr: '17:10', dur: '1 ч 00 мин', price: 14390, gate: 'G3', boarding: '15:30' }
      ],
      'SCW-USK': [{ id: 'LY-024', aircraft: 'let410', reg: 'RA-67613', dep: '11:30', arr: '13:20', dur: '1 ч 50 мин', price: 18790, gate: 'G8', boarding: '10:50' }],
      'SCW-PEX': [{ id: 'LY-023', aircraft: 'let410', reg: 'RA-67614', dep: '14:00', arr: '15:35', dur: '1 ч 35 мин', price: 17390, gate: 'G7', boarding: '13:20' }],
      'UCT-LED': [{ id: 'LY-020', aircraft: 'ssj100_biz', reg: 'RA-89141', dep: '11:00', arr: '13:15', dur: '2 ч 15 мин', price: 8690, gate: 'B2', boarding: '10:20' }],
      'SCW-AER': [{ id: 'LY-027', aircraft: 'ssj100', reg: 'RA-89142', dep: '08:10', arr: '11:20', dur: '3 ч 10 мин', price: 12590, gate: 'G2', boarding: '07:30' }],
      'SCW-KRR': [{ id: 'LY-028', aircraft: 'ssj100', reg: 'RA-89143', dep: '15:00', arr: '18:00', dur: '3 ч 00 мин', price: 11890, gate: 'G3', boarding: '14:20' }],
      'SCW-SVO': [{ id: 'LY-029', aircraft: 'ssj100', reg: 'RA-89142', dep: '17:30', arr: '19:10', dur: '1 ч 40 мин', price: 7490, gate: 'G4', boarding: '16:50' }],
      'SCW-KGD': [{ id: 'LY-030', aircraft: 'ssj100', reg: 'RA-89143', dep: '06:30', arr: '08:20', dur: '2 ч 50 мин', price: 11490, gate: 'G5', boarding: '05:50' }],
      'VKT-DME': [{ id: 'LY-031', aircraft: 'ssj100', reg: 'RA-89144', dep: '06:30', arr: '09:20', dur: '2 ч 50 мин', price: 11490, gate: 'G6', boarding: '05:50' }],
      'UCT-DME': [{ id: 'LY-032', aircraft: 'ssj100', reg: 'RA-89144', dep: '15:00', arr: '17:00', dur: '2 ч 00 мин', price: 8590, gate: 'G7', boarding: '14:20' }],
      'SCW-KZN': [{ id: 'LY-033', aircraft: 'e175', reg: 'RA-02177', dep: '08:00', arr: '09:15', dur: '1 ч 15 мин', price: 5890, gate: 'G8', boarding: '07:20' }],
      'SCW-UFA': [{ id: 'LY-034', aircraft: 'e175', reg: 'RA-02177', dep: '13:00', arr: '16:30', dur: '1 ч 30 мин', price: 6590, gate: 'G9', boarding: '12:20' }],
      'SCW-KUF': [{ id: 'LY-035', aircraft: 'e175_biz', reg: 'RA-02176', dep: '07:30', arr: '10:05', dur: '1 ч 35 мин', price: 7790, gate: 'G1', boarding: '06:50' }],
      'SCW-PEE': [{ id: 'LY-036', aircraft: 'e145', reg: 'RA-02147', dep: '07:30', arr: '10:35', dur: '1 ч 05 мин', price: 5090, gate: 'G2', boarding: '06:50' }],
      'SCW-GOJ': [{ id: 'LY-037', aircraft: 'e145', reg: 'RA-02147', dep: '13:30', arr: '14:50', dur: '1 ч 20 мин', price: 6090, gate: 'G3', boarding: '12:50' }],
      'SCW-MMK': [{ id: 'LY-038', aircraft: 'e145', reg: 'RA-02148', dep: '08:30', arr: '10:25', dur: '1 ч 55 мин', price: 7990, gate: 'G4', boarding: '07:50' }],
      'SCW-VGD': [{ id: 'LY-039', aircraft: 'e145', reg: 'RA-02148', dep: '15:00', arr: '16:15', dur: '1 ч 15 мин', price: 5790, gate: 'G5', boarding: '14:20' }],
      'SCW-SLY': [{ id: 'LY-040', aircraft: 'e145', reg: 'RA-02149', dep: '09:30', arr: '13:05', dur: '1 ч 35 мин', price: 7090, gate: 'G6', boarding: '08:50' }],
      'SCW-SGC': [{ id: 'LY-041', aircraft: 'e145', reg: 'RA-02149', dep: '15:00', arr: '18:55', dur: '1 ч 55 мин', price: 8190, gate: 'G7', boarding: '14:20' }],
      'SCW-TJM': [{ id: 'LY-042', aircraft: 'e145', reg: 'RA-02150', dep: '08:00', arr: '11:40', dur: '1 ч 40 мин', price: 7090, gate: 'G8', boarding: '07:20' }],
      'SCW-NUX': [{ id: 'LY-043', aircraft: 'e145', reg: 'RA-02150', dep: '13:30', arr: '17:40', dur: '2 ч 10 мин', price: 8890, gate: 'G9', boarding: '12:50' }],
      'SCW-KVX': [{ id: 'LY-044', aircraft: 'let410', reg: 'RA-67611', dep: '11:00', arr: '12:15', dur: '1 ч 15 мин', price: 4990, gate: 'G1', boarding: '10:20' }]
    };

    // Сеть: аэропорты, из которых/в которые есть рейсы (выбор в поиске ограничен ими)
    const NETWORK_CODES = new Set(Object.keys(ROUTE_TEMPLATES).flatMap((k) => k.split('-')));

    const FLEET_DATA = [
      {
        id: 'ssj100',
        img: 'images/fleet-ssj100-green.webp',
        topImg: 'images/fleet-top/ssj100-green-top.webp',
        model: 'Sukhoi Superjet 100', count: 5, category: 'main',
        names: '«Сыктывкар» (RA-89140), «Ухта» (RA-89141), «Княжпогост» (RA-89142), «Визинга» (RA-89143), «Усть-Кулом» (RA-89144)',
        seats: '98 / 87 мест (Бизнес)', range: '3 048 км', speed: '840 км/ч',
        routes: 'Москва (Домодедово, Шереметьево), С.-Петербург, Сочи, Краснодар, Калининград',
        desc: 'Магистральные самолёты для межрегиональных рейсов за пределы республики.',
        details: 'Современный ближнемагистральный лайнер с просторным салоном, увеличенными багажными полками и низким уровнем шума. Выполняет рейсы в Москву (Домодедово) и Санкт-Петербург.'
      },
      {
        id: 'e175',
        img: 'images/fleet-e175-green.webp',
        topImg: 'images/fleet-top/e175-green-top.webp',
        model: 'Embraer 175', count: 3, category: 'main',
        names: '«Воркута» (RA-02175), «Усинск» (RA-02176), «Сысола» (RA-02177)',
        seats: '78 / 76 мест (Бизнес)', range: '3 700 км', speed: '870 км/ч',
        routes: 'Екатеринбург, Челябинск, Казань, Уфа, Самара, Псков',
        desc: 'Комфортные региональные лайнеры для вылетов за пределы Республики Коми.',
        details: 'Компоновка 2+2 без среднего кресла обеспечивает каждому пассажиру место у окна или у прохода. Оптимален для полётов на Урал и Северо-Запад.'
      },
      {
        id: 'e145',
        img: 'images/fleet-e145-green.webp',
        topImg: 'images/fleet-top/e145-green-top.webp',
        model: 'Embraer 145', count: 6, category: 'main',
        names: '«Усть-Цильма» (RA-02145), «Ижма» (RA-02146), «Кослан» (RA-02147), «Троицко-Печорск» (RA-02148), «Койгородок» (RA-02149), «Объячево» (RA-02150)',
        seats: '50 мест (1+2)', range: '2 873 км', speed: '833 км/ч',
        routes: 'Архангельск, Нарьян-Мар, Мурманск, Пермь, Н. Новгород, Вологда, Салехард, Сургут, Тюмень, Новый Уренгой',
        desc: 'Реактивные региональные самолёты для межрегиональных рейсов средней дальности.',
        details: 'Узкофюзеляжный реактивный самолёт с компоновкой 1+2 (без среднего кресла) и задним расположением двигателей для тихого салона.'
      },
      {
        id: 'an24',
        img: 'images/fleet-an24-green.webp',
        topImg: 'images/fleet-top/an24-green-top.webp',
        model: 'Ан-24', count: 2, category: 'regional',
        names: '«Печора» (RA-46511), «Инта» (RA-46512)',
        seats: '48 мест (2+2)', range: '1 850 км', speed: '460 км/ч',
        routes: 'Сыктывкар ↔ Воркута, Ухта, Усинск',
        desc: 'Проверенные турбовинтовые самолёты для регулярных рейсов внутри республики.',
        details: 'Турбовинтовой самолёт, предназначенный для работы на коротких и заснеженных взлётно-посадочных полосах. Соединяет Сыктывкар с Воркутой, Ухтой и Усинском.'
      },
      {
        id: 'let410',
        img: 'images/fleet-let410-green.webp',
        topImg: 'images/fleet-top/let410-green-top.webp',
        model: 'L-410 (Let 410)', count: 4, category: 'regional',
        names: '«Сосногорск» (RA-67611), «Емва» (RA-67612), «Микунь» (RA-67613), «Вуктыл» (RA-67614)',
        seats: '19 мест (1+2)', range: '1 520 км', speed: '405 км/ч',
        routes: 'Усинск, Печора, Ухта, Киров и короткие ВПП',
        desc: 'Маневренные самолёты для местных воздушных линий Республики Коми.',
        details: 'Компактный двухмоторный самолёт с широкими окнами и компоновкой 1+2, способный садиться на небольшие аэродромы и грунтовые полосы.'
      }
    ];

    // Координаты городов (для расчёта расстояний и цен) и часовой пояс относительно UTC
    const CITY_COORDS = {
      SCW: [61.67, 50.84], UCT: [63.57, 53.68], VKT: [67.50, 64.03], PEX: [65.15, 57.10], USK: [66.00, 57.55],
      DME: [55.41, 37.90], SVO: [55.97, 37.41], VKO: [55.59, 37.26], ZIA: [55.55, 38.15],
      LED: [59.80, 30.27], SVX: [56.74, 60.80], CEK: [55.31, 61.50],
      NNM: [67.65, 53.12], ARH: [64.60, 40.72], PKV: [57.78, 28.40],
      ABA: [53.74, 91.39], ASF: [46.28, 48.01], BAX: [53.36, 83.54], BQS: [50.42, 127.41],
      VVO: [43.40, 132.15], OGZ: [43.20, 44.61], VOG: [48.78, 44.35], VGD: [59.28, 39.95],
      GRV: [43.30, 45.70], IJK: [56.83, 53.46], IKT: [52.27, 104.39], IWA: [56.94, 40.94],
      KZN: [55.61, 49.28], KGD: [54.89, 20.59], KEJ: [55.27, 86.11], KVX: [58.50, 49.35],
      KMW: [57.80, 41.02], KRR: [45.03, 39.15], KJA: [56.17, 92.49], MQF: [53.39, 58.76],
      MCX: [42.82, 47.65], MRV: [44.23, 43.08], MMK: [68.78, 32.75],
      NBC: [55.56, 52.09], NJC: [60.95, 76.48], GOJ: [56.23, 43.78], NOZ: [53.81, 86.88],
      OVB: [55.01, 82.65], NSK: [69.31, 87.33], NUX: [66.07, 76.52], OMS: [54.97, 73.31],
      REN: [51.80, 55.46], OSW: [51.07, 58.60], PEE: [57.91, 56.02], PES: [61.89, 34.15],
      PKC: [53.17, 158.45], PEZ: [53.11, 45.02], KUF: [53.50, 50.15], SKX: [54.13, 45.20],
      GSV: [51.71, 46.17], AER: [43.45, 39.96], STW: [45.11, 42.11], SGC: [61.34, 73.40],
      SLY: [66.59, 66.61], TOF: [56.38, 85.21], TJM: [57.19, 65.32], UUD: [51.81, 107.44],
      ULV: [54.27, 48.23], UFA: [54.56, 55.87], KHV: [48.53, 135.19], HMA: [61.03, 69.09],
      CSY: [56.09, 47.35], HTA: [52.03, 113.31], ESL: [46.37, 44.33], UUS: [46.89, 142.72],
      YKS: [62.09, 129.77], IAR: [57.56, 40.16], CEE: [59.27, 38.01], NAL: [43.51, 43.64],
      IGT: [43.32, 45.01], GDX: [59.91, 150.72], KYZ: [51.67, 94.40]
    };
    const CITY_TZ = {
      SCW: 3, UCT: 3, VKT: 3, PEX: 3, USK: 3, DME: 3, SVO: 3, VKO: 3, ZIA: 3, LED: 3,
      SVX: 5, CEK: 5, NNM: 3, ARH: 3, PKV: 3, ABA: 7, ASF: 4, BAX: 7, BQS: 9, VVO: 10,
      OGZ: 3, VOG: 4, VGD: 3, GRV: 3, IJK: 4, IKT: 8, IWA: 3, KZN: 3, KGD: 2, KEJ: 7,
      KVX: 3, KMW: 3, KRR: 3, KJA: 7, MQF: 5, MCX: 3, MRV: 3, MMK: 3, NBC: 4, NJC: 5,
      GOJ: 3, NOZ: 7, OVB: 7, NSK: 7, NUX: 5, OMS: 6, REN: 5, OSW: 5, PEE: 5, PES: 3,
      PKC: 12, PEZ: 3, KUF: 4, SKX: 3, GSV: 4, AER: 3, STW: 3, SGC: 5, SLY: 5, TOF: 7,
      TJM: 5, UUD: 8, ULV: 4, UFA: 5, KHV: 10, HMA: 5, CSY: 3, HTA: 9, ESL: 3, UUS: 11,
      YKS: 9, IAR: 3, CEE: 3, NAL: 3, IGT: 3, GDX: 11, KYZ: 7
    };

    // Модель базового тарифа (в одну сторону). Ориентиры — цены на рынке РФ, декабрь 2026:
    // Сыктывкар–Москва ≈ 7 100–7 400 ₽ в среднем, Санкт-Петербург–Сыктывкар ≈ 8 000 ₽,
    // Сыктывкар–Ухта от ≈ 16 800 ₽, Сыктывкар–Воркута от ≈ 28 800 ₽ (внутри Коми цена за км заметно выше).
    const FARE_MODEL = {
      localAirports: ['SCW', 'UCT', 'VKT', 'PEX', 'USK'],
      local: { base: 9500, perKm: 16 },
      trunk: { base: 2800, perKm: 4.6 },
      eveningMarkup: 750,
      jetKmh: 780, propKmh: 420, groundMin: 25
    };

    // Борта по типам (для табло): регистрация и имя. Ключ — тип салона из AIRCRAFT_CABINS.
    const AIRCRAFT_TYPE_NAME = {
      ssj100: 'Sukhoi Superjet 100', ssj100_biz: 'Sukhoi Superjet 100', e175: 'Embraer 175', e175_biz: 'Embraer 175',
      e145: 'Embraer 145', an24: 'Ан-24', let410: 'L-410'
    };
    const AIRCRAFT_TAILS = {
      ssj100: [{ reg: 'RA-89140', name: 'Сыктывкар' }, { reg: 'RA-89142', name: 'Княжпогост' }, { reg: 'RA-89143', name: 'Визинга' }, { reg: 'RA-89144', name: 'Усть-Кулом' }],
      ssj100_biz: [{ reg: 'RA-89141', name: 'Ухта' }],
      e175: [{ reg: 'RA-02175', name: 'Воркута' }, { reg: 'RA-02177', name: 'Сысола' }],
      e175_biz: [{ reg: 'RA-02176', name: 'Усинск' }],
      e145: [{ reg: 'RA-02145', name: 'Усть-Цильма' }, { reg: 'RA-02146', name: 'Ижма' }, { reg: 'RA-02147', name: 'Кослан' }, { reg: 'RA-02148', name: 'Троицко-Печорск' }, { reg: 'RA-02149', name: 'Койгородок' }, { reg: 'RA-02150', name: 'Объячево' }],
      an24: [{ reg: 'RA-46511', name: 'Печора' }, { reg: 'RA-46512', name: 'Инта' }],
      let410: [{ reg: 'RA-67611', name: 'Сосногорск' }, { reg: 'RA-67612', name: 'Емва' }, { reg: 'RA-67613', name: 'Микунь' }, { reg: 'RA-67614', name: 'Вуктыл' }]
    };

    // Причины задержек на табло: обычная смена и «плохая погода» (туман, метель)
    const BOARD_REASONS = {
      normal: [
        'Противообледенительная обработка воздушного судна',
        'Очистка перрона и взлётно-посадочной полосы от снега',
        'Дополнительная подготовка воздушного судна к вылету'
      ],
      bad: [
        'Туман: видимость на аэродроме ниже минимума',
        'Метель и ограниченная видимость на аэродроме',
        'Обледенение: повторная противообледенительная обработка',
        'Метеоусловия на аэродроме назначения'
      ]
    };
