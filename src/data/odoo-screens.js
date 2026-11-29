// Captures de l'Odoo de Chantrea Systems (dépôt chantrea-odoo), sur la base de démonstration locale.
// - Caisse : point de vente « Boutique Kampot (DÉMO) », produits « (DÉMO) », capturés le 29 novembre 2026
//   (une vente payée 20 $ + 20 000 ៛), avec les photos d'illustration des produits. Interface du caissier
//   dans la langue de la page (fr_FR, en_US, km_KH, ru_RU, zh_CN). En khmer, l'essentiel reste en anglais
//   (Odoo n'a presque pas de traduction khmère du point de vente) ; en khmer, russe et chinois, les textes
//   propres à chantrea_caisse restent en anglais. Noms des produits : anglais sauf en français.
// - Documents et ticket : en khmer + langue du client (règle d'Odoo depuis le 29 novembre 2026,
//   chantrea_base/libelles_documents.py) ; la page française montre khmer + français, la russe
//   khmer + russe, la chinoise khmer + chinois ; les pages anglaise et khmère montrent khmer + anglais
//   (règle par défaut). PDF du 29 novembre 2026 (scripts/donnees_demo.sh), clients « (DÉMO) » fictifs,
//   compte BAKONG-DEMO-0001, QR code KHQR de démonstration (chantrea_demo@demo).
//   facture-khqr : facture à payer des clients fr_km, ru_km, zh_km (demo-pdf/langues/) ; pour l'anglais,
//   celle de fr_km rendue avec le client en anglais. devis : devis des clients fr_km, en_km, ru_km, zh_km.
//   facture-commerciale et rapport-intervention : demo-pdf/ (clients khmer et anglais), rendus aussi avec
//   le client en français, russe et chinois le temps de la capture. Première page de chaque PDF, à 1440 px
//   de large, sans le pied de page ni le blanc du bas.
//   Ticket : vente sans client (khmer + anglais) ou avec un client démo français, russe, chinois ; coupé
//   au-dessus du QR code de demande de facture, qui pointe vers l'adresse locale.
// caption : clé dans services.items[id].gallery.captions (pages odoo et odoo-development).
// document : page verticale, jamais affichée en pleine largeur (deux par ligne sur grand écran).
const images = import.meta.glob('../assets/odoo/*/*.jpg', { eager: true, import: 'default' });

// Langue des images : le khmer reprend les documents khmer + anglais, ses écrans de caisse sont les siens.
const dossier = (lang, nom) => {
  const propre = images[`../assets/odoo/${lang}/${nom}.jpg`];
  return propre ?? images[`../assets/odoo/en/${nom}.jpg`];
};

export default (lang) => [
  { caption: 'caisseVente', src: dossier(lang, 'caisse-vente') },
  { caption: 'caisseEspeces', src: dossier(lang, 'caisse-especes') },
  { caption: 'ticket', src: dossier(lang, 'ticket') },
  { caption: 'caisseTelephone', src: dossier(lang, 'caisse-telephone') },
  { caption: 'factureKhqr', src: dossier(lang, 'facture-khqr'), document: true },
  { caption: 'factureCommerciale', src: dossier(lang, 'facture-commerciale'), document: true },
  { caption: 'devis', src: dossier(lang, 'devis'), document: true },
  { caption: 'rapport', src: dossier(lang, 'rapport-intervention'), document: true },
];
