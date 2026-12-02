# Pack de skills : à importer une seule fois sur claude.ai

| Skill | Se déclenche quand… | Ne se déclenche PAS quand… |
|---|---|---|
| `studio-video` | tu parles de vidéo TikTok, épisode, script, perso 3D, voix, rendu | site web, document |
| `awesome-design-md` | tu **nommes une marque** dont tu veux le style (« DA Apple ») | aucune marque nommée |
| `hallmark` | tu demandes un **site / page web / interface** | vidéo, doc, slides, affiche |
| `anti-slop-docs` | **slides, PDF, document, affiche, CV**, ou « moins IA / plus pro » | site web, vidéo |
| `cadrage` | grosse création floue → questions avant de produire | petite demande, demande précise, « vas-y », vidéo ou site (ils posent leurs propres questions) |

Combinaisons prévues :
- « Site dans la DA Apple » → awesome-design-md fournit le style, hallmark construit le site en le respectant.
- « Présentation dans la DA Nike » → awesome-design-md (style) + anti-slop-docs (qualité) + pptx intégré (fichier).
- « Refais cette présentation pour qu'elle fasse moins IA » → anti-slop-docs + pptx intégré.
- « Nouvelle vidéo Dans cette ville » → studio-video seul.

## Installation (une seule fois, depuis le Mac)

1. Ouvrir **claude.ai/customize/skills** dans le navigateur.
   Si la page est vide ou grisée : claude.ai → Paramètres → Capacités → activer
   « Exécution de code et création de fichiers » (ou « Créer et modifier des fichiers »).
2. **+** → **Créer un skill** → **Importer un skill** → choisir un ZIP. Recommencer pour les 5.
3. Vérifier que les 5 sont activés.

Ils sont alors disponibles dans le chat, Cowork et Claude Code (synchronisation automatique,
Claude Code v2.1.273 ou plus récent ; taper `/skills` pour vérifier).

## Les copies dans le dépôt

Les mêmes skills sont dans `.claude/skills/` : les sessions Claude Code ouvertes sur ce dépôt
les chargent automatiquement (une fois la branche fusionnée dans la branche principale).

Si `RECETTE.md` change, régénérer `studio-video.zip` pour mettre la copie à jour
(dans Claude Code, la version du dépôt est toujours prioritaire).
