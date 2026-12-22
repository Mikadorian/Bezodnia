# Безодня 2 — промпти для анімації босів

Готові промпти для генерації кадрів анімації всіх 20 босів: 10 великих (кожен 10-й поверх) і 10 міні-босів (кожен 5-й поверх). Промпти англійською, бо генератори її краще розуміють. Пояснення українською.

## Як користуватися

1. **Завжди додавай референс.** До кожного промпту прикріплюй картинку цього боса з твого аркуша (виріжи одного боса). Без неї генератор щоразу малюватиме іншу істоту.
2. **Одна анімація — один запит.** Генеруй одну смужку кадрів за раз.
3. **Фон** — суцільний зелений `#00FF00`, як на всіх твоїх аркушах. Я його вирізаю автоматично.
4. **Однаковий розмір.** Бос у всіх кадрах однакового розміру й стоїть на одній лінії. Якщо кадри «стрибають», допиши: `keep the exact same boss size and baseline position in every frame`.
5. **Напрямок.** Усі кадри малюй з видом спереду 3/4, бос дивиться трохи праворуч. Ліворуч гра віддзеркалює сама.
6. **Великі ефекти** (хвилі, промені, дощ уламків) — краще окремою смужкою «тільки ефект» без боса. Шаблон у кінці файлу.

## Набір анімацій

| Анімація | Великий бос | Міні-бос | Назва файлу |
|---|---|---|---|
| Стійка (дихання) | 6 | 4 | `{key}_idle.png` |
| Рух | 6 | 6 | `{key}_move.png` |
| Атака 1 | 6 | 6 | `{key}_attack1.png` |
| Атака 2 | 6 | 6 | `{key}_attack2.png` |
| Особлива атака / виклик | 8 | 6 | `{key}_special.png` |
| Отримав удар | 3 | 2 | `{key}_hurt.png` |
| Лють (перехід у 2-гу фазу) | 6 | — | `{key}_rage.png` |
| Смерть | 8 | 6 | `{key}_death.png` |

`{key}` — ключ боса з таблиць нижче (так його вже називає код гри). Готові смужки скидай у ту саму папку на Drive, я їх наріжу й підключу.

## Базовий стиль (уже вставлений у кожен промпт нижче)

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
```


## Великі боси

### Ткач Павутини — `weaver` (поверх 10)

Рядок боса: `a giant dark violet abyss spider with a spiked armored body, glowing purple egg sacs on its abdomen, eight long spiked legs, purple eyes, strands of white web hanging from its legs`

#### Стійка — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a giant dark violet abyss spider with a spiked armored body, glowing purple egg sacs on its abdomen, eight long spiked legs, purple eyes, strands of white web hanging from its legs.
Animation: idle loop, breathing and slight menacing sway, subtle glow pulsing, front 3/4 view facing slightly right, the last frame flows back into the first, 6 frames.
```

#### Рух — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a giant dark violet abyss spider with a spiked armored body, glowing purple egg sacs on its abdomen, eight long spiked legs, purple eyes, strands of white web hanging from its legs.
Animation: crawling forward on its legs, side view facing right, looping cycle, 6 frames.
```

#### Атака 1 — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a giant dark violet abyss spider with a spiked armored body, glowing purple egg sacs on its abdomen, eight long spiked legs, purple eyes, strands of white web hanging from its legs.
Animation: rears up on its back legs and slams both front legs down, cracking the floor; frame 1-2 wind-up, frame 3-4 the hit with a bright impact, frame 5-6 recovery back to idle pose, front 3/4 view facing right, 6 frames.
```

#### Атака 2 — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a giant dark violet abyss spider with a spiked armored body, glowing purple egg sacs on its abdomen, eight long spiked legs, purple eyes, strands of white web hanging from its legs.
Animation: spits a spray of white sticky web forward in a cone; clear wind-up, strike and recovery, front 3/4 view facing right, 6 frames.
```

#### Особлива атака — 8 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a giant dark violet abyss spider with a spiked armored body, glowing purple egg sacs on its abdomen, eight long spiked legs, purple eyes, strands of white web hanging from its legs.
Animation: summons small spiderlings: its egg sacs pulse and burst, tiny spiders spill out; dramatic build-up in the first frames, peak of the effect in the middle, return to idle at the end, front 3/4 view, 8 frames.
```

#### Отримав удар — 3 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a giant dark violet abyss spider with a spiked armored body, glowing purple egg sacs on its abdomen, eight long spiked legs, purple eyes, strands of white web hanging from its legs.
Animation: taking a hit: recoils backward, body flashes, then returns to stance, front 3/4 view, 3 frames.
```

#### Лють — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a giant dark violet abyss spider with a spiked armored body, glowing purple egg sacs on its abdomen, eight long spiked legs, purple eyes, strands of white web hanging from its legs.
Animation: rage transformation into the second phase: its abdomen splits open with violet light, spikes grow longer, eyes blaze brighter; ends in a more aggressive pose, front 3/4 view, 6 frames.
```

#### Смерть — 8 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a giant dark violet abyss spider with a spiked armored body, glowing purple egg sacs on its abdomen, eight long spiked legs, purple eyes, strands of white web hanging from its legs.
Animation: death: legs buckle one by one, it flips onto its back, the shell cracks and crumbles into violet dust and web; the last frame shows only a small pile of remains or nothing, front 3/4 view, 8 frames.
```

### Древній Коренеїд — `rooteater` (поверх 20)

Рядок боса: `a huge rotten tree monster with a gaping mouth full of wooden fangs, twisted root legs, long branch arms with claws, glowing green eyes, mushrooms and moss growing on its bark`

#### Стійка — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a huge rotten tree monster with a gaping mouth full of wooden fangs, twisted root legs, long branch arms with claws, glowing green eyes, mushrooms and moss growing on its bark.
Animation: idle loop, breathing and slight menacing sway, subtle glow pulsing, front 3/4 view facing slightly right, the last frame flows back into the first, 6 frames.
```

#### Рух — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a huge rotten tree monster with a gaping mouth full of wooden fangs, twisted root legs, long branch arms with claws, glowing green eyes, mushrooms and moss growing on its bark.
Animation: heavy lumbering walk, swaying its weight, side view facing right, looping cycle, 6 frames.
```

#### Атака 1 — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a huge rotten tree monster with a gaping mouth full of wooden fangs, twisted root legs, long branch arms with claws, glowing green eyes, mushrooms and moss growing on its bark.
Animation: swings a heavy root arm in a wide horizontal sweep; frame 1-2 wind-up, frame 3-4 the hit with a bright impact, frame 5-6 recovery back to idle pose, front 3/4 view facing right, 6 frames.
```

#### Атака 2 — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a huge rotten tree monster with a gaping mouth full of wooden fangs, twisted root legs, long branch arms with claws, glowing green eyes, mushrooms and moss growing on its bark.
Animation: stomps and roots burst out of the ground in a line in front of it; clear wind-up, strike and recovery, front 3/4 view facing right, 6 frames.
```

#### Особлива атака — 8 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a huge rotten tree monster with a gaping mouth full of wooden fangs, twisted root legs, long branch arms with claws, glowing green eyes, mushrooms and moss growing on its bark.
Animation: roars with its mouth wide open, spitting a rain of green spores and seeds up into the air; dramatic build-up in the first frames, peak of the effect in the middle, return to idle at the end, front 3/4 view, 8 frames.
```

