// Language switcher for both games (index.html and Survival.html).
// Text is written in English in the code; this file swaps what the player sees.
// Each entry: English -> [Russian, Uzbek]. Matching ignores case and extra spaces.
// Text built from several parts ("Archive / Wind", "Attack 5/9") is split at · / • – and wide spaces
// and each part is looked up, with numbers kept as they are. Unknown text stays in English.
const Lang=(()=>{
const LANGS=[['en','English'],['ru','Русский'],['uz','O‘zbekcha']]
const W={
// ---- menus
'Order of the Twenty Sigils':['Орден Двадцати Печатей','Yigirma Muhr Ordeni'],
'The Twenty Sigils':['Двадцать Печатей','Yigirma Muhr'],
'Twenty Sigils':['Двадцать Печатей','Yigirma Muhr'],
'Magic duels':['Магические дуэли','Sehrli duellar'],
'First to three':['До трёх побед','Uch g‘alabagacha'],
'Knight name':['Имя рыцаря','Ritsar ismi'],
'Enter a name':['Введите имя','Ismni kiriting'],
'Practice vs AI':['Тренировка с ИИ','SI bilan mashq'],
'Create Private Room':['Создать комнату','Xona yaratish'],
'Join Private Room':['Войти в комнату','Xonaga kirish'],
'Survival Mode':['Режим выживания','Omon qolish rejimi'],
'Character Gallery':['Галерея героев','Qahramonlar galereyasi'],
'Spellbook':['Книга заклинаний','Afsunlar kitobi'],
'Open spellbook':['Открыть книгу заклинаний','Afsunlar kitobini ochish'],
'Settings':['Настройки','Sozlamalar'],
'Language':['Язык','Til'],
'Return':['Назад','Orqaga'],
'Close':['Закрыть','Yopish'],
'Leave match':['Покинуть матч','O‘yindan chiqish'],
'Music & effects':['Музыка и эффекты','Musiqa va effektlar'],
'Graphics':['Графика','Grafika'],
'Low':['Низкая','Past'],'Medium':['Средняя','O‘rta'],'High':['Высокая','Yuqori'],'Ultra':['Ультра','Ultra'],
'Controller aim speed':['Скорость прицела (геймпад)','Geympad nishon tezligi'],'Controller':['Геймпад','Geympad'],'Left stick':['Левый стик','Chap stik'],'Right stick':['Правый стик','O‘ng stik'],'Aim':['Прицел','Nishon'],'Descend':['Спуск','Pastga tushish'],'Controller connected':['Геймпад подключён','Geympad ulandi'],'Camera shake':['Тряска камеры','Kamera silkinishi'],
'Sound & motion':['Звук и движение','Ovoz va harakat'],
'Music':['Музыка','Musiqa'],'Effects':['Эффекты','Effektlar'],'Ambience':['Окружение','Muhit'],
'Light flashes':['Вспышки','Chaqnashlar'],'Motion blur':['Размытие','Harakat xiraligi'],
'Sound on':['Звук вкл.','Ovoz yoqiq'],'Sound off':['Звук выкл.','Ovoz o‘chiq'],'Muted':['Без звука','Ovozsiz'],
// ---- controls
'Move':['Движение','Harakat'],'Dash and sprint':['Рывок и бег','Hamla va yugurish'],'Dash':['Рывок','Hamla'],'Sprint':['Бег','Yugurish'],
'Dash ready':['Рывок готов','Hamla tayyor'],'Protected':['Защищён','Himoyada'],'Armor':['Броня','Zirh'],'Charge':['Заряд','Zaryad'],
'Jump':['Прыжок','Sakrash'],'Click':['Клик','Bosish'],'Attack':['Атака','Hujum'],'RMB or E':['ПКМ или E','O‘ng tugma yoki E'],
'Special':['Особый приём','Maxsus usul'],'Awaken':['Пробуждение','Uyg‘onish'],'See your face':['Увидеть лицо','Yuzni ko‘rish'],
'Middle mouse':['Средняя кнопка','O‘rta tugma'],'Look around':['Осмотреться','Atrofga qarash'],
'Caught? Click left fast to break free':['Схватили? Быстро жмите ЛКМ, чтобы вырваться','Ushlandingizmi? Qutulish uchun chap tugmani tez bosing'],
'Spells':['Заклинания','Afsunlar'],'Pause':['Пауза','Pauza'],'Zoom':['Масштаб','Masshtab'],'Wheel':['Колесо','G‘ildirak'],
'School':['Школа','Maktab'],'Next ten':['Следующие десять','Keyingi o‘ntasi'],'knights 1-10':['рыцари 1-10','ritsarlar 1-10'],'knights 11-20':['рыцари 11-20','ritsarlar 11-20'],
'LMB':['ЛКМ','LMB'],'RMB':['ПКМ','RMB'],
'Click fast!':['Жмите быстро!','Tez bosing!'],'Face view':['Вид спереди','Old tomondan'],'V to return':['V — вернуться','V — qaytish'],'wheel to zoom':['колесо — масштаб','g‘ildirak — masshtab'],
// ---- spellbook and gallery
'Field manual':['Полевое руководство','Dala qo‘llanmasi'],
'Every school fights exactly as it does in Survival Mode. Move with WASD and aim with the mouse. Shift dashes and sprints, X walks, Space jumps or rises, C descends. Right click or E casts your special: hold it to steer the cyclone or drag a puppet. For Chronis, right click stops time and E rewinds. Q hastens Time. If a rival catches you, click left as fast as you can to break free. Press V to see your knight\'s face, or hold the middle mouse button to look around.':[
'Каждая школа сражается так же, как в режиме выживания. WASD — движение, мышь — прицел. Shift — рывок и бег, X — шаг, Space — прыжок или подъём, C — спуск. ПКМ или E — особый приём: удерживайте, чтобы вести вихрь или тащить марионетку. У Хрониса ПКМ останавливает время, а E отматывает его назад, Q ускоряет. Если соперник схватил вас, быстро жмите ЛКМ, чтобы вырваться. V показывает лицо рыцаря, средняя кнопка мыши — осмотреться.',
'Har bir maktab omon qolish rejimidagidek jang qiladi. WASD — harakat, sichqoncha — nishon. Shift — hamla va yugurish, X — sekin yurish, Space — sakrash yoki ko‘tarilish, C — pastga tushish. O‘ng tugma yoki E — maxsus usul: bo‘ronni boshqarish yoki qo‘g‘irchoqni sudrash uchun bosib turing. Xronisda o‘ng tugma vaqtni to‘xtatadi, E esa orqaga qaytaradi, Q tezlashtiradi. Raqib ushlab olsa, qutulish uchun chap tugmani tez-tez bosing. V ritsar yuzini ko‘rsatadi, o‘rta tugma bilan atrofga qarang.'],
'Damage fills your sigil. Press R at 100% for a ten-second awakening. Tab shows match info. Esc opens settings.':[
'Урон заполняет вашу печать. На 100% нажмите R для десятисекундного пробуждения. Tab — сведения о матче. Esc — настройки.',
'Zarar muhringizni to‘ldiradi. 100% bo‘lganda o‘n soniyalik uyg‘onish uchun R ni bosing. Tab — o‘yin ma’lumoti. Esc — sozlamalar.'],
'Archive':['Архив','Arxiv'],'Preview a technique':['Показать приём','Usulni ko‘rish'],
'Drag to rotate':['Тяните, чтобы вращать','Aylantirish uchun torting'],'Scroll to zoom':['Колесо — масштаб','G‘ildirak — masshtab'],
'Practice':['Тренировка','Mashq'],
'Defense':['Защита','Himoya'],'Speed':['Скорость','Tezlik'],'Range':['Дальность','Masofa'],'Control':['Контроль','Nazorat'],'Difficulty':['Сложность','Qiyinlik'],
'Click a school to equip it':['Нажмите на школу, чтобы выбрать её','Tanlash uchun maktabni bosing'],
'Left click casts':['ЛКМ — заклинание','Chap tugma — afsun'],'Right click unleashes a special':['ПКМ — особый приём','O‘ng tugma — maxsus usul'],
// ---- practice, survival, rooms
'Offline duel':['Офлайн-дуэль','Oflayn duel'],'Choose your character':['Выберите героя','Qahramoningizni tanlang'],
'Random every round':['Случайный каждый раунд','Har raundda tasodifiy'],'Random every wave':['Случайный каждую волну','Har to‘lqinda tasodifiy'],
'You get a different character each round.':['Каждый раунд — новый герой.','Har raundda boshqa qahramon.'],
'You get a different character each wave.':['Каждую волну — новый герой.','Har to‘lqinda boshqa qahramon.'],
'Easy':['Легко','Oson'],'Normal':['Нормально','Oddiy'],'Hard':['Сложно','Qiyin'],'Expert':['Эксперт','Ekspert'],
'Novice':['Новичок','Yangi'],'Adept':['Адепт','Mohir'],'Elite':['Элита','Elita'],'Master':['Мастер','Ustoz'],
'Start duel':['Начать дуэль','Duelni boshlash'],'Start':['Начать','Boshlash'],
'Endless waves':['Бесконечные волны','Cheksiz to‘lqinlar'],'Survival':['Выживание','Omon qolish'],
'Waves of AI knights grow stronger, with a boss every fifth wave: first the dragon Vharzul. Clearing a wave heals you 300 and lets you choose a power.':[
'Волны рыцарей ИИ становятся сильнее, каждая пятая — с боссом. Первый босс — дракон Вхарзул. За пройденную волну вы восстанавливаете 300 HP и выбираете силу.',
'SI ritsarlari to‘lqinlari kuchayib boradi, har beshinchisida boss bor. Birinchisi — ajdaho Vharzul. To‘lqinni yengsangiz, 300 HP tiklanadi va kuch tanlaysiz.'],
'Classic Survival':['Классическое выживание','Klassik omon qolish'],
'Private room':['Приватная комната','Shaxsiy xona'],'Join duel':['Присоединиться','Duelga qo‘shilish'],'Room code':['Код комнаты','Xona kodi'],'Join':['Войти','Kirish'],
'Starts when everyone in the room is Ready':['Начнётся, когда все в комнате будут готовы','Xonadagi hamma tayyor bo‘lganda boshlanadi'],
'AI level':['Уровень ИИ','SI darajasi'],'Waiting for opponent…':['Ожидание соперника…','Raqib kutilmoqda…'],'Joins at start':['Войдёт при старте','Boshlanganda qo‘shiladi'],
'Unready':['Не готов','Tayyor emas'],'Ready':['Готов','Tayyor'],'Preparing':['Готовится','Tayyorlanmoqda'],'Reconnecting':['Переподключение','Qayta ulanmoqda'],
'Copy invitation':['Скопировать приглашение','Taklifnomani nusxalash'],'Invitation copied':['Приглашение скопировано','Taklifnoma nusxalandi'],
'Switch team':['Сменить команду','Jamoani almashtirish'],'Gold team':['Золотая команда','Oltin jamoa'],'Blue team':['Синяя команда','Ko‘k jamoa'],
'Gold':['Золотые','Oltin'],'Blue':['Синие','Ko‘k'],'Mode':['Режим','Rejim'],'(the host chooses)':['(выбирает хозяин)','(xona egasi tanlaydi)'],
'Taken':['Занят','Band'],'AI':['ИИ','SI'],'Room':['Комната','Xona'],
// ---- matches
'FIGHT':['БОЙ!','JANG!'],'VS':['VS','VS'],'Draw':['Ничья','Durang'],'Sudden death':['Внезапная смерть','To‘satdan o‘lim'],'Round':['Раунд','Raund'],
'Fight the Dragon':['Бой с драконом','Ajdaho bilan jang'],'The Dragon':['Дракон','Ajdaho'],'Dragon':['Дракон','Ajdaho'],'Vharzul':['Вхарзул','Vharzul'],
'Choose a power':['Выберите силу','Kuchni tanlang'],'Common':['Обычная','Oddiy karta'],'Rare':['Редкая','Noyob'],
'Legendary':['Легендарная','Afsonaviy'],'New cards':['Другие карты','Boshqa kartalar'],'Might':['Мощь','Qudrat'],
'+18% damage':['+18% урона','+18% zarar'],'Vigor':['Живучесть','Bardam'],'+200 max health and heal 200':['+200 к максимуму здоровья и лечение на 200','+200 maksimal sog‘liq va 200 ga davolash'],
'Swift Boots':['Быстрые сапоги','Tezkor etik'],'+12% movement speed':['+12% к скорости бега','+12% harakat tezligi'],'Quick Hands':['Ловкие руки','Chaqqon qo‘llar'],
'All cooldowns 15% shorter':['Вся перезарядка на 15% короче','Barcha qayta tiklanish 15% qisqaroq'],'Clear Mind':['Ясный ум','Tiniq aql'],'Mana returns 60% faster':['Мана возвращается на 60% быстрее','Mana 60% tezroq tiklanadi'],
'Bright Sigil':['Яркая печать','Yorqin muhr'],'Awakening charges 40% faster':['Пробуждение копится на 40% быстрее','Uyg‘onish 40% tezroq yig‘iladi'],'Soul Harvest':['Жатва душ','Jonlar hosili'],
'Heal 70 for every foe you defeat':['Лечение на 70 за каждого побеждённого врага','Har bir yengilgan dushman uchun 70 ga davolanish'],'Burning Touch':['Жгучее касание','Kuydiruvchi teginish'],'Hits set foes on fire for 3 s':['Удары поджигают врагов на 3 с','Zarbalar dushmanni 3 s yondiradi'],
'Frostbite':['Обморожение','Sovuq tishlashi'],'Hits slow foes for 1 s':['Удары замедляют врагов на 1 с','Zarbalar dushmanni 1 s sekinlatadi'],'Vampire':['Вампир','Vampir'],
'Heal for 8% of the damage you deal':['Лечение на 8% от нанесённого урона','Yetkazgan zararingizning 8% iga davolanish'],'Fire Trail':['Огненный след','Olovli iz'],'Your dash leaves burning ground':['Рывок оставляет горящую землю','Sakrash yonayotgan yer qoldiradi'],
'Light Feet':['Лёгкие ноги','Yengil oyoq'],'Dash comes back twice as fast':['Рывок восстанавливается вдвое быстрее','Sakrash ikki baravar tez tiklanadi'],'Revenge':['Возмездие','Qasos'],
'When you are hit, a shockwave strikes nearby foes':['Когда вас бьют, волна ранит врагов рядом','Sizga zarba tegsa, to‘lqin yaqin dushmanlarni uradi'],'Critical Eye':['Меткий глаз','O‘tkir ko‘z'],'15% chance to deal double damage':['15% шанс нанести двойной урон','15% ehtimol bilan ikki baravar zarar'],
'Giant Slayer':['Убийца гигантов','Devlar kushandasi'],'+30% damage to bosses':['+30% урона по боссам','Bosslarga +30% zarar'],'Twin Strike':['Двойной удар','Qo‘shaloq zarba'],
'30% chance to attack twice':['30% шанс ударить дважды','30% ehtimol bilan ikki marta zarba'],'Storm Crown':['Корона бури','Bo‘ron toji'],'Lightning strikes a foe every 3 s':['Молния бьёт врага каждые 3 с','Har 3 s da chaqmoq dushmanni uradi'],
'Phoenix':['Феникс','Qaqnus'],'Once per wave, survive a deadly blow with 300 HP':['Раз за волну смертельный удар оставляет вам 300 HP','Har to‘lqinda bir marta o‘limdan 300 HP bilan qutulasiz'],'Wave':['Волна','To‘lqin'],'Boss wave':['Волна босса','Boss to‘lqini'],'defeated':['побеждено','yengildi'],'left':['осталось','qoldi'],
'enemies':['врагов','dushman'],'enemy':['враг','dushman'],'Awakened':['Пробуждён','Uyg‘ongan'],'Lance':['Копьё','Nayza'],
'breaking free':['вырывается','qutulmoqda'],'Offline':['Офлайн','Oflayn'],'Online':['Онлайн','Onlayn'],
'Flight':['Полёт','Parvoz'],'Portals':['Порталы','Portallar'],'Fate weave':['Нить судьбы','Taqdir ipi'],'Clones':['Клоны','Klonlar'],'Frozen':['Заморожен','Muzlagan'],'Unbound':['Свободен','Erkin'],
'Paused':['Пауза','Pauza'],'Online match':['Онлайн-матч','Onlayn o‘yin'],'The match keeps going for the other players.':['Для остальных игроков матч продолжается.','Boshqa o‘yinchilar uchun o‘yin davom etmoqda.'],
'Resume':['Продолжить','Davom etish'],'Connecting':['Подключение','Ulanmoqda'],'Finding a rival':['Поиск соперника','Raqib qidirilmoqda'],
'Connecting to server…':['Подключение к серверу…','Serverga ulanmoqda…'],'Elapsed':['Прошло','O‘tdi'],
'Waking the server, this can take a minute':['Сервер просыпается, это может занять минуту','Server uyg‘onmoqda, bu bir daqiqa olishi mumkin'],
'Match complete':['Матч окончен','O‘yin tugadi'],'dealt':['нанесено','berildi'],'received':['получено','olindi'],'hits':['попаданий','zarba'],
'awakenings':['пробуждений','uyg‘onish'],'damage':['урона','zarar'],'Rematch':['Реванш','Revansh'],'Rematch requested':['Реванш запрошен','Revansh so‘raldi'],
'Change character':['Сменить героя','Qahramonni almashtirish'],'Try again':['Ещё раз','Qayta urinish'],
'knights defeated':['рыцарей побеждено','ritsar yengildi'],'waves cleared':['волн пройдено','to‘lqin o‘tildi'],'Next match:':['Следующий матч:','Keyingi o‘yin:'],
'Connection closed':['Соединение закрыто','Aloqa uzildi'],'Reconnected':['Снова на связи','Qayta ulandi'],'Reconnecting…':['Переподключение…','Qayta ulanmoqda…'],
'Online play is not set up':['Онлайн-игра не настроена','Onlayn o‘yin sozlanmagan'],'Portals closed':['Порталы закрыты','Portallar yopildi'],
'Invalid code':['Неверный код','Noto‘g‘ri kod'],'Opponent left':['Соперник вышел','Raqib chiqib ketdi'],'Room full':['Комната заполнена','Xona to‘la'],
'Server is full, try again soon':['Сервер заполнен, попробуйте позже','Server to‘la, keyinroq urinib ko‘ring'],'Session expired':['Сессия истекла','Sessiya tugadi'],
'This room is already playing':['В этой комнате уже идёт игра','Bu xonada o‘yin allaqachon ketmoqda'],
'Your rival already has that character':['Этот герой уже у соперника','Bu qahramon raqibingizda bor'],
// ---- Classic Survival
'THE TWENTY SIGILS':['ДВАДЦАТЬ ПЕЧАТЕЙ','YIGIRMA MUHR'],
'One mage. Twenty schools of magic.':['Один маг. Двадцать школ магии.','Bitta sehrgar. Yigirma sehr maktabi.'],
'Defend the valley through five waves.':['Защитите долину от пяти волн.','Vodiyni besh to‘lqindan himoya qiling.'],
'Enter arena':['На арену','Arenaga kirish'],'Practice grounds':['Тренировочное поле','Mashq maydoni'],'1v1 Arena & Gallery':['Арена 1 на 1 и галерея','1ga 1 arena va galereya'],
'Test enemy fire':['Проверить огонь врагов','Dushman o‘qini sinash'],'Stop fire':['Прекратить огонь','O‘qni to‘xtatish'],'Targets firing':['Мишени стреляют','Nishonlar otmoqda'],'Targets idle':['Мишени молчат','Nishonlar jim'],
'Paused · R to restart during play':['Пауза · R — перезапуск в игре','Pauza · R — o‘yinda qayta boshlash'],'R to restart during play':['R — перезапуск в игре','R — o‘yinda qayta boshlash'],
'R to rebuild':['R — восстановить','R — qayta qurish'],'Final wave':['Последняя волна','So‘nggi to‘lqin'],'The Crown':['Корона','Toj'],
'Shrine defended!':['Святилище защищено!','Ibodatxona himoyalandi!'],'foes defeated.':['врагов побеждено.','dushman yengildi.'],
'Recovering mana':['Мана восстанавливается','Mana tiklanmoqda'],'Move mouse to aim':['Двигайте мышь для прицела','Nishon uchun sichqonchani yuriting'],
'Accelerated':['Ускорение','Tezlashdi'],'Rewound':['Время отмотано','Vaqt qaytarildi'],'Time stopped':['Время остановлено','Vaqt to‘xtadi'],
'Right click again to shatter':['ПКМ ещё раз — разбить','Sindirish uchun yana o‘ng tugma'],'Gates linked':['Врата связаны','Darvozalar bog‘landi'],
'Walk or shoot through':['Проходите или стреляйте сквозь них','Ular orqali yuring yoki oting'],'Hold to steer the cyclone':['Удерживайте, чтобы вести вихрь','Bo‘ronni boshqarish uchun bosib turing'],
'Shots splash back':['Выстрелы отлетают обратно','O‘qlar qaytib sachraydi'],'+35% damage':['+35% урона','+35% zarar'],
'Sweep':['Взмах','Siltash'],'Wind blades':['Клинки ветра','Shamol tig‘lari'],'Hold to charge':['Удерживайте для заряда','Zaryad uchun bosib turing'],'Slice':['Разрез','Kesish'],
'Clock hand':['Стрелка часов','Soat mili'],'Punch combo':['Серия ударов','Mushtlar seriyasi'],'Fire bolt':['Огненный снаряд','Olov o‘qi'],'Tear space':['Разрыв пространства','Fazoni yirtish'],
'Needles':['Иглы','Ignalar'],'Reflect':['Отражение','Aks ettirish'],
'Sweep a broad arc and cut through spells':['Широкий взмах, рассекающий заклинания','Keng siltov, afsunlarni kesib o‘tadi'],
'Cancel incoming spells for 4s':['Гасит летящие заклинания 4 с','Kelayotgan afsunlarni 4 s bekor qiladi'],
'Fan three crescents of wind':['Веер из трёх серпов ветра','Uchta shamol o‘rog‘i yelpig‘ichi'],
'Fly for 6s and hold to steer a cyclone for up to 3s. Space rises, C descends':['Полёт 6 с; удерживайте, чтобы вести вихрь до 3 с. Space — вверх, C — вниз','6 s parvoz; bo‘ronni 3 s gacha boshqarish uchun bosib turing. Space — yuqoriga, C — pastga'],
'Hold to charge, release to fire':['Удерживайте для заряда, отпустите для броска','Zaryad uchun bosib turing, otish uchun qo‘yib yuboring'],
'Absorb blows and amplify the lance for 8s':['Поглощает удары и усиливает копьё на 8 с','Zarbalarni yutadi va nayzani 8 s kuchaytiradi'],
'Slice through foes and cottages':['Рассекает врагов и дома','Dushmanlar va uylarni kesib o‘tadi'],'Cut in eight directions':['Разрез в восьми направлениях','Sakkiz tomonga kesish'],
'A clock hand strikes going out and again as it rewinds':['Стрелка часов бьёт туда и обратно','Soat mili borishda va qaytishda uradi'],
'Stop time for 3s, click again to shatter. E rewinds 4s, Q accelerates you':['Остановка времени на 3 с, нажмите ещё раз, чтобы разбить. E — откат на 4 с, Q — ускорение','Vaqtni 3 s to‘xtatadi, sindirish uchun yana bosing. E — 4 s orqaga, Q — tezlashish'],
'Chain three punches for an eruption':['Три удара подряд вызывают извержение','Ketma-ket uch musht otilish chiqaradi'],'Leap to a foe and ignite the ground':['Прыжок к врагу и горящая земля','Dushmanga sakrab, yerni yondiradi'],
'Fire a ranged lightning bolt':['Дальний разряд молнии','Uzoqqa chaqmoq o‘qi'],'Faster movement and chain strikes for 7s':['Быстрее движение и цепные удары на 7 с','7 s tezroq harakat va zanjirli zarbalar'],
'Tear space open at your aim':['Разрывает пространство в точке прицела','Nishon nuqtasida fazoni yirtadi'],
'Teleport with a shockwave and leave linked portals for 5s':['Телепорт с ударной волной и связанные порталы на 5 с','Zarba to‘lqini bilan teleport va 5 s bog‘langan portallar'],
'Quick needles, every third throw fans out':['Быстрые иглы, каждый третий бросок веером','Tez ignalar, har uchinchisi yelpig‘ich bo‘lib otiladi'],
'Intercept attacks for 8s, hold to drag a foe and release to fling it':['Перехват атак на 8 с; удерживайте, чтобы тащить врага, отпустите, чтобы швырнуть','8 s hujumlarni to‘sadi; dushmanni sudrash uchun bosib turing, otish uchun qo‘yib yuboring'],
'Strike with your doubles and reflect shots':['Удар вместе с двойниками и отражение выстрелов','Egizaklaringiz bilan zarba va o‘qlarni qaytarish'],'Summon two fighting clones':['Призыв двух сражающихся клонов','Ikki jangchi klon chaqirish'],
'Slow orb that drags nearby monsters together':['Медленная сфера стягивает ближних монстров','Sekin shar yaqindagi yirtqichlarni bir joyga tortadi'],
'A gravity well pulls monsters in and pins them for 4s':['Гравитационный колодец затягивает монстров и держит их 4 с','Tortishish quduqi yirtqichlarni 4 s tortib ushlaydi'],
'Thorn whip that lashes everything in front of you':['Терновый кнут бьёт всех перед вами','Tikanli qamchi oldingizdagi hammani uradi'],
'Thorns root monsters at your aim for 2.5s':['Шипы сковывают монстров в точке прицела на 2.5 с','Tikanlar nishondagi yirtqichlarni 2.5 s bog‘laydi'],
'Three quicksilver drops in a fan':['Три ртутные капли веером','Yelpig‘ich shaklida uchta simob tomchisi'],
'Swallows shots for 6s and splashes them back':['Поглощает выстрелы 6 с и выплёскивает обратно','6 s o‘qlarni yutadi va qaytarib sachratadi'],
'Steel lance that pierces every monster in a line':['Стальное копьё пронзает всех монстров на линии','Po‘lat nayza bir chiziqdagi barcha yirtqichlarni teshadi'],
'Armoured rush that runs through monsters':['Бронированный рывок сквозь монстров','Yirtqichlar orasidan zirhli yorib o‘tish'],
'Venom dart that poisons for 4s':['Ядовитый дротик травит 4 с','Zaharli o‘q 4 s zaharlaydi'],
'A toxic cloud that poisons and slows monsters for 5s':['Ядовитое облако травит и замедляет монстров 5 с','Zaharli bulut yirtqichlarni 5 s zaharlaydi va sekinlashtiradi'],
'Sand wave that runs along the ground':['Песчаная волна бежит по земле','Qum to‘lqini yer bo‘ylab yuguradi'],
'Monsters sink, slow down and take damage for 4s':['Монстры вязнут, замедляются и получают урон 4 с','Yirtqichlar botadi, sekinlashadi va 4 s zarar oladi'],
'Five crystal shards in a fan':['Пять кристальных осколков веером','Yelpig‘ich shaklida beshta billur parchasi'],
'Crystals trap every monster near your aim':['Кристаллы запирают всех монстров у прицела','Billurlar nishon yonidagi barcha yirtqichlarni qamaydi'],
'Blood lance that heals you for each hit':['Кровавое копьё лечит за каждое попадание','Har zarbada sizni davolaydigan qon nayzasi'],
'Pay 8 HP for 35% more damage over 8s':['Отдайте 8 HP за +35% урона на 8 с','8 HP evaziga 8 s davomida +35% zarar'],
'Heavy bone spear':['Тяжёлое костяное копьё','Og‘ir suyak nayza'],
'Bone armour that hurts monsters who come close for 8s':['Костяная броня ранит подошедших монстров 8 с','Suyak zirh 8 s yaqinlashgan yirtqichlarga zarar beradi'],
'Star that homes in on the nearest monster':['Звезда сама летит к ближайшему монстру','Eng yaqin yirtqichga o‘zi uchadigan yulduz'],
'Three meteors crash down at your aim':['Три метеора падают в точку прицела','Nishonga uchta meteor tushadi'],
// ---- schools
'Anti-Magic':['Антимагия','Antisehr'],'Wind':['Ветер','Shamol'],'Water':['Вода','Suv'],'Darkness':['Тьма','Zulmat'],'Time':['Время','Vaqt'],
'Flame':['Пламя','Olov'],'Lightning':['Молния','Chaqmoq'],'Spatial':['Пространство','Fazo'],'Thread':['Нить','Ip'],'Mirror':['Зеркало','Ko‘zgu'],
'Gravity':['Гравитация','Tortishish'],'Thorn':['Шипы','Tikan'],'Mercury':['Ртуть','Simob'],'Steel':['Сталь','Po‘lat'],'Poison':['Яд','Zahar'],
'Sand':['Песок','Qum'],'Crystal':['Кристалл','Billur'],'Blood':['Кровь','Qon'],'Bone':['Кость','Suyak'],'Starlight':['Звёздный свет','Yulduz nuri'],
// ---- titles
'Voidbreaker':['Крушитель пустоты','Bo‘shliq buzuvchi'],'Sky Dancer':['Небесная танцовщица','Osmon raqqosasi'],'Tidecaller':['Повелительница приливов','To‘lqin chaqiruvchi'],
'Abyss Walker':['Странник бездны','Tubsizlik sayyohi'],'Timekeeper':['Хранитель времени','Vaqt posboni'],'Inferno Fist':['Кулак инферно','Do‘zax mushti'],
'Storm Runner':['Бегущий в буре','Bo‘ron chopari'],'Dimension Weaver':['Ткачиха измерений','O‘lchamlar to‘quvchisi'],'Fate Weaver':['Ткачиха судьбы','Taqdir to‘quvchisi'],
'Mirror Knight':['Зеркальный рыцарь','Ko‘zgu ritsari'],'Weight Sovereign':['Властелин тяжести','Og‘irlik hukmdori'],'Briar Queen':['Королева терновника','Tikanzor malikasi'],
'Quicksilver Siren':['Ртутная сирена','Simob sirenasi'],'Iron Vanguard':['Железный авангард','Temir avangard'],'Plague Witch':['Чумная ведьма','Vabo jodugari'],
'Dune Reaver':['Разоритель дюн','Barxan bosqinchisi'],'Prism Empress':['Императрица призм','Prizma imperatritsasi'],'Crimson Countess':['Багровая графиня','Qirmizi grafinya'],
'Grave Warden':['Страж могил','Qabrlar qo‘riqchisi'],'Star Herald':['Вестница звёзд','Yulduz darakchisi'],
// ---- bios
'Fearless rebel':['Бесстрашный бунтарь','Qo‘rqmas isyonchi'],'Breaks spells at close range':['Ломает заклинания вблизи','Yaqindan afsunlarni sindiradi'],'short reach':['малая дальность','qisqa masofa'],
'Playful spirit envoy':['Озорная посланница духов','Sho‘x ruhlar elchisi'],'Air control':['Власть над воздухом','Havo ustidan nazorat'],'fragile on landing':['уязвима при приземлении','qo‘nishda zaif'],
'Disciplined noble':['Дисциплинированная аристократка','Intizomli zodagon'],'Layered protection':['Многослойная защита','Ko‘p qatlamli himoya'],'slow charge':['медленный заряд','sekin zaryad'],
'Silent veteran':['Молчаливый ветеран','Jim faxriy'],'Flanking burst':['Внезапный удар с фланга','Qanotdan to‘satdan zarba'],'exposed after stepping':['открыт после шага','qadamdan keyin ochiq'],
'Precise scholar':['Точный учёный','Aniq olim'],'Reverses injuries':['Обращает раны вспять','Jarohatlarni ortga qaytaradi'],'timing dependent':['зависит от тайминга','vaqtga bog‘liq'],
'Competitive brawler':['Азартный боец','Jo‘shqin mushtlashuvchi'],'Relentless combos':['Непрерывные комбо','To‘xtovsiz kombolar'],'needs pursuit':['нужно преследовать','ta’qib qilish kerak'],
'Restless duelist':['Неугомонный дуэлянт','Tinimsiz duelchi'],'Rapid strikes':['Быстрые удары','Tez zarbalar'],'low guard':['слабая защита','zaif himoya'],
'Cunning strategist':['Хитрая стратег','Ayyor strateg'],'Gate ambushes':['Засады через врата','Darvoza pistirmalari'],'setup time':['нужна подготовка','tayyorgarlik kerak'],
'Enigmatic puppeteer':['Загадочная кукловод','Sirli qo‘g‘irchoqboz'],'Locks down paths':['Перекрывает пути','Yo‘llarni to‘sadi'],'weak under pressure':['слаба под давлением','bosim ostida zaif'],
'Deceptive courtier':['Коварный придворный','Ayyor saroy a’yoni'],'Turns shots back':['Отражает выстрелы','O‘qlarni qaytaradi'],'vulnerable between counters':['уязвим между контратаками','qarshi zarbalar orasida zaif'],
'Calm tyrant':['Спокойный тиран','Vazmin zolim'],'Drags fliers down and pins foes':['Сбивает летунов и прижимает врагов','Uchuvchilarni tushiradi va dushmanlarni bosadi'],'slow projectiles':['медленные снаряды','sekin o‘qlar'],
'Elegant duelist':['Изящная дуэлянтка','Nafis duelchi'],'Whip reach and rooting thorns':['Дальний кнут и сковывающие шипы','Uzun qamchi va bog‘lovchi tikanlar'],'weak at long range':['слаба на дальней дистанции','uzoq masofada zaif'],
'Fluid trickster':['Текучая обманщица','Oquvchan hiylakor'],'Shell that splashes back':['Оболочка, бьющая в ответ','Qaytarib sachraydigan qobiq'],'light bursts':['слабые удары','yengil zarbalar'],
'Stubborn guardian':['Упрямый страж','O‘jar qo‘riqchi'],'Piercing lances and armoured charges':['Пробивающие копья и бронированные рывки','Teshuvchi nayzalar va zirhli hamlalar'],'slow to turn':['медленно разворачивается','sekin buriladi'],
'Sly alchemist':['Лукавая алхимичка','Ayyor kimyogar'],'Poison over time and weakening':['Яд со временем и ослабление','Asta zaharlash va zaiflashtirish'],'little burst':['мало мгновенного урона','oz bir zumli zarar'],
'Wandering swordsman':['Странствующий мечник','Sargardon qilichboz'],'Ground waves and quicksand':['Волны по земле и зыбучий песок','Yer to‘lqinlari va botqoq qum'],'short burst':['короткий натиск','qisqa hujum'],
'Proud sorceress':['Гордая чародейка','Mag‘rur sehrgar'],'Shard fans and crystal prisons':['Веера осколков и кристальные тюрьмы','Parcha yelpig‘ichlari va billur qamoqlar'],'fragile':['хрупкая','mo‘rt'],
'Reckless noble':['Безрассудная аристократка','Telba zodagon'],'Heals by wounding, trades life for power':['Лечится, нанося раны, меняет жизнь на силу','Yaralab davolanadi, hayotni kuchga almashtiradi'],'risky':['рискованно','xavfli'],
'Grim sentinel':['Мрачный страж','G‘amgin soqchi'],'Bone armour that punishes melee':['Костяная броня карает за ближний бой','Yaqin jangni jazolaydigan suyak zirh'],'slow':['медленный','sekin'],
'Radiant idol':['Сияющий кумир','Nurli yulduz'],'Homing stars and meteors':['Самонаводящиеся звёзды и метеоры','O‘zi nishonlaydigan yulduzlar va meteorlar'],'thin defence':['слабая защита','zaif himoya'],
// ---- moves
'Greatsword Sweep':['Взмах двуручника','Katta qilich siltovi'],'Greatsword':['Двуручник','Katta qilich'],'Null Field':['Нулевое поле','Nol maydon'],'Oblivion Cleave':['Рассечение забвения','Unutish kesimi'],
'Gale Blades':['Клинки бури','Bo‘ron tig‘lari'],'Cyclone Flight':['Полёт циклона','Siklon parvozi'],'Hurricane Domain':['Владения урагана','Dovul hududi'],
'Water Lance':['Водное копьё','Suv nayzasi'],'Tide Armor':['Броня прилива','To‘lqin zirhi'],'Leviathan Wave':['Волна левиафана','Leviafan to‘lqini'],
'Dark Rift':['Тёмный разлом','Qorong‘u yoriq'],'Rift':['Разлом','Yoriq'],'Eclipse':['Затмение','Tutilish'],'Endless Night':['Бесконечная ночь','Cheksiz tun'],
'Returning Hand':['Возвратная стрелка','Qaytuvchi mil'],'Stasis':['Стазис','Stazis'],'Haste':['Ускорение','Tezlanish'],'Rewind':['Перемотка','Ortga qaytarish'],'Frozen Eternity':['Застывшая вечность','Muzlagan abadiyat'],
'Blazing Fists':['Пылающие кулаки','Yonuvchi mushtlar'],'Firefall':['Огнепад','Olov yomg‘iri'],'Volcanic Cataclysm':['Вулканический катаклизм','Vulqon halokati'],
'Arc Bolt':['Дуговой разряд','Yoy chaqmog‘i'],'Overdrive':['Перегрузка','Haddan oshish'],'Thunderstorm Barrage':['Грозовой шквал','Momaqaldiroq yomg‘iri'],
'Spatial Rend':['Пространственный разрыв','Fazoviy yirtiq'],'Gate Step':['Шаг сквозь врата','Darvoza qadami'],'Dimensional Collapse':['Обрушение измерений','O‘lchamlar qulashi'],
'Needle Dance':['Танец игл','Ignalar raqsi'],'Fate Puppet':['Марионетка судьбы','Taqdir qo‘g‘irchog‘i'],'Web of Destiny':['Паутина судьбы','Taqdir to‘ri'],
'Refraction':['Преломление','Sinish'],'Looking Glass':['Зазеркалье','Ko‘zgu ortida'],'Palace of Reflections':['Дворец отражений','Aks saroyi'],
'Gravity Orb':['Гравитационная сфера','Tortishish shari'],'Crushing Well':['Сокрушающий колодец','Ezuvchi quduq'],'Event Horizon':['Горизонт событий','Hodisalar ufqi'],
'Thorn Lash':['Терновый кнут','Tikan qamchi'],'Briar Snare':['Терновая ловушка','Tikan tuzog‘i'],'Crimson Garden':['Багровый сад','Qirmizi bog‘'],
'Quicksilver Needles':['Ртутные иглы','Simob ignalari'],'Liquid Shell':['Жидкая оболочка','Suyuq qobiq'],'Silver Deluge':['Серебряный потоп','Kumush to‘fon'],
'Steel Lance':['Стальное копьё','Po‘lat nayza'],'Iron Charge':['Железный натиск','Temir hamla'],'Sword Forest':['Лес мечей','Qilichlar o‘rmoni'],
'Venom Dart':['Ядовитый дротик','Zaharli o‘q'],'Miasma':['Миазмы','Sassiq bulut'],'Plague Bloom':['Чумной цвет','Vabo guli'],
'Sand Wave':['Песчаная волна','Qum to‘lqini'],'Quicksand':['Зыбучий песок','Botqoq qum'],'Desert Tomb':['Пустынная гробница','Cho‘l maqbarasi'],
'Crystal Shards':['Кристальные осколки','Billur parchalari'],'Prism Prison':['Призменная тюрьма','Prizma qamoqxonasi'],'Crystal Cathedral':['Кристальный собор','Billur ibodatxona'],
'Blood Lance':['Кровавое копьё','Qon nayzasi'],'Crimson Pact':['Багровый договор','Qirmizi ahd'],'Sanguine Moon':['Кровавая луна','Qonli oy'],
'Bone Spear':['Костяное копьё','Suyak nayza'],'Ossuary Cage':['Клеть оссуария','Suyakxona qafasi'],'Graveyard Rise':['Восстание кладбища','Qabriston uyg‘onishi'],
'Star Bolt':['Звёздный снаряд','Yulduz o‘qi'],'Meteor Fall':['Метеоритный дождь','Meteor yomg‘iri'],'Supernova':['Сверхновая','O‘ta yangi yulduz'],
'Lance':['Копьё','Nayza'],'Gale blades':['Клинки бури','Bo‘ron tig‘lari'],
}
// Patterns for sentences with numbers or names inside. $1.. are kept as they are or translated (t)
const P=[
[/^(.+) wins$/,['$1 побеждает','$1 g‘olib']],
[/^Wave (\d+) cleared$/,['Волна $1 пройдена','$1-to‘lqin yengildi']],
[/^Fell on wave (\d+)$/,['Пал на волне $1','$1-to‘lqinda yiqildi']],
[/^You fell on wave (\d+)\.$/,['Вы пали на волне $1.','Siz $1-to‘lqinda yiqildingiz.']],
[/^Wave (\d+) \/ 5$/,['Волна $1 / 5','To‘lqin $1 / 5']],
[/^Shadow (.+)$/,['Тень $1','Soya $1']],
[/^Dragon Vharzul$/,['Дракон Вхарзул','Ajdaho Vharzul']],
[/^Boss (.+)$/,['Босс $1','Boss $1']],
[/^The (.+)$/,['T:$1','T:$1']],
]
let lang=0
try{lang=Math.max(0,LANGS.findIndex(l=>l[0]==localStorage.skyLang))}catch{}
const norm=s=>s.replace(/[\s\u3000]+/g,' ').trim().toLowerCase()
const dict=new Map(Object.entries(W).map(([k,v])=>[norm(k),v]))
function word(s){
let k=norm(s);if(!k)return s
let v=dict.get(k);if(v)return v[lang-1]
for(let [re,out] of P){let m=s.trim().match(re);if(m){let o=out[lang-1];if(o.startsWith('T:')){let t=dict.get(norm(m[1]));return t?t[lang-1]:null}return o.replace(/\$(\d)/g,(_,n)=>{let t=dict.get(norm(m[n]));return t?t[lang-1]:m[n]})}}
// numbers before or after a phrase: "Attack 5/9", "2 left", "Elegant duelist, 25"
let m=s.match(/^([\d\s.,%\/:+\-–]*)(.*?)([\s\d.,%\/:+\-–]*)$/)
if(m&&(m[1]||m[3])&&m[2]){let t=dict.get(norm(m[2]));if(t)return m[1]+t[lang-1]+m[3]}
// spellbook headings such as "3 ♆ Water" or "Z+1 ◉ Gravity"
m=s.match(/^(\s*(?:Z\+)?\d+\s+\S+\s+)(.+)$/);if(m){let t=word(m[2]);if(t!=null)return m[1]+t}
// a phrase followed by a key name, as in "Jump V" or "Attack RMB or E"
m=s.match(/^(.*\S)\s+(RMB or E|Middle mouse|Space|Shift|Tab|Esc|Wheel|WASD|LMB|RMB|1-0|[A-Z])(\s*)$/)
if(m){let a=word(m[1]),b=dict.get(norm(m[2]));if(a!=null)return a+' '+(b?b[lang-1]:m[2])+m[3]}
// a key name followed by a phrase, as in "LMB Gale blades"
m=s.match(/^(\s*(?:LMB|RMB|[A-Z]))\s+(.+)$/);if(m){let a=dict.get(norm(m[1])),b=word(m[2]);if(b!=null)return (a?a[lang-1]:m[1])+' '+b}
return null}
function text(s){
if(!lang)return s
let whole=word(s);if(whole!=null)return s.match(/^\s*/)[0]+whole+s.match(/\s*$/)[0]
// split at separators and translate each piece
let parts=s.split(/(\s*[·•\/–‹›✦━]+\s*|[\u3000]+\s*|\s{2,})/)
let changed=false
let out=parts.map((p,j)=>{if(j%2)return p;let w=word(p);if(w==null)return p;changed=true;return p.match(/^\s*/)[0]+w+p.match(/\s*$/)[0]})
return changed?out.join(''):s}
// ---- live translation of the page
const orig=new WeakMap(),mine=new WeakMap()
function node(n){
if(n.nodeType==3){let p=n.parentElement;if(!p||/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName)||p.closest('[data-nolang]'))return
if(mine.get(n)!==n.data)orig.set(n,n.data)
let src=orig.get(n),t=text(src);mine.set(n,t);if(n.data!==t)n.data=t;return}
if(n.nodeType==1){if(n.placeholder!=null&&n.dataset){n.dataset.enPlaceholder??=n.placeholder;n.placeholder=text(n.dataset.enPlaceholder)}
for(let c of n.childNodes)node(c)}}
let busy=false
const watch=new MutationObserver(list=>{if(busy)return;busy=true;try{for(let r of list){if(r.type=='characterData')node(r.target);else for(let a of r.addedNodes)node(a)}}finally{busy=false}})
function start(){node(document.body);watch.observe(document.body,{subtree:true,childList:true,characterData:true});document.documentElement.lang=LANGS[lang][0]}
if(document.body)start();else addEventListener('DOMContentLoaded',start)
function set(i){lang=(i+LANGS.length)%LANGS.length;try{localStorage.skyLang=LANGS[lang][0]}catch{}document.documentElement.lang=LANGS[lang][0];busy=true;node(document.body);busy=false}
// A drop-down for settings menus
function picker(){return '<select class=langpick onchange="Lang.set(+this.value)" data-nolang>'+LANGS.map((l,i)=>'<option value='+i+(i==lang?' selected':'')+'>'+l[1]+'</option>').join('')+'</select>'}
return {set,next:()=>set(lang+1),get:()=>LANGS[lang][0],name:()=>LANGS[lang][1],picker,text,LANGS}
})()
