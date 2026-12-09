# EPC Confort

Site vitrine (Astro) pour la plomberie, le chauffage, la climatisation et l’électricité à Saint-Hippolyte-du-Fort. Le contenu se modifie dans le back-office, pas dans le code.

## Netlify

1. Importer le dépôt.
2. Laisser la commande `npm run build` et le dossier `dist` (`netlify.toml`).
3. Au premier déploiement, Netlify détecte le formulaire `contact`.
4. Si l’adresse du site n’est pas `https://epc-confort.netlify.app`, la remplacer dans `astro.config.mjs` et `public/admin/config.yml`.

## Back-office

1. Dans Netlify : Identity → Enable. Inscription sur invitation seulement.
2. Identity → Services → Git Gateway → Enable.
3. Inviter la personne qui tient le site.
4. Elle ouvre `/admin/`, se connecte, puis :
   - **Grilles tarifaires** pour les montants (un prix vide s’affiche « Sur devis ») ;
   - **Photos** pour la galerie ;
   - **Métiers** pour la photo de chaque métier ;
   - **Identité, couleurs et contact** pour le téléphone, l’adresse, le bandeau, l’avis et les couleurs (`#10241e`) ;
   - **Communes** pour ajouter une page par ville.

Publier relance le build. Les prix, les photos et les couleurs reviennent dans le HTML.
