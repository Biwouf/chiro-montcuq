# Centre Chiropratique Montcuq

## Visiter le site

Ouvrir public/index.html dans un navigateur. Les neuf pages sont accessibles en local, avec leurs styles, polices et photos. Les liens de réservation, la carte, le formulaire actuel et la vidéo nécessitent Internet.

La carte Google Maps se charge sans clic à l’approche du bloc Accéder au cabinet sur les pages Infos pratiques et Contact.

Ouverte comme fichier local, la page La chiropraxie ouvre la vidéo dans un nouvel onglet YouTube. En HTTP ou HTTPS, la lecture intégrée se lance au clic et un lien direct reste disponible.

## Tester le serveur

Avec Python 3.10 ou plus récent, lancer `python3 serveur.py` dans ce dossier puis ouvrir http://127.0.0.1:8080/. Les routes reprennent celles du site actuel, sans extension. Le serveur local est réservé aux essais. Les fichiers HTML sont directement modifiables dans public. Le style et les interactions sont dans public/assets/site.css et public/assets/site.js.

## Mise en ligne

Utiliser un hébergement WSGI derrière HTTPS avec le point d’entrée `serveur:application`. Servir uniquement le dossier public pour les ressources statiques. Conserver les routes /configuration.json et /contact sur le serveur WSGI. Prévoir une limitation de débit en amont et éviter la journalisation du contenu des formulaires.

Le formulaire local reste en aperçu tant que la messagerie est absente. La page propose alors le formulaire du site en production. Configurer les variables d’environnement SMTP_HOST, SMTP_PORT (465 par défaut, TLS implicite), SMTP_USER, SMTP_PASSWORD, MAIL_FROM et MAIL_TO en dehors du dossier public. Confirmer l’adresse de réception avec le cabinet et effectuer un envoi de test avant bascule. Ne pas utiliser ce formulaire pour les informations médicales. Le site ne conserve pas les messages dans une base de données.

Avant publication, faire valider les contenus de santé, les tarifs et les mentions légales repris de l’ancien site, notamment les références à Simplébo, à l’hébergeur et aux cookies. Vérifier la réservation MDSL, la carte Google Maps et la vidéo YouTube depuis le domaine final. Le site en production n’a pas été modifié.