#### Отримав удар — 3 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a huge rotten tree monster with a gaping mouth full of wooden fangs, twisted root legs, long branch arms with claws, glowing green eyes, mushrooms and moss growing on its bark.
Animation: taking a hit: recoils backward, body flashes, then returns to stance, front 3/4 view, 3 frames.
```

#### Лють — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a huge rotten tree monster with a gaping mouth full of wooden fangs, twisted root legs, long branch arms with claws, glowing green eyes, mushrooms and moss growing on its bark.
Animation: rage transformation into the second phase: bark splits, poisonous green light leaks from the cracks, more mushrooms sprout across its body; ends in a more aggressive pose, front 3/4 view, 6 frames.
```

#### Смерть — 8 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a huge rotten tree monster with a gaping mouth full of wooden fangs, twisted root legs, long branch arms with claws, glowing green eyes, mushrooms and moss growing on its bark.
Animation: death: it groans, roots wither and blacken, it collapses forward and breaks apart into dry wood chips and dust; the last frame shows only a small pile of remains or nothing, front 3/4 view, 8 frames.
```

### Призма Розлому — `prism` (поверх 30)

Рядок боса: `a floating cluster of jagged violet crystals around a swirling black void core, two detached crystal claws hovering at its sides, crackling purple lightning`

#### Стійка — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a floating cluster of jagged violet crystals around a swirling black void core, two detached crystal claws hovering at its sides, crackling purple lightning.
Animation: idle loop, breathing and slight menacing sway, subtle glow pulsing, front 3/4 view facing slightly right, the last frame flows back into the first, 6 frames.
```

#### Рух — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a floating cluster of jagged violet crystals around a swirling black void core, two detached crystal claws hovering at its sides, crackling purple lightning.
Animation: hovering forward, bobbing gently up and down, no feet touching the ground, side view facing right, looping cycle, 6 frames.
```

#### Атака 1 — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a floating cluster of jagged violet crystals around a swirling black void core, two detached crystal claws hovering at its sides, crackling purple lightning.
Animation: the crystal claws strike forward together while lightning arcs between them; frame 1-2 wind-up, frame 3-4 the hit with a bright impact, frame 5-6 recovery back to idle pose, front 3/4 view facing right, 6 frames.
```

#### Атака 2 — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a floating cluster of jagged violet crystals around a swirling black void core, two detached crystal claws hovering at its sides, crackling purple lightning.
Animation: the void core flashes and fires a ring of crystal shards outward in all directions; clear wind-up, strike and recovery, front 3/4 view facing right, 6 frames.
```

#### Особлива атака — 8 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a floating cluster of jagged violet crystals around a swirling black void core, two detached crystal claws hovering at its sides, crackling purple lightning.
Animation: the crystals spin around the core faster and faster, then the core emits a thin violet beam; dramatic build-up in the first frames, peak of the effect in the middle, return to idle at the end, front 3/4 view, 8 frames.
```

#### Отримав удар — 3 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a floating cluster of jagged violet crystals around a swirling black void core, two detached crystal claws hovering at its sides, crackling purple lightning.
Animation: taking a hit: recoils backward, body flashes, then returns to stance, front 3/4 view, 3 frames.
```

#### Лють — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a floating cluster of jagged violet crystals around a swirling black void core, two detached crystal claws hovering at its sides, crackling purple lightning.
Animation: rage transformation into the second phase: crystals split into more pieces, the void core grows larger and the lightning turns white-violet; ends in a more aggressive pose, front 3/4 view, 6 frames.
```

#### Смерть — 8 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a floating cluster of jagged violet crystals around a swirling black void core, two detached crystal claws hovering at its sides, crackling purple lightning.
Animation: death: the void core collapses inward, crystals shatter outward into a burst of glittering shards that fade away; the last frame shows only a small pile of remains or nothing, front 3/4 view, 8 frames.
```

### Сирена Глибин — `siren` (поверх 40)

Рядок боса: `a tall blue-skinned sea siren with a long scaled serpent tail, spiny fin crown, golden bone armor, an anglerfish lantern glowing above her head, holding a golden trident`

#### Стійка — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a tall blue-skinned sea siren with a long scaled serpent tail, spiny fin crown, golden bone armor, an anglerfish lantern glowing above her head, holding a golden trident.
Animation: idle loop, breathing and slight menacing sway, subtle glow pulsing, front 3/4 view facing slightly right, the last frame flows back into the first, 6 frames.
```

#### Рух — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a tall blue-skinned sea siren with a long scaled serpent tail, spiny fin crown, golden bone armor, an anglerfish lantern glowing above her head, holding a golden trident.
Animation: slithering forward on its serpent tail, side view facing right, looping cycle, 6 frames.
```

#### Атака 1 — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a tall blue-skinned sea siren with a long scaled serpent tail, spiny fin crown, golden bone armor, an anglerfish lantern glowing above her head, holding a golden trident.
Animation: thrusts the trident forward in a fast stab; frame 1-2 wind-up, frame 3-4 the hit with a bright impact, frame 5-6 recovery back to idle pose, front 3/4 view facing right, 6 frames.
```

#### Атака 2 — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a tall blue-skinned sea siren with a long scaled serpent tail, spiny fin crown, golden bone armor, an anglerfish lantern glowing above her head, holding a golden trident.
Animation: coils her tail and sweeps it in a wide arc, splashing water; clear wind-up, strike and recovery, front 3/4 view facing right, 6 frames.
```

#### Особлива атака — 8 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a tall blue-skinned sea siren with a long scaled serpent tail, spiny fin crown, golden bone armor, an anglerfish lantern glowing above her head, holding a golden trident.
Animation: raises her arms and sings, rings of sound and water ripples spread from her, the lantern glows bright; dramatic build-up in the first frames, peak of the effect in the middle, return to idle at the end, front 3/4 view, 8 frames.
```

#### Отримав удар — 3 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a tall blue-skinned sea siren with a long scaled serpent tail, spiny fin crown, golden bone armor, an anglerfish lantern glowing above her head, holding a golden trident.
Animation: taking a hit: recoils backward, body flashes, then returns to stance, front 3/4 view, 3 frames.
```

#### Лють — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a tall blue-skinned sea siren with a long scaled serpent tail, spiny fin crown, golden bone armor, an anglerfish lantern glowing above her head, holding a golden trident.
Animation: rage transformation into the second phase: her fins flare open, her eyes turn bright cyan, water swirls around her tail; ends in a more aggressive pose, front 3/4 view, 6 frames.
```

#### Смерть — 8 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a tall blue-skinned sea siren with a long scaled serpent tail, spiny fin crown, golden bone armor, an anglerfish lantern glowing above her head, holding a golden trident.
Animation: death: she drops the trident, her body turns to water and splashes down into a puddle with sinking bubbles; the last frame shows only a small pile of remains or nothing, front 3/4 view, 8 frames.
```

### Верховний Ліч — `lich` (поверх 50)

Рядок боса: `a tall skeletal lich king in tattered dark purple robes with golden trim, a spiked crown, a glowing violet soul in his ribcage, holding a staff topped with a horned skull, ghostly spirits floating around him`

#### Стійка — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a tall skeletal lich king in tattered dark purple robes with golden trim, a spiked crown, a glowing violet soul in his ribcage, holding a staff topped with a horned skull, ghostly spirits floating around him.
Animation: idle loop, breathing and slight menacing sway, subtle glow pulsing, front 3/4 view facing slightly right, the last frame flows back into the first, 6 frames.
```

