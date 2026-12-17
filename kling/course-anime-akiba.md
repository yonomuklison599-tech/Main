# Course anime à Akihabara — prompts Kling

Référence : reel @by.shlabu (40 s, 16:9, style anime, « One prompt, consecutive 45 second clip »).
Même concept et même rythme, mais **personnages et design originaux** (on ne copie pas l'héroïne du reel).

## L'histoire (8 temps, ~40 s)

| # | Temps | Plan | Réplique (sous-titre FR) |
|---|---|---|---|
| 1 | 0–4 s | Intérieur coupé orange : Hana, l'air innocent, boit une brique de jus au feu rouge | — |
| 2 | 4–8 s | Une berline noire tunée s'arrête à côté, vitre baissée, 4 voyous hilares | « T'as trouvé cette épave où ? » / « Il te manque un phare ! » |
| 3 | 8–14 s | Hana, timide, mains sur le volant rose | « Vous avez de la chance… J'aimerais trop avoir une voiture comme la vôtre… » |
| 4 | 14–18 s | Gros plan, sourire doux | « Alors… on fait la course ? Le gagnant prend la voiture de l'autre. » |
| 5 | 18–22 s | Le chef à lunettes noires ricane | « Tu vas rentrer à pied en pleurant ! » |
| 6 | 22–27 s | Très gros plan : son regard devient diabolique. Son doigt appuie sur un bouton rouge caché | — |
| 7 | 27–33 s | Feu vert. Le coupé orange fait un burn, fumée, et disparaît. La berline cale dans un nuage de fumée | — |
| 8 | 33–40 s | Les 4 voyous sur le trottoir, en larmes. Hana repart dans **leur** berline noire, leur fait coucou | « Rentrez bien ! » |

## Prompt principal (un seul prompt multi-plans, en anglais : Kling le suit mieux)

```
High-quality Japanese TV anime style, 2D cel shading, vibrant colors, cinematic 16:9, sunny day in a dense Tokyo electronics district street full of colorful signboards. One continuous story told in consecutive shots, consistent characters and cars across all shots.

Characters:
- HANA: petite young woman, pastel pink-to-lilac hair in two messy buns, big amber eyes, oversized mustard-yellow hoodie with a small cat patch, looks sweet and harmless.
- THE GANG: four loud street racers in a matte black tuned sedan. Leader: grey slicked-back hair, aviator sunglasses, red bomber jacket, gold chain. Others: buzz-cut guy in red tracksuit smoking, bald guy in black beanie, long-haired guy in purple floral shirt.
- HANA'S CAR: an old orange 1990s Japanese sports coupe with one missing headlight, fluffy pink steering wheel cover, pink seats, a small charm hanging from the mirror. No license plates.

Shot 1: interior, Hana sips a juice box at a red light, calm and innocent.
Shot 2: low angle, the matte black sedan rolls up next to her, window down, the gang laughs and points at her car, mocking.
Shot 3: Hana looks up shyly, hands together, admiring their car, sparkles and soft pink bokeh.
Shot 4: close-up on Hana, gentle smile, she suggests a race.
Shot 5: the leader lowers his sunglasses and grins arrogantly.
Shot 6: extreme close-up, Hana's eyes narrow, shadow over her face, evil smirk; then close-up of her finger pressing a hidden glowing red button under the dashboard.
Shot 7: traffic light turns green, the orange coupe does a huge burnout with white tire smoke and launches away at insane speed, exhaust flames, the black sedan is left behind in the smoke.
Shot 8: the four gang members stand on the sidewalk crying comically with streaming anime tears, while Hana drives away in THEIR black sedan, waving cheerfully out the window.

Dynamic camera, smooth transitions between shots, expressive anime faces, comedic timing.
```

**Prompt négatif :** `realistic, 3D render, live action, blurry, deformed hands, extra fingers, text, watermark, license plate, logo, inconsistent character design`

## Si Kling coupe ou mélange les plans (plan B)

Générer en 3 clips enchaînés (image de fin du clip N = image de départ du clip N+1) :
- **Clip A (plans 1–3)** : mêmes descriptions de personnages + plans 1, 2, 3.
- **Clip B (plans 4–6)** : idem + plans 4, 5, 6.
- **Clip C (plans 7–8)** : idem + plans 7, 8.

Astuce cohérence : générer d'abord une image de Hana dans sa voiture (mode image) et l'utiliser comme image de départ / référence personnage dans les 3 clips.

## Après Kling (fait ici)

- Sous-titres FR incrustés (style du reel : jaune, contour noir, en bas — remonté de 300 px en 9:16).
- Voix ElevenLabs (Hana douce → diabolique, chef moqueur) si Kling ne génère pas de dialogues.
- Bruitages : moteur qui rugit, burn, crissement, pleurs comiques. Pas de musique protégée.
- Version 9:16 pour TikTok/Reels (recadrage ou bandes floutées).
