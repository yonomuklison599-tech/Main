---
name: awesome-design-md
description: Collection de 84 fichiers DESIGN.md (systèmes de design inspirés de sites comme Stripe, Linear, Vercel, Apple, Notion, Spotify, Tesla, Airbnb...). À utiliser quand l'utilisateur veut créer une page, une interface, une landing page ou un composant "dans le style de" une marque/un site, ou veut un DESIGN.md pour son projet.
---

# Awesome DESIGN.md

Source : https://github.com/VoltAgent/awesome-design-md (licence MIT, voir `LICENSE`).

Un DESIGN.md est un document texte décrivant un système de design (couleurs, typographie,
espacements, rayons, composants, règles) qu'un agent lit pour générer une UI cohérente.

## Utilisation

1. Identifier le style demandé. Les designs disponibles sont dans `designs/<nom>/DESIGN.md`
   (ex. `designs/stripe/DESIGN.md`, `designs/linear.app/DESIGN.md`, `designs/vercel/DESIGN.md`).
   Lister avec `ls .claude/skills/awesome-design-md/designs`.
2. Lire le `DESIGN.md` choisi en entier (front matter YAML avec les tokens + règles en prose).
3. Construire l'UI en respectant strictement ses tokens (couleurs, polices, tailles,
   espacements, rayons, ombres) et ses règles de composants.
4. Si l'utilisateur veut un DESIGN.md dans son projet, copier le fichier à la racine du projet.
5. Si aucun design ne correspond, proposer les 2-3 plus proches.

Ces fichiers sont des *interprétations inspirées* : ne pas reproduire logos, marques
déposées ni contenus propriétaires ; utiliser des polices libres de substitution si la
police d'origine est propriétaire.

## Designs disponibles

1win, airbnb, airtable, aljazeera, apple, binance, bmw, bmw-m, bugatti, cal, claude, clay,
clickhouse, cohere, coinbase, composio, cursor, dell-1996, dji, elevenlabs, expo, ferrari,
figma, framer, hashicorp, hp, ibm, intercom, jobright, kraken, lamborghini, linear.app,
lovable, mastercard, mercury, meta, minimax, mintlify, miro, mistral.ai, mongodb, mydealz,
nerdwallet, nike, nintendo-2001, notion, nvidia, ollama, opencode.ai, oracle, oura,
pinterest, playstation, posthog, raycast, renault, replicate, resend, revolut, runwayml,
sanity, sap, sentry, shopify, slack, spacex, spotify, starbucks, stripe, supabase,
superhuman, tesla, theverge, together.ai, uber, vercel, vodafone, voltagent, warp, webflow,
wired, wise, x.ai, zapier.
