# Exploitation et recette

## Configuration

Utiliser Node 24. Copier les variables nécessaires de `.env.example` dans `.env.local` ou les saisir dans les paramètres Vercel. Ne jamais versionner de clé privée, d’adresse de recette ou de mot de passe.

1. Créer le projet Supabase du cabinet sur l’offre gratuite en Europe. Exécuter les migrations de `supabase/migrations/` dans l’ordre de leur nom dans le SQL Editor. Les tables utilisent RLS. Le site public appelle uniquement la fonction de lecture de la publication.
2. Désactiver les inscriptions publiques dans Auth. Prévoir un utilisateur dans Authentication pour chaque éditeur autorisé et activer la vérification du mot de passe actuel lors des changements. Le compte du tableau de bord Supabase est distinct de ces comptes.
3. Pour préparer un nouvel accès, le propriétaire peut réserver une adresse avant la création du compte dans Authentication. Cette réservation privée est consommée lors de la première confirmation. Une suppression ultérieure des droits ne redonne aucun accès automatique. Les adresses à inviter restent hors du dépôt.

```sql
insert into cabinet_private.pending_editors(email) values ('adresse@example.org');
```

Pour un utilisateur déjà confirmé, accorder les droits avec son UUID réel si nécessaire.

```sql
insert into public.site_editors(user_id) values ('UUID-DE-L-EDITEUR') on conflict do nothing;
```

4. Renseigner `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` puis recompiler. Aucune clé de service nécessaire. La première ouverture du backoffice précharge les textes du dépôt. Les versions sont stockées dans la ligne unique de site_content. Le numéro de version protège les sauvegardes concurrentes.
5. Pour retirer un droit, supprimer uniquement l’entrée de l’utilisateur concerné dans site_editors. Les fichiers publics déjà importés restent disponibles. Les éditeurs peuvent lister et ajouter des fichiers JPEG, WebP et PNG de 3 Mo maximum.

## Envoi des messages

Configurer SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, MAIL_FROM et MAIL_TO. Le port 465 utilise TLS implicite, les autres exigent STARTTLS. Déployer à nouveau et confirmer un envoi fictif sur la boîte de recette avant de renseigner la boîte définitive. Sans configuration, seule la prise de contact téléphonique est active. La limite de six tentatives par minute s’applique par instance. Prévoir une limite par IP dans le pare-feu Vercel avant le lancement.

## Déploiement et sauvegarde

Suivre le [parcours de PR](README.md#changements-techniques) pour chaque changement de code. Le projet Vercel `chiro-montcuq-preprod` utilise le nom **Production** pour son adresse stable de préproduction.

**Vérifier la liaison Git** dans les paramètres Git du projet Vercel. Quand le dépôt est connecté, vérifier l’aperçu de la branche dans la PR puis, après fusion, contrôler le déploiement de `main` dans **Deployments**. Comparer le commit affiché avec celui de la fusion sur GitHub. Les aperçus sans variables Supabase utilisent les contenus du dépôt et le mode démo de l’éditeur.

**Si la liaison Git est inactive**, déployer après fusion depuis un worktree propre et détaché. Depuis le dépôt principal, choisir un nom de dossier libre et sélectionner le projet existant `chiro-montcuq-preprod` lors de la liaison.

```sh
git fetch origin
git worktree add --detach ../chiro-recette origin/main
cd ../chiro-recette
git log -1 --oneline
npx vercel link --project chiro-montcuq-preprod
npx vercel --prod
```

Vérifier les pages concernées sur [la préproduction](https://chiro-montcuq-preprod.vercel.app/). Si le changement comporte une migration Supabase, planifier son application séparément selon la section Configuration.

Conserver INDEX_SITE à false pendant la recette. Le projet Vercel dédié à la préproduction peut utiliser sa propre branche principale et son adresse stable en vercel.app. L’en-tête X-Robots-Tag et robots.txt bloquent l’indexation par défaut. Toute personne disposant de l’adresse peut consulter la préproduction si la protection Vercel est désactivée. Ne pas inclure de données patient.

Les pages sont préconstruites par Next.js. Une publication déclenche leur régénération et une actualisation horaire complète ce mécanisme. Si la lecture de Supabase échoue, Next.js conserve la dernière page générée. Un nouveau déploiement avec une base inaccessible doit échouer plutôt que rétablir les tarifs initiaux.

Avant bascule, conserver une sauvegarde de la base, télécharger séparément le bucket photos et conserver un export de l’ancien site. L’éditeur conserve la publication précédente. Pour une restauration plus ancienne, restaurer le contenu sauvegardé dans un brouillon, contrôler et republier. En cas de problème de code, rétablir le déploiement précédent dans Vercel. Prévoir le retour des DNS vers l’ancien hébergement en cas d’incident de bascule.

Vérifier le domaine du cabinet, la validation des informations légales et les services tiers avant d’activer INDEX_SITE=true uniquement sur la production finale. L’administration reste exclue de l’indexation.

## Tests

- `npm test` vérifie les contenus et l’envoi à un serveur SMTP local éphémère. OpenSSL est nécessaire.
- `npm run build` puis `npm start` servent la version compilée.
- Installer Chromium via `npx playwright install chromium` si nécessaire. Lancer `npm run recette` depuis une seconde console. BASE_URL permet de tester une préproduction non indexée utilisant les valeurs initiales. Les captures restent dans `.local/`.
- Pour retrouver le prototype autonome, extraire le tag Git `prototype` dans un dossier vide avec `git archive prototype | tar -x -C /chemin/vers/le/dossier`. Ouvrir son public/index.html ou y lancer `python3 serveur.py`, puis exécuter `node scripts/reference.js` depuis le dépôt principal. Ce script compare les pages au site public et capture les 18 références sur le port 8080.
