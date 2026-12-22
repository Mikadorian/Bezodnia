BASE = """Pixel art sprite sheet for a 2D top-down 3/4 view dark fantasy roguelike game.
Match the attached boss reference exactly: same silhouette, colors, armor, weapon and proportions.
Clean pixel art, crisp 1-pixel dark outline, limited palette, soft shading, no anti-aliasing blur.
Frames arranged in a single horizontal row, evenly spaced, each frame the same size.
Boss centered in each frame, standing on the same baseline, identical scale in every frame.
Leave empty space around the boss so weapons, wings and effects are never cut off.
Solid pure green background (#00FF00), no shadows on the background, no text, no frame borders, no watermark."""

# key, name_uk, floor, look (EN), move kind, attack A, attack B, special, phase2, death
BOSSES = [
 ("weaver","Ткач Павутини",10,"a giant dark violet abyss spider with a spiked armored body, glowing purple egg sacs on its abdomen, eight long spiked legs, purple eyes, strands of white web hanging from its legs",
  "crawl","rears up on its back legs and slams both front legs down, cracking the floor","spits a spray of white sticky web forward in a cone",
  "summons small spiderlings: its egg sacs pulse and burst, tiny spiders spill out","its abdomen splits open with violet light, spikes grow longer, eyes blaze brighter",
  "legs buckle one by one, it flips onto its back, the shell cracks and crumbles into violet dust and web"),
 ("rooteater","Древній Коренеїд",20,"a huge rotten tree monster with a gaping mouth full of wooden fangs, twisted root legs, long branch arms with claws, glowing green eyes, mushrooms and moss growing on its bark",
  "lumber","swings a heavy root arm in a wide horizontal sweep","stomps and roots burst out of the ground in a line in front of it",
  "roars with its mouth wide open, spitting a rain of green spores and seeds up into the air","bark splits, poisonous green light leaks from the cracks, more mushrooms sprout across its body",
  "it groans, roots wither and blacken, it collapses forward and breaks apart into dry wood chips and dust"),
 ("prism","Призма Розлому",30,"a floating cluster of jagged violet crystals around a swirling black void core, two detached crystal claws hovering at its sides, crackling purple lightning",
  "float","the crystal claws strike forward together while lightning arcs between them","the void core flashes and fires a ring of crystal shards outward in all directions",
  "the crystals spin around the core faster and faster, then the core emits a thin violet beam","crystals split into more pieces, the void core grows larger and the lightning turns white-violet",
  "the void core collapses inward, crystals shatter outward into a burst of glittering shards that fade away"),
 ("siren","Сирена Глибин",40,"a tall blue-skinned sea siren with a long scaled serpent tail, spiny fin crown, golden bone armor, an anglerfish lantern glowing above her head, holding a golden trident",
  "slither","thrusts the trident forward in a fast stab","coils her tail and sweeps it in a wide arc, splashing water",
  "raises her arms and sings, rings of sound and water ripples spread from her, the lantern glows bright","her fins flare open, her eyes turn bright cyan, water swirls around her tail",
  "she drops the trident, her body turns to water and splashes down into a puddle with sinking bubbles"),
 ("lich","Верховний Ліч",50,"a tall skeletal lich king in tattered dark purple robes with golden trim, a spiked crown, a glowing violet soul in his ribcage, holding a staff topped with a horned skull, ghostly spirits floating around him",
  "float","points the skull staff forward and fires a violet bolt","sweeps his bony hand and a ring of violet skulls flies outward",
  "raises the staff high, green-violet runes circle the ground and skeleton hands rise from the floor","his robe tears, the soul in his ribcage burns bright, more ghosts orbit him",
  "the soul in his chest flickers out, the bones fall apart, the crown and staff drop and the robe collapses into dust"),
 ("ashsmith","Коваль Попелу",60,"a massive armored demon blacksmith in cracked black iron plate with glowing lava seams, a horned helm with fire eyes, flames on his shoulders, holding a huge burning forge hammer",
  "stomp","raises the hammer and slams it down, a shockwave of sparks bursts out","swings the hammer sideways in a wide burning arc",
  "smashes the ground and molten embers rain down from above","the armor cracks open, lava pours through the seams, flames grow taller",
  "the hammer falls, the lava inside cools to grey, the armor crumbles into a pile of ash and black slag"),
 ("eye","Око Сумніву",70,"a floating giant bloodshot eye with a violet iris, surrounded by many dark purple tentacles, a thorny chain halo around it, small floating eyeballs orbiting it",
  "float","the iris narrows and fires a straight violet laser beam","tentacles lash forward in a whipping strike",
  "the small eyeballs spin around it in a spiral and each fires a tiny bolt","the eye turns red at the edges, tentacles multiply, the chain halo breaks",
  "the eye closes, tentacles go limp and curl, it sinks and dissolves into violet smoke"),
 ("crimson","Жрець Багрянцю",80,"a skeletal high priest in ornate crimson robes with gold embroidery and a tall horned mitre, holding a long blood-red scythe in one hand and a golden chalice in the other, red runic sigils floating around him",
  "glide","swings the scythe in a wide diagonal slash","raises the chalice and splashes a wave of blood forward",
  "draws a red ritual circle on the ground, sigils glow and spin, he lifts both arms","his robes darken, blood drips from the chalice, the sigils multiply and blaze",
  "the chalice falls and shatters, he kneels, the robes burn away in red fire and the bones crumble to ash"),
 ("archon","Архонт Тріщин",90,"a tall knight made of floating dark stone armor plates held together by violet lightning, a glowing void hole in his chest, a crested helm, rock fragments and small black rifts orbiting him",
  "float","opens a small rift in front of him and punches through it","throws a spinning disk-shaped black rift forward",
  "teleports: breaks apart into floating stones and reforms in a flash of violet lightning","the plates separate further, lightning intensifies, the chest void grows",
  "the lightning fails, the stone plates fall one by one and the chest void implodes into nothing"),
 ("lord","Владика Безодні",100,"the final boss: a giant horned demon king in black spiked armor with huge purple bat wings, a black void orb in his chest, a violet crown, holding a massive glowing violet greatsword, seated on a throne of skulls",
  "rise","rises from the throne and swings the greatsword down in a heavy overhead strike","sweeps the greatsword horizontally, leaving a violet trail",
  "spreads his wings, the chest orb pulls in darkness, then releases a spiral of violet bolts","stands up from the throne, wings fully open, violet flames burst from the armor and the crown blazes",
  "drops to one knee, the sword cracks, the chest orb collapses inward and his body dissolves into a vortex of violet ash"),
]
MINIS = [
 ("m_brood","Вартовий Виводку",5,"a large dark violet spider with a spiked shell, glowing purple egg sacs, dripping violet venom, a few web strands","crawl","bites forward with its fangs","spits a glob of violet venom","shakes its body and spiderlings drop off its back","curls its legs and collapses, the shell cracks into violet dust"),
 ("m_blight","Заражений Древень",15,"a corrupted tree creature with dark bark, a glowing violet heart in its chest, a violet-glowing mouth, purple mushrooms on its branches, holding a wooden log club","lumber","swings the log club in a downward smash","stomps and violet spores puff around it","its violet heart pulses and spore clouds spread out","the heart goes dark, the bark splits and it falls apart into rotten wood"),
 ("m_shard","Вартовий Уламків",25,"a stone golem covered in violet crystal growths, a crystal blade on one arm, a glowing violet gem in its chest","stomp","slashes with the crystal blade arm","punches the ground, crystal spikes erupt in front","the crystals on its back glow and fire shards outward","the chest gem cracks, it shatters into stone blocks and crystal pieces"),
 ("m_drowned","Утоплений Наглядач",35,"a drowned knight in rusty armor covered in seaweed, glowing blue eyes in the visor, exposed glowing ribs, holding a heavy rusty anchor on a chain, dripping water","stomp","swings the anchor on its chain in a wide arc","slams the anchor down, water splashes outward","pulls the chain back and leaps forward with the anchor raised","the light in the visor fades, the armor collapses into a puddle with the anchor"),
 ("m_execut","Кістяний Кат",45,"a tall skeleton executioner in rusty spiked armor and a helmet, a belt of skulls, chains, holding a huge notched executioner axe","march","raises the huge axe and chops down","swings the axe in a horizontal spin","drags the axe along the ground, then charges forward","the skull falls off, the bones and armor collapse into a heap with the axe"),
 ("m_slag","Шлаковий Голем",55,"a massive iron furnace golem with smoking chimneys on its back, a glowing furnace grill in its chest, lava cracks, holding a molten forge hammer","stomp","slams the molten hammer down","its chest grill opens and spits molten slag","jumps up and lands with a fiery shockwave","the furnace goes out, the iron body cools grey and crumbles"),
 ("m_mirror","Дзеркальний Переслідувач",65,"a shadowy wraith with a cracked mirror for a face, flowing dark robes, four arms each holding a glass dagger, floating mirror shards around it","float","stabs forward with all four glass daggers","throws a fan of mirror shards","shatters into mirror shards and reappears in a flash","the mirror face shatters, the shadow body unravels into smoke"),
 ("m_inquis","Інквізитор Крові",75,"a knight inquisitor in rusty plate armor with a spiked crown helm, red scarf and tattered red robes, holding a bloody halberd, hanging censers and keys on his belt","march","thrusts the halberd forward","swings the halberd overhead in a wide chop","lifts a censer and spins, red smoke spreads in a circle","drops to his knees, the halberd falls, the robes burn away in red fire"),
 ("m_herald","Вісник Розлому",85,"a dark armored herald with violet bat wings, horned helm, glowing violet chest core, holding a staff topped with a swirling black portal","float","points the portal staff and fires a violet orb","flaps the wings and sends a gust of violet energy","opens a portal on the ground and steps through it","the portal staff collapses into a point of light, the body is pulled into it"),
 ("m_vessel","Посудина Порожнечі",95,"a hulking dark armored demon with a gaping black void hole in its torso, horned helm, violet tentacles behind it, holding a long violet glaive","stomp","swings the glaive in a diagonal slash","the void hole in its chest pulls inward, then blasts violet energy forward","tentacles spread out and slam the ground around it","the void hole swallows the body from the inside, leaving only falling armor pieces"),
]
MOVE = {"crawl":"crawling forward on its legs","lumber":"heavy lumbering walk, swaying its weight","float":"hovering forward, bobbing gently up and down, no feet touching the ground","slither":"slithering forward on its serpent tail","glide":"gliding forward, the robe trailing behind","stomp":"heavy stomping walk, the ground shaking","rise":"slow menacing walk forward with wings half open","march":"steady marching walk"}