#### Рух — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a tall skeletal lich king in tattered dark purple robes with golden trim, a spiked crown, a glowing violet soul in his ribcage, holding a staff topped with a horned skull, ghostly spirits floating around him.
Animation: hovering forward, bobbing gently up and down, no feet touching the ground, side view facing right, looping cycle, 6 frames.
```

#### Атака 1 — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a tall skeletal lich king in tattered dark purple robes with golden trim, a spiked crown, a glowing violet soul in his ribcage, holding a staff topped with a horned skull, ghostly spirits floating around him.
Animation: points the skull staff forward and fires a violet bolt; frame 1-2 wind-up, frame 3-4 the hit with a bright impact, frame 5-6 recovery back to idle pose, front 3/4 view facing right, 6 frames.
```

#### Атака 2 — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a tall skeletal lich king in tattered dark purple robes with golden trim, a spiked crown, a glowing violet soul in his ribcage, holding a staff topped with a horned skull, ghostly spirits floating around him.
Animation: sweeps his bony hand and a ring of violet skulls flies outward; clear wind-up, strike and recovery, front 3/4 view facing right, 6 frames.
```

#### Особлива атака — 8 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a tall skeletal lich king in tattered dark purple robes with golden trim, a spiked crown, a glowing violet soul in his ribcage, holding a staff topped with a horned skull, ghostly spirits floating around him.
Animation: raises the staff high, green-violet runes circle the ground and skeleton hands rise from the floor; dramatic build-up in the first frames, peak of the effect in the middle, return to idle at the end, front 3/4 view, 8 frames.
```

#### Отримав удар — 3 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a tall skeletal lich king in tattered dark purple robes with golden trim, a spiked crown, a glowing violet soul in his ribcage, holding a staff topped with a horned skull, ghostly spirits floating around him.
Animation: taking a hit: recoils backward, body flashes, then returns to stance, front 3/4 view, 3 frames.
```

#### Лють — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a tall skeletal lich king in tattered dark purple robes with golden trim, a spiked crown, a glowing violet soul in his ribcage, holding a staff topped with a horned skull, ghostly spirits floating around him.
Animation: rage transformation into the second phase: his robe tears, the soul in his ribcage burns bright, more ghosts orbit him; ends in a more aggressive pose, front 3/4 view, 6 frames.
```

#### Смерть — 8 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a tall skeletal lich king in tattered dark purple robes with golden trim, a spiked crown, a glowing violet soul in his ribcage, holding a staff topped with a horned skull, ghostly spirits floating around him.
Animation: death: the soul in his chest flickers out, the bones fall apart, the crown and staff drop and the robe collapses into dust; the last frame shows only a small pile of remains or nothing, front 3/4 view, 8 frames.
```

### Коваль Попелу — `ashsmith` (поверх 60)

Рядок боса: `a massive armored demon blacksmith in cracked black iron plate with glowing lava seams, a horned helm with fire eyes, flames on his shoulders, holding a huge burning forge hammer`

#### Стійка — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a massive armored demon blacksmith in cracked black iron plate with glowing lava seams, a horned helm with fire eyes, flames on his shoulders, holding a huge burning forge hammer.
Animation: idle loop, breathing and slight menacing sway, subtle glow pulsing, front 3/4 view facing slightly right, the last frame flows back into the first, 6 frames.
```

#### Рух — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a massive armored demon blacksmith in cracked black iron plate with glowing lava seams, a horned helm with fire eyes, flames on his shoulders, holding a huge burning forge hammer.
Animation: heavy stomping walk, the ground shaking, side view facing right, looping cycle, 6 frames.
```

#### Атака 1 — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a massive armored demon blacksmith in cracked black iron plate with glowing lava seams, a horned helm with fire eyes, flames on his shoulders, holding a huge burning forge hammer.
Animation: raises the hammer and slams it down, a shockwave of sparks bursts out; frame 1-2 wind-up, frame 3-4 the hit with a bright impact, frame 5-6 recovery back to idle pose, front 3/4 view facing right, 6 frames.
```

#### Атака 2 — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a massive armored demon blacksmith in cracked black iron plate with glowing lava seams, a horned helm with fire eyes, flames on his shoulders, holding a huge burning forge hammer.
Animation: swings the hammer sideways in a wide burning arc; clear wind-up, strike and recovery, front 3/4 view facing right, 6 frames.
```

#### Особлива атака — 8 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a massive armored demon blacksmith in cracked black iron plate with glowing lava seams, a horned helm with fire eyes, flames on his shoulders, holding a huge burning forge hammer.
Animation: smashes the ground and molten embers rain down from above; dramatic build-up in the first frames, peak of the effect in the middle, return to idle at the end, front 3/4 view, 8 frames.
```

#### Отримав удар — 3 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a massive armored demon blacksmith in cracked black iron plate with glowing lava seams, a horned helm with fire eyes, flames on his shoulders, holding a huge burning forge hammer.
Animation: taking a hit: recoils backward, body flashes, then returns to stance, front 3/4 view, 3 frames.
```

#### Лють — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a massive armored demon blacksmith in cracked black iron plate with glowing lava seams, a horned helm with fire eyes, flames on his shoulders, holding a huge burning forge hammer.
Animation: rage transformation into the second phase: the armor cracks open, lava pours through the seams, flames grow taller; ends in a more aggressive pose, front 3/4 view, 6 frames.
```

#### Смерть — 8 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a massive armored demon blacksmith in cracked black iron plate with glowing lava seams, a horned helm with fire eyes, flames on his shoulders, holding a huge burning forge hammer.
Animation: death: the hammer falls, the lava inside cools to grey, the armor crumbles into a pile of ash and black slag; the last frame shows only a small pile of remains or nothing, front 3/4 view, 8 frames.
```

### Око Сумніву — `eye` (поверх 70)

Рядок боса: `a floating giant bloodshot eye with a violet iris, surrounded by many dark purple tentacles, a thorny chain halo around it, small floating eyeballs orbiting it`

#### Стійка — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a floating giant bloodshot eye with a violet iris, surrounded by many dark purple tentacles, a thorny chain halo around it, small floating eyeballs orbiting it.
Animation: idle loop, breathing and slight menacing sway, subtle glow pulsing, front 3/4 view facing slightly right, the last frame flows back into the first, 6 frames.
```

#### Рух — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a floating giant bloodshot eye with a violet iris, surrounded by many dark purple tentacles, a thorny chain halo around it, small floating eyeballs orbiting it.
Animation: hovering forward, bobbing gently up and down, no feet touching the ground, side view facing right, looping cycle, 6 frames.
```

#### Атака 1 — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a floating giant bloodshot eye with a violet iris, surrounded by many dark purple tentacles, a thorny chain halo around it, small floating eyeballs orbiting it.
Animation: the iris narrows and fires a straight violet laser beam; frame 1-2 wind-up, frame 3-4 the hit with a bright impact, frame 5-6 recovery back to idle pose, front 3/4 view facing right, 6 frames.
```

