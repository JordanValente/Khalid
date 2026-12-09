# Khalid

Site vitrine statique (Astro) pour une activité de plomberie, d’électricité et de climatisation. Le HTML porte le texte, les tarifs et les données structurées. Three.js anime le hero.

## Netlify

1. Importer le dépôt `JordanValente/Khalid`.
2. Laisser la commande `npm run build` et le dossier `dist` (déjà dans `netlify.toml`).
3. Au premier déploiement, Netlify détecte le formulaire `contact`.
4. Si le sous-domaine n’est pas `khalid.netlify.app`, remplacer cette adresse dans `public/admin/config.yml`.

## Édition des tarifs et des images

1. Dans Netlify : Identity → Enable. Inscription sur invitation seulement.
2. Identity → Services → Git Gateway → Enable.
3. Inviter le propriétaire.
4. Il ouvre `/admin/`, se connecte, puis :
   - **Tarifs** pour les montants ;
   - **Images** pour la galerie ;
   - **Métiers** pour la photo de chaque métier ;
   - **Identité** pour téléphone, adresse, ville, SIRET ;
   - **Communes** pour créer une page par ville.

Publier relance le build. Les prix et les images reviennent dans le HTML.

Les montants livrés sont indicatifs. Ils sont à remplacer avant d’indexer le site.
