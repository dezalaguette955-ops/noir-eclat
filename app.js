/* =========================================================
   NOIR ÉCLAT — Application e-commerce (vanilla JS)
   Panier & favoris persistés en localStorage.
   ========================================================= */
'use strict';

/* ---------- Configuration ---------- */
const WHATSAPP_NUMBER = '221777689603';          // ← Votre WhatsApp professionnel
const FREE_SHIPPING   = 35000;                    // Livraison offerte dès 35 000 FCFA
const RITUEL_DISCOUNT = 0.10;                     // −10 % sur le rituel complet

const ZONES = [
  { id:'dakar',    label:'Dakar Centre / Almadies', fee:2000 },
  { id:'banlieue', label:'Banlieue de Dakar',       fee:2500 },
  { id:'regions',  label:'Régions du Sénégal',      fee:4000 }
];

const UNIVERSES = {
  peau:       'Soins Peau & Cheveux',
  intime:     'Rituels Intimes & Plantes',
  senteurs:   'Parfums, Encens & Senteurs',
  maquillage: 'Maquillage & Accessoires',
  artdevivre: 'Art de Vivre & Bien-être'
};

const BADGE_LABEL = {
  editorial:'Sélection Éditoriale',
  brut:'100 % Plantes Brutes',
  local:'Marque Locale',
  best:'Best-seller'
};

