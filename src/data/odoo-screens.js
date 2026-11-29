// Documents de démonstration produits par l'Odoo de Chantrea Systems (dépôt chantrea-odoo, demo-pdf/,
// PDF du 26 novembre 2026 ; scripts/donnees_demo.sh). Clients « (DÉMO) » fictifs, compte BAKONG-DEMO-0001,
// QR code KHQR de démonstration (chantrea_demo@demo). Première page de chaque PDF, rendue à 1440 px de large,
// sans le pied de page ni le blanc du bas.
// caption : clé dans services.items[id=odoo].gallery.captions.
// document : page verticale, jamais affichée en pleine largeur (deux par ligne sur grand écran).
import factureKhqr from '../assets/odoo/facture-khqr.jpg';
import factureCommerciale from '../assets/odoo/facture-commerciale.jpg';
import devis from '../assets/odoo/devis.jpg';
import rapport from '../assets/odoo/rapport-intervention.jpg';

export default [
  { caption: 'factureKhqr', src: factureKhqr, document: true },
  { caption: 'factureCommerciale', src: factureCommerciale, document: true },
  { caption: 'devis', src: devis, document: true },
  { caption: 'rapport', src: rapport, document: true },
];
