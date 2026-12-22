# Безодня — промпти для анімації героїв

Промпти для генерації кадрів анімації в Nano Banana, ChatGPT або іншому генераторі зображень. Самі промпти англійською, бо генератори краще розуміють її. Пояснення українською.

## Як користуватися

1. **Завжди додавай референс.** До кожного промпту прикріплюй аркуш свого героя (вид спереду, збоку, ззаду). Без нього генератор щоразу малюватиме іншу людину.
2. **Одна анімація — один запит.** Генеруй одну смужку кадрів за раз (наприклад, «ходьба вниз, 6 кадрів»), а не весь набір.
3. **Фон.** Проси суцільний яскраво-зелений фон `#00FF00`. Його легко прибрати, і він не змішується з кольорами героя. Можна просити прозорий фон, але генератори часто роблять фальшиву «шахівницю».
4. **Розмір кадру.** Усі кадри однакові: персонаж по центру, ноги на одній лінії, однаковий масштаб у всіх кадрах.
5. **Перевірка.** Якщо кадри «стрибають» (герой міняє зріст чи положення), попроси: «keep the exact same character size and foot position in every frame».

Готові смужки клади в `app/src/main/assets/www/img/anim/`, назва як у таблиці нижче. Коли будуть хоча б кадри ходьби, я підключу їх у гру.