/* ---------- Catalogue (24 produits) ---------- */
const PRODUCTS = [
  /* 1 — SOINS PEAU & CHEVEUX */
  { id:'p1', name:'Huile Précieuse de Baobab', brand:'Terre de Baobab', univ:'peau', price:12500, size:'100 ml',
    badges:['editorial','brut'], emoji:'🧴', t1:'#EDE6DB', t2:'#C9B189', rating:4.9,
    desc:'Trésor liquide du baobab, pressée à froid. Nourrit en profondeur, sublime le teint et dompte les pointes sans effet gras.',
    ing:'100 % huile de graine de baobab pure, pressée à froid. Riche en oméga 3-6-9 et vitamines A, D, E.',
    tips:'Le soir, 4 gouttes sur peau humide en massage ascendant. Sur pointes sèches, 2 gouttes en scellant du bout des doigts.',
    reviews:[{a:'Fatou N.',s:5,t:'Ma peau n’a jamais été aussi douce. Odeur neutre, texture parfaite.'},{a:'Mariama S.',s:5,t:'Utilisée sur mes longueurs tressées : souplesse incroyable.'}] },
  { id:'p2', name:'Beurre de Karité Brut Non Raffiné', brand:'Karité & Sens', univ:'peau', price:8000, size:'200 g',
    badges:['brut','best'], emoji:'🥣', t1:'#F3EAD9', t2:'#D8C39A', rating:4.8,
    desc:'Le geste originel : un karité onctueux, fouetté à la main, pour une peau veloutée et des cheveux gainés de nutriments.',
    ing:'Butyrospermum parkii 100 % brut, non raffiné, sans parfum ni additif.',
    tips:'Fondre une noisette entre les paumes et appliquer sur corps et zones sèches. Idéal en masque capillaire 30 min sous bonnet.',
    reviews:[{a:'Awa D.',s:5,t:'Le vrai karité de nos grand-mères, en pot chic.'},{a:'Ndeye F.',s:4,t:'Épaisseur parfaite, un peu d’effort pour fondre — c’est bon signe !'}] },
  { id:'p3', name:'Sérum Éclat Vitamine C & Baobab', brand:'Maison N’dor', univ:'peau', price:18000, size:'30 ml',
    badges:['editorial'], emoji:'💧', t1:'#F6E7C9', t2:'#D9A94E', rating:4.7,
    desc:'Concentré illuminateur qui défroisse le teint terne et unifie la pigmentation. L’éclat « lumière de Dakar » en flacon.',
    ing:'Vitamine C stabilisée 10 %, extrait de baobab, acide hyaluronique végétal, niacinamide.',
    tips:'Matin, 3 gouttes avant la crème. Conserver à l’abri de la lumière. Résultats visibles en 3 semaines.',
    reviews:[{a:'Clarisse K.',s:5,t:'Teint visiblement plus lumineux en 2 semaines.'},{a:'Sokhna B.',s:4,t:'Texture légère, parfait sous le maquillage.'}] },
  { id:'p4', name:'Huile de Moringa Pure', brand:'Terre de Baobab', univ:'peau', price:10500, size:'100 ml',
    badges:['brut','local'], emoji:'🌿', t1:'#E7EDDC', t2:'#A8B98A', rating:4.8,
    desc:'L’« arbre de vie » en huile fine et pénétrante, anti-oxydante, qui apaise les peaux réactives et fait briller la matière.',
    ing:'Huile de graine de moringa pressée à froid, 100 % pure.',
    tips:'En soin visage le soir, ou en base avant le maquillage. Aussi sublime sur les ongles et cuticules.',
    reviews:[{a:'Aminata T.',s:5,t:'Peau mixte : elle ne me couvre pas et hydrate vraiment.'},{a:'Rama G.',s:5,t:'Multi-usages, mon indispensable.'}] },
  { id:'p5', name:'Crème Capillaire Define & Shine', brand:'Afro Lisse', univ:'peau', price:9500, size:'250 ml',
    badges:['best'], emoji:'🌀', t1:'#E9E2F0', t2:'#B7A3C9', rating:4.7,
    desc:'Définition sans croûte pour boucles, twists et tresses. Le fini souple et lumineux, sans résidu.',
    ing:'Beurre de karité, huile de moringa, aloe vera, glycérine végétale.',
    tips:'Emulsionner sur cheveux humides section par section, froisser des pointes vers les racines.',
    reviews:[{a:'Yasmina L.',s:5,t:'Mes boucles 4C enfin définies et souples.'},{a:'Coumba M.',s:4,t:'Odeur discrète, très bon hold.'}] },
  { id:'p6', name:'Shampoing Doux Neem & Hibiscus', brand:'Karité & Sens', univ:'peau', price:7500, size:'300 ml',
    badges:['local'], emoji:'🧴', t1:'#E4EFE9', t2:'#8FB89A', rating:4.6,
    desc:'Base lavante ultra-douce au neem purifiant et hibiscus illuminateur. Respecte le cuir chevelu et la couleur.',
    ing:'Décoction de feuilles de neem, extrait d’hibiscus, tensioactifs doux sans sulfates.',
    tips:'Masser le cuir chevelu du bout des doigts, laisser poser 2 min, rincer. Alterner avec un bain d’huile 1 fois/mois.',
    reviews:[{a:'Djibran S.',s:5,t:'Cuir chevelu apaisé dès le 1er lavage.'},{a:'Mame A.',s:4,t:'Mousse peu — normal sans sulfate — mais nettoie bien.'}] },

  /* 2 — RITUELS INTIMES & PLANTES */
  { id:'p7', name:'Coffret Rituel Douceur Post-Cycle', brand:'Noir Éclat Curated', univ:'intime', price:25000, size:'Écrin complet',
    badges:['editorial','brut'], emoji:'🎁', t1:'#F0E1E8', t2:'#C08BA0', rating:5.0,
    desc:'Le rituel complet après les règles : khamaré pour le bain de siège, feuilles de goyavier, nep-nep, infusion rose-camomille et guide illustré.',
    ing:'Khamaré séché, feuilles de goyavier, nep-nep, rose de Damas, camomille — 100 % plantes brutes, sans gel ni chimie.',
    tips:'Semaine post-cycle : 2 bains de siège tièdes au khamaré, 1 infusion du soir, 3 jours de repos. Livret conseils inclus.',
    reviews:[{a:'Safiatou B.',s:5,t:'Un cocon de douceur, tout est pensé. Le livret est précieux.'},{a:'Grâce A.',s:5,t:'Enfin un rituel traditionnel présenté avec élégance.'}] },
  { id:'p8', name:'Khamaré Séché — Bain de Siège', brand:'Herbier de Casamance', univ:'intime', price:6000, size:'250 g',
    badges:['brut'], emoji:'🌾', t1:'#EAE4D2', t2:'#B5A87F', rating:4.8,
    desc:'Écorce de khamaré (Acacia seyal) séchée à l’ombre, traditionnellement utilisée en bains de siège pour la sensation de propreté et de tonicit
