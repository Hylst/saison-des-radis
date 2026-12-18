# Changelog

## 1.14.5 - 2026-12-18

- Le prix des graines au marché s'accorde : « Radis, graine 1 pièce, pousse en 2 jours », « Laitue sélectionnée : touchez une parcelle vide pour semer (1 pièce). » au lieu de « 1 pièces ».
- Le résumé du menu et la confirmation de nouvelle saison accordent aussi les pièces (« 1 pièce »).
- Test unitaire de `pieces` et assertion E2E mise à jour sur le marché aux graines.

## 1.14.4 - 2026-12-18

- Accords des recettes au féminin et au masculin : « Il manque des ingrédients pour le panier garni », « Gaspacho du potager préparé », « Panier garni est déjà préparé », « Velouté de poireaux, déjà préparé ».
- Le bouton d'une recette terminée affiche « Fait » ou « Faite » selon le nom de la recette.
- Les libellés accessibles des graines verrouillées s'accordent : « Carotte, débloquée après 2 récoltes », « Poireau, débloqué après 10 récoltes ».
- Tests unitaires sur les huit recettes et assertions E2E sur les libellés.

## 1.14.3 - 2026-12-18

- Le message de déblocage d'une graine accorde le participe au genre du légume : « Aubergine débloquée ! », « Concombre débloqué ! », « Carotte débloquée ! ».
- Les messages de pièces manquantes s'écrivent « 1 pièce » et « 20 pièces » au lieu de « pièce(s) ».
- Tests unitaires ajoutés pour les six déblocages et le singulier/pluriel des pièces.

## 1.14.2 - 2026-12-18

- Correction des accords dans les textes : l'objectif annonce désormais « le concombre », « l'aubergine » et « le poireau » au lieu de « la concombre », « la aubergine » et « la poireau ».
- Les messages de plantation, d'arrosage, de récolte et de sélection de graine accordent articles et participes au genre de chaque légume (« La laitue est plantée », « Récolte : Aubergine vendue 26 pièces »).
- Les libellés accessibles des parcelles suivent le même accord (« Laitue prête à récolter », « arrosée »).

## 1.14.1 - 2026-12-18

- Correction : la transition de nuit intercepte les clics et le clavier, et refuse un second Dormir pendant l'animation ; un double clic ne fait plus sauter un jour.
- Métadonnées SEO et documentation alignées sur les huit légumes et les huit recettes.

## 1.14.0 - 2026-12-18

- Bouton Arroser tout : arrose d'un geste les parcelles plantées assoiffées, dans la limite de l'arrosoir.
- Les parcelles déjà arrosées et celles prêtes à récolter sont ignorées.

## 1.13.0 - 2026-12-18

- Nouvelle recette : Velouté de poireaux (deux poireaux et une carotte, 28 pièces), avec son illustration locale. Le poireau servait jusqu'ici à la vente seulement.
- Un test vérifie que chaque légume sert dans au moins une recette.

## 1.12.0 - 2026-12-18

- Le journal du carnet affiche les trente nuits conservées dans une liste défilante, au lieu des huit dernières.
- Indicateur de prochaine récolte dorée dans les bonus du jour (progression sur sept).
- La basse de la musique change de couleur selon la saison du potager.

## 1.11.1 - 2026-12-18

- Le message de sélection d'une graine affiche le prix réel, remise du marché aux graines comprise.
- L'indice du trophée Carnet plein ne promet plus un nombre de recettes périmé.
- Documentation remise à jour : huit légumes, sept recettes, huit trophées.

## 1.11.0 - 2026-12-18

- Récolte dorée : chaque septième récolte rapporte moitié plus, avec un éclat doré, un badge temporaire, un jingle dédié et un message explicite.

## 1.10.1 - 2026-12-18

- Correction : les animaux du potager passent dans le flux, sous les graines, et ne peuvent plus intercepter un tap destiné à une parcelle.

## 1.10.0 - 2026-12-18

- Prime de saison : deux légumes par saison se vendent moitié plus cher.
- Événement du jour : marché aux graines, fête des recettes ou vente au marché, avec leur effet réel.
- Niveau de potager : sept rangs, d'Apprenti jardinier à Grand sage des courges, affichés dans les compteurs.
- Pétales de printemps et pollen d'été animés, coupés en mouvement réduit.

## 1.9.0 - 2026-12-18

