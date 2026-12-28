# Centre Chiropratique Montcuq

Site Next.js, neuf pages statiques et espace de gestion à `/admin`. Le projet de préproduction est distinct du domaine du cabinet. Les textes et les photos d’origine sont dans `content/` et `public/assets/`.

- [Installation et publication](LIRE-MOI.md)
- [Recette et écarts](docs/recette.md)
- [Brief du cabinet](BRIEF.md)

## Essai local

Avec Node 24, lancer `npm ci`, puis `npm run dev` et ouvrir [le site local](http://127.0.0.1:3000). En l’absence de configuration Supabase, l’espace de démonstration permet de modifier les champs et d’ouvrir un aperçu sans rien publier.

Pour tester les brouillons sur une machine de développement, lancer `LOCAL_EDITOR=1 npm run dev` sur la boucle locale uniquement. Ce mode écrit dans `.local/editor.json`. Il est désactivé sur Vercel et lors d’une compilation de production.

## Gestion des contenus

Chaque éditeur utilise ses identifiants personnels sur `/admin`. Le bouton **Mon compte** permet de choisir un nouveau mot de passe.

Choisir une rubrique dans la colonne de gauche ou la liste sur téléphone. Les coordonnées, les tarifs et les horaires sont communs à toutes les pages. Les portraits et biographies ont chacun leur rubrique. La barre de mise en forme permet de choisir un paragraphe, un titre ou un sous-titre, de mettre en gras, en italique ou de souligner du texte, de créer des listes à puces ou numérotées et d’annuler ou rétablir les modifications.

**Aperçu** montre les saisies en cours sur ordinateur ou mobile. **Enregistrer** met à jour le brouillon partagé de toutes les rubriques. **Publier** demande confirmation et remplace la version en ligne. Faire valider les textes médicaux par les praticiens avant publication. Pour annuler une publication, charger **Publication précédente**, vérifier l’aperçu puis publier de nouveau.

Les photos importées sont publiques dès leur envoi. Utiliser uniquement des images autorisées et sans informations confidentielles. Les textes en brouillon restent réservés aux éditeurs. Les demandes de contact sont adressées au serveur SMTP, sans archivage dans Supabase.
