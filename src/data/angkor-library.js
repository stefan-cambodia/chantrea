// Bibliothèque d'Angkor : les trois sites publics de documents (dessins, journaux de fouilles,
// rapports de la Conservation d'Angkor), produits par le dépôt angkor (tools/publish_library.py).
// Textes : angkorLibrary.* de chaque fichier de langue ; dessins : src/assets/angkor-library/ (voir son README).
//
// L'anglais est à la racine de chaque bibliothèque, les autres langues à /fr/, /km/, /ru/, /zh/.
// online : langues dont les adresses existent. Les autres pointent vers l'anglais, avec la mention
// angkorLibrary.englishOnly. Les cinq langues sont en ligne depuis le 9 décembre 2026.
import westPart from '../assets/angkor-library/angkor-wat-2e-enceinte-ouest-9ec3jz9y.jpg';
import levelling from '../assets/angkor-library/angkor-wat-nivellement-5d732c16.jpg';
import bakong from '../assets/angkor-library/bakong-pyramide-a67a1ub9.jpg';

export const online = ['en', 'fr', 'km', 'ru', 'zh'];

// id : clé des textes dans angkorLibrary.libraries.
export const libraries = [
  { id: 'drawings', url: 'https://stefan-cambodia.github.io/angkor-library/' },
  { id: 'journals', url: 'https://stefan-cambodia.github.io/angkor-library-journals/' },
  { id: 'reports', url: 'https://stefan-cambodia.github.io/angkor-library-reports/' },
];

/** Adresse d'une bibliothèque dans la langue de la page, ou en anglais si elle n'existe pas encore. */
export const libraryUrl = (url, lang) => (lang !== 'en' && online.includes(lang) ? `${url}${lang}/` : url);

/** true si la bibliothèque existe dans cette langue. */
export const inLanguage = (lang) => online.includes(lang);

// Dessins de la galerie (caption : clé dans angkorLibrary.gallery.captions). Le premier, en grand, sert aussi de vignette ; les autres sont des documents (jamais en pleine largeur).
export const homeDrawing = { caption: 'westPart', src: westPart };
export default [
  homeDrawing,
  { caption: 'bakong', src: bakong, document: true },
  { caption: 'levelling', src: levelling, document: true },
];
