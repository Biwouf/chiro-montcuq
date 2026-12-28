# Refonte du Centre Chiropratique Montcuq

**Décision de départ** — La direction « Le geste » avec la photo réelle du cabinet est validée. Le prototype couvre les neuf pages. Le premier objectif est de le rendre maintenable et de vérifier les parcours patients sur une préproduction.

**Références** — Le [site actuel](https://www.chiro-montcuq.fr/) fait référence pour les contenus et le découpage. L’[aperçu validé](01-Le-geste-cabinet.png) fait référence pour le premier écran. Dans le [kit de démarrage](Montcuq-demarrage.zip), le dossier `public/` contient la version navigable de départ.

## 1. Ce que les patients doivent pouvoir faire

- **Préparer une première visite.** Identifier Charlène Chéron et Philippe Prételat, comprendre à qui s’adresse la chiropraxie, le déroulement d’une consultation, sa durée et son prix.
- **Prendre rendez-vous.** Depuis l’accueil, accéder à la page Contact puis à la réservation MDSL, ou appeler le cabinet directement.
- **Venir au cabinet.** Retrouver l’adresse, les horaires, le stationnement et les conditions d’accès. Voir le repère sur la carte sans clic préalable, puis ouvrir Google Maps pour le trajet.

## 2. Décisions à conserver

**Contenu.** Garder la sémantique actuelle, les sept rubriques du menu, les deux pages annexes et les URL publiques. Conserver les sujets, les informations et la hiérarchie des titres. Distinguer corrections typographiques et changements de fond. Soumettre les modifications de contenu médical au cabinet.

**Direction artistique.** Présenter les personnes et le geste de soin dès l’accueil. Utiliser la photo d’origine `public/assets/header.jpeg`, avec un dégradé olive pour la lecture. Sur grand écran, placer le titre à gauche et garder les mains visibles à droite. Sur téléphone, placer le geste au-dessus du titre. Conserver le bouton « Prendre rendez-vous » dans le premier écran et le téléphone dans l’en-tête.

| Élément | Référence |
|---|---|
| Titres et accents en italique | Bodoni Moda, notamment sur « à Montcuq » |
| Texte, menu et commandes | DM Sans |
| Fond, texte et accent | Ivoire `#F8F4E9`, vert olive `#222918`, champagne `#EDCC99` |
| Photos | Cabinet et portraits réels, photos existantes pour les profils de patients |

**Interactions.** Garder le menu mobile, les trois étapes dépliables de la consultation et les liens vers les six profils de patients. Sur Infos pratiques et Contact, afficher la carte Google Maps intégrée à l’approche du bloc d’accès, avec un lien externe permanent. Sur La chiropraxie, charger YouTube au clic en HTTP ou HTTPS. En ouverture locale par fichier, ouvrir directement YouTube pour éviter l’erreur 153.

## 3. Pages et contenus à vérifier

| Page | URL à conserver | Contenu essentiel |
|---|---|---|
| Accueil | `/` | Équipe, diplômes et affiliations, chiropraxie, publics, cabinet, accès, horaires, réservation et témoignage |
| Vos chiropracteurs | `/chiropracteurs-montcuq-46800` | Points communs, portraits et biographies des deux praticiens |
| La chiropraxie | `/chiropraxie` | Présentation, vidéo, motifs de consultation, douleurs et prévention |
| Patients | `/patients-chiropraxie` | Adultes et actifs, sportifs, séniors, femmes enceintes, nouveau-nés, enfants et adolescents |
| La consultation | `/la-consultation-de-chiropraxie-montcuq-46800` | Anamnèse, examen clinique, traitement, durée, fréquence, honoraires et règlements |
| Infos pratiques | `/le-cabinet-chiropratique-montcuq-46800` | Accès, horaires, tarifs, stationnement, accessibilité et remboursement |
| Contact | `/prendre-rendez-vous-chiropracteurs-montcuq` | Téléphone, réservation MDSL, formulaire, horaires et carte |
| Plan du site | `/plan-du-site` | Liens vers les sept pages principales |
| Mentions légales | `/mentions-legales` | Éditeur, hébergement, confidentialité et services tiers à actualiser |

Le lien « Découvrir plus de témoignages » était vide sur le site source. Le prototype conserve le témoignage affiché. Rétablir le lien si une destination est identifiée.

## 4. Reprendre le prototype

Le kit s’ouvre directement dans un dossier vide. Depuis sa racine, lancer la commande suivante avec Python 3.10 ou plus récent.

```sh
python3 serveur.py
```

Ouvrir [la version locale](http://127.0.0.1:8080/). Le [guide technique](Site-Montcuq/LIRE-MOI.md) détaille les options d’exécution, les variables SMTP et la mise en ligne.

- `public/` contient les neuf fichiers HTML, les ressources locales, les licences des polices, le plan XML et les consignes d’indexation.
- `public/assets/site.css` et `site.js` portent les styles et les interactions communs.
- `serveur.py` dessert les URL sans extension et les deux points d’entrée techniques `/configuration.json` et `/contact`. Le serveur local est destiné aux essais.
- Le HTML, le CSS, le JavaScript et Python constituent la base disponible. Le choix de l’hébergement et de l’outil d’édition reste ouvert.

**État des vérifications.** Les contrôles locaux ont porté sur les neuf pages, leurs liens internes, le menu et les accordéons à cinq largeurs entre 320 et 1 440 px. Le repère Google Maps a été vérifié sur mobile et ordinateur. Les tests YouTube ont vérifié l’ouverture du lien et la requête du lecteur. L’envoi SMTP a été simulé. La lecture sur le domaine final, la réception réelle des messages et le parcours MDSL restent à confirmer.

## 5. Premier lot proposé

**Livrable attendu** — Une préproduction navigable sur les neuf URL, avec un compte rendu de tests et une liste courte des écarts restant à traiter.

1. **Établir la référence.** Lancer la version locale, conserver un premier commit du prototype et capturer les pages à 390 et 1 440 px. Comparer les contenus à la production au démarrage pour repérer les changements intervenus entre-temps.
2. **Centraliser les éléments répétés.** Extraire l’en-tête, le pied de page, les coordonnées, les horaires, les tarifs et les liens de réservation. Vérifier qu’une modification se répercute sur toutes les pages concernées.
3. **Consolider la navigation.** Produire des liens sans extension directement dans le HTML servi. Aujourd’hui, le JavaScript adapte les liens après le chargement de la configuration. Conserver les ancres et vérifier les accès directs, les rechargements et le retour arrière.
4. **Fiabiliser les services externes.** Tester la carte, le lien d’itinéraire, YouTube, le téléphone et l’accès à MDSL. Prévoir un accès direct si un contenu intégré est bloqué. Tester le formulaire avec une boîte de recette et des données fictives.
5. **Préparer la bascule.** Comparer les titres, descriptions, URL canoniques et données structurées au site source. Compléter les métadonnées manquantes. Vérifier le plan XML et protéger la préproduction de l’indexation.

## 6. Critères de recette

- [ ] Les neuf URL répondent en HTTP 200 sans extension. Le menu et le pied de page ne renvoient à aucune page manquante.
- [ ] Aucun débordement horizontal à 320, 390, 768, 1 050 et 1 440 px. Le titre reste lisible et la photo montre les mains de la praticienne.
- [ ] Menu, accordéons, liens, lecteur et formulaire sont utilisables au clavier. Le focus est visible et les champs ont des libellés explicites.
- [ ] Le téléphone compose le **05 65 22 73 61**. Le lien MDSL mène au bon cabinet, sans finaliser de rendez-vous de test.
- [ ] Les deux cartes montrent **73 rue Marcel Bourrières, 46800 Montcuq** sans clic. Les liens externes restent accessibles.
- [ ] La vidéo se lance sur la préproduction. L’ouverture locale conserve son lien YouTube.
- [ ] Le formulaire affiche une confirmation après acceptation par le serveur de messagerie. Un échec conserve la saisie et indique le téléphone. La réception est confirmée dans la boîte de recette.
- [ ] Les coordonnées, horaires, honoraires, textes médicaux et mentions légales sont relus avant publication.

## 7. Décisions à prendre avant publication

| Décision | Conséquence pour le projet |
|---|---|
| Qui modifiera les contenus et à quelle fréquence ? | Choisir entre édition dans le dépôt et interface d’administration. |
| Quel hébergement accueillera le site ? | Confirmer la compatibilité WSGI ou adapter le service de contact et les routes. |
| Quelle adresse doit recevoir les messages ? | Valider le destinataire et le fournisseur SMTP. Conserver les secrets hors du dépôt. |
| Quelles informations légales et quels services tiers conserver ? | Vérifier les mentions héritées de Simplébo, les droits sur les visuels et les modalités de chargement de Google Maps et YouTube. |

Le prototype s’appuie encore sur le formulaire de l’ancien site en l’absence de configuration SMTP. Ce lien ne constitue pas un secours durable après changement d’hébergement. Tester le formulaire autonome et le repli téléphonique avant la bascule. Prévoir une sauvegarde et une procédure de retour à la version précédente.
