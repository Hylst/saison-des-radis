# La Saison des Radis

**Le potager qui se la joue tranquille.**

Joue sur : [games.hylst.fr/saison-des-radis/](https://games.hylst.fr/saison-des-radis/)

## Comment jouer

Six parcelles au départ, un arrosoir de trois gouttes par jour et huit légumes
à cultiver. Les recettes peuvent ouvrir deux parcelles de plus. Choisissez une graine, touchez une parcelle vide pour semer, puis
touchez-la à nouveau pour arroser. Le bouton Dormir passe au jour suivant :
les légumes arrosés poussent d'un cran, l'arrosoir se remplit et la pluie
arrose tout le potager. Le résumé de la nuit et la météo du lendemain
s'affichent avant et après le passage du jour. Une nouvelle saison demande
confirmation, et le bilan des récoltes par légume reste visible dans le
potager. Quand un légume est prêt, touchez sa parcelle pour
le récolter et encaisser ses pièces.

- **Radis** : 2 jours, 1 pièce, rapporte 4 pièces.
- **Laitue** : 3 jours, 2 pièces, rapporte 7 pièces.
- **Carotte** : 4 jours, 3 pièces, rapporte 11 pièces, débloquée après 2 récoltes.
- **Tomate** : 5 jours, 4 pièces, rapporte 16 pièces, débloquée après 4 récoltes.
- **Courge** : 6 jours, 6 pièces, rapporte 24 pièces, débloquée après 6 récoltes.
- **Poireau** : 7 jours, 8 pièces, rapporte 32 pièces, débloqué après 10 récoltes.
- **Concombre** : 3 jours, 3 pièces, rapporte 9 pièces, débloqué après 5 récoltes.
- **Aubergine** : 6 jours, 7 pièces, rapporte 26 pièces, débloqué après 8 récoltes.

## Carnet de recettes

Le bouton Carnet liste huit recettes à préparer avec les récoltes cumulées.
Le bouton Arroser tout sert toutes les parcelles assoiffées d'un coup, dans la
limite de l'arrosoir. Chaque recette donne des pièces, et deux d'entre elles ouvrent une parcelle
en plus (septième puis huitième). L'objectif de saison, la « Grande récolte »,
se débloque à trente récoltes. La progression des ingrédients s'affiche
recette par recette.

## Sauvegarde

La saison (jour, météo, parcelles ouvertes, arrosoir, pièces, récoltes,
recettes préparées et graines débloquées) et le réglage du son sont
conservés localement dans une sauvegarde versionnée tolérante aux données
abîmées. Les saisons enregistrées par la version 1 sont reprises telles
quelles. Une saison neuve repart de zéro sans toucher au réglage du son.

## Trophées et boutique

Le carnet liste huit trophées (première récolte, jardinier, Grande récolte,
cuisinier, carnet plein, potager au complet, collection des huit légumes,
saisonnier) et une boutique : l'arrosoir s'améliore jusqu'à trois niveaux,
une goutte par jour en plus, pour 20, 40 puis 80 pièces.

## Saisons, quêtes et animaux

Les saisons tournent tous les huit jours : printemps, été, automne, hiver,
chacune avec ses couleurs et sa chance de pluie. Chaque matin propose deux
quêtes du jour (récolter, arroser, planter, cuisiner) récompensées en pièces.
Le potager s'anime aussi : un chat s'installe après quelques jours, un oiseau
veille sur les récoltes prêtes et un escargot sort sous la pluie.

## Primes et événements

Chaque saison privilégie deux légumes, vendus moitié plus cher. Chaque septième récolte est dorée et rapporte moitié plus, avec un éclat et un jingle ; un compteur dans les bonus du jour rappelle la progression vers la prochaine dorée. Un événement
revient environ un jour sur deux : marché aux graines (graines moins chères),
fête des recettes (+5 pièces par recette) ou vente au marché (+2 pièces par
récolte). Le potager gagne aussi des rangs, d'Apprenti jardinier à Grand sage
des courges, selon les récoltes cumulées.

## Journal, animaux et mode détente

Chaque nuit s'inscrit dans le journal du carnet (météo, pousses, récoltes),
gardé sur trente jours et affiché en entier dans une liste défilante. Les animaux du potager se laissent approcher : caresser
le chat, siffler avec l'oiseau, saluer l'escargot. Le mode détente, mémorisé avec
la sauvegarde, masque l'objectif et les quêtes du jour pour jouer sans pression.

## Musique et animations

Une musique d'ambiance douce est synthétisée en Web Audio (boucle pentatonique
avec basse dont la couleur suit la saison) et suit le bouton son. Les légumes se balancent doucement, une
parcelle prête respire, et le badge du carnet pulse ; toutes ces animations
sont désactivées avec `prefers-reduced-motion`. La version du jeu est affichée
sur l'écran d'accueil.

## Commandes

```bash
npm ci
npm run dev
npm run build
npm run typecheck
npm test
npm run test:e2e
```

## Crédits

Créé par Geoffroy Streit (Hylst), avec l'aide d'une IA. Graphismes générés
par IA. Sons synthétisés en Web Audio.

## Licence

AGPL-3.0-or-later. Voir `LICENSE`.
