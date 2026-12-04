---
name: khxo-ecommerce
description: >-
  Build, redesign, or review the KHXO beauty e-commerce (homepage, fiches
  produits, routines, panier, journal, quiz). Hybrid of Rhode (désir),
  Glossier (communauté), The Ordinary (pédagogie), Aesop (expertise), Fenty
  (représentation), Nécessaire (body care), Sephora (e-commerce), Charlotte
  Tilbury (conversion). Use when working on KHXO, Körper, storefront, fiche
  produit, routine, bundle, or the beauty shop.
---

# KHXO E-commerce

KHXO n'est la copie d'aucun site. C'est un **hybride** : identité visuelle de certaines marques + pédagogie produit d'autres + mécaniques de conversion des meilleurs e-commerce.

**En 5 secondes :** KHXO = soins visage + soins corps pour une peau belle, nourrie et lumineuse.

Lire les références avant de coder une surface :

- Homepage → [homepage.md](homepage.md)
- Fiche produit → [pdp.md](pdp.md)
- Catalogue, préoccupations, bundles → [catalog.md](catalog.md)
- Panier, quiz, preuve → [conversion.md](conversion.md)

Compagnons (lire si le travail est visuel) : `frontend-design`, `no-ai-design-slop`, `better-ui`, `ux-writing` dans `c:/Users/florian.kadji/Desktop/linki-main/.cursor/skills/`.

## Formule

| Élément KHXO | Inspiration | Ce qu'on prend |
|---|---|---|
| Identité visuelle | Rhode + MERIT | Épuré, produit au centre, rose nude + ivoire + doré accent |
| Storytelling | Rare Beauty + Tatcha | Rituel, émotion, pas un catalogue institutionnel |
| Navigation | Glossier + Sephora | Simple + shop par besoin |
| Fiches produits | The Ordinary + ILIA | Preuve, ingrédients, usage, texture, avis |
| Routine visage | The Ordinary + Fenty | Nettoyer → Traiter → Hydrater → Nourrir |
| Body care | Nécessaire + Aesop | Une collection, pas 4 produits isolés |
| Éducation | Aesop + The Ordinary | Journal + explication d'ingrédients réels |
| Bundles | Rhode + Charlotte Tilbury | Sets de rituel, économie visible |
| Lifestyle | Summer Fridays | Peau + produit + contexte + sensation |
| Communauté | Glossier + Topicals | Ton 18–35 ans, #MyKHXO, pas un labo |
| Luxe | Aesop + Tatcha | Descriptions travaillées, photos calmes |
| Conversion | Sephora + Charlotte Tilbury | Cross-sell, best-sellers, recommandations |

**Huit dimensions à réunir, jamais une seule :**

Rhode → désir · Glossier → communauté · The Ordinary → compréhension · Aesop → expertise · Fenty → représentation · Nécessaire → body care · Sephora → e-commerce · Charlotte Tilbury → conversion

## Non-négociables

- Ne pas copier le layout, le wordmark, les photos ou le wording d'une marque benchmark.
- Représentation centrale : **carnations de peau noire et métissée**. Hero et lifestyle = une femme noire, peau naturelle, pas un flacon seul.
- Public : femme **18–35 ans**. Direct, humain, accessible. Pas pharmaceutique.
- 7 produits seulement, pensés comme un vrai e-commerce (besoin + produit + routine).
- Ingrédients : uniquement ceux **réellement présents** dans les formules. Sinon les marquer `unverified` et ne pas les afficher comme faits.
- Preuve sociale : **aucun chiffre inventé** (pas de « +127 clientes » fantôme).
- Le doré est un **accent** (filet, détail, hover), jamais la couleur dominante.
- Langue du site : français. Prix en **FCFA**.
- CTA : un primaire par surface. Ne pas empiler 4 verbes différents sans rôle.

## Direction artistique

Accessible + féminin + premium + skincare. Pas Fenty-coloré. Pas Ordinary-laboratoire.

