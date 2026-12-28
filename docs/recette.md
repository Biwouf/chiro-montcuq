# Recette de préproduction

## Référence

Le tag Git `prototype` correspond au kit initial. Les 18 captures locales couvrent les neuf pages à 390 et 1 440 px. La comparaison au [site de référence](https://www.chiro-montcuq.fr/) a porté sur le contenu des paragraphes, des listes et des titres de section, avec normalisation des espaces et de la ponctuation. Elle ne remplace pas la relecture du cabinet.

Huit titres et deux descriptions du kit étaient identiques à la source. Le titre de la consultation différait. Les neuf URL canoniques concordaient à la barre finale de l’accueil près. La source contenait entre deux et neuf scripts JSON-LD par page. La refonte regroupe WebPage et LocalBusiness dans un graphe et complète les descriptions. Les coordonnées et horaires du graphe suivent les valeurs publiées.

Des différences de rédaction sont présentes dans les introductions de l’accueil, de la chiropraxie, de la biographie de Charlène et de la page Patients. Contact ajoute un avertissement concernant les données médicales et un titre d’accès. Les contenus du kit ont servi de base. Le bloc de témoignages a ensuite été retiré à la demande du responsable du site.

## Vérifications locales

| Parcours | Résultat |
|---|---|
| Navigation | 9 URL en HTTP 200, 198 liens internes et leurs ancres, retour arrière, rechargement et plan XML vérifiés |
| Présentation | 45 couples page et largeur testés à 320, 390, 768, 1 050 et 1 440 px sans débordement horizontal. Accueil vérifié visuellement sur téléphone et ordinateur |
| Clavier | Menu, Échap, trois accordéons et activation du lecteur testés |
| Contact | Numéro tel:0565227361 et lien vers la fiche MDSL du centre avec les deux praticiens confirmés. Arrêt à la sélection du type de rendez-vous |
| Accès | Adresse vérifiée sur les deux cartes et les deux liens externes. Repère Google Maps observé sur Contact sans clic |
| Vidéo | Chargement différé et lecture de la vidéo de l’AFC observés |
| Édition | Brouillon, aperçu, publication et restauration du premier tarif testés sur le stockage local. Refus de lecture de l’API sans autorisation en mode déployable |
| E-mail | Acceptation et refus SMTP testés en TLS sur un serveur local avec des données fictives. Aucun envoi à une boîte réelle |
| Dépendances | Audit npm sans vulnérabilité signalée au moment de la recette |

## Avant publication

- Vérifier les droits de deux comptes distincts dans Supabase, la médiathèque et la régénération après publication distante.
- Confirmer l’expéditeur et le destinataire SMTP puis contrôler la réception effective et le repli téléphonique.
- Faire valider tarifs, horaires, textes médicaux, photos, mentions légales et traitements liés à Maps et YouTube. Les références à Simplébo proviennent du site antérieur.
- Refaire la recette des services externes sur le domaine final avant ouverture à l’indexation.

## Préproduction Vercel

[Site de recette](https://chiro-montcuq-preprod.vercel.app/) · [Administration](https://chiro-montcuq-preprod.vercel.app/admin)

La révision 91d5a52 a été déployée directement par la CLI Vercel sur le projet dédié. Le raccordement Git automatique a renvoyé HTTP 400. La publication sur le domaine du cabinet n’a pas été effectuée.

Recette HTTPS réussie sur les neuf routes aux cinq largeurs, avec 198 liens internes vérifiés. Les en-têtes noindex, nofollow, noarchive et le fichier robots.txt ont été contrôlés. Le lecteur YouTube répond en HTTP 200 et la lecture démarre. Le repère Google Maps apparaît au 73 rue Marcel Bourrières. L’API de l’éditeur refuse les requêtes anonymes. Cette première version proposait une démonstration sans persistance.


## Édition visuelle et Supabase

Le projet du cabinet utilise la région Paris sur le forfait gratuit. La migration a été appliquée, les inscriptions publiques et anonymes sont désactivées. La fonction de lecture de la publication répond en HTTP 200 et les lectures anonymes des tables des brouillons et des éditeurs renvoient HTTP 401.

Le contenu de départ reste embarqué pour la première publication. Les blocs de texte passent par un éditeur visuel et les modifications sont enregistrées au format JSON structuré. Le rendu échappe les textes et n’accepte que les types de blocs et de styles autorisés. Tests sur ordinateur et mobile, avec sauvegarde locale, rechargement et aperçu des styles.
