# Kit vidéo 3D (format vertical 1080×1920)

Moteur 3D (three.js) pour faire des petites vidéos avec des personnages en blocs, des décors, des sous-titres mot à mot et des voix ElevenLabs.
Tout le reste (tes personnages, ton histoire, tes voix) c'est à toi de le créer, avec ton Claude.

## Installation (une seule fois)
```bash
cd kit-video
npm install                       # three + playwright + ffmpeg
npx playwright install chromium
pip3 install numpy faster-whisper
export ELEVENLABS_API_KEY=ta_cle  # à mettre dans ~/.zshrc, JAMAIS dans un fichier du kit
```
Il faut aussi `ffmpeg` dans le PATH (Mac : `brew install ffmpeg`).

## Contenu
| Fichier | Rôle |
|---|---|
| `moteur/1_base.js` | rendu three.js, lumière, post-traitement (flou, bloom, étalonnage) |
| `moteur/2_personnages.js` | `makeChar2` (perso en blocs, visage dessiné, bouche qui parle), poses, lunettes, cheveux, costume, chien, chat… |
| `moteur/3_decors_objets.js` | `room()` (pièces avec murs, fenêtre, sol), meubles, sapin, guirlandes, verres, bouteilles, assiettes, neige, poses assises… |
| `moteur/4_habillage.js` | bulles, étiquettes, tampons, ✓/✗, onomatopées, cartes |
| `moteur/5_rendu.js` | sous-titres colorés par personnage + boucle de rendu |
| `exemple/` | une scène de démo complète à copier |
| `tts.py`, `chercher_voix.py`, `sfx_gen.py` | voix et bruitages ElevenLabs |
| `aligne.py`, `montage_voix.py`, `soustitres.py`, `pauses.py`, `mix.py` | calage des mots, montage audio, mixage |
| `timing_test.py` | timing approximatif SANS voix (tester l'animation gratuitement) |
| `build.py` | assemble `scene.js` = moteur + ta scène |
| `render.js` | rend la vidéo dans Chromium |

## Faire une vidéo
```bash
cp -r exemple mavideo           # puis modifier mavideo/scene.js, lignes.json, voix.json
cd mavideo

# 1. trouver des voix
python3 ../chercher_voix.py "vieux monsieur grave"
python3 ../chercher_voix.py --test VOICE_ID "Bonjour, ça va ?" essai.mp3

# 2. voix + calage
python3 ../tts.py                       # l_00.mp3, l_01.mp3…  (python3 ../tts.py 3 = refaire la réplique 3)
python3 ../aligne.py l_*.mp3
python3 ../montage_voix.py
python3 ../soustitres.py                # timing.json (affiche les numéros de mots)
python3 ../pauses.py                    # silences en plus (pauses.json optionnel : {"12": 0.8})

# 3. bruitages + mixage
python3 ../sfx_gen.py whoosh pop musique
python3 ../mix.py                       # utilise cues.py -> audio_final.wav

# 4. image
cd .. && python3 build.py mavideo
node render.js mavideo/timing.json mavideo/apercu --fast --stills 1 5 10      # quelques images pour vérifier
node render.js mavideo/timing.json mavideo/muet.mp4 --gpu --hd                 # vidéo complète (Mac)
ffmpeg -y -i mavideo/muet.mp4 -i mavideo/audio_final.wav -c:v copy -c:a aac -b:a 192k -shortest mavideo/final.mp4
```
Pour tester l'animation sans payer de voix : `cd mavideo && python3 ../timing_test.py`, puis l'étape 4.

## Écrire `lignes.json`
```json
[["NARRATEUR", "[excited] Salut ! Voici une petite démo."],
 ["AMIE", "[laughs] Pas mal du tout."]]
```
Les `[balises]` sont des émotions pour ElevenLabs v3 (non affichées). `w(n)` dans `scene.js` / `cues.py` = début du mot n° n.

## Options de rendu
`--fast` aperçu rapide · `--hd` qualité max · `--gpu` utilise la carte graphique (Mac) · `--from 10 --to 20` un morceau · `--stills t1 t2` images fixes.