| Rôle | Token | Hex |
|---|---|---|
| Principal | `--nude` | `#C9A394` |
| Fond | `--ivory` | `#F6F1EA` |
| Surface | `--cream` | `#EFE6DC` |
| Accent | `--gold` | `#C4A574` |
| Texte | `--ink` | `#2A211C` |
| Texte secondaire | `--mute` | `#6B5C54` |
| Blanc | `--paper` | `#FFFCF8` |
| Ligne | `--line` | `#E4D8CC` |

Typographie : **une seule sans** (Manrope). Contraste par le graisse et le corps, pas par une seconde famille. Pas d'italique décoratif. Pas d'Inter / Roboto / Open Sans.

Rayons : 0 sur les grandes photos éditoriales ; 2–4px max sur boutons et champs. Pas de cards « SaaS » identiques avec grosse ombre grise.

Photo : peau + produit + contexte + sensation. Jamais le flacon seul comme unique image d'une section désir.

Motion : un seul moment d'entrée (hero). Le reste répond à l'action (hover, drawer). Pas de fade-up sur chaque section.

## Navigation

Header : **KHXO** · `Visage` · `Corps` · `Routines` · `Nos produits` · `À propos` · recherche · compte · panier

Ne pas faire une liste plate de produits. La cliente navigue **par produit ET par besoin**.

```
SHOP
  Tous les produits / Visage / Corps / Routines / Best-sellers / Nouveautés
VISAGE
  Gel nettoyant / Sérum / Crème visage
CORPS
  Body Lotion / Body Scrub / Body Oil / Body Butter
ROUTINES
  Routine Visage / Routine Éclat / Routine Hydratation / Routine Corps
À PROPOS · JOURNAL · FAQ
```

## Voix

Ne pas vendre « Sérum visage – 7 500 FCFA ».
Vendre **le rituel qui accompagne votre peau au quotidien.**

- Humain, clair, un peu éditorial. Phrases courtes.
- Tutoiement interdit sur le storefront public. **Vous.**
- Interdit : Elevate, Unleash, Seamless, Next gen, Game changer, « Bienvenue chez KHXO » comme hero.
- Page À propos : pas « KHXO est une marque créée en 2026… ». Raconter pourquoi KHXO existe (problème, vision, femme, philosophie, promesse).
- Promesse de clôture : **La beauté ne devrait pas être compliquée.**

## CTA

| Rôle | Label |
|---|---|
| Primaire commerce | `Ajouter au panier` |
| Primaire hero | `Découvrir nos soins` |
| Secondaire hero / guidage | `Trouver ma routine` |
| Découverte fiche | `Découvrir le produit` |
| Contenu | `En savoir plus` |
| Marque | `Découvrir KHXO` |
| Checkout | `Passer commande` |

Homepage : `Découvrir nos soins` puis `Trouver ma routine`. Toutes les clientes ne sont pas prêtes à acheter.

## Pages à livrer

1. Homepage — [homepage.md](homepage.md)
2. Collection / Nos produits (filtres visage, corps, besoin)
3. Fiche produit — [pdp.md](pdp.md)
4. Routines / bundles
5. À propos (pourquoi KHXO existe)
6. Journal KHXO
7. FAQ, Livraison, Retours, Contact
8. Panier drawer — [conversion.md](conversion.md)
9. Quiz « Quel rituel KHXO est fait pour vous ? » (4–6 questions)

Chaque nouveau produit est un **événement**, pas une ligne de plus au catalogue.

## Workflow

1. Lire cette page + la référence de la surface.
2. Vérifier le catalogue : 7 SKU, préoccupations, bundles, ingrédients vérifiés.
3. Écrire le copy avant le chrome. Utiliser les phrases du brief **verbatim** quand elles existent.
4. Construire section par section. Ne pas reconstruire tout le site à chaque passe.
5. Vérifier dans le navigateur : home → souci → fiche → ajouter → panier (cross-sell) → routine.
6. Contrôle anti-copie : si un screenshot pourrait être pris pour Rhode, Glossier ou The Ordinary, recaler l'identité KHXO.
