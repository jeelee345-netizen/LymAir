(function () {
  'use strict';

  const translations = {
    en: {},
    kv: {}
  };

  const en = translations.en;
  const kv = translations.kv;

  Object.assign(en, {
    'Региональные авиалинии • Коми': 'Regional airline • Komi',
    'Купить билет': 'Book a flight',
    'Онлайн-табло': 'Flight information',
    'Онлайн-регистрация': 'Online check-in',
    'Тарифы': 'Fares',
    'Новости': 'News',
    'Наш флот': 'Our fleet',
    'О компании': 'About us',
    'Поддержка': 'Support',
    'Кабинет': 'Account',
    'Меню': 'Menu',
    'Республика Коми • Базовый аэропорт Сыктывкар (SCW)': 'Komi Republic • Home airport Syktyvkar (SCW)',
    'Авиаперелёты по Республике Коми': 'Air travel across the Komi Republic',
    'Соединяем города Республики Коми с крупнейшими городами России. Комфортные перелёты по Северу и за его пределы.':
      'Connecting cities of the Komi Republic with major Russian cities. Reliable air travel within and beyond the north.',
    'В одну сторону': 'One way',
    'В обе стороны': 'Round trip',
    'Дата вылета': 'Departure date',
    'Дата возвращения': 'Return date',
    'Откуда': 'From',
    'Куда': 'To',
    'Взрослые': 'Adults',
    'Дети': 'Children',
    'Найти рейсы': 'Search flights',
    'Популярные направления': 'Popular destinations',
    'Москва': 'Moscow',
    'Санкт-Петербург': 'Saint Petersburg',
    'Екатеринбург': 'Yekaterinburg',
    'Архангельск': 'Arkhangelsk',
    'Воркута': 'Vorkuta',
    'Ухта': 'Ukhta',
    'Усинск': 'Usinsk',
    'Печора': 'Pechora',
    'ДОСТУПНЫЕ РЕЙСЫ': 'AVAILABLE FLIGHTS',
    'Онлайн-табло': 'Flight information',
    'Вылет': 'Departures',
    'Прилёт': 'Arrivals',
    'Сегодня': 'Today',
    'Вчера': 'Yesterday',
    'Завтра': 'Tomorrow',
    'Аэропорт': 'Airport',
    'Все аэропорты': 'All airports',
    'Скрыть совершённые рейсы': 'Hide completed flights',
    'Обновить': 'Refresh',
    '№ рейса или город': 'Flight number or city',
    'ТАРИФЫ ПЕРЕЛЁТА': 'FARES',
    'Единые стандарты провоза багажа и ручной клади. Возврат и обмен билета доступен на всех тарифах.':
      'Standard baggage and carry-on rules apply. Ticket refund and exchange are available for all fares.',
    'Базовый': 'Basic',
    'Расширенный': 'Extended',
    'Премиум': 'Premium',
    'Бизнес': 'Business',
    'Базовые услуги': 'Basic services',
    'Расширенный набор': 'Extended package',
    'Повышенный уровень': 'Enhanced level',
    'Бизнес-класс': 'Business class',
    'Выбрать рейс': 'Select flight',
    'Выбрать места и оформить': 'Select seats and continue',
    'Оформить билет': 'Purchase ticket',
    'Результаты поиска': 'Search results',
    'ОНЛАЙН-РЕГИСТРАЦИЯ': 'ONLINE CHECK-IN',
    'Открывается за 24 часа': 'Available 24 hours before departure',
    'Зарегистрируйтесь на рейс заранее, выберите удобное место в салоне и получите электронный посадочный талон с QR-кодом.':
      'Check in in advance, select a seat and receive an electronic boarding pass with a QR code.',
    'Код брони (PNR)': 'Booking code (PNR)',
    'Фамилия пассажира': 'Passenger surname',
    'Найти и зарегистрироваться': 'Find and check in',
    'НОВОСТИ ФЛОТА · LYMAIR': 'FLEET NEWS · LYMAIR',
    'Размещение подтверждено': 'Order confirmed',
    'LymAir разместила заказ на Ту-204': 'LymAir has ordered a Tu-204',
    'Авиакомпания объявляет о размещении заказа на один самолёт Ту-204.':
      'The airline announces an order for one Tu-204 aircraft.',
    'Познакомиться с флотом': 'Explore the fleet',
    'НАШ ФЛОТ': 'OUR FLEET',
    '20 воздушных судов в единой ливрее, названных в честь городов Республики Коми':
      '20 aircraft in a unified livery, named after cities of the Komi Republic',
    'Все (20)': 'All (20)',
    'По Коми (6)': 'Komi (6)',
    'За пределы (14)': 'International (14)',
    'Флот в кадре': 'The fleet in pictures',
    'Предыдущее фото': 'Previous photo',
    'Следующее фото': 'Next photo',
    'Embraer 145 «Усть-Цильма»': 'Embraer 145 “Ust-Tsilma”',
    'Ан-24 «Печора»': 'An-24 “Pechora”',
    'L-410 «Сосногорск»': 'L-410 “Sosnogorsk”',
    'Embraer 175 «Воркута»': 'Embraer 175 “Vorkuta”',
    'Embraer 145 «Усть-Цильма» в полёте': 'Embraer 145 “Ust-Tsilma” in flight',
    'Ан-24 «Печора» в полёте': 'An-24 “Pechora” in flight',
    'L-410 «Сосногорск» на взлётно-посадочной полосе': 'L-410 “Sosnogorsk” on the runway',
    'Embraer 175 «Воркута» в полёте': 'Embraer 175 “Vorkuta” in flight',
    'ПРОГРАММА ЛОЯЛЬНОСТИ': 'LOYALTY PROGRAMME',
    'Знакомьтесь с демонстрационной программой баллов и вариантами карт участника.': 'Explore the demonstration points programme and membership card designs.',
    'Открыть личный кабинет': 'Open your account',
    'Демонстрационная версия: баланс условный. У гостей он сбрасывается после перезагрузки, в демо-кабинете хранится только на этом устройстве. Реальные баллы, оплата и выпуск карт не подключены.': 'Demonstration only: the balance is illustrative. For guests it resets on reload; demo account balances are stored only on this device. Real points, payments and card issuance are not available.',
    'Начисление': 'Earning points',
    'В демоверсии после оформления билета начисляется 180 баллов.': 'In the demo, 180 points are credited after a ticket is issued.',
    'Использование': 'Using points',
    'При выборе баллов скидка ограничена стоимостью заказа: 1 балл = 1 ₽.': 'When using points, the discount is limited to the order total: 1 point = 1 ruble.',
    'Ваш баланс': 'Your balance',
    'При доступном входе демонстрационный баланс отображается в личном кабинете.': 'When account access is available, the demonstration balance appears in your account.',
    'Варианты карт': 'Card designs',
    'Условия утверждены. Начисление по уровням и привилегии пока не подключены.': 'The terms have been approved. Tier-based points and benefits are not yet available.',
    'После регистрации': 'Upon registration',
    '5 перелётов за календарный год': '5 flights per calendar year',
    '15 перелётов за календарный год': '15 flights per calendar year',
    '180 баллов за перелёт': '180 points per flight',
    '225 баллов за перелёт': '225 points per flight',
    '270 баллов за перелёт': '270 points per flight',
    'Бесплатный выбор стандартного места': 'Free standard seat selection',
    'Бесплатный выбор места': 'Free seat selection',
    'Приоритетная регистрация при её наличии': 'Priority check-in where available',
    'Приоритетная регистрация и посадка при их наличии': 'Priority check-in and boarding where available',
    'Дополнительное место багажа до 23 кг': 'One extra checked bag up to 23 kg',
    'Учитываются оплаченные и выполненные сегменты LymAir. Статус действует до конца года получения и весь следующий год; для продления необходимо снова выполнить условие за календарный год.': 'Paid and completed LymAir flight segments count towards status. Status lasts through the year earned and the following year; to renew, the requirement must be met again within a calendar year.',
    'Обратная сторона карты': 'Card reverse',
    'Цифровая карта — концепция': 'Digital card concept',
    'Это макеты: номера, QR-коды, адрес сайта и надпись о круглосуточной поддержке приведены для примера. Добавление в Wallet и сканирование карт не подключены.': 'These are mockups: the numbers, QR codes, website address and 24-hour support claim are examples. Adding cards to Wallet and scanning them are not available.',
    'Макет карты LymAir Club Classic': 'LymAir Club Classic card mockup',
    'Макет карты LymAir Club Silver': 'LymAir Club Silver card mockup',
    'Макет карты LymAir Club Emerald Platinum': 'LymAir Club Emerald Platinum card mockup',
    'Макет обратной стороны карты LymAir Club': 'LymAir Club card reverse mockup',
    'Концепция цифровой карты LymAir Club на телефоне': 'LymAir Club digital card concept on a phone',
    'О программе LymAir Club': 'About LymAir Club',
    'НА БОРТУ LYMAIR': 'ON BOARD LYMAIR',
    'Комфорт начинается в салоне': 'Comfort begins on board',
    'Пространство для спокойного путешествия — от посадки до прибытия.': 'A welcoming space for your journey, from boarding to arrival.',
    'С ЗАБОТОЙ О ПАССАЖИРАХ': 'DESIGNED FOR PASSENGERS',
    'Устраивайтесь поудобнее': 'Make yourself comfortable',
    'Кресла, освещение и место для ручной клади создают комфортную обстановку на борту.': 'Seats, lighting and space for hand luggage create a comfortable onboard atmosphere.',
    'Кресла с подлокотниками': 'Seats with armrests',
    'Багажные полки в салоне': 'Overhead luggage compartments',
    'Выбор места при бронировании': 'Choose your seat when booking',
    'Изображения иллюстративны. Интерьер и компоновка зависят от типа самолёта.': 'Images are illustrative. Interiors and seating layouts vary by aircraft type.',
    'ВИД ИЗ ИЛЛЮМИНАТОРА': 'A VIEW FROM THE WINDOW',
    'Над облаками': 'Above the clouds',
    'Крыло, двигатель и простор за окном — особенный взгляд на путешествие.': 'The wing, engine and sky beyond the window offer a special view of the journey.',
    'Иллюстрация карточки безопасности': 'Safety card illustration',
    'Демонстрационное изображение не проверено и не является инструкцией для полёта. На борту следуйте указаниям экипажа и официальной инструкции конкретного самолёта.': 'This demonstration image has not been verified and is not an in-flight safety instruction. Follow the crew’s directions and the official safety card for your aircraft.',
    'Показать иллюстрацию': 'Show illustration',
    'Открыть иллюстрацию карточки безопасности в полном размере': 'Open the safety card illustration at full size',
    'О КОМПАНИИ LYMAIR': 'ABOUT LYMAIR',
    'БАЗОВЫЙ АЭРОПОРТ · SCW': 'HOME AIRPORT · SCW',
    'НАШ ФЛОТ · SCW': 'OUR FLEET · SCW',
    'SSJ-100 «Сыктывкар»': 'SSJ-100 “Syktyvkar”',
    'Самолёт LymAir в аэропорту Сыктывкар.': 'A LymAir aircraft at Syktyvkar Airport.',
    'Самолёт LymAir в полёте.': 'A LymAir aircraft in flight.',
    'Самолёт LymAir на взлётно-посадочной полосе.': 'A LymAir aircraft on the runway.',
    'Самолёт SSJ-100 «Сыктывкар» в аэропорту Сыктывкар': 'The SSJ-100 “Syktyvkar” at Syktyvkar Airport',
    'Сыктывкар — наша база': 'Syktyvkar is our home base',
    'Аэропорт Сыктывкар — отправная точка маршрутов LymAir по Республике Коми и за её пределы.': 'Syktyvkar Airport is the starting point for LymAir routes across the Komi Republic and beyond.',
    'LymAir — проект региональной авиакомпании с базой в Сыктывкаре. На сайте доступны поиск рейсов по Республике Коми и другим городам России, онлайн-табло, регистрация и сведения о флоте.': 'LymAir is a regional airline project based in Syktyvkar. The website offers flight search across the Komi Republic and other Russian cities, flight information, check-in and fleet details.',
    'Маршрутная сеть': 'Route network',
    'В расписании проекта представлены рейсы по Коми и направления в другие регионы России.': 'The project timetable includes flights within Komi and routes to other regions of Russia.',
    'Посмотреть рейсы': 'Find flights',
    'Самолёты': 'Aircraft',
    'Во флоте проекта представлены SSJ-100, Embraer 175 и 145, Ан-24 и L-410.': 'The project fleet includes the SSJ-100, Embraer 175 and 145, An-24 and L-410.',
    'Подробнее о флоте': 'Explore the fleet',
    'LymAir — вымышленный проект: реальные перевозки и оплата билетов не осуществляются.': 'LymAir is a fictional project: real flights and ticket payments are not available.',
    'Бортов во флоте': 'Aircraft in the fleet',
    'Типов самолётов': 'Aircraft types',
    'Базовый аэропорт': 'Home airport',
    'Год основания': 'Founded',
    'Базовый аэропорт: Сыктывкар (SCW)': 'Home airport: Syktyvkar (SCW)',
    'СЕРВИС НА БОРТУ': 'IN-FLIGHT SERVICE',
    'Напитки на борту': 'Onboard drinks',
    'Чай и питьевая вода включены в базовый тариф; в других тарифах также предусмотрено питание.': 'Tea and drinking water are included in the basic fare; other fares also include meals.',
    'Горячий чай и вода предоставляются пассажирам на каждом рейсе.': 'Hot tea and drinking water are provided to passengers on every flight.',
    'Комфорт в полёте': 'Comfort onboard',
    'Пледы предусмотрены в тарифах «Премиум» и «Бизнес»; интерьер зависит от типа самолёта. Для пассажиров с детьми предусмотрен отдельный порядок обслуживания.': 'Blankets are included in the Premium and Business fares; the cabin varies by aircraft type. A dedicated service procedure is available for passengers travelling with children.',
    'О салоне': 'Explore the cabin',
    'Ручная кладь и багаж': 'Hand and checked baggage',
    'Размер ручной клади — до 55 × 40 × 25 см; норма багажа зависит от тарифа.': 'Hand luggage can measure up to 55 × 40 × 25 cm; the baggage allowance depends on the fare.',
    'Условия тарифов': 'Fare conditions',
    'Пледы в салоне и отдельный порядок обслуживания для пассажиров с детьми.': 'Blankets and dedicated assistance are available for passengers travelling with children.',
    'Электронные услуги': 'Electronic services',
    'Онлайн-регистрация и демонстрационная программа бонусных баллов.': 'Online check-in and a demonstration points programme.',
    'Поиск рейсов': 'Flight search',
    'Вернуться на главную': 'Back to home',
    'На главную': 'Home',
    'Мы на связи': 'Contact us',
    'Поддержка LymAir': 'LymAir support',
    'Официальные каналы готовятся к запуску': 'Official channels are being prepared',
    'Каналы в России': 'Channels in Russia',
    'Международные каналы': 'International channels',
    'Скоро': 'Coming soon'
  });

  Object.assign(kv, {
    'Региональные авиалинии • Коми': 'Региональнӧй авиакомпания • Коми',
    'Купить билет': 'Билет ньӧбны',
    'Онлайн-табло': 'Онлайн-табло',
    'Онлайн-регистрация': 'Онлайн-регистрируйтны',
    'Тарифы': 'Тарифъяс',
    'Новости': 'Новости',
    'Наш флот': 'Миян флот',
    'О компании': 'Компания йылысь',
    'Поддержка': 'Отсӧг',
    'Кабинет': 'Кабинет',
    'Меню': 'Меню',
    'Республика Коми • Базовый аэропорт Сыктывкар (SCW)': 'Коми Республика • Сыктывкар аэродром (SCW)',
    'Авиаперелёты по Республике Коми': 'Коми Республиса ордӧн авиалётъяс',
    'Соединяем города Республики Коми с крупнейшими городами России. Комфортные перелёты по Северу и за его пределы.':
      'Йитам Коми Республиса каръяс Россиысь ыджыд каръяскӧд. Удобнӧй авиалётъяс ӧдвавысь да сайӧ.',
    'В одну сторону': 'Ӧтпырся',
    'В обе стороны': 'Мӧдӧдчӧм да бергӧдчӧм',
    'Дата возвращения': 'Бергӧдчӧм лун',
    'Откуда': 'Кытысь',
    'Куда': 'Кытчӧ',
    'Взрослые': 'Ыджыд йӧз',
    'Дети': 'Челядь',
    'Найти рейсы': 'Рейсъяс корсьны',
    'Популярные направления': 'Важнаӧй направлениемъяс',
    'Москва': 'Москва',
    'Санкт-Петербург': 'Санкт-Петербург',
    'Екатеринбург': 'Екатеринбург',
    'Архангельск': 'Архангельск',
    'Воркута': 'Воркута',
    'Ухта': 'Ухта',
    'Усинск': 'Усинск',
    'Печора': 'Печора',
    'ДОСТУПНЫЕ РЕЙСЫ': 'СУТШКАСЬ РЕЙСЪЯС',
    'Вылет': 'Лёт',
    'Прилёт': 'Сюрем',
    'Сегодня': 'Талун',
    'Вчера': 'Тӧрыт',
    'Завтра': 'Аски',
    'Аэропорт': 'Аэропорт',
    'Все аэропорты': 'Став аэропортъяс',
    'Скрыть совершённые рейсы': 'Пӧртӧм рейсъяс дзебны',
    'Обновить': 'Вылӧдны',
    '№ рейса или город': 'Рейс номер или кар',
    'ТАРИФЫ ПЕРЕЛЁТА': 'ЛЁТ ТАРИФЪЯС',
    'Единые стандарты провоза багажа и ручной клади. Возврат и обмен билета доступен на всех тарифах.':
      'Багаж да ручнӧй кладь провоз стандартъяс. Билет бӧр вайӧм да вежӧм став тарифъясын.',
    'Базовый': 'Базовый',
    'Расширенный': 'Пасьтала',
    'Премиум': 'Премиум',
    'Бизнес': 'Бизнес',
    'Базовые услуги': 'Базовый услугаяс',
    'Расширенный набор': 'Пасьтала набор',
    'Повышенный уровень': 'Ыджыд уровень',
    'Бизнес-класс': 'Бизнес-класс',
    'Выбрать рейс': 'Рейс бӧрйыны',
    'Выбрать места и оформить': 'Важӧн бӧрйыны да оформитны',
    'Оформить билет': 'Билет оформитны',
    'ОНЛАЙН-РЕГИСТРАЦИЯ': 'ОНЛАЙН-РЕГИСТРАЦИЯ',
    'Открывается за 24 часа': 'Лётсянь 24 часӧдз пондылӧ',
    'Зарегистрируйтесь на рейс заранее, выберите удобное место в салоне и получите электронный посадочный талон с QR-кодом.':
      'Рейс вылын водзын регистрируйся, салонын удобнӧй важӧн бӧрйы да QR-кодӧн электроннӧй посадочнӧй талон босьт.',
    'Код брони (PNR)': 'Бронь код (PNR)',
    'Фамилия пассажира': 'Пассажир фамилия',
    'Найти и зарегистрироваться': 'Корсьны да регистрируйтчыны',
    'НОВОСТИ ФЛОТА · LYMAIR': 'ФЛОТ НОВОСТЬЯС · LYMAIR',
    'Размещение подтверждено': 'Заказын эскӧдӧма',
    'LymAir разместила заказ на Ту-204': 'LymAir Ту-204 заказ ӧшъя',
    'Познакомиться с флотом': 'Флот видзӧдны',
    'НАШ ФЛОТ': 'МИЯН ФЛОТ',
    'О КОМПАНИИ LYMAIR': 'LYMAIR КОМПАНИЯ ЙЫЛЫСЬ',
    'Базовый аэропорт: Сыктывкар (SCW)': 'Базовый аэропорт: Сыктывкар (SCW)',
    'СЕРВИС НА БОРТУ': 'САМОЛЁТЫН СЕРВИС',
    'Напитки на борту': 'Самолётын юантор',
    'Комфорт в полёте': 'Лётын удобно',
    'Электронные услуги': 'Электроннӧй услугаяс',
    'Поиск рейсов': 'Рейсъяс корсьӧм',
    'Вернуться на главную': 'Медшӧр лист бокӧ',
    'На главную': 'Медшӧр лист бокӧ',
    'Мы на связи': 'Ми йитӧдӧн',
    'Поддержка LymAir': 'LymAir отсӧг',
    'Каналы в России': 'Россиысь каналъяс',
    'Международные каналы': 'Интернациональнӧй каналъяс',
    'Скоро': 'Сӧнӧ',
    'Готово': 'Дась',
    'Войти': 'Пырны',
    'Дата вылета': 'Лэбан кадпас',
    'ВЫБЕРИТЕ АЭРОПОРТ': 'БӦРЙӦЙ АЭРОПОРТ',
    'Поиск по названию города, аэропорта или IATA': 'Кар, аэропорт либӧ IATA ним серти корсьӧм',
    'Выбрать рейс и место': 'Бӧрйыны рейс да места',
    'Все рейсы': 'Став рейсыс',
    'По расписанию': 'Расписание серти',
    'В табло указано местное время отправления и прибытия': 'Таблоын индӧма меставывса мунан да воан кад',
    'Ручная кладь:': 'Ки помысь кӧлуй:',
    'Багаж:': 'Багаж:',
    'На борту:': 'Борт вылын:',
    'Условия:': 'Условиеяс:',
    'Подтвердить регистрацию': 'Эскӧдны пасйысьӧм',
    'КОЛИЧЕСТВО': 'ЛЫД',
    'ТИП ВОЗДУШНОГО СУДНА': 'СЫНӦД СУДНОЛӦН СИКАС',
    'Салон': 'Салон',
    'Дальность': 'Ылна',
    'Скорость': 'Ӧд',
    'Описание и схема мест ▼': 'Местаяс опишитӧм да схема ▼',
    'Найти рейс': 'Корсьны рейс',
    'ПРОГРАММА ЛОЯЛЬНОСТИ': 'ЛОЯЛЬНОСЬТ УДЖТАС',
    'Открыть личный кабинет': 'Восьтыны личнӧй кабинет',
    'Начисление': 'Арталӧм',
    'Использование': 'Вӧдитчӧм',
    'Ваш баланс': 'Тіян баланс',
    'Варианты карт': 'Картаяслӧн вариантъяс',
    'После регистрации': 'Пасйӧдчӧм бӧрын',
    'Обратная сторона карты': 'Карталӧн мӧдар бок',
    'Цифровая карта — концепция': 'Цифрӧвӧй карта — концепция',
    'НА БОРТУ LYMAIR': 'LYMAIR БОРТ ВЫЛЫН',
    'Комфорт начинается в салоне': 'Лӧсьыдлун заводитчӧ салонын',
    'С ЗАБОТОЙ О ПАССАЖИРАХ': 'ВЕТЛЫСЬ-МУНЫСЬЯС ВӦСНА ТӦЖДЫСЬӦМӦН',
    'Устраивайтесь поудобнее': 'Лӧсьыдджыка инасьӧй',
    'Кресла с подлокотниками': 'Кипыдӧса креслӧяс',
    'Багажные полки в салоне': 'Салонын багаж джаджъяс',
    'Выбор места при бронировании': 'Бронируйтігӧн места бӧрйӧм',
    'ВИД ИЗ ИЛЛЮМИНАТОРА': 'ИЛЛЮМИНАТОРЫСЬ ВИДЗӦДӦМ',
    'Над облаками': 'Кымӧръяс весьтын',
    'Иллюстрация карточки безопасности': 'Безопасносьт карточка серпасалӧм',
    'Показать иллюстрацию': 'Петкӧдлыны серпас',
    'БАЗОВЫЙ АЭРОПОРТ · SCW': 'ПОДУВ АЭРОПОРТ · SCW',
    'Сыктывкар — наша база': 'Сыктывкар — миян база',
    'Флот в кадре': 'Кадрын флот',
    'НАШ ФЛОТ · SCW': 'МИЯН ФЛОТ · SCW',
    'Маршрутная сеть': 'Маршрут вез',
    'Посмотреть рейсы': 'Видзӧдлыны рейсъяс',
    'Самолёты': 'Самолётъяс',
    'Подробнее о флоте': 'Флот йылысь паськыдджыка',
    'Бортов во флоте': 'Флотын бортъяс',
    'Типов самолётов': 'Самолёт сикасъяс',
    'Базовый аэропорт': 'Подув аэропорт',
    'Год основания': 'Котыртчан во',
    'О салоне': 'Салон йылысь',
    'Ручная кладь и багаж': 'Кипом кӧлуй да багаж',
    'Условия тарифов': 'Тарифъяслӧн условиеяс',
    'О программе LymAir Club': 'LymAir Club уджтас йылысь'
  });

  const cityTranslations = {
    en: {
      'Сыктывкар': 'Syktyvkar',
      'Ухта': 'Ukhta',
      'Воркута': 'Vorkuta',
      'Печора': 'Pechora',
      'Усинск': 'Usinsk',
      'Москва': 'Moscow',
      'Санкт-Петербург': 'Saint Petersburg',
      'Екатеринбург': 'Yekaterinburg',
      'Челябинск': 'Chelyabinsk',
      'Архангельск': 'Arkhangelsk',
      'Нарьян-Мар': 'Naryan-Mar',
      'Псков': 'Pskov'
    },
    kv: {}
  };

  let savedLanguage = 'ru';
  try {
    savedLanguage = localStorage.getItem('lymair-language') || 'ru';
  } catch (error) {
    savedLanguage = 'ru';
  }

  const state = { language: ['ru', 'en', 'kv'].includes(savedLanguage) ? savedLanguage : 'ru' };
  const originals = new WeakMap();
  const selector = 'button, a, label, span, strong, h1, h2, h3, p, option, div, kbd, img, input, textarea';

  function getDictionary(language) {
    if (language === 'en') return Object.assign({}, cityTranslations.en, translations.en);
    if (language === 'kv') return Object.assign({}, cityTranslations.kv, translations.kv);
    return {};
  }

  function applyToNode(node, dictionary) {
    if (!node || node.nodeType !== Node.ELEMENT_NODE) return;
    let values = originals.get(node);
    if (!values) {
      values = {};
      originals.set(node, values);
    }

    function translateValue(key, value, write) {
      if (!value) return;
      let entry = values[key];
      if (!entry || value !== entry.rendered) {
        entry = values[key] = { original: value, rendered: value };
      }
      const translated = dictionary[entry.original.replace(/\s+/g, ' ').trim()] || entry.original;
      entry.rendered = translated;
      if (value !== translated) write(translated);
    }

    if (node.children.length === 0) {
      translateValue('text', node.textContent, (value) => { node.textContent = value; });
    }
    ['placeholder', 'title', 'aria-label', 'alt'].forEach((attribute) => {
      translateValue(attribute, node.getAttribute(attribute), (value) => node.setAttribute(attribute, value));
    });
  }

  function applyTranslations(root = document) {
    const dictionary = getDictionary(state.language);
    if (root.nodeType === Node.ELEMENT_NODE && root.matches(selector)) applyToNode(root, dictionary);
    root.querySelectorAll(selector).forEach((node) => applyToNode(node, dictionary));
  }

  function createSwitcher() {
    if (document.querySelector('.lym-language-switch')) return;
    const switcher = document.createElement('div');
    switcher.className = 'lym-language-switch';
    switcher.setAttribute('aria-label', 'Выбор языка');
    switcher.innerHTML = [
      ['ru', 'RU'],
      ['en', 'EN'],
      ['kv', 'КОМ']
    ].map(([value, label]) =>
      `<button type="button" data-language="${value}" aria-label="${value === 'ru' ? 'Русский язык' : value === 'en' ? 'English' : 'Коми кыв'}">${label}</button>`
    ).join('');

    const host = document.querySelector('header.sticky > div:first-child > div.flex:last-child');
    if (host) host.prepend(switcher);
    else {
      const supportRow = document.querySelector('.support-header-row');
      if (supportRow) supportRow.appendChild(switcher);
    }

    switcher.querySelectorAll('button').forEach((button) => {
      button.addEventListener('click', () => setLanguage(button.dataset.language));
    });
  }

  function setLanguage(language) {
    if (!['ru', 'en', 'kv'].includes(language)) return;
    state.language = language;
    try {
      localStorage.setItem('lymair-language', language);
    } catch (error) {}
    document.documentElement.lang = language === 'kv' ? 'kv' : language;

    document.querySelectorAll('.lym-language-switch button').forEach((button) => {
      button.classList.toggle('is-active', button.dataset.language === language);
      button.setAttribute('aria-pressed', String(button.dataset.language === language));
    });

    applyTranslations();
  }

  function initialize() {
    createSwitcher();
    document.querySelectorAll('.lym-language-switch button').forEach((button) => {
      const active = button.dataset.language === state.language;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    document.documentElement.lang = state.language;
    if (state.language !== 'ru') applyTranslations();

    const observer = new MutationObserver((mutations) => {
      if (state.language === 'ru') return;
      mutations.forEach((mutation) => {
        if (mutation.target.nodeType === Node.TEXT_NODE) {
          if (mutation.target.parentElement) applyTranslations(mutation.target.parentElement);
        } else {
          applyTranslations(mutation.target);
        }
      });
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize);
  } else {
    initialize();
  }
})();