- Deux nouveaux légumes : le concombre (après 5 récoltes) et l'aubergine (après 8 récoltes), avec leurs icônes dessinées.
- Deux nouvelles recettes : gaspacho du potager et moussaka verte, illustrées en local.
- Journal de saison : chaque nuit s'inscrit dans le carnet, météo, pousses et récoltes du jour, gardé sur trente jours.
- Animaux interactifs : caresser le chat, siffler avec l'oiseau, saluer l'escargot.
- Mode détente : masque l'objectif et les quêtes du jour, mémorisé dans la sauvegarde.

## 1.8.0 - 2026-12-17

- Quatre saisons de huit jours (printemps, été, automne, hiver) qui changent les couleurs du potager et la chance de pluie.
- Deux quêtes du jour, tirées chaque matin, avec une récompense en pièces à réclamer.
- Animaux du potager : le chat fidèle, l'oiseau des récoltes prêtes, l'escargot les jours de pluie.
- Feuilles d'automne et flocons d'hiver animés, coupés en mouvement réduit.

## 1.7.0 - 2026-12-17

- Correction : une recette déjà préparée rend désormais la parcelle qu'elle promet, même si la sauvegarde date d'avant ce gain.
- Huit trophées à gagner au fil de la saison, affichés dans le carnet avec leur progression.
- Boutique du potager : l'arrosoir s'améliore jusqu'à trois fois, chaque niveau ajoute une goutte par jour.
- Menu illustré d'une image de potager générée en local, nuages animés, papillons dans le potager au soleil.
- Musique enrichie d'accords et de pépiements, ambiance sonore de pluie synthétisée.

## 1.6.0 - 2026-12-17

- La version du jeu s'affiche sur l'écran d'accueil.
- Musique d'ambiance synthétisée en Web Audio, douce boucle pentatonique avec basse, coupée par le bouton son.
- Cinq illustrations de recettes générées en local et servies avec le jeu.
- Animations discrètes : légumes qui se balancent, parcelle prête qui respire, goutte d'eau, badge du carnet, lune de la nuit, soleil du menu, toutes coupées en mouvement réduit.

## 1.5.0 - 2026-12-17

- Tests etendus : navigation clavier de la modale, 390 x 844, sauvegarde abimee et reprise d'une sauvegarde v1.
- Sans changement de gameplay ni de visuel : le build reste identique a la 1.4.0.

## 1.4.0 - 2026-12-17

- Trois stades lisibles par parcelle : graine, jeune pousse, légume prêt.
- Transition de nuit discrète et non bloquante, passée au premier geste, sans animation en mouvement réduit.
- Ambiance de pluie animée, statique en mouvement réduit.
- Nouveaux sons de cuisine et d'erreur, sans ressource externe.
- Capture, vignette et image Open Graph régénérées depuis le jeu.

## 1.3.0 - 2026-12-17

- Sixième légume : le poireau, sept jours de pousse, débloqué après dix récoltes.
- Le panier garni ouvre la huitième et dernière parcelle.
- Objectif de saison : « Grande récolte » à trente récoltes, avec la ligne d'objectif qui suit la progression.

## 1.2.0 - 2026-12-17

- Carnet de recettes : cinq recettes à préparer avec les récoltes cumulées, chacune récompensée en pièces.
- La soupe de carottes ouvre une septième parcelle, puis la tarte à la courge la huitième.
- Le carnet affiche la progression des ingrédients, les recettes prêtes et les recettes déjà faites.
- Sauvegarde version 2, avec migration silencieuse des saisons version 1.

## 1.1.0 - 2026-12-17

- Nouvelle saison demande maintenant confirmation, avec focus initial, fermeture par Echap et retour du focus sur le bouton.
- Le bouton Dormir résume la nuit : légumes qui ont poussé, météo du jour et arrosoir rempli.
- La météo du lendemain est annoncée avant de dormir.
- Un bilan des récoltes par légume s'affiche dans le potager.
- Les transitions respectent prefers-reduced-motion.

## 1.0.0 - 2026-12-15

- Première version complète de La Saison des Radis.
- Six parcelles, cinq légumes, arrosoir quotidien, pluie et déblocages progressifs.
- Sauvegarde locale versionnée de la saison et du réglage du son.
- Sons synthétisés en Web Audio, tests Vitest et Playwright, CI GitHub Actions.
