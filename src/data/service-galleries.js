// Galeries de captures affichées en haut d'une page d'offre (entre le haut de page et le contenu).
// Clé : id de l'offre (services.items) ; textes : item.gallery { title, note, enlarge, captions }.
// Valeur : liste de captures, ou fonction (lang) → liste quand les captures changent avec la langue.
import vigie from './vigie-screens.js';
import odoo from './odoo-screens.js';

export default { vigie, odoo, 'odoo-development': odoo };