#### Атака 2 — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a floating giant bloodshot eye with a violet iris, surrounded by many dark purple tentacles, a thorny chain halo around it, small floating eyeballs orbiting it.
Animation: tentacles lash forward in a whipping strike; clear wind-up, strike and recovery, front 3/4 view facing right, 6 frames.
```

#### Особлива атака — 8 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a floating giant bloodshot eye with a violet iris, surrounded by many dark purple tentacles, a thorny chain halo around it, small floating eyeballs orbiting it.
Animation: the small eyeballs spin around it in a spiral and each fires a tiny bolt; dramatic build-up in the first frames, peak of the effect in the middle, return to idle at the end, front 3/4 view, 8 frames.
```

#### Отримав удар — 3 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a floating giant bloodshot eye with a violet iris, surrounded by many dark purple tentacles, a thorny chain halo around it, small floating eyeballs orbiting it.
Animation: taking a hit: recoils backward, body flashes, then returns to stance, front 3/4 view, 3 frames.
```

#### Лють — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a floating giant bloodshot eye with a violet iris, surrounded by many dark purple tentacles, a thorny chain halo around it, small floating eyeballs orbiting it.
Animation: rage transformation into the second phase: the eye turns red at the edges, tentacles multiply, the chain halo breaks; ends in a more aggressive pose, front 3/4 view, 6 frames.
```

#### Смерть — 8 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a floating giant bloodshot eye with a violet iris, surrounded by many dark purple tentacles, a thorny chain halo around it, small floating eyeballs orbiting it.
Animation: death: the eye closes, tentacles go limp and curl, it sinks and dissolves into violet smoke; the last frame shows only a small pile of remains or nothing, front 3/4 view, 8 frames.
```

### Жрець Багрянцю — `crimson` (поверх 80)

Рядок боса: `a skeletal high priest in ornate crimson robes with gold embroidery and a tall horned mitre, holding a long blood-red scythe in one hand and a golden chalice in the other, red runic sigils floating around him`

#### Стійка — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a skeletal high priest in ornate crimson robes with gold embroidery and a tall horned mitre, holding a long blood-red scythe in one hand and a golden chalice in the other, red runic sigils floating around him.
Animation: idle loop, breathing and slight menacing sway, subtle glow pulsing, front 3/4 view facing slightly right, the last frame flows back into the first, 6 frames.
```

#### Рух — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a skeletal high priest in ornate crimson robes with gold embroidery and a tall horned mitre, holding a long blood-red scythe in one hand and a golden chalice in the other, red runic sigils floating around him.
Animation: gliding forward, the robe trailing behind, side view facing right, looping cycle, 6 frames.
```

#### Атака 1 — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a skeletal high priest in ornate crimson robes with gold embroidery and a tall horned mitre, holding a long blood-red scythe in one hand and a golden chalice in the other, red runic sigils floating around him.
Animation: swings the scythe in a wide diagonal slash; frame 1-2 wind-up, frame 3-4 the hit with a bright impact, frame 5-6 recovery back to idle pose, front 3/4 view facing right, 6 frames.
```

#### Атака 2 — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a skeletal high priest in ornate crimson robes with gold embroidery and a tall horned mitre, holding a long blood-red scythe in one hand and a golden chalice in the other, red runic sigils floating around him.
Animation: raises the chalice and splashes a wave of blood forward; clear wind-up, strike and recovery, front 3/4 view facing right, 6 frames.
```

#### Особлива атака — 8 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a skeletal high priest in ornate crimson robes with gold embroidery and a tall horned mitre, holding a long blood-red scythe in one hand and a golden chalice in the other, red runic sigils floating around him.
Animation: draws a red ritual circle on the ground, sigils glow and spin, he lifts both arms; dramatic build-up in the first frames, peak of the effect in the middle, return to idle at the end, front 3/4 view, 8 frames.
```

#### Отримав удар — 3 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a skeletal high priest in ornate crimson robes with gold embroidery and a tall horned mitre, holding a long blood-red scythe in one hand and a golden chalice in the other, red runic sigils floating around him.
Animation: taking a hit: recoils backward, body flashes, then returns to stance, front 3/4 view, 3 frames.
```

#### Лють — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a skeletal high priest in ornate crimson robes with gold embroidery and a tall horned mitre, holding a long blood-red scythe in one hand and a golden chalice in the other, red runic sigils floating around him.
Animation: rage transformation into the second phase: his robes darken, blood drips from the chalice, the sigils multiply and blaze; ends in a more aggressive pose, front 3/4 view, 6 frames.
```

#### Смерть — 8 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a skeletal high priest in ornate crimson robes with gold embroidery and a tall horned mitre, holding a long blood-red scythe in one hand and a golden chalice in the other, red runic sigils floating around him.
Animation: death: the chalice falls and shatters, he kneels, the robes burn away in red fire and the bones crumble to ash; the last frame shows only a small pile of remains or nothing, front 3/4 view, 8 frames.
```

### Архонт Тріщин — `archon` (поверх 90)

Рядок боса: `a tall knight made of floating dark stone armor plates held together by violet lightning, a glowing void hole in his chest, a crested helm, rock fragments and small black rifts orbiting him`

#### Стійка — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a tall knight made of floating dark stone armor plates held together by violet lightning, a glowing void hole in his chest, a crested helm, rock fragments and small black rifts orbiting him.
Animation: idle loop, breathing and slight menacing sway, subtle glow pulsing, front 3/4 view facing slightly right, the last frame flows back into the first, 6 frames.
```

#### Рух — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a tall knight made of floating dark stone armor plates held together by violet lightning, a glowing void hole in his chest, a crested helm, rock fragments and small black rifts orbiting him.
Animation: hovering forward, bobbing gently up and down, no feet touching the ground, side view facing right, looping cycle, 6 frames.
```

#### Атака 1 — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a tall knight made of floating dark stone armor plates held together by violet lightning, a glowing void hole in his chest, a crested helm, rock fragments and small black rifts orbiting him.
Animation: opens a small rift in front of him and punches through it; frame 1-2 wind-up, frame 3-4 the hit with a bright impact, frame 5-6 recovery back to idle pose, front 3/4 view facing right, 6 frames.
```

#### Атака 2 — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a tall knight made of floating dark stone armor plates held together by violet lightning, a glowing void hole in his chest, a crested helm, rock fragments and small black rifts orbiting him.
Animation: throws a spinning disk-shaped black rift forward; clear wind-up, strike and recovery, front 3/4 view facing right, 6 frames.
```

#### Особлива атака — 8 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a tall knight made of floating dark stone armor plates held together by violet lightning, a glowing void hole in his chest, a crested helm, rock fragments and small black rifts orbiting him.
Animation: teleports: breaks apart into floating stones and reforms in a flash of violet lightning; dramatic build-up in the first frames, peak of the effect in the middle, return to idle at the end, front 3/4 view, 8 frames.
```

