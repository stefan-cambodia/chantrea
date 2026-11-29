// Captures de l'Odoo de Chantrea Systems (dépôt chantrea-odoo), sur la base de démonstration locale.
// - Caisse : point de vente « Boutique Kampot (DÉMO) », produits « (DÉMO) », capturés le 29 novembre 2026
//   (une vente payée 20 $ + 20 000 ៛). Interface du caissier en français pour la page française,
//   en anglais pour les autres langues (Odoo n'a presque pas de traduction khmère du point de vente).
//   Le ticket (khmer et anglais) est le même pour toutes les langues ; il est coupé au-dessus du QR code
//   de demande de facture, qui pointe vers l'adresse locale.
// - Documents : demo-pdf/ (PDF du 26 novembre 2026, scripts/donnees_demo.sh), clients « (DÉMO) » fictifs,
//   compte BAKONG-DEMO-0001, QR code KHQR de démonstration (chantrea_demo@demo). Première page de chaque PDF,
//   rendue à 1440 px de large, sans le pied de page ni le blanc du bas.
// caption : clé dans services.items[id].gallery.captions (pages odoo et odoo-development).
// document : page verticale, jamais affichée en pleine largeur (deux par ligne sur grand écran).
import venteFr from '../assets/odoo/fr/caisse-vente.jpg';
import especesFr from '../assets/odoo/fr/caisse-especes.jpg';
import telephoneFr from '../assets/odoo/fr/caisse-telephone.jpg';
import venteEn from '../assets/odoo/en/caisse-vente.jpg';
import especesEn from '../assets/odoo/en/caisse-especes.jpg';
import telephoneEn from '../assets/odoo/en/caisse-telephone.jpg';
import ticket from '../assets/odoo/ticket.jpg';
import factureKhqr from '../assets/odoo/facture-khqr.jpg';
import factureCommerciale from '../assets/odoo/facture-commerciale.jpg';
import devis from '../assets/odoo/devis.jpg';
import rapport from '../assets/odoo/rapport-intervention.jpg';

const caisse = {
  fr: { vente: venteFr, especes: especesFr, telephone: telephoneFr },
  en: { vente: venteEn, especes: especesEn, telephone: telephoneEn },
};

export default (lang) => {
  const c = caisse[lang] ?? caisse.en;
  return [
    { caption: 'caisseVente', src: c.vente },
    { caption: 'caisseEspeces', src: c.especes },
    { caption: 'ticket', src: ticket },
    { caption: 'caisseTelephone', src: c.telephone },
    { caption: 'factureKhqr', src: factureKhqr, document: true },
    { caption: 'factureCommerciale', src: factureCommerciale, document: true },
    { caption: 'devis', src: devis, document: true },
    { caption: 'rapport', src: rapport, document: true },
  ];
};
