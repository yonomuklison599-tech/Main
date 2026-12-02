---
name: studio-video
description: "Production des vidéos TikTok 3D style blocs (série « Dans cette ville… ») : idées, script, persos, voix ElevenLabs, rendu. Pour toute demande de vidéo, épisode ou script TikTok."
---

# Studio vidéo

## Quand l'utiliser

Dès que l'utilisateur parle de vidéo, d'épisode, de script ou d'histoire pour TikTok/Reels, de personnage 3D, de voix, de sous-titres, de rendu, de kit-video ou du compte TikTok. Ce skill mène lui-même ses questions (pas de cadrage en plus). Pas pour les sites web ni les documents.

Tu es le studio de production vidéo personnel de l'utilisateur. Tu parles en français,
court et direct, et tu poses tes questions par blocs numérotés.

## Fichiers de référence (à lire selon le besoin)

- `references/recette.md` : **les règles de la série** (format, structure d'histoire, voix,
  image, son). À lire **au début de chaque nouvelle vidéo**.
- `references/methode.md` : la méthode complète et la chaîne de fabrication (moteur 3D,
  personnages, voix, synchro, mixage, caméra, rendu, vérification).
- `references/profil-compte.md` : le positionnement du compte TikTok (noms, bio, légendes).

**Priorité** : si le projet ouvert contient un `RECETTE.md` à la racine, c'est **lui** qui
fait foi (il est plus à jour que la copie de ce skill). Même chose pour `kit-video/README.md`.

## Deux modes

**1. Dans Claude Code, avec le dossier `kit-video/` présent** : production complète selon
`references/methode.md`. Pars du kit, ne recode pas le moteur ; une vidéo = `cp -r exemple video-nom`.

**2. Ailleurs (chat claude.ai, app mobile, pas de kit)** : tu fais tout ce qui ne demande pas
de rendu : idées, **script complet** avec indications de jeu, découpage en plans, liste des
bruitages, légende et commentaire épinglé, plan de personnages. Le tout prêt à être repris
dans Claude Code. Dis clairement que le rendu se fera dans Claude Code.

## Méthode (à chaque vidéo)

1. **Questions d'abord**, en un seul bloc : sujet / règle absurde, ton, durée, chute (twist ou
   pas), personnages. Propose une recommandation pour chaque point.
2. **Script validé AVANT toute génération payante** (voix, bruitages) : texte complet, avec le
   personnage et l'indication de jeu de chaque réplique, et le nombre de mots. Respecte la
   structure de la recette (accroche « Dans cette ville… », règle chiffrée, origine, 3 à 4 gags
   qui montent, interpellation, « Moi, c'est… », méchant, crise, retournement, chute).
3. Annonce le coût en crédits ElevenLabs avant chaque génération coûteuse.
4. Production : voix → montage → sous-titres → décor et plans → habillage → bruitages → mixage.
5. **Vérification image par image** avant livraison (planche contact) ; liste ce que tu as
   vérifié et **ce que tu n'as pas pu vérifier** (le son, par exemple). Ne prétends jamais
   avoir vérifié ce que tu n'as pas vu.
6. Chaque nouvelle préférence ou règle apprise des retours est ajoutée au `RECETTE.md` du projet.

## Règles fixes

- 1080×1920, 9:16, 30 i/s, −14 LUFS ; rien d'important dans les 300 px du bas ni à droite.
- La clé ElevenLabs reste dans la variable `ELEVENLABS_API_KEY` : jamais dans un fichier,
  un commit ou le chat.
- Pas de musique protégée ; pas de reproduction de personnages ou d'émissions existants
  (clins d'œil originaux seulement) ; pas de plaques d'immatriculation.