#### Отримав удар — 3 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a tall knight made of floating dark stone armor plates held together by violet lightning, a glowing void hole in his chest, a crested helm, rock fragments and small black rifts orbiting him.
Animation: taking a hit: recoils backward, body flashes, then returns to stance, front 3/4 view, 3 frames.
```

#### Лють — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a tall knight made of floating dark stone armor plates held together by violet lightning, a glowing void hole in his chest, a crested helm, rock fragments and small black rifts orbiting him.
Animation: rage transformation into the second phase: the plates separate further, lightning intensifies, the chest void grows; ends in a more aggressive pose, front 3/4 view, 6 frames.
```

#### Смерть — 8 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a tall knight made of floating dark stone armor plates held together by violet lightning, a glowing void hole in his chest, a crested helm, rock fragments and small black rifts orbiting him.
Animation: death: the lightning fails, the stone plates fall one by one and the chest void implodes into nothing; the last frame shows only a small pile of remains or nothing, front 3/4 view, 8 frames.
```

### Владика Безодні — `lord` (поверх 100)

Рядок боса: `the final boss: a giant horned demon king in black spiked armor with huge purple bat wings, a black void orb in his chest, a violet crown, holding a massive glowing violet greatsword, seated on a throne of skulls`

#### Стійка — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: the final boss: a giant horned demon king in black spiked armor with huge purple bat wings, a black void orb in his chest, a violet crown, holding a massive glowing violet greatsword, seated on a throne of skulls.
Animation: idle loop, breathing and slight menacing sway, subtle glow pulsing, front 3/4 view facing slightly right, the last frame flows back into the first, 6 frames.
```

#### Рух — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: the final boss: a giant horned demon king in black spiked armor with huge purple bat wings, a black void orb in his chest, a violet crown, holding a massive glowing violet greatsword, seated on a throne of skulls.
Animation: slow menacing walk forward with wings half open, side view facing right, looping cycle, 6 frames.
```

#### Атака 1 — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: the final boss: a giant horned demon king in black spiked armor with huge purple bat wings, a black void orb in his chest, a violet crown, holding a massive glowing violet greatsword, seated on a throne of skulls.
Animation: rises from the throne and swings the greatsword down in a heavy overhead strike; frame 1-2 wind-up, frame 3-4 the hit with a bright impact, frame 5-6 recovery back to idle pose, front 3/4 view facing right, 6 frames.
```

#### Атака 2 — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: the final boss: a giant horned demon king in black spiked armor with huge purple bat wings, a black void orb in his chest, a violet crown, holding a massive glowing violet greatsword, seated on a throne of skulls.
Animation: sweeps the greatsword horizontally, leaving a violet trail; clear wind-up, strike and recovery, front 3/4 view facing right, 6 frames.
```

#### Особлива атака — 8 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: the final boss: a giant horned demon king in black spiked armor with huge purple bat wings, a black void orb in his chest, a violet crown, holding a massive glowing violet greatsword, seated on a throne of skulls.
Animation: spreads his wings, the chest orb pulls in darkness, then releases a spiral of violet bolts; dramatic build-up in the first frames, peak of the effect in the middle, return to idle at the end, front 3/4 view, 8 frames.
```

#### Отримав удар — 3 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: the final boss: a giant horned demon king in black spiked armor with huge purple bat wings, a black void orb in his chest, a violet crown, holding a massive glowing violet greatsword, seated on a throne of skulls.
Animation: taking a hit: recoils backward, body flashes, then returns to stance, front 3/4 view, 3 frames.
```

#### Лють — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: the final boss: a giant horned demon king in black spiked armor with huge purple bat wings, a black void orb in his chest, a violet crown, holding a massive glowing violet greatsword, seated on a throne of skulls.
Animation: rage transformation into the second phase: stands up from the throne, wings fully open, violet flames burst from the armor and the crown blazes; ends in a more aggressive pose, front 3/4 view, 6 frames.
```

#### Смерть — 8 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: the final boss: a giant horned demon king in black spiked armor with huge purple bat wings, a black void orb in his chest, a violet crown, holding a massive glowing violet greatsword, seated on a throne of skulls.
Animation: death: drops to one knee, the sword cracks, the chest orb collapses inward and his body dissolves into a vortex of violet ash; the last frame shows only a small pile of remains or nothing, front 3/4 view, 8 frames.
```


## Міні-боси

### Вартовий Виводку — `m_brood` (поверх 5)

Рядок боса: `a large dark violet spider with a spiked shell, glowing purple egg sacs, dripping violet venom, a few web strands`

#### Стійка — 4 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a large dark violet spider with a spiked shell, glowing purple egg sacs, dripping violet venom, a few web strands.
Animation: idle loop, breathing and slight menacing sway, subtle glow pulsing, front 3/4 view facing slightly right, the last frame flows back into the first, 4 frames.
```

#### Рух — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a large dark violet spider with a spiked shell, glowing purple egg sacs, dripping violet venom, a few web strands.
Animation: crawling forward on its legs, side view facing right, looping cycle, 6 frames.
```

#### Атака 1 — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a large dark violet spider with a spiked shell, glowing purple egg sacs, dripping violet venom, a few web strands.
Animation: bites forward with its fangs; frame 1-2 wind-up, frame 3-4 the hit with a bright impact, frame 5-6 recovery back to idle pose, front 3/4 view facing right, 6 frames.
```

#### Атака 2 — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a large dark violet spider with a spiked shell, glowing purple egg sacs, dripping violet venom, a few web strands.
Animation: spits a glob of violet venom; clear wind-up, strike and recovery, front 3/4 view facing right, 6 frames.
```

#### Особлива атака — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a large dark violet spider with a spiked shell, glowing purple egg sacs, dripping violet venom, a few web strands.
Animation: shakes its body and spiderlings drop off its back; dramatic build-up in the first frames, peak of the effect in the middle, return to idle at the end, front 3/4 view, 6 frames.
```

#### Отримав удар — 2 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a large dark violet spider with a spiked shell, glowing purple egg sacs, dripping violet venom, a few web strands.
Animation: taking a hit: recoils backward, body flashes, then returns to stance, front 3/4 view, 2 frames.
```

#### Смерть — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a large dark violet spider with a spiked shell, glowing purple egg sacs, dripping violet venom, a few web strands.
Animation: death: curls its legs and collapses, the shell cracks into violet dust; the last frame shows only a small pile of remains or nothing, front 3/4 view, 6 frames.
```

### Заражений Древень — `m_blight` (поверх 15)

Рядок боса: `a corrupted tree creature with dark bark, a glowing violet heart in its chest, a violet-glowing mouth, purple mushrooms on its branches, holding a wooden log club`

#### Стійка — 4 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a corrupted tree creature with dark bark, a glowing violet heart in its chest, a violet-glowing mouth, purple mushrooms on its branches, holding a wooden log club.
Animation: idle loop, breathing and slight menacing sway, subtle glow pulsing, front 3/4 view facing slightly right, the last frame flows back into the first, 4 frames.
```

#### Рух — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a corrupted tree creature with dark bark, a glowing violet heart in its chest, a violet-glowing mouth, purple mushrooms on its branches, holding a wooden log club.
Animation: heavy lumbering walk, swaying its weight, side view facing right, looping cycle, 6 frames.
```

