# Безодня — вступний ролик

Ролик уже вбудований у гру (`app/src/main/assets/www/js/intro.js`): 6 сцен піксельної анімації, субтитри українською та англійською, синтезовані музика й дзвін. Він запускається перед першим забігом, а повторно його можна переглянути в «Хроніці». Тривалість 59 секунд.

Озвучка необов'язкова. Якщо покласти файли `app/src/main/assets/www/audio/intro_uk.mp3` і `intro_en.mp3`, гра сама програє той, що відповідає вибраній мові.

## Концепція

Настрій: тиха, моторошна казка біля нічного вогнища. Глядач має відчути давню таємницю під монастирем, вагу обов'язку і самотність тих, хто йшов першим. Кожна сцена закінчується фразою, після якої хочеться дізнатися, що далі. Фінал звертається прямо до гравця.

## Сцени і текст

| Час | Сцена | Українською | English |
|---|---|---|---|
| 0:00–0:09 | Нічний монастир на пагорбі, зорі, туман, світло у вікнах | Під монастирем Тихого Полум'я є рана у світі. | Beneath the Monastery of the Silent Flame lies a wound in the world. |
| 0:09–0:18 | Розріз землі під монастирем, вниз тягнеться фіолетова тріщина | Ченці звуть її Безоднею. Сім століть тому Орден запечатав її сімома печатями. | The monks call it the Abyss. Seven centuries ago, the Order bound it with seven seals. |
| 0:18–0:28 | Сім золотих печаток на ланцюгах, унизу мерехтить і згасає полум'я | А в глибині запалили Серце Полум'я, що тримає печаті. Але полум'я згасає. | And in the depths they lit the Heart of the Flame to hold them. But the flame is fading. |
| 0:28–0:38 | Постаті з факелами спускаються сходами в темряву й зникають, угору пливуть душі | Щопокоління хтось спускається вниз, щоб роздмухати його знову. Жоден не повернувся. | Every generation, someone descends to rekindle it. None have ever returned. |
| 0:38–0:47 | Дзвін б'є сім разів, з кожним ударом спалахує вогник | Цієї ночі дзвін ударив сім разів. | Tonight, the bell tolled seven times. |
| 0:47–0:59 | Четверо героїв виходять із темряви при світлі факелів, з'являється назва | Твоя черга. | It is your turn. |

Удари дзвону: 0:39.5, 0:40.6, 0:41.6, 0:42.7, 0:43.7, 0:44.8, 0:45.8. Пауза перед «Твоя черга» потрібна для ефекту.

## Промпт для голосу (українською)

> Чоловічий голос оповідача, 40–55 років, низький, теплий і трохи хрипкий, як у старого літописця біля вогнища. Говорить повільно, спокійно, з довгими паузами між реченнями, майже пошепки на останніх словах. Без пафосу і без театральності: стримана таємничість і легкий смуток. Чітка українська вимова, без акценту. Останню фразу «Твоя черга» сказати тихо, близько до мікрофона, після паузи в дві секунди.

## Voice prompt (English)

> Male narrator, 40–55, deep, warm and slightly husky, like an old chronicler telling a tale by the fire. Slow, calm delivery with long pauses between sentences, almost a whisper on the final words. No bombast, no theatre: restrained mystery with a touch of sorrow. Neutral, clear English. Deliver the last line "It is your turn" softly and close to the mic, after a two-second pause.

Готовий трек підганяй під таблицю вище (≈59 с), щоб фрази збігалися з субтитрами.

## Промпт для музики

> Dark ambient fantasy intro, 60 seconds, 60 BPM, A minor. Low drone of cello and choir pads, distant church bell resonance, soft harp arpeggios in the first half. Gradual swell from 0:28, then near silence at 0:38 leaving room for seven heavy bell strikes. Final 10 seconds: warm low strings and a quiet rising choir chord for the title reveal. Mysterious, melancholic, no drums, no vocals with words.

Вбудована музика в грі синтезується в реальному часі. Готовий трек можна покласти замість неї пізніше.