def anim(title, frames, desc, extra=""):
    return f"#### {title} — {frames} кадрів\n\n```\n{BASE}\nBoss: [{{B}}].\nAnimation: {desc}, {frames} frames.{extra}\n```\n"

out=[]
out.append("""# Безодня 2 — промпти для анімації босів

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
""" + BASE + """
```
""")

def boss_section(b, big):
    key,name,floor,look,mv,a1,a2,sp,*rest = b
    s=[f"### {name} — `{key}` (поверх {floor})\n", f"Рядок боса: `{look}`\n"]
    ph = rest[0] if big else None; death = rest[-1]
    fr = (6,6,6,6,8,3,6,8) if big else (4,6,6,6,6,2,0,6)
    s.append(anim("Стійка", fr[0], "idle loop, breathing and slight menacing sway, subtle glow pulsing, front 3/4 view facing slightly right, the last frame flows back into the first"))
    s.append(anim("Рух", fr[1], f"{MOVE[mv]}, side view facing right, looping cycle"))
    s.append(anim("Атака 1", fr[2], f"{a1}; frame 1-2 wind-up, frame 3-4 the hit with a bright impact, frame 5-6 recovery back to idle pose, front 3/4 view facing right"))
    s.append(anim("Атака 2", fr[3], f"{a2}; clear wind-up, strike and recovery, front 3/4 view facing right"))
    s.append(anim("Особлива атака", fr[4], f"{sp}; dramatic build-up in the first frames, peak of the effect in the middle, return to idle at the end, front 3/4 view"))
    s.append(anim("Отримав удар", fr[5], "taking a hit: recoils backward, body flashes, then returns to stance, front 3/4 view"))
    if big: s.append(anim("Лють", fr[6], f"rage transformation into the second phase: {ph}; ends in a more aggressive pose, front 3/4 view"))
    s.append(anim("Смерть", fr[7], f"death: {death}; the last frame shows only a small pile of remains or nothing, front 3/4 view"))
    return "\n".join(s).replace("[{B}]", look)

out.append("\n## Великі боси\n")
for b in BOSSES: out.append(boss_section(b, True))
out.append("\n## Міні-боси\n")
for b in MINIS: out.append(boss_section(b, False))
out.append("""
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
""")
open('/home/claude/out/BOSS_ANIMATION_PROMPTS.md','w').write("\n".join(out))