#### Атака 1 — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a corrupted tree creature with dark bark, a glowing violet heart in its chest, a violet-glowing mouth, purple mushrooms on its branches, holding a wooden log club.
Animation: swings the log club in a downward smash; frame 1-2 wind-up, frame 3-4 the hit with a bright impact, frame 5-6 recovery back to idle pose, front 3/4 view facing right, 6 frames.
```

#### Атака 2 — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a corrupted tree creature with dark bark, a glowing violet heart in its chest, a violet-glowing mouth, purple mushrooms on its branches, holding a wooden log club.
Animation: stomps and violet spores puff around it; clear wind-up, strike and recovery, front 3/4 view facing right, 6 frames.
```

#### Особлива атака — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a corrupted tree creature with dark bark, a glowing violet heart in its chest, a violet-glowing mouth, purple mushrooms on its branches, holding a wooden log club.
Animation: its violet heart pulses and spore clouds spread out; dramatic build-up in the first frames, peak of the effect in the middle, return to idle at the end, front 3/4 view, 6 frames.
```

#### Отримав удар — 2 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a corrupted tree creature with dark bark, a glowing violet heart in its chest, a violet-glowing mouth, purple mushrooms on its branches, holding a wooden log club.
Animation: taking a hit: recoils backward, body flashes, then returns to stance, front 3/4 view, 2 frames.
```

#### Смерть — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a corrupted tree creature with dark bark, a glowing violet heart in its chest, a violet-glowing mouth, purple mushrooms on its branches, holding a wooden log club.
Animation: death: the heart goes dark, the bark splits and it falls apart into rotten wood; the last frame shows only a small pile of remains or nothing, front 3/4 view, 6 frames.
```

### Вартовий Уламків — `m_shard` (поверх 25)

Рядок боса: `a stone golem covered in violet crystal growths, a crystal blade on one arm, a glowing violet gem in its chest`

#### Стійка — 4 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a stone golem covered in violet crystal growths, a crystal blade on one arm, a glowing violet gem in its chest.
Animation: idle loop, breathing and slight menacing sway, subtle glow pulsing, front 3/4 view facing slightly right, the last frame flows back into the first, 4 frames.
```

#### Рух — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a stone golem covered in violet crystal growths, a crystal blade on one arm, a glowing violet gem in its chest.
Animation: heavy stomping walk, the ground shaking, side view facing right, looping cycle, 6 frames.
```

#### Атака 1 — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a stone golem covered in violet crystal growths, a crystal blade on one arm, a glowing violet gem in its chest.
Animation: slashes with the crystal blade arm; frame 1-2 wind-up, frame 3-4 the hit with a bright impact, frame 5-6 recovery back to idle pose, front 3/4 view facing right, 6 frames.
```

#### Атака 2 — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a stone golem covered in violet crystal growths, a crystal blade on one arm, a glowing violet gem in its chest.
Animation: punches the ground, crystal spikes erupt in front; clear wind-up, strike and recovery, front 3/4 view facing right, 6 frames.
```

#### Особлива атака — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a stone golem covered in violet crystal growths, a crystal blade on one arm, a glowing violet gem in its chest.
Animation: the crystals on its back glow and fire shards outward; dramatic build-up in the first frames, peak of the effect in the middle, return to idle at the end, front 3/4 view, 6 frames.
```

#### Отримав удар — 2 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a stone golem covered in violet crystal growths, a crystal blade on one arm, a glowing violet gem in its chest.
Animation: taking a hit: recoils backward, body flashes, then returns to stance, front 3/4 view, 2 frames.
```

#### Смерть — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a stone golem covered in violet crystal growths, a crystal blade on one arm, a glowing violet gem in its chest.
Animation: death: the chest gem cracks, it shatters into stone blocks and crystal pieces; the last frame shows only a small pile of remains or nothing, front 3/4 view, 6 frames.
```

### Утоплений Наглядач — `m_drowned` (поверх 35)

Рядок боса: `a drowned knight in rusty armor covered in seaweed, glowing blue eyes in the visor, exposed glowing ribs, holding a heavy rusty anchor on a chain, dripping water`

#### Стійка — 4 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a drowned knight in rusty armor covered in seaweed, glowing blue eyes in the visor, exposed glowing ribs, holding a heavy rusty anchor on a chain, dripping water.
Animation: idle loop, breathing and slight menacing sway, subtle glow pulsing, front 3/4 view facing slightly right, the last frame flows back into the first, 4 frames.
```

#### Рух — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a drowned knight in rusty armor covered in seaweed, glowing blue eyes in the visor, exposed glowing ribs, holding a heavy rusty anchor on a chain, dripping water.
Animation: heavy stomping walk, the ground shaking, side view facing right, looping cycle, 6 frames.
```

#### Атака 1 — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a drowned knight in rusty armor covered in seaweed, glowing blue eyes in the visor, exposed glowing ribs, holding a heavy rusty anchor on a chain, dripping water.
Animation: swings the anchor on its chain in a wide arc; frame 1-2 wind-up, frame 3-4 the hit with a bright impact, frame 5-6 recovery back to idle pose, front 3/4 view facing right, 6 frames.
```

#### Атака 2 — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a drowned knight in rusty armor covered in seaweed, glowing blue eyes in the visor, exposed glowing ribs, holding a heavy rusty anchor on a chain, dripping water.
Animation: slams the anchor down, water splashes outward; clear wind-up, strike and recovery, front 3/4 view facing right, 6 frames.
```

#### Особлива атака — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a drowned knight in rusty armor covered in seaweed, glowing blue eyes in the visor, exposed glowing ribs, holding a heavy rusty anchor on a chain, dripping water.
Animation: pulls the chain back and leaps forward with the anchor raised; dramatic build-up in the first frames, peak of the effect in the middle, return to idle at the end, front 3/4 view, 6 frames.
```

#### Отримав удар — 2 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a drowned knight in rusty armor covered in seaweed, glowing blue eyes in the visor, exposed glowing ribs, holding a heavy rusty anchor on a chain, dripping water.
Animation: taking a hit: recoils backward, body flashes, then returns to stance, front 3/4 view, 2 frames.
```

#### Смерть — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a drowned knight in rusty armor covered in seaweed, glowing blue eyes in the visor, exposed glowing ribs, holding a heavy rusty anchor on a chain, dripping water.
Animation: death: the light in the visor fades, the armor collapses into a puddle with the anchor; the last frame shows only a small pile of remains or nothing, front 3/4 view, 6 frames.
```

### Кістяний Кат — `m_execut` (поверх 45)

Рядок боса: `a tall skeleton executioner in rusty spiked armor and a helmet, a belt of skulls, chains, holding a huge notched executioner axe`

#### Стійка — 4 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a tall skeleton executioner in rusty spiked armor and a helmet, a belt of skulls, chains, holding a huge notched executioner axe.
Animation: idle loop, breathing and slight menacing sway, subtle glow pulsing, front 3/4 view facing slightly right, the last frame flows back into the first, 4 frames.
```

