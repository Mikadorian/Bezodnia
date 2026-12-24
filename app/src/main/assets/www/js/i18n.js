'use strict';
// ===== Локалізація: українська / English =====

let LANG = 'uk';
const L = o => (o == null ? '' : Array.isArray(o) ? (LANG === 'en' ? o[1] : o[0]) : typeof o === 'object' ? (o[LANG] ?? o.uk) : o);

const STR = {
  uk: {
    play: 'Грати', go_on: 'Продовжити', exit: 'Вихід', exit_q: 'Вийти з гри?', exit_t: 'Прогрес збережено.', skills_short: 'Навички', depth_n: 'Глибина: {0} / 100', best_t: 'рекорд {0}', floor_time: 'Поверх {0} пройдено за {1}', floor_time_rec: 'Поверх {0}: новий рекорд {1}!',
    secret_near: 'Звідкись тягне протягом. Тут є сховок: шукай стіну, що світиться', secret_wall: 'За цією стіною порожньо. Іди за вогниками!', secret_map: 'Стихло. Сховок позначено на мапі знаком ?',
    lot_title: 'Лотерея навичок', lot_before: 'Попереду', lot_hint: 'Перше обертання безкоштовне. Навичка лишиться з тобою до кінця забігу.', lot_spin: 'Крутити', lot_again: 'Ще раз', lot_have: 'є {0}', lot_done: 'Спроби скінчились', lot_fight: 'До бою!',
    title: 'Безодня', tagline: 'Спустись якомога глибше', new_run: 'Новий забіг', continue: 'Продовжити · поверх {0} · {1}',
    heroes: 'Герої', tree: 'Дерево навичок', chronicle: 'Хроніка', records: 'Рекорди', settings: 'Налаштування', menu: 'Меню',
    souls_word: 'душ', hero_word: 'Герой', dash: 'Ривок', prologue: 'Пролог', descend: 'Спуститися', back: 'Назад', read_prologue: 'Перечитати пролог',
    selected: 'Обрано', select: 'Обрати', unlock: 'Відкрити', no_souls: 'Не вистачає душ',
    tree_hint: 'Душі лишаються після смерті. Вклади їх у постійні вміння. Кожна гілка відкривається згори донизу.',
    tree_pick: 'Торкнись вміння, щоб побачити деталі.', rank: 'Рівень {0} з {1}', requires: 'потрібно: {0}', or: ' або ',
    maxed: 'Максимум', locked: 'Закрито', learn: 'Вивчити',
    scroll_locked: 'Сувій ще не знайдено. Шукай його в безодні.',
    r_floor: 'Найглибший поверх', r_level: 'Найвищий рівень', r_runs: 'Забігів', r_kills: 'Ворогів знищено', r_bosses: 'Босів переможено',
    r_items: 'Предметів знайдено', r_scrolls: 'Сувоїв зібрано', r_souls: 'Душ зібрано', r_time: 'Час у безодні', never_descended: 'Ще не спускався',
    g_lang: 'Мова', language: 'Мова', g_sound: 'Звук', music: 'Музика', sfx: 'Ефекти', g_game: 'Гра', vibration: 'Вібрація', shake: 'Тремтіння екрана',
    dmg_numbers: 'Цифри урону', joystick: 'Джойстик', joy_float: 'Плаваючий', joy_fixed: 'Фіксований', g_graphics: 'Графіка', lighting: 'Освітлення',
    light_high: 'Динамічне', light_low: 'Просте', show_fps: 'Показувати FPS', g_progress: 'Прогрес', reset: 'Скинути прогрес', version: 'Безодня 2 · версія 2.2',
    class_word: 'Клас', mini_warn: 'Поверх стереже {0}', stairs_open: 'Сходи відкрито', st_hp: 'Здоров\'я', st_magic: 'Магія', st_speed: 'Швидкість', ready: 'готовий', set_word: 'Набір', set_hint: 'Колекційна річ: збери кілька частин набору — отримаєш бонуси (2, 4 і 6 частин).', sets_title: 'Набори', unequip: 'Зняти', bag_full_short: 'Сумка повна', pick_hero: 'Оберіть свого героя', pick_hero_sub: 'У Безодню спускається лише один…',
    reset_q: 'Скинути весь прогрес?', reset_t: 'Душі, герої, дерево навичок, сувої і рекорди буде видалено. Налаштування залишаться.', reset_done: 'Прогрес скинуто',
    pause: 'Пауза', gear: 'Спорядження', skills: 'Навички забігу', resume: 'Продовжити', give_up: 'Завершити', autosave: 'Забіг зберігається на початку кожного поверху і при паузі.',
    pause_info: 'Поверх <b>{0}</b> · Рівень <b>{1}</b> · {2} · <b>{3}</b> вбивств', new_n: 'нових: {0}', no_skills: 'Навичок ще немає. Набирай досвід, щоб їх отримати.',
    s_dmg: 'Урон', s_aps: 'Атак/с', s_proj: 'Снаряди', s_crit: 'Крит', s_armor: 'Броня', s_hp: 'Здоров\'я',
    bag: 'Сумка', bag_empty: 'Сумка порожня. Предмети падають зі скринь, еліт і босів.', ilvl: 'поверх {0}',
    equipped_now: 'Зараз одягнено: {0}', equip: 'Одягнути', salvage: 'Розібрати', new_stat: 'нове',
    it_power: 'сила зброї', it_speed: 'темп атаки',
    all_perks: 'Ти вже маєш усі навички', pick_skill: 'Обери навичку', pick_gift: 'Обери дар', reroll: 'Переролл · {0}',
    left_abyss: 'Ти покинув безодню', abyss_took: 'Безодня забрала тебе',
    d_floor: 'Поверх', d_level: 'Рівень', d_kills: 'Вбивств', d_time: 'Час', d_items: 'Предметів', d_souls: 'Душі з забігу', d_bonus: 'Бонус глибини',
    lvl_short: 'Рів. {0}', floor: 'Поверх {0}', lair: 'Лігво', combo: 'Серія ×{0}', sec: 'с',
    new_run_q: 'Почати новий забіг?', new_run_t: 'Збережений забіг буде втрачено.', giveup_q: 'Завершити забіг?', giveup_t: 'Ти отримаєш душі, зібрані до цього моменту.',
    cancel: 'Скасувати', yes: 'Так',
    tut1: 'Веди пальцем по екрану, щоб рухатись', tut2: 'Атака автоматична · РИВОК робить тебе невразливим', tut3: 'Знайди сходи, щоб спуститися глибше',
    tut_gear: 'Предмет у сумці · натисни на сумку вгорі, щоб одягнути', legacy: 'Спадок героя: {0}',
    second_life: 'Друге життя!', boss_summons: 'Бос кличе слуг', boss_rage: 'Бос лютує!', need_coins: 'Потрібно {0} монет',
    shrine_btn: 'Вівтар · {0} монет', shrine_title: 'Дар вівтаря', shrine_left: ' · ще {0}', chest_title: 'Знахідка у скрині', boss_chest: 'Скарб боса',
    level_title: 'Новий рівень · {0}', souls_plus: '+{0} душ', item_found: 'Знайдено: {0}', bag_full: 'Сумка повна · розібрано на {0} монет',
    scroll_found: 'Сувій: {0} · читай у Хроніці',
    knock: 'Простукати стіну', read_sign: 'Прочитати напис', secret_found: 'Таємний прохід!', secret_scroll: 'Таємний сувій: {0}',
    mimic: 'Це мімік!', gold_rat: 'Золотий щур! Лови його!', gold_rat_gone: 'Золотий щур утік...', gold_rat_caught: 'Золото твоє!',
    party: 'Сьогодні день народження творця гри! Конфеті за кожного ворога', secret_ach: 'Таємне досягнення', secret_desc: 'Відкриється, коли знайдеш його сам.',
    hidden_scrolls: 'Таємні сувої', hidden_scroll_locked: 'Схований так, що його легко пройти повз.', seven_bells_msg: 'Сьомий удар. Десь глибоко щось прокинулося.',
    ch_scrolls: 'Сувої', ch_beasts: 'Вартові', ch_heroes: 'Герої', ch_places: 'Місця', beast_locked: 'Переможи вартового {0}-го поверху, щоб дізнатися його історію.', hero_story_locked: 'Відкрий цього героя, щоб прочитати його історію.', place_locked: 'Дійди до {0}-го поверху.', beast_new: 'Новий запис у Хроніці: Вартові',
    skip: 'Пропустити ›', watch_intro: 'Переглянути вступ',
    achievements: 'Досягнення', ach_unlocked: 'Досягнення відкрито', victory_title: 'Дно Безодні', go_deeper: 'Спуститися ще глибше', end_run: 'Завершити забіг (+200 душ)',
  },
  en: {
    play: 'Play', go_on: 'Continue', exit: 'Exit', exit_q: 'Quit the game?', exit_t: 'Your progress is saved.', skills_short: 'Skills', depth_n: 'Depth: {0} / 100', best_t: 'best {0}', floor_time: 'Floor {0} cleared in {1}', floor_time_rec: 'Floor {0}: new record {1}!',
    secret_near: 'A draft from somewhere. There is a hideout here: look for a glowing wall', secret_wall: 'This wall sounds hollow. Follow the sparks!', secret_map: 'Silence. The hideout is marked with ? on the map',
    lot_title: 'Skill Lottery', lot_before: 'Ahead:', lot_hint: 'The first spin is free. The skill stays with you until the end of the run.', lot_spin: 'Spin', lot_again: 'Spin again', lot_have: 'you have {0}', lot_done: 'No spins left', lot_fight: 'To battle!',
    title: 'Abyss', tagline: 'Descend as deep as you dare', new_run: 'New run', continue: 'Continue · floor {0} · {1}',
    heroes: 'Heroes', tree: 'Skill tree', chronicle: 'Chronicle', records: 'Records', settings: 'Settings', menu: 'Menu',
    souls_word: 'souls', hero_word: 'Hero', dash: 'Dash', prologue: 'Prologue', descend: 'Descend', back: 'Back', read_prologue: 'Read the prologue again',
    selected: 'Selected', select: 'Select', unlock: 'Unlock', no_souls: 'Not enough souls',
    tree_hint: 'Souls remain after death. Invest them in permanent skills. Each branch unlocks from the top down.',
    tree_pick: 'Tap a skill to see details.', rank: 'Rank {0} of {1}', requires: 'requires: {0}', or: ' or ',
    maxed: 'Maxed', locked: 'Locked', learn: 'Learn',
    scroll_locked: 'Scroll not found yet. Seek it in the Abyss.',
    r_floor: 'Deepest floor', r_level: 'Highest level', r_runs: 'Runs', r_kills: 'Enemies slain', r_bosses: 'Bosses defeated',
    r_items: 'Items found', r_scrolls: 'Scrolls collected', r_souls: 'Souls gathered', r_time: 'Time in the Abyss', never_descended: 'Never descended',
    g_lang: 'Language', language: 'Language', g_sound: 'Sound', music: 'Music', sfx: 'Effects', g_game: 'Gameplay', vibration: 'Vibration', shake: 'Screen shake',
    dmg_numbers: 'Damage numbers', joystick: 'Joystick', joy_float: 'Floating', joy_fixed: 'Fixed', g_graphics: 'Graphics', lighting: 'Lighting',
    light_high: 'Dynamic', light_low: 'Simple', show_fps: 'Show FPS', g_progress: 'Progress', reset: 'Reset progress', version: 'Bezodnia 2 · version 2.2',
    class_word: 'Class', mini_warn: '{0} guards this floor', stairs_open: 'Stairs open', st_hp: 'Health', st_magic: 'Magic', st_speed: 'Speed', ready: 'ready', set_word: 'Set', set_hint: 'Collection piece: wear several parts of the set for bonuses (2, 4 and 6 pieces).', sets_title: 'Sets', unequip: 'Unequip', bag_full_short: 'Bag is full', pick_hero: 'Choose your hero', pick_hero_sub: 'Only one descends into the Abyss…',
    reset_q: 'Reset all progress?', reset_t: 'Souls, heroes, the skill tree, scrolls and records will be deleted. Settings stay.', reset_done: 'Progress reset',
    pause: 'Paused', gear: 'Equipment', skills: 'Run skills', resume: 'Resume', give_up: 'End run', autosave: 'Your run is saved at the start of every floor and when paused.',
    pause_info: 'Floor <b>{0}</b> · Level <b>{1}</b> · {2} · <b>{3}</b> kills', new_n: '{0} new', no_skills: 'No skills yet. Gain experience to earn them.',
    s_dmg: 'Damage', s_aps: 'Attacks/s', s_proj: 'Projectiles', s_crit: 'Crit', s_armor: 'Armor', s_hp: 'Health',
    bag: 'Bag', bag_empty: 'Your bag is empty. Items drop from chests, elites and bosses.', ilvl: 'floor {0}',
    equipped_now: 'Equipped now: {0}', equip: 'Equip', salvage: 'Salvage', new_stat: 'new',
    it_power: 'weapon power', it_speed: 'attack tempo',
    all_perks: 'You already have every skill', pick_skill: 'Choose a skill', pick_gift: 'Choose a gift', reroll: 'Reroll · {0}',
    left_abyss: 'You left the Abyss', abyss_took: 'The Abyss claimed you',
    d_floor: 'Floor', d_level: 'Level', d_kills: 'Kills', d_time: 'Time', d_items: 'Items', d_souls: 'Souls from run', d_bonus: 'Depth bonus',
    lvl_short: 'Lv {0}', floor: 'Floor {0}', lair: 'Lair', combo: 'Streak ×{0}', sec: 's',
    new_run_q: 'Start a new run?', new_run_t: 'Your saved run will be lost.', giveup_q: 'End this run?', giveup_t: 'You keep the souls gathered so far.',
    cancel: 'Cancel', yes: 'Yes',
    tut1: 'Drag anywhere on the screen to move', tut2: 'Attacks are automatic · DASH makes you invulnerable', tut3: 'Find the stairs to descend deeper',
    tut_gear: 'Item in your bag · tap the bag at the top to equip it', legacy: 'Hero\'s Legacy: {0}',
    second_life: 'Second life!', boss_summons: 'The boss summons servants', boss_rage: 'The boss is enraged!', need_coins: 'You need {0} coins',
    shrine_btn: 'Altar · {0} coins', shrine_title: 'Altar\'s gift', shrine_left: ' · {0} left', chest_title: 'Found in a chest', boss_chest: 'Boss treasure',
    level_title: 'Level up · {0}', souls_plus: '+{0} souls', item_found: 'Found: {0}', bag_full: 'Bag full · salvaged for {0} coins',
    scroll_found: 'Scroll: {0} · read it in the Chronicle',
    knock: 'Knock on the wall', read_sign: 'Read the writing', secret_found: 'A secret passage!', secret_scroll: 'Hidden scroll: {0}',
    mimic: 'It\'s a mimic!', gold_rat: 'A golden rat! Catch it!', gold_rat_gone: 'The golden rat got away...', gold_rat_caught: 'The gold is yours!',
    party: 'Today is the game creator\'s birthday! Confetti for every enemy', secret_ach: 'Secret achievement', secret_desc: 'Revealed when you find it yourself.',
    hidden_scrolls: 'Hidden scrolls', hidden_scroll_locked: 'Hidden where it is easy to walk past.', seven_bells_msg: 'The seventh toll. Somewhere deep below, something woke.',
    ch_scrolls: 'Scrolls', ch_beasts: 'Wardens', ch_heroes: 'Heroes', ch_places: 'Places', beast_locked: 'Defeat the warden of floor {0} to learn its story.', hero_story_locked: 'Unlock this hero to read their story.', place_locked: 'Reach floor {0}.', beast_new: 'New Chronicle entry: Wardens',
    skip: 'Skip ›', watch_intro: 'Watch the intro',
    achievements: 'Achievements', ach_unlocked: 'Achievement unlocked', victory_title: 'The Bottom of the Abyss', go_deeper: 'Descend even deeper', end_run: 'End the run (+200 souls)',
  },
};

function T(k, ...a) {
  let s = (STR[LANG] && STR[LANG][k]) ?? STR.uk[k] ?? k;
  a.forEach((v, i) => { s = s.split('{' + i + '}').join(v); });
  return s;
}
function detectLang() {
  const n = (navigator.language || '').toLowerCase();
  return /^(uk|ru|be)/.test(n) ? 'uk' : 'en';
}
function setLang(l) { LANG = l === 'en' ? 'en' : 'uk'; }
function applyI18n() {
  document.querySelectorAll('[data-i18n]').forEach(e => { e.textContent = T(e.dataset.i18n); });
  document.documentElement.lang = LANG;
  document.title = T('title');
  if (typeof UI !== 'undefined' && UI.refresh) UI.refresh();
}