## Базовий стиль (додавай на початок кожного промпту)

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached character reference exactly: same face, hair, clothes, colors and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Character centered in each frame, feet on the same baseline, identical scale in every frame.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
```

## Герої

Підставляй рядок героя замість `[HERO]` у промптах нижче.

| Герой | Рядок для промпту |
|---|---|
| Мандрівник | `a young human village boy with messy brown hair, cream shirt with rolled sleeves, brown leather vest, belt with a pouch, dark trousers, brown boots, holding a wooden staff with a small glowing blue gem on top` |
| Друїдка | `a young elf woman with long wavy blonde hair and leaf ornaments, long green robe with golden leaf embroidery, brown belt, brown boots, a glowing pink-violet magic orb floating near her hand` |
| Слідопит | `a young elf man with shoulder-length blonde hair, green sleeveless tunic with golden leaf embroidery, cream shirt, leather bracers, dark trousers, tall brown boots, holding a wooden longbow` |
| Травниця | `a young human girl with curly auburn hair in a bun, cream embroidered blouse, dark green laced vest, long green skirt with red folk embroidery, white apron, red sash, brown boots, holding two small curved sickles` |

## Набір анімацій

| Анімація | Кадрів | Напрямки | Назва файлу |
|---|---|---|---|
| Стійка (дихання) | 4 | вниз | `{hero}_idle.png` |
| Ходьба | 6 | вниз, вгору, вбік | `{hero}_walk_down.png`, `_walk_up.png`, `_walk_side.png` |
| Ривок | 4 | вбік | `{hero}_dash.png` |
| Атака | 5 | вниз, вбік | `{hero}_attack_down.png`, `_attack_side.png` |
| Отримав удар | 2 | вниз | `{hero}_hurt.png` |
| Смерть | 6 | вниз | `{hero}_death.png` |
| Перемога | 4 | вниз | `{hero}_victory.png` |

`{hero}`: `wanderer`, `witch` (Друїдка), `warden` (Слідопит), `shade` (Травниця). Ці назви вже використовує код гри.

Вид збоку малюй лише праворуч. Ліворуч гра віддзеркалює кадри сама.

## Промпти

### Стійка

```
[BASE STYLE]
Character: [HERO].
Animation: idle breathing loop, 4 frames, facing the viewer (front view, slightly from above).
Subtle motion only: chest rises and falls, hair and clothes sway gently, the weapon bobs slightly.
The last frame must loop smoothly back into the first.
```

### Ходьба вниз (до глядача)

```
[BASE STYLE]
Character: [HERO].
Animation: walk cycle, 6 frames, walking toward the viewer (front view, slightly from above).
Classic walk cycle: contact, down, passing, up for each leg; arms swing opposite to legs;
the weapon is held naturally and moves with the arm; slight vertical bob of the body.
Loopable, the last frame flows into the first.
```

### Ходьба вгору (від глядача)

```
[BASE STYLE]
Character: [HERO].
Animation: walk cycle, 6 frames, walking away from the viewer (back view, slightly from above).
We see the back of the head, hair and clothes; legs and arms swing in a natural walk cycle;
the weapon is visible over the shoulder or at the side. Loopable.
```

### Ходьба вбік

```
[BASE STYLE]
Character: [HERO].
Animation: walk cycle, 6 frames, walking to the right (side profile view, slightly from above).
Clear leg alternation with contact and passing poses, arms swinging, hair and clothes reacting to motion,
weapon held in the front hand. Loopable.
```

### Ривок

```
[BASE STYLE]
Character: [HERO].
Animation: quick dash forward to the right, 4 frames (side view).
Frame 1: crouch and lean forward. Frame 2: explosive push-off, body stretched, motion blur streaks behind.
Frame 3: airborne glide, cloak and hair trailing back, faint ghostly afterimage.
Frame 4: landing and recovering to a ready stance.
```

### Атака (окремо для кожного героя)

**Мандрівник, посох:**
```
[BASE STYLE]
Character: [HERO].
Animation: magic attack with the staff, 5 frames, [facing the viewer / facing right].
Frame 1: ready stance. Frame 2: raise the staff, the gem starts glowing blue.
Frame 3: thrust the staff forward, a bright blue magic bolt forms at the tip.
Frame 4: the bolt flies off, small sparks. Frame 5: return to ready stance.
```

**Друїдка, сфера:**
```
[BASE STYLE]
Character: [HERO].
Animation: orb spell, 5 frames, [facing the viewer / facing right].
Frame 1: the orb floats near her hand. Frame 2: she draws her hand back, the orb pulses pink-violet.
Frame 3: she pushes her palm forward, the orb flares with magical energy.
Frame 4: a glowing projectile launches, leaf-shaped sparks swirl. Frame 5: the orb returns to her hand.
```

**Слідопит, лук:**
```
[BASE STYLE]
Character: [HERO].
Animation: bow shot, 5 frames, [facing the viewer / facing right].
Frame 1: draws an arrow from behind. Frame 2: nocks the arrow and raises the bow.
Frame 3: full draw, string pulled to the cheek, focused expression.
Frame 4: release, the arrow leaves, the string vibrates. Frame 5: lowers the bow to ready stance.
```

**Травниця, серпи:**
```
[BASE STYLE]
Character: [HERO].
Animation: sickle throw, 5 frames, [facing the viewer / facing right].
Frame 1: ready stance with a sickle in each hand. Frame 2: winds up, twisting her body, skirt swirling.
Frame 3: throws one spinning sickle forward with a small green leaf trail.
Frame 4: throws the second sickle with the other hand. Frame 5: catches them back, ready stance.
```

### Отримав удар

```
[BASE STYLE]
Character: [HERO].
Animation: hurt reaction, 2 frames, facing the viewer.
Frame 1: recoils backward, eyes squeezed shut, body tinted slightly red. Frame 2: regains balance.
```

### Смерть

```
[BASE STYLE]
Character: [HERO].
Animation: defeat, 6 frames, facing the viewer.
Frame 1: staggers. Frame 2: drops to one knee. Frame 3: the weapon slips from the hand.
Frame 4: collapses to the ground. Frame 5: lies still, faint purple wisps rise.
Frame 6: the body fades into dark purple mist (the Abyss claims the hero).
```

### Перемога

```
[BASE STYLE]
Character: [HERO].
Animation: victory pose, 4 frames, facing the viewer.
Frame 1: relaxed stance. Frame 2: raises the weapon high. Frame 3: the weapon glows, small golden sparkles.
Frame 4: holds the triumphant pose with a confident smile.
```

## Додатково: портрет для меню

```
Pixel art character portrait, bust shot, 3/4 view, dark fantasy style, matching the attached reference exactly.
Character: [HERO].
Warm torchlight from the left, deep purple shadows, subtle glow from the weapon.
Solid pure green background (#00FF00), crisp pixels, no text.
```

## Якщо щось пішло не так

| Проблема | Що дописати до промпту |
|---|---|
| Кадри різного розміру | `keep the exact same character height and foot position in every frame` |
| Інший одяг чи обличчя | `do not change the character design, copy the reference exactly` |
| Розмиті пікселі | `hard pixel edges, no blur, no smoothing, no gradients` |
| Кадри злиплися | `leave equal empty space between frames, no overlap` |
| Зайва тінь на фоні | `no drop shadow, flat green background only` |