#### Рух — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a tall skeleton executioner in rusty spiked armor and a helmet, a belt of skulls, chains, holding a huge notched executioner axe.
Animation: steady marching walk, side view facing right, looping cycle, 6 frames.
```

#### Атака 1 — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a tall skeleton executioner in rusty spiked armor and a helmet, a belt of skulls, chains, holding a huge notched executioner axe.
Animation: raises the huge axe and chops down; frame 1-2 wind-up, frame 3-4 the hit with a bright impact, frame 5-6 recovery back to idle pose, front 3/4 view facing right, 6 frames.
```

#### Атака 2 — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a tall skeleton executioner in rusty spiked armor and a helmet, a belt of skulls, chains, holding a huge notched executioner axe.
Animation: swings the axe in a horizontal spin; clear wind-up, strike and recovery, front 3/4 view facing right, 6 frames.
```

#### Особлива атака — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a tall skeleton executioner in rusty spiked armor and a helmet, a belt of skulls, chains, holding a huge notched executioner axe.
Animation: drags the axe along the ground, then charges forward; dramatic build-up in the first frames, peak of the effect in the middle, return to idle at the end, front 3/4 view, 6 frames.
```

#### Отримав удар — 2 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a tall skeleton executioner in rusty spiked armor and a helmet, a belt of skulls, chains, holding a huge notched executioner axe.
Animation: taking a hit: recoils backward, body flashes, then returns to stance, front 3/4 view, 2 frames.
```

#### Смерть — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a tall skeleton executioner in rusty spiked armor and a helmet, a belt of skulls, chains, holding a huge notched executioner axe.
Animation: death: the skull falls off, the bones and armor collapse into a heap with the axe; the last frame shows only a small pile of remains or nothing, front 3/4 view, 6 frames.
```

### Шлаковий Голем — `m_slag` (поверх 55)

Рядок боса: `a massive iron furnace golem with smoking chimneys on its back, a glowing furnace grill in its chest, lava cracks, holding a molten forge hammer`

#### Стійка — 4 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a massive iron furnace golem with smoking chimneys on its back, a glowing furnace grill in its chest, lava cracks, holding a molten forge hammer.
Animation: idle loop, breathing and slight menacing sway, subtle glow pulsing, front 3/4 view facing slightly right, the last frame flows back into the first, 4 frames.
```

#### Рух — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a massive iron furnace golem with smoking chimneys on its back, a glowing furnace grill in its chest, lava cracks, holding a molten forge hammer.
Animation: heavy stomping walk, the ground shaking, side view facing right, looping cycle, 6 frames.
```

#### Атака 1 — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a massive iron furnace golem with smoking chimneys on its back, a glowing furnace grill in its chest, lava cracks, holding a molten forge hammer.
Animation: slams the molten hammer down; frame 1-2 wind-up, frame 3-4 the hit with a bright impact, frame 5-6 recovery back to idle pose, front 3/4 view facing right, 6 frames.
```

#### Атака 2 — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a massive iron furnace golem with smoking chimneys on its back, a glowing furnace grill in its chest, lava cracks, holding a molten forge hammer.
Animation: its chest grill opens and spits molten slag; clear wind-up, strike and recovery, front 3/4 view facing right, 6 frames.
```

#### Особлива атака — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a massive iron furnace golem with smoking chimneys on its back, a glowing furnace grill in its chest, lava cracks, holding a molten forge hammer.
Animation: jumps up and lands with a fiery shockwave; dramatic build-up in the first frames, peak of the effect in the middle, return to idle at the end, front 3/4 view, 6 frames.
```

#### Отримав удар — 2 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a massive iron furnace golem with smoking chimneys on its back, a glowing furnace grill in its chest, lava cracks, holding a molten forge hammer.
Animation: taking a hit: recoils backward, body flashes, then returns to stance, front 3/4 view, 2 frames.
```

#### Смерть — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a massive iron furnace golem with smoking chimneys on its back, a glowing furnace grill in its chest, lava cracks, holding a molten forge hammer.
Animation: death: the furnace goes out, the iron body cools grey and crumbles; the last frame shows only a small pile of remains or nothing, front 3/4 view, 6 frames.
```

### Дзеркальний Переслідувач — `m_mirror` (поверх 65)

Рядок боса: `a shadowy wraith with a cracked mirror for a face, flowing dark robes, four arms each holding a glass dagger, floating mirror shards around it`

#### Стійка — 4 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a shadowy wraith with a cracked mirror for a face, flowing dark robes, four arms each holding a glass dagger, floating mirror shards around it.
Animation: idle loop, breathing and slight menacing sway, subtle glow pulsing, front 3/4 view facing slightly right, the last frame flows back into the first, 4 frames.
```

#### Рух — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a shadowy wraith with a cracked mirror for a face, flowing dark robes, four arms each holding a glass dagger, floating mirror shards around it.
Animation: hovering forward, bobbing gently up and down, no feet touching the ground, side view facing right, looping cycle, 6 frames.
```

#### Атака 1 — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a shadowy wraith with a cracked mirror for a face, flowing dark robes, four arms each holding a glass dagger, floating mirror shards around it.
Animation: stabs forward with all four glass daggers; frame 1-2 wind-up, frame 3-4 the hit with a bright impact, frame 5-6 recovery back to idle pose, front 3/4 view facing right, 6 frames.
```

#### Атака 2 — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a shadowy wraith with a cracked mirror for a face, flowing dark robes, four arms each holding a glass dagger, floating mirror shards around it.
Animation: throws a fan of mirror shards; clear wind-up, strike and recovery, front 3/4 view facing right, 6 frames.
```

#### Особлива атака — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a shadowy wraith with a cracked mirror for a face, flowing dark robes, four arms each holding a glass dagger, floating mirror shards around it.
Animation: shatters into mirror shards and reappears in a flash; dramatic build-up in the first frames, peak of the effect in the middle, return to idle at the end, front 3/4 view, 6 frames.
```

#### Отримав удар — 2 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a shadowy wraith with a cracked mirror for a face, flowing dark robes, four arms each holding a glass dagger, floating mirror shards around it.
Animation: taking a hit: recoils backward, body flashes, then returns to stance, front 3/4 view, 2 frames.
```

#### Смерть — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a shadowy wraith with a cracked mirror for a face, flowing dark robes, four arms each holding a glass dagger, floating mirror shards around it.
Animation: death: the mirror face shatters, the shadow body unravels into smoke; the last frame shows only a small pile of remains or nothing, front 3/4 view, 6 frames.
```

### Інквізитор Крові — `m_inquis` (поверх 75)

Рядок боса: `a knight inquisitor in rusty plate armor with a spiked crown helm, red scarf and tattered red robes, holding a bloody halberd, hanging censers and keys on his belt`

#### Стійка — 4 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a knight inquisitor in rusty plate armor with a spiked crown helm, red scarf and tattered red robes, holding a bloody halberd, hanging censers and keys on his belt.
Animation: idle loop, breathing and slight menacing sway, subtle glow pulsing, front 3/4 view facing slightly right, the last frame flows back into the first, 4 frames.
```

#### Рух — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a knight inquisitor in rusty plate armor with a spiked crown helm, red scarf and tattered red robes, holding a bloody halberd, hanging censers and keys on his belt.
Animation: steady marching walk, side view facing right, looping cycle, 6 frames.
```

