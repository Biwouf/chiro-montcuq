# Centre Chiropratique Montcuq

Site Next.js, neuf pages statiques et espace de gestion à `/admin`. Le projet de préproduction est distinct du domaine du cabinet. Les textes et les photos d’origine sont dans `content/` et `public/assets/`.

- [Installation et publication](LIRE-MOI.md)
- [Recette et écarts](docs/recette.md)
- [Brief du cabinet](BRIEF.md)

## Changements techniques

Chaque changement a sa branche, son dossier de travail et une seule PR vers `main`.

1. **Créer le worktree.** Depuis le dépôt principal, avec Node 24, remplacer `menu` par le sujet du changement.

   ```sh
   git fetch origin
   git worktree add --no-track -b feat/menu ../chiro-menu origin/main
   cd ../chiro-menu
   npm ci
   ```

2. **Tester en local si nécessaire.** Utiliser `npm run dev` pendant les modifications. Pour essayer la version compilée, arrêter le serveur de développement puis lancer `npm test`, `npm run build` et enfin `npm start`. Ouvrir [le site local](http://127.0.0.1:3000). Si le port est occupé, utiliser `npm start -- -p 3001`.

3. **Ouvrir la PR en brouillon** après un premier commit. Avec GitHub CLI, depuis le worktree, sélectionner les fichiers concernés puis lancer les commandes suivantes.

   ```sh
   git commit -m "Adapter le menu"
   git push -u origin HEAD
   gh pr create --draft --base main --fill
   ```

4. **Corriger sur la même branche.** Chaque nouveau commit envoyé avec `git push` met à jour la PR. Dans **Checks**, vérifier le résultat de **Tests et build** (GitHub Actions) puis ouvrir le lien **Preview** de Vercel pour tester la modification. Si Vercel demande une connexion, utiliser le compte qui a accès au projet. L’aperçu utilise les contenus du dépôt et le mode démo de l’éditeur sans les variables Supabase.
5. **Fusionner après validation.** Dans GitHub, cliquer sur **Ready for review** puis **Squash and merge** une fois les contrôles au vert. Vercel déploie alors `main` sur la [préproduction](https://chiro-montcuq-preprod.vercel.app/). Dans [Deployments](https://vercel.com/biwoufs-projects/chiro-montcuq-preprod/deployments), vérifier que le déploiement **Production** est marqué **Ready** et correspond au commit de fusion. La bascule vers le domaine du cabinet est une opération distincte décrite dans le [guide de publication](LIRE-MOI.md#déploiement-et-sauvegarde).

## Essai local

Avec Node 24, lancer `npm ci`, puis `npm run dev` et ouvrir [le site local](http://127.0.0.1:3000). En l’absence de configuration Supabase, l’espace de démonstration permet de modifier les champs et d’ouvrir un aperçu sans rien publier.

Pour tester les brouillons sur une machine de développement, lancer `LOCAL_EDITOR=1 npm run dev` sur la boucle locale uniquement. Ce mode écrit dans `.local/editor.json`. Il est désactivé sur Vercel et lors d’une compilation de production.

## Gestion des contenus

Chaque éditeur utilise ses identifiants personnels sur `/admin`. Le bouton **Mon compte** permet de choisir un nouveau mot de passe.

Choisir une rubrique dans la colonne de gauche ou la liste sur téléphone. Les coordonnées, les tarifs et les horaires sont communs à toutes les pages. Les portraits et biographies ont chacun leur rubrique. La barre de mise en forme permet de choisir un paragraphe, un titre ou un sous-titre, de mettre en gras, en italique ou de souligner du texte, de créer des listes à puces ou numérotées et d’annuler ou rétablir les modifications.

**Aperçu** montre les saisies en cours sur ordinateur ou mobile. **Enregistrer** met à jour le brouillon partagé de toutes les rubriques. **Publier** demande confirmation et remplace la version en ligne. Faire valider les textes médicaux par les praticiens avant publication. Pour annuler une publication, charger **Publication précédente**, vérifier l’aperçu puis publier de nouveau.

Les photos importées sont publiques dès leur envoi. Utiliser uniquement des images autorisées et sans informations confidentielles. Les textes en brouillon restent réservés aux éditeurs. Les demandes de contact sont adressées au serveur SMTP, sans archivage dans Supabase.
