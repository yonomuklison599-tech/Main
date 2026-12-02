---
name: anti-slop-docs
description: "Règles pour des slides, PDF, documents, affiches et CV qui ne font pas « IA ». Pour toute création ou refonte de ces supports, ou toute demande « moins IA » / « plus pro »."
---

# Anti-slop docs

## Quand l'utiliser

Pour toute création ou refonte de slides (pptx), PDF, document mis en page, affiche ou CV, et dès que l'utilisateur demande quelque chose de « moins IA », « plus pro », « plus designé », « plus clean » ou « plus premium ». S'utilise EN PLUS des skills de format (pptx, pdf, docx) : eux fabriquent le fichier, celui-ci décide de l'allure. Si une marque est nommée, awesome-design-md fournit le style et ces règles s'appliquent par-dessus. Pas pour les sites web (hallmark) ni les vidéos (studio-video).

Inspiré de la philosophie du skill Hallmark (Together AI, licence MIT), adapté aux documents
et aux slides.

But : un document qui a l'air **fait par quelqu'un qui a du goût**, pas sorti d'un générateur.

## 0. Avant de produire

- **Le contenu d'abord.** Identifie le message principal en une phrase, le public et
  l'action attendue. Si ce n'est pas clair et que la demande est importante, pose ces questions
  en un seul bloc (pas de deuxième phase de questions si cadrage a déjà été fait).
- **Refonte d'un fichier existant** : lis-le en entier, garde le fond (faits, chiffres,
  structure utile), refais la forme. Liste ce que tu as supprimé ou fusionné.
- **Le style** :
  1. une marque est nommée → lis son `DESIGN.md` (skill awesome-design-md) : il fait foi pour
     les couleurs, les polices et l'ambiance ;
  2. l'utilisateur a une charte ou un modèle → il fait foi ;
  3. sinon, **choisis une direction franche** et annonce-la en une ligne : éditorial,
     minimal suisse, sombre premium, chaleureux, brutaliste, technique… « Propre et moderne »
     n'est pas une direction.

## 1. Le plancher (règles non négociables)

**Priorité** : si un `DESIGN.md` de marque ou une charte est utilisé, il l'emporte sur les choix
de **style** ci-dessous (polices, couleurs, casse des étiquettes, arrondis). Les règles de
**contenu**, de **mise en page** et la **vérification** s'appliquent toujours.

**Contenu**
1. **Une idée par slide / par section.** Si une slide a deux idées, fais-en deux.
2. **Titres qui affirment** : « Les ventes ont doublé en 6 mois », pas « Ventes ».
3. **Peu de texte** : environ 30 mots maximum par slide hors notes ; jamais un paragraphe
   lu à voix haute. Le détail va dans les notes de l'orateur.
4. **Jamais inventer** un chiffre, une citation, un témoignage, un logo client ou une
   étude. Une donnée absente = un emplacement marqué `[à compléter]`.
5. Pas de formules creuses d'IA : « Dans un monde en constante évolution », « plongeons »,
   « révolutionner », « synergie », « en conclusion ». Pas de slide « Merci ! Des questions ? »
   générique : finir sur le message clé ou l'action attendue.

**Typographie**
6. **Deux familles de polices au maximum** (une pour les titres, une pour le texte). Polices
   de qualité et disponibles : Inter, Manrope, IBM Plex, Source Serif, Fraunces, DM Sans,
   Space Grotesk… Jamais Comic Sans, Papyrus, ni un mélange arbitraire.
7. **Hiérarchie nette** : écart de taille franc entre titre et texte (au moins ×1,8).
   Titres en une seule graisse et une seule couleur. Corps ≥ 18 pt en slide, ≥ 10 pt en print.
8. **Pas de mot en italique ou en couleur au milieu d'un titre** pour « faire design ».
9. **Pas de petites étiquettes en CAPITALES espacées** au-dessus des titres (le « surtitre »
   typique des IA). Pas de texte justifié en slide.

**Couleur et surfaces**
10. **Palette restreinte** : un fond, une couleur de texte, une seule couleur d'accent
    (deux au maximum), utilisée avec parcimonie pour ce qui compte.
11. **Interdits** : dégradé violet-bleu ou arc-en-ciel, fond à dégradé « tech », ombres
    portées lourdes, cartes dans des cartes, bordures arrondies partout, effets 3D, reflets.
12. Contraste lisible (texte sur fond ≥ 4,5:1).

**Icônes et images**
13. **Jamais d'emoji en guise d'icône**, jamais de clipart, jamais une rangée de trois icônes
    génériques au-dessus de trois colonnes de texte (la mise en page « IA » par excellence).
14. **Montrer plutôt que décrire** : une vraie photo, une capture, un schéma, un chiffre
    énorme valent mieux qu'une liste. Images de l'utilisateur en priorité ; sinon un
    emplacement clairement marqué, jamais une image hors sujet.
15. **Puces** : pas plus de 3 à 4 par slide, et pas sur toutes les slides. Varier : chiffre
    clé, citation, comparaison avant/après, schéma, image pleine page, tableau sobre.

**Mise en page**
16. **Une grille** : marges identiques partout (généreuses, ≥ 6 % de la largeur), éléments
    alignés sur les mêmes lignes d'une slide à l'autre. Titres toujours au même endroit.
17. **Du vide** : l'espace blanc fait partie du design. Ne pas remplir pour remplir.
18. **Variété maîtrisée** : 3 à 5 gabarits de slides qui reviennent (titre, idée + visuel,
    chiffre clé, comparaison, citation), pas 20 mises en page différentes ni 20 fois la même.
19. **Graphiques** : un seul message par graphique, écrit dans le titre ; pas de 3D, pas de
    camembert à plus de 4 parts, légende directe sur les courbes, axes discrets.

## 2. Vérification avant de livrer (obligatoire)

1. **Regarde le rendu réel** : convertis le fichier en images (par exemple
   `soffice --headless --convert-to pdf` puis `pdftoppm -png -r 50`), ou utilise les outils
   d'aperçu du skill de format. Regarde **chaque page**.
2. Traque : texte qui déborde ou est coupé, éléments non alignés, police de secours qui a
   remplacé la bonne, contraste faible, slide trop chargée, image déformée, numéros de page
   absents ou incohérents, une règle du plancher enfreinte.
3. Corrige, puis vérifie à nouveau les pages modifiées.
4. **Livraison** : le fichier, la direction choisie en une ligne, ce que tu as vérifié, les
   emplacements `[à compléter]` restants, et ce que tu n'as pas pu vérifier. Ne prétends
   jamais avoir vérifié ce que tu n'as pas regardé.