#### Атака 1 — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a knight inquisitor in rusty plate armor with a spiked crown helm, red scarf and tattered red robes, holding a bloody halberd, hanging censers and keys on his belt.
Animation: thrusts the halberd forward; frame 1-2 wind-up, frame 3-4 the hit with a bright impact, frame 5-6 recovery back to idle pose, front 3/4 view facing right, 6 frames.
```

#### Атака 2 — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a knight inquisitor in rusty plate armor with a spiked crown helm, red scarf and tattered red robes, holding a bloody halberd, hanging censers and keys on his belt.
Animation: swings the halberd overhead in a wide chop; clear wind-up, strike and recovery, front 3/4 view facing right, 6 frames.
```

#### Особлива атака — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a knight inquisitor in rusty plate armor with a spiked crown helm, red scarf and tattered red robes, holding a bloody halberd, hanging censers and keys on his belt.
Animation: lifts a censer and spins, red smoke spreads in a circle; dramatic build-up in the first frames, peak of the effect in the middle, return to idle at the end, front 3/4 view, 6 frames.
```

#### Отримав удар — 2 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a knight inquisitor in rusty plate armor with a spiked crown helm, red scarf and tattered red robes, holding a bloody halberd, hanging censers and keys on his belt.
Animation: taking a hit: recoils backward, body flashes, then returns to stance, front 3/4 view, 2 frames.
```

#### Смерть — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a knight inquisitor in rusty plate armor with a spiked crown helm, red scarf and tattered red robes, holding a bloody halberd, hanging censers and keys on his belt.
Animation: death: drops to his knees, the halberd falls, the robes burn away in red fire; the last frame shows only a small pile of remains or nothing, front 3/4 view, 6 frames.
```

### Вісник Розлому — `m_herald` (поверх 85)

Рядок боса: `a dark armored herald with violet bat wings, horned helm, glowing violet chest core, holding a staff topped with a swirling black portal`

#### Стійка — 4 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a dark armored herald with violet bat wings, horned helm, glowing violet chest core, holding a staff topped with a swirling black portal.
Animation: idle loop, breathing and slight menacing sway, subtle glow pulsing, front 3/4 view facing slightly right, the last frame flows back into the first, 4 frames.
```

#### Рух — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a dark armored herald with violet bat wings, horned helm, glowing violet chest core, holding a staff topped with a swirling black portal.
Animation: hovering forward, bobbing gently up and down, no feet touching the ground, side view facing right, looping cycle, 6 frames.
```

#### Атака 1 — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a dark armored herald with violet bat wings, horned helm, glowing violet chest core, holding a staff topped with a swirling black portal.
Animation: points the portal staff and fires a violet orb; frame 1-2 wind-up, frame 3-4 the hit with a bright impact, frame 5-6 recovery back to idle pose, front 3/4 view facing right, 6 frames.
```

#### Атака 2 — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a dark armored herald with violet bat wings, horned helm, glowing violet chest core, holding a staff topped with a swirling black portal.
Animation: flaps the wings and sends a gust of violet energy; clear wind-up, strike and recovery, front 3/4 view facing right, 6 frames.
```

#### Особлива атака — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a dark armored herald with violet bat wings, horned helm, glowing violet chest core, holding a staff topped with a swirling black portal.
Animation: opens a portal on the ground and steps through it; dramatic build-up in the first frames, peak of the effect in the middle, return to idle at the end, front 3/4 view, 6 frames.
```

#### Отримав удар — 2 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a dark armored herald with violet bat wings, horned helm, glowing violet chest core, holding a staff topped with a swirling black portal.
Animation: taking a hit: recoils backward, body flashes, then returns to stance, front 3/4 view, 2 frames.
```

#### Смерть — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a dark armored herald with violet bat wings, horned helm, glowing violet chest core, holding a staff topped with a swirling black portal.
Animation: death: the portal staff collapses into a point of light, the body is pulled into it; the last frame shows only a small pile of remains or nothing, front 3/4 view, 6 frames.
```

### Посудина Порожнечі — `m_vessel` (поверх 95)

Рядок боса: `a hulking dark armored demon with a gaping black void hole in its torso, horned helm, violet tentacles behind it, holding a long violet glaive`

#### Стійка — 4 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a hulking dark armored demon with a gaping black void hole in its torso, horned helm, violet tentacles behind it, holding a long violet glaive.
Animation: idle loop, breathing and slight menacing sway, subtle glow pulsing, front 3/4 view facing slightly right, the last frame flows back into the first, 4 frames.
```

#### Рух — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a hulking dark armored demon with a gaping black void hole in its torso, horned helm, violet tentacles behind it, holding a long violet glaive.
Animation: heavy stomping walk, the ground shaking, side view facing right, looping cycle, 6 frames.
```

#### Атака 1 — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a hulking dark armored demon with a gaping black void hole in its torso, horned helm, violet tentacles behind it, holding a long violet glaive.
Animation: swings the glaive in a diagonal slash; frame 1-2 wind-up, frame 3-4 the hit with a bright impact, frame 5-6 recovery back to idle pose, front 3/4 view facing right, 6 frames.
```

#### Атака 2 — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a hulking dark armored demon with a gaping black void hole in its torso, horned helm, violet tentacles behind it, holding a long violet glaive.
Animation: the void hole in its chest pulls inward, then blasts violet energy forward; clear wind-up, strike and recovery, front 3/4 view facing right, 6 frames.
```

#### Особлива атака — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a hulking dark armored demon with a gaping black void hole in its torso, horned helm, violet tentacles behind it, holding a long violet glaive.
Animation: tentacles spread out and slam the ground around it; dramatic build-up in the first frames, peak of the effect in the middle, return to idle at the end, front 3/4 view, 6 frames.
```

#### Отримав удар — 2 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a hulking dark armored demon with a gaping black void hole in its torso, horned helm, violet tentacles behind it, holding a long violet glaive.
Animation: taking a hit: recoils backward, body flashes, then returns to stance, front 3/4 view, 2 frames.
```

#### Смерть — 6 кадрів

```
Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark.
Boss: a hulking dark armored demon with a gaping black void hole in its torso, horned helm, violet tentacles behind it, holding a long violet glaive.
Animation: death: the void hole swallows the body from the inside, leaving only falling armor pieces; the last frame shows only a small pile of remains or nothing, front 3/4 view, 6 frames.
```


## Окремі ефекти (без боса)

Для великих атак, які виходять за межі кадру. Підставляй опис ефекту.

```
Pixel art VFX sprite sheet for a 2D top-down dark fantasy roguelike game.
Effect only, no character. [EFFECT DESCRIPTION], [N] frames in a single horizontal row,
evenly spaced, same frame size, effect centered, from first spark to full size to fade out.
Bright saturated colors with a dark outline, readable on a dark dungeon floor.
Solid pure green background (#00FF00), no text, no frame borders.
```

Приклади:
- `a violet shockwave ring spreading on the ground` — Ткач Павутини, Коваль Попелу (помаранчева)
- `a thin violet laser beam with a glowing core` — Око Сумніву, Призма Розлому
- `a red ritual circle with spinning runic sigils` — Жрець Багрянцю
- `a black spinning rift disk with violet lightning edges` — Архонт Тріщин
- `a spiral of violet energy bolts` — Владика Безодні
