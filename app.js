/* =========================================================
   NOIR ÉCLAT — Application complète (vanilla JS)
   Boutique + Espace Pro (Admin / Vendeur) + Espace Client
   100 % localStorage — aucun onclick inline requis
   ========================================================= */
'use strict';

/* ================= CONFIG OFFICIELLE ================= */
const WHATSAPP_BUSINESS  = '221777689603';   // Commandes & service client
const WHATSAPP_DIRECTION = '221777689603';   // Partenariats & marques (Direction)
const INSTAGRAM_URL      = 'https://instagram.com/oceane_apps';
const FREE_SHIPPING   = 35000;
const RITUEL_DISCOUNT = 0.10;
const COMMISSION_RATE = 0.15;               // 15 % plateforme / 85 % vendeur
const ADMIN_PIN_DEFAULT = '1234';

const LS = {
  products:'ne_products', sellers:'ne_sellers', orders:'ne_orders',
  cart:'ne_cart', promo:'ne_promo', wish:'ne_wish', client:'ne_client',
  auth:'ne_auth', settings:'ne_settings'
};

const ZONES = [
  { id:'dakar',    label:'Dakar Centre / Almadies', fee:2000 },
  { id:'banlieue', label:'Banlieue de Dakar',       fee:2500 },
  { id:'regions',  label:'Régions du Sénégal',      fee:4000 }
];
const ORDER_STATUSES = ['En attente','Confirmée','En livraison','Livrée'];
const PAYMENTS = { wave:'Wave', om:'Orange Money', cash:'Paiement à la livraison' };
const UNIVERSES = {
  peau:'Soins Peau & Cheveux', intime:'Rituels Intimes & Plantes',
  senteurs:'Parfums, Encens & Senteurs', maquillage:'Maquillage & Accessoires',
  artdevivre:'Art de Vivre & Bien-être'
};
const BADGE_LABEL = {
  editorial:'Sélection Éditoriale', brut:'100 % Plantes Brutes',
  local:'Marque Locale', best:'Best-seller', partenaire:'Marque Partenaire'
};

/* ================= HELPERS ================= */
const $  = (s, el) => (el || document).querySelector(s);
const $$ = (s, el) => Array.prototype.slice.call((el || document).querySelectorAll(s));
const fmt = n => Math.round(n).toLocaleString('fr-FR') + ' FCFA';
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const waLink = (num, msg) => 'https://wa.me/' + num + '?text=' + encodeURIComponent(msg);
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const orderCode = () => 'NE-' + Date.now().toString(36).slice(-5).toUpperCase();
const dateFR = ts => new Date(ts).toLocaleDateString('fr-FR', { day:'2-digit', month:'short', year:'numeric' });
const zoneLabel = id => (ZONES.find(z => z.id === id) || { label:'—' }).label;
const payLabel = id => PAYMENTS[id] || '—';
const initials = n => { const p = String(n || '?').trim().split(/\s+/); return ((p[0]||'?')[0] + (p[1] ? p[1][0] : '')).toUpperCase(); };

function toast(m){
  const t = $('#toast'); if(!t) return;
  t.textContent = m; t.classList.add('show');
  clearTimeout(t._tm); t._tm = setTimeout(() => t.classList.remove('show'), 2800);
}

const DB = {
  get(k, def){ try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch(e){ return def; } },
  set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){ toast('Stockage local plein (photo trop lourde ?)'); } }
};

/* ================= CATALOGUE OFFICIEL ================= */
function P(id,name,brand,univ,price,size,badges,emoji,t1,t2,rating,desc,ing,tips,reviews,stock){
  return { id, name, brand, univ, price, size, badges, emoji, t1, t2, rating, desc, ing, tips, reviews,
           stock: stock == null ? 24 : stock, source:'ne', status:'active', photo:null };
}

function seedProducts(){
  return [
  /* --- SOINS PEAU & CHEVEUX --- */
  P('p1','Huile Précieuse de Baobab','Terre de Baobab','peau',12500,'100 ml',['editorial','brut'],'🧴','#EDE6DB','#C9B189',4.9,
    'Trésor liquide du baobab pressé à froid : elle nourrit en profondeur, sublime le teint et dompte les pointes sans effet gras.',
    '100 % huile de graine de baobab pure. Riche en oméga 3-6-9 et vitamines A, D, E.',
    'Le soir, 4 gouttes sur peau humide en massage ascendant. Sur pointes, 2 gouttes en scellant du bout des doigts.',
    [{a:'Fatou N.',s:5,t:'Ma peau n\'a jamais été aussi douce.'},{a:'Mariama S.',s:5,t:'Parfaite sur mes longueurs tressées.'}],30),
  P('p2','Beurre de Karité Brut Non Raffiné','Karité & Sens','peau',8000,'200 g',['brut','best'],'🥣','#F3EAD9','#D8C39A',4.8,
    'Le geste originel : un karité onctueux fouetté à la main pour une peau veloutée et des cheveux gainés.',
    'Butyrospermum parkii 100 % brut, non raffiné, sans parfum ni additif.',
    'Fondre une noisette entre les paumes, appliquer sur zones sèches. Masque capillaire 30 min sous bonnet.',
    [{a:'Awa D.',s:5,t:'Le vrai karité de nos grand-mères, en pot chic.'},{a:'Ndeye F.',s:4,t:'Texture parfaite, signe d\'authenticité.'}],40),
  P('p3','Sérum Éclat Vitamine C & Baobab','Maison N\'dor','peau',18000,'30 ml',['editorial'],'💧','#F6E7C9','#D9A94E',4.7,
    'Concentré illuminateur qui défroisse le teint terne et unifie la pigmentation.',
    'Vitamine C stabilisée 10 %, extrait de baobab, acide hyaluronique végétal, niacinamide.',
    'Matin, 3 gouttes avant la crème. À l\'abri de la lumière. Résultats en 3 semaines.',
    [{a:'Clarisse K.',s:5,t:'Teint visiblement plus lumineux.'},{a:'Sokhna B.',s:4,t:'Parfait sous le maquillage.'}],18),
  P('p4','Huile de Moringa Pure','Terre de Baobab','peau',10500,'100 ml',['brut','local'],'🌿','#E7EDDC','#A8B98A',4.8,
    'L\'« arbre de vie » en huile fine et pénétrante, anti-oxydante, qui apaise les peaux réactives.',
    'Huile de graine de moringa pressée à froid, 100 % pure.',
    'Soin visage du soir ou base avant maquillage. Sublime aussi sur cuticules.',
    [{a:'Aminata T.',s:5,t:'Hydrate sans couvrir ma peau mixte.'},{a:'Rama G.',s:5,t:'Multi-usages, indispensable.'}],25),
  P('p5','Crème Capillaire Define & Shine','Afro Lisse','peau',9500,'250 ml',['best'],'🌀','#E9E2F0','#B7A3C9',4.7,
    'Définition sans croûte pour boucles, twists et tresses. Fini souple et lumineux.',
    'Beurre de karité, huile de moringa, aloe vera, glycérine végétale.',
    'Emulsionner sur cheveux humides section par section, froisser des pointes vers les racines.',
    [{a:'Yasmina L.',s:5,t:'Mes boucles 4C enfin définies et souples.'},{a:'Coumba M.',s:4,t:'Odeur discrète, bon hold.'}],35),
  P('p6','Shampoing Doux Neem & Hibiscus','Karité & Sens','peau',7500,'300 ml',['local'],'🫧','#E4EFE9','#8FB89A',4.6,
    'Base lavante ultra-douce au neem purifiant et hibiscus illuminateur. Respecte cuir chevelu et couleur.',
    'Décoction de feuilles de neem, extrait d\'hibiscus, tensioactifs doux sans sulfates.',
    'Masser le cuir chevelu, poser 2 min, rincer. Alterner avec un bain d\'huile 1 fois/mois.',
    [{a:'Djibran S.',s:5,t:'Cuir chevelu apaisé dès le 1er lavage.'},{a:'Mame A.',s:4,t:'Nettoie en douceur.'}],28),

  /* --- RITUELS INTIMES & PLANTES (100 % BOTANIQUE) --- */
  P('p7','Coffret Rituel Douceur Post-Cycle','Noir Éclat Curated','intime',25000,'Écrin complet',['editorial','brut'],'🎁','#F0E1E8','#C08BA0',5.0,
    'Le rituel complet après les règles : khamaré pour le bain de siège, feuilles de goyavier, nep-nep, infusion rose-camomille et guide illustré. Sans aucun gel ni produit chimique.',
    'Khamaré séché, feuilles de goyavier, nep-nep, rose de Damas, camomille — 100 % plantes brutes.',
    'Semaine post-cycle : 2 bains de siège tièdes au khamaré, 1 infusion du soir, 3 jours de repos. Livret conseils inclus.',
    [{a:'Safiatou B.',s:5,t:'Un cocon de douceur, tout est pensé.'},{a:'Grâce A.',s:5,t:'La tradition présentée avec élégance.'}],12),
  P('p8','Khamaré Séché — Bain de Siège','Herbier de Casamance','intime',6000,'250 g',['brut'],'🌾','#EAE4D2','#B5A87F',4.8,
    'Écorce de khamaré séchée à l\'ombre, traditionnellement utilisée en bain de siège pour la sensation de propreté et de tonicité.',
    'Acacia seyal 100 % naturel, séché et broyé grossièrement.',
    'Faire infuser 3 c. à soupe dans 2 L d\'eau frémissante, tiédir, bain de siège 10-15 min.',
    [{a:'Bineta D.',s:5,t:'Le vrai khamaré, comme à la maison.'},{a:'Khady N.',s:5,t:'Rituel retrouvé, emballage discret et beau.'}],20),
  P('p9','Duo Goyavier & Nep-Nep','Herbier de Casamance','intime',7500,'2 × 100 g',['brut','local'],'🍃','#E6EFE2','#93B58A',4.7,
    'Feuilles de goyavier et nep-nep séchés, le duo des grands-mères pour les soins post-menstruels et le confort intime.',
    'Psidium guajava + Heterophylla, feuilles entières séchées à l\'ombre.',
    'Décoction 10 min, filtrer, utiliser tiède en soin externe uniquement. Jamais en interne.',
    [{a:'Mame Diarra F.',s:5,t:'Exactement les plantes de ma mère.'},{a:'Adja K.',s:4,t:'Très bon séchage, aucune poussière.'}],16),
  P('p10','Infusion Apaisante Rose & Camomille','Maison N\'dor','intime',5500,'40 g',['brut'],'🌼','#F4E9EF','#D9A7BC',4.8,
    'Tisane féminine du soir : rose de Damas et camomille pour apaiser les tensions du cycle.',
    'Pétales de Rosa damascena, fleurs de camomille, entières non broyées.',
    '1 c. à café, eau frémissante 7 min, le soir hors période de grossesse.',
    [{a:'Sylvie E.',s:5,t:'Un moment de calme dans ma journée.'},{a:'Némo B.',s:5,t:'Goût délicat, très belle qualité.'}],22),
  P('p11','Huile Vierge de Noix de Cajou Pressée à Froid','Terre de Baobab','intime',9000,'100 ml',['brut','editorial'],'🫒','#F0EAD8','#C9BC8F',4.7,
    'Huile vierge multi-usage pour masser, nourrir et protéger la peau sensible après le cycle.',
    'Anacardium occidentale, première pression à froid, non raffinée.',
    'Quelques gouttes en massage doux sur peau propre. Convient aussi aux ongles et cheveux.',
    [{a:'Penda S.',s:5,t:'Pénètre vite, aucune odeur forte.'},{a:'Léa M.',s:4,t:'Flacon pompe très hygiénique.'}],15),

  /* --- PARFUMS, ENCENS & SENTEURS --- */
  P('p12','Thiouraye Raffiné en Pot de Verre','Séne & Fils','senteurs',15000,'150 g',['editorial','local'],'🪔','#EFE3D2','#C08A4E',4.9,
    'L\'encens sénégalais d\'exception, mijoté aux bois et pierres précieuses, présenté dans un pot de verre scellé.',
    'Ingrédients naturels mijotés : bois de santal, benjoin, musc végétal.',
    'Allumer une pastille sur charbon, laisser la maison respirer 2 h. Parfait avant la venue des invités.',
    [{a:'Izza T.',s:5,t:'Le vrai thiouraye des grandes occasions.'},{a:'Rokhaya D.',s:5,t:'Le pot en verre est magnifique.'}],19),
  P('p13','Eau de Parfum « Nuit de Gorée »','Maison N\'dor','senteurs',32000,'50 ml',['editorial'],'🌙','#E3D9EC','#9B84B5',4.8,
    'Sillage ambré boisé : ylang-ylang, santal, vanille. Un parfum de niche inspiré des soirées d\'île.',
    'Alcool bio, absolues naturelles, macération 6 semaines.',
    'Sur les points de pulsation, le soir. Sillage 6-8 h.',
    [{a:'Aïda C.',s:5,t:'On me demande mon parfum en permanence.'},{a:'Julie R.',s:4,t:'Sillage élégant, jamais entêtant.'}],10),
  P('p14','Brume Corporelle Fleur d\'Oranger','Afro Lisse','senteurs',8500,'200 ml',['best'],'🌸','#F6E8E0','#DE9C7A',4.6,
    'Voile parfumé quotidien qui hydrate légèrement et laisse la peau délicatement fleurie.',
    'Hydrolat de fleur d\'oranger, glycérine végétale, sans alcool.',
    'Vaporiser sur le corps après la douche, ou sur les cheveux pour un voile de parfum.',
    [{a:'Sandrine O.',s:5,t:'Ma dose de bonheur du matin.'},{a:'Fanta B.',s:4,t:'Très agréable, format généreux.'}],26),
  P('p15','Bougie Parfumée Bois de Santal & Cire d\'Abeille','Séne & Fils','senteurs',12000,'250 g',['local'],'🕯️','#F1E8D8','#C7A96B',4.7,
    'Cire 100 % abeille, mèche coton, parfum boisé profond. 40 h de combustion propre.',
    'Cire d\'abeille pure, huiles essentielles de santal, mèche coton non traitée.',
    'Première fonte complète, tailler la mèche à 5 mm entre chaque usage.',
    [{a:'Carole V.',s:5,t:'Odeur de luxe, zéro fumée noire.'},{a:'Ousmane P.',s:5,t:'Le pot se réutilise en bougeoir.'}],14),

  /* --- MAQUILLAGE & ACCESSOIRES --- */
  P('p16','Huile Teint Lumineux Enlumineur','Maison N\'dor','maquillage',14000,'30 ml',['editorial'],'✨','#F6E7C9','#D9A94E',4.7,
    'L\'enlumineur liquide qui donne l\'éclat « lumière de Dakar » : à mixer à la crème ou en highlighter.',
    'Huile de jojoba, nacres minérales, vitamine E.',
    '1 goutte mélangée au fond de teint, ou tapotée sur les pommettes en touche finale.',
    [{a:'Thérèse A.',s:5,t:'Glow naturel incroyable.'},{a:'Mimi K.',s:4,t:'Parfaite pour les peaux mates.'}],21),
  P('p17','Huile à Lèvres Karité & Fraise','Afro Lisse','maquillage',6500,'10 ml',['best'],'💋','#F6DDE2','#D96A82',4.8,
    'Soin-laque qui repulpe, hydrate et donne un fini brillant non collant.',
    'Beurre de karité, huile de ricin, arôme naturel de fraise.',
    'Seule ou par-dessus le rouge à lèvres, dans la trousse ou sur la table de nuit.',
    [{a:'Nina D.',s:5,t:'Mes lèvres sèches enfin réparées.'},{a:'Binta S.',s:5,t:'L\'odeur donne faim !'}],33),
  P('p18','Foulard en Satin de Soie','Atelier Satin Noir','maquillage',11000,'90 × 90 cm',['editorial','local'],'🧣','#EAE0F0','#B49AC9',4.9,
    'Le carré satin qui protège les coiffures la nuit et sublime toutes les tenues.',
    '100 % soie lavée 19 momme, surfilée à la main.',
    'Attacher en turban pour dormir, ou nouer au sac pour la soirée.',
    [{a:'Lala M.',s:5,t:'Mes braids tiennent une semaine de plus.'},{a:'Céline F.',s:5,t:'Couleur exacte, finition couture.'}],17),
  P('p19','Trousse Pinceaux Vegan « Éclat 6 »','Atelier Satin Noir','maquillage',16000,'6 pinceaux + trousse',['local'],'🖌️','#E9E2F0','#A99BC0',4.6,
    'Six pinceaux vegan (fibres taklon, manches laquées or) dans une trousse satin Noir & Or.',
    'Fibres synthétiques cruelty-free, aluminium recyclé, trousse satin doublée.',
    'Nettoyer à l\'eau savonneuse chaque semaine, sécher à plat.',
    [{a:'Maëlle T.',s:5,t:'Douceur des fibres bluffante.'},{a:'Sarah J.',s:4,t:'La trousse est un cadeau en soi.'}],13),

  /* --- ART DE VIVRE & BIEN-ÊTRE --- */
  P('p20','Infusion Bio Bissap & Gingembre','Herbier de Casamance','artdevivre',4500,'100 g',['brut','local'],'🌺','#F4DCE2','#C0566F',4.7,
    'L\'hibiscus bissap bio d\'Sénégal, séché entier, à réhydrater glacé ou chaud avec une pointe de gingembre.',
    'Hibiscus sabdariffa bio, gingembre séché, sans sucre ajouté.',
    'Infuser à froid 4 h au réfrigérateur, sucer au miel si désiré. Anti-oxydant puissant.',
    [{a:'Cheikh M.',s:5,t:'Le vrai bissap, sans colorant.'},{a:'Valérie N.',s:5,t:'Mon rituel santé de l\'été.'}],40),
  P('p21','Bracelet Fin Plaqué Or « Sélébé »','Bijoux de Médina','artdevivre',13500,'Acier inoxydable doré',['editorial','local'],'📿','#F1E4CB','#CBA05B',4.8,
    'Chaîne fine artisanale plaquée or, résistante à l\'eau, à porter seule ou en accumulation.',
    'Acier inoxydable 316L plaqué or 18 carats, fermoir mousqueton.',
    'Conseil : 2 ou 3 bracelets superposés avec la lettre de votre choix en atelier.',
    [{a:'Ndeye A.',s:5,t:'Il ne noircit pas, parfait sous la douche.'},{a:'Emma L.',s:4,t:'Finesse et élégance au quotidien.'}],20),
  P('p22','Gua Sha Pierre de Jade & Rollers','Bien-être Dakar','artdevivre',9500,'1 gua sha + 1 roller',['best'],'🪨','#E4EFE9','#8FB89A',4.6,
    'Le duo drainant du rituel du soir : défroisse les traits, active la circulation, sublime les huiles.',
    'Jade naturel poli, roller acier inoxydable.',
    'Toujours sur peau huilée, 5 min du centre vers l\'extérieur, 3 fois par semaine.',
    [{a:'Aline B.',s:5,t:'Visage dégonflé au réveil, addictif.'},{a:'Fatou D.',s:4,t:'Belle pierre, poids agréable.'}],24),

  /* --- PRODUITS MARQUE PARTENAIRE (démo) --- */
  { id:'sp1', name:'Baume Réparateur Karité & Miel', brand:'Ndiaye Élixirs', univ:'peau', price:9000, size:'150 g',
    badges:['partenaire','local'], emoji:'🍯', t1:'#F1E4CB', t2:'#CBA05B', rating:4.8,
    desc:'Baume épais au miel de Casamance pour les zones très sèches, coudes, talons et lèvres gercées.',
    ing:'Karité brut, miel d\'acacia, cire d\'abeille, huile de neem.',
    tips:'Appliquer en couche fine le soir sur les zones rugueuses.',
    reviews:[{a:'Kine S.',s:5,t:'Mes talons ne sont plus jamais secs.'}], stock:20, source:'seller', sellerId:'sl1', status:'active', photo:null },
  { id:'sp2', name:'Huile Capillaire Sésame & Hibiscus', brand:'Ndiaye Élixirs', univ:'peau', price:8500, size:'100 ml',
    badges:['partenaire'], emoji:'🌺', t1:'#F4DCE2', t2:'#C0566F', rating:4.6,
    desc:'Huile de bain chaude au sésame torréfié et hibiscus, pour cheveux crépus et défrisés.',
    ing:'Huile de sésame, infusion d\'hibiscus, vitamine E.',
    tips:'En bain d\'huile 30 min avant le shampoing.',
    reviews:[], stock:15, source:'seller', sellerId:'sl1', status:'pending', photo:null }
  ];
}

function seedSellers(){
  return [
    { id:'sl1', email:'vendeur@demo.sn', password:'demo1234', brand:'Ndiaye Élixirs',
      specialty:'Huiles & baumes artisanaux de Thiès', phone:'77 800 11 22', city:'Thiès',
      status:'active', createdAt: Date.now() - 86400000*30 },
    { id:'sl2', email:'sable@demo.sn', password:'demo1234', brand:'Sable d\'Or Cosmétiques',
      specialty:'Gommages & savons noirs', phone:'78 123 45 67', city:'Dakar',
      status:'pending', createdAt: Date.now() - 86400000*2 }
  ];
}

function seedOrders(){
  const t = Date.now();
  return [
    { code:'NE-A1B2C', date:t-86400000*6,
      client:{ name:'Awa Diop', phone:'77 111 22 33', email:'awa@mail.sn', address:'Almadies, villa 12', zone:'dakar', pay:'wave' },
      items:[
        { id:'p1', name:'Huile Précieuse de Baobab', brand:'Terre de Baobab', price:12500, qty:2, emoji:'🧴', source:'ne' },
        { id:'sp1', name:'Baume Réparateur Karité & Miel', brand:'Ndiaye Élixirs', price:9000, qty:1, emoji:'🍯', source:'seller', sellerId:'sl1' }
      ],
      subtotal:34000, discount:0, discountLabel:'', shipping:0, total:34000, status:'Livrée', paidToSeller:true },
    { code:'NE-D3E4F', date:t-86400000*2,
      client:{ name:'Aïssatou Demo', phone:'770001122', email:'demo@client.sn', address:'Médina, rue 24', zone:'dakar', pay:'om' },
      items:[
        { id:'p7', name:'Coffret Rituel Douceur Post-Cycle', brand:'Noir Éclat Curated', price:25000, qty:1, emoji:'🎁', source:'ne' },
        { id:'p10', name:'Infusion Apaisante Rose & Camomille', brand:'Maison N\'dor', price:5500, qty:1, emoji:'🌼', source:'ne' }
      ],
      subtotal:30500, discount:0, discountLabel:'', shipping:2000, total:32500, status:'En livraison', paidToSeller:false },
    { code:'NE-G5H6I', date:t-3600000*5,
      client:{ name:'Mame Coumba Ndiaye', phone:'78 555 44 33', email:'', address:'Thiès, quartier Esseul', zone:'regions', pay:'cash' },
      items:[
        { id:'p12', name:'Thiouraye Raffiné en Pot de Verre', brand:'Séne & Fils', price:15000, qty:1, emoji:'🪔', source:'ne' },
        { id:'sp1', name:'Baume Réparateur Karité & Miel', brand:'Ndiaye Élixirs', price:9000, qty:2, emoji:'🍯', source:'seller', sellerId:'sl1' }
      ],
      subtotal:33000, discount:0, discountLabel:'', shipping:4000, total:37000, status:'En attente', paidToSeller:false }
  ];
}

function seedClient(){
  return { name:'Aïssatou Demo', phone:'770001122', email:'demo@client.sn',
    orders:['NE-A1B2C','NE-D3E4F'],
    rituals:[{ id:'rt1', goal:'Éclat du teint', pref:'Peau mixte', budget:20000,
      productIds:['p3','p4','p1'], date: Date.now() - 86400000*10 }] };
}

/* ================= ÉTAT ================= */
const S = {
  products: DB.get(LS.products, null) || seedProducts(),
  sellers:  DB.get(LS.sellers, null)  || seedSellers(),
  orders:   DB.get(LS.orders, null)   || seedOrders(),
  cart:     DB.get(LS.cart, [])       || [],
  promo:    DB.get(LS.promo, null),
  wish:     DB.get(LS.wish, [])       || [],
  client:   DB.get(LS.client, null),
  settings: DB.get(LS.settings, { adminPin: ADMIN_PIN_DEFAULT }),
  filter:'all', search:'',
  quiz:{ step:0, a:{} },
  box:{ crib:null, items:[], msg:'' },
  editing:null,
  proTab:'overview', clientTab:'orders'
};
if(!DB.get(LS.products)) persistAll();

function persistAll(){
  DB.set(LS.products, S.products); DB.set(LS.sellers, S.sellers); DB.set(LS.orders, S.orders);
  DB.set(LS.cart, S.cart); DB.set(LS.promo, S.promo); DB.set(LS.wish, S.wish);
  DB.set(LS.client, S.client); DB.set(LS.settings, S.settings);
}
const saveCart = () => { DB.set(LS.cart, S.cart); DB.set(LS.promo, S.promo); };
const auth = () => DB.get(LS.auth, null);
const setAuth = a => DB.set(LS.auth, a);

/* ================= SÉLECTION / BOUTIQUE ================= */
const activeProducts = () => S.products.filter(p => p.status === 'active');

function filteredProducts(){
  let list = activeProducts();
  if (S.filter !== 'all') list = list.filter(p => p.univ === S.filter);
  if (S.search){
    const q = S.search.toLowerCase();
    list = list.filter(p => (p.name+' '+p.brand+' '+p.desc+' '+p.ing+' '+UNIVERSES[p.univ]).toLowerCase().includes(q));
  }
  return list;
}

function badgesHTML(p){
  return p.badges.map(b => '<span class="badge badge-' + b + '">' + BADGE_LABEL[b] + '</span>').join('');
}
function mediaHTML(p){
  return p.photo
    ? '<img src="' + esc(p.photo) + '" alt="' + esc(p.name) + '">'
    : '<span class="card-emoji">' + p.emoji + '</span>';
}

function renderShop(){
  const grid = $('#productGrid'); if(!grid) return;
  const list = filteredProducts();
  $('#resultsCount').textContent = list.length + ' produit' + (list.length > 1 ? 's' : '') + ' sélectionné' + (list.length > 1 ? 's' : '');
  $('#emptyMsg').hidden = list.length > 0;
  grid.innerHTML = list.map(p => (
    '<article class="card reveal in">' +
      '<div class="card-media">' + mediaHTML(p) +
        '<div class="card-badges">' + badgesHTML(p) + '</div>' +
        '<button class="heart' + (S.wish.includes(p.id) ? ' is-on' : '') + '" data-action="toggle-wish" data-id="' + p.id + '" aria-label="Favori">' + (S.wish.includes(p.id) ? '♥' : '♡') + '</button>' +
      '</div>' +
      '<div class="card-body">' +
        '<p class="card-brand">' + esc(p.brand) + '</p>' +
        '<h3 class="card-name">' + esc(p.name) + '</h3>' +
        '<p class="card-size">' + esc(p.size) + ' · ' + UNIVERSES[p.univ] + ' · Stock ' + p.stock + '</p>' +
        '<p class="card-rate">' + '★'.repeat(Math.round(p.rating)) + ' ' + p.rating.toFixed(1) + '</p>' +
        '<div class="card-foot">' +
          '<span class="card-price">' + fmt(p.price) + '</span>' +
          '<div class="card-actions">' +
            '<button class="btn-ghost" data-action="open-quick" data-id="' + p.id + '">Découvrir</button>' +
            '<button class="btn btn-gold btn-sm" data-action="add-cart" data-id="' + p.id + '">Ajouter</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</article>'
  )).join('');
}

/* ================= FICHE PRODUIT (MODALE) ================= */
function openQuick(id){
  const p = S.products.find(x => x.id === id); if(!p) return;
  $('#quickContent').innerHTML =
    '<div class="quick-grid">' +
      '<div class="quick-media">' + mediaHTML(p) + '</div>' +
      '<div class="quick-info">' +
        '<p class="card-brand">' + esc(p.brand) + (p.source === 'seller' ? ' · Marque Partenaire' : '') + '</p>' +
        '<h3>' + esc(p.name) + '</h3>' +
        '<p class="quick-size">' + esc(p.size) + ' · ' + UNIVERSES[p.univ] + '</p>' +
        '<p class="quick-price">' + fmt(p.price) + '</p>' +
        '<p class="quick-desc">' + esc(p.desc) + '</p>' +
        '<div class="quick-block"><h4>Plantes & ingrédients clés</h4><p>' + esc(p.ing) + '</p></div>' +
        '<div class="quick-block"><h4>Conseils d\'utilisation</h4><p>' + esc(p.tips) + '</p></div>' +
        '<div class="quick-block"><h4>Avis clients vérifiés</h4><div class="quick-reviews">' +
          (p.reviews.length ? p.reviews.map(r => '<div class="review"><b>' + esc(r.a) + '</b> <span class="stars">' + '★'.repeat(r.s) + '</span><p>' + esc(r.t) + '</p></div>').join('') : '<p>Encore aucun avis — soyez la première.</p>') +
        '</div></div>' +
        '<div class="quick-actions">' +
          '<button class="btn btn-gold" data-action="add-cart" data-id="' + p.id + '">Ajouter au panier</button>' +
          '<button class="btn btn-outline" data-action="toggle-wish" data-id="' + p.id + '">' + (S.wish.includes(p.id) ? '♥ Retirer des favoris' : '♡ Ajouter aux favoris') + '</button>' +
          '<a class="btn btn-outline" href="' + waLink(WHATSAPP_BUSINESS, 'Bonjour Noir Éclat, j\'ai une question sur le produit : ' + p.name) + '" target="_blank" rel="noopener">Poser une question</a>' +
        '</div>' +
        '<p class="quick-note">🤫 Livraison 100 % discrète dans un emballage neutre et soigné.</p>' +
      '</div>' +
    '</div>';
  openModal('#quickModal');
}

/* ================= FAVORIS ================= */
function toggleWish(id){
  const i = S.wish.indexOf(id);
  if (i >= 0) S.wish.splice(i, 1); else S.wish.push(id);
  DB.set(LS.wish, S.wish);
  updateCounts(); renderShop();
  if ($('#wishModal').classList.contains('is-open')) renderWish();
  toast(i >= 0 ? 'Retiré des favoris' : 'Ajouté à vos favoris ♥');
}
function renderWish(){
  const body = $('#wishBody');
  const items = S.wish.map(id => S.products.find(p => p.id === id)).filter(Boolean);
  body.innerHTML = items.length ? items.map(p => (
    '<div class="wish-item"><div class="cart-thumb">' + mediaHTML(p) + '</div>' +
    '<div class="w-info"><b>' + esc(p.name) + '</b><span>' + esc(p.brand) + ' · ' + fmt(p.price) + '</span></div>' +
    '<button class="btn btn-gold btn-sm" data-action="add-cart" data-id="' + p.id + '">Ajouter</button>' +
    '<button class="act-btn err" data-action="toggle-wish" data-id="' + p.id + '">Retirer</button></div>'
  )).join('') : '<p class="empty-pro">Votre liste de favoris est vide. Touchez un ♡ sur un produit pour le garder ici.</p>';
}

/* ================= PANIER ================= */
function cartKey(p){ return p.source === 'seller' ? p.id : p.id; }
function addToCart(p, qty){
  const ex = S.cart.find(i => i.id === p.id && i.type !== 'box');
  if (ex) ex.qty += (qty || 1);
  else S.cart.push({ id:p.id, type:'prod', name:p.name, brand:p.brand, price:p.price, qty:qty||1, emoji:p.emoji, photo:p.photo, source:p.source, sellerId:p.sellerId, size:p.size });
  saveCart(); updateCounts(); renderCart();
  toast('« ' + p.name + ' » ajouté au panier 🖤');
}
function cartSubtotal(){ return S.cart.reduce((s,i) => s + i.price * i.qty, 0); }
function cartDiscount(){ return S.promo ? Math.round(cartSubtotal() * S.promo.pct) : 0; }
function cartNet(){ return cartSubtotal() - cartDiscount(); }

function renderCart(){
  const body = $('#cartItems');
  if (!S.cart.length){
    body.innerHTML = '<div class="cart-empty"><span>🛍️</span>Votre panier est vide.<br>Laissez-vous guider par nos 5 univers.</div>';
    $('#shipProgress').style.display = 'none';
    $('#cartTotals').innerHTML = '';
    $('#checkoutBtn').disabled = true;
    return;
  }
  $('#checkoutBtn').disabled = false;
  $('#shipProgress').style.display = '';
  const pct = Math.min(100, Math.round(cartNet() / FREE_SHIPPING * 100));
  $('#shipBarFill').style.width = pct + '%';
  $('#shipMsg').textContent = cartNet() >= FREE_SHIPPING
    ? '🎉 Livraison offerte sur tout le Sénégal !'
    : 'Plus que ' + fmt(FREE_SHIPPING - cartNet()) + ' pour la livraison offerte (dès 35 000 FCFA).';

  body.innerHTML = (S.promo ? '<div class="promo-chip">✦ ' + esc(S.promo.label) + ' <button data-action="drop-promo">Retirer</button></div>' : '') +
    S.cart.map(i => (
      '<div class="cart-line"><div class="cart-thumb">' + (i.photo ? '<img src="' + esc(i.photo) + '">' : i.emoji) + '</div>' +
      '<div class="cart-info"><p class="cart-brand">' + esc(i.brand) + '</p><h4>' + esc(i.name) + '</h4>' +
      (i.type === 'box' ? '<p class="cart-box-list">' + i.sub.map(s => '• ' + esc(s.name)).join('<br>') + (i.msg ? '<br>✉️ « ' + esc(i.msg) + ' »' : '') + '</p>' : '') +
      '<p class="cart-line-price">' + fmt(i.price * i.qty) + '</p>' +
      '<div class="cart-ctrl">' +
        (i.type === 'box' ? '<span class="qty-val">1 coffret</span>' :
          '<button class="qty-btn" data-action="cart-dec" data-id="' + i.id + '">−</button><span class="qty-val">' + i.qty + '</span><button class="qty-btn" data-action="cart-inc" data-id="' + i.id + '">+</button>') +
        '<button class="cart-remove" data-action="cart-remove" data-id="' + i.id + '">Retirer</button>' +
      '</div></div></div>'
    )).join('');

  $('#cartTotals').innerHTML =
    '<div class="row"><span>Sous-total</span><span>' + fmt(cartSubtotal()) + '</span></div>' +
    (S.promo ? '<div class="row"><span class="minus">' + esc(S.promo.label) + '</span><span class="minus">− ' + fmt(cartDiscount()) + '</span></div>' : '') +
    '<div class="row grand"><span>Total</span><span>' + fmt(cartNet()) + '</span></div>';
}

function updateCounts(){
  const c = S.cart.reduce((s,i) => s + (i.type === 'box' ? 1 : i.qty), 0);
  const cc = $('#cartCount'), wc = $('#wishCount');
  cc.textContent = c; cc.classList.toggle('show', c > 0);
  wc.textContent = S.wish.length; wc.classList.toggle('show', S.wish.length > 0);
  const ap = $('#accountPill'); if (ap) ap.classList.toggle('show', !!S.client);
}

/* ================= CHECKOUT ================= */
let coPay = 'wave';
function openCheckout(){
  if (!S.cart.length) return toast('Votre panier est vide.');
  closeDrawer();
  const c = S.client || {};
  $('#checkoutBody').innerHTML =
    '<div class="co-form">' +
      '<label>Nom complet<input id="coName" required value="' + esc(c.name || '') + '" placeholder="Ex. Awa Diop"></label>' +
      '<label>Téléphone WhatsApp<input id="coPhone" required value="' + esc(c.phone || '') + '" placeholder="77 000 00 00"></label>' +
      '<label>Adresse de livraison<input id="coAddress" required placeholder="Quartier, rue, repère…"></label>' +
      '<label>Zone de livraison<select id="coZone">' +
        ZONES.map(z => '<option value="' + z.id + '">' + z.label + ' — ' + fmt(z.fee) + (cartNet() >= FREE_SHIPPING ? ' (OFFERTE) ' : '') + '</option>').join('') +
      '</select></label>' +
      '<div><p class="box-section" style="margin-bottom:8px"><span style="font-size:11px;letter-spacing:.22em;text-transform:uppercase;color:var(--or)">Mode de règlement</span></p>' +
      '<div class="co-pay">' +
        '<button class="pay-opt' + (coPay === 'wave' ? ' is-sel' : '') + '" data-action="set-pay" data-pay="wave">📲<b>Wave</b></button>' +
        '<button class="pay-opt' + (coPay === 'om' ? ' is-sel' : '') + '" data-action="set-pay" data-pay="om">🟠<b>Orange Money</b></button>' +
        '<button class="pay-opt' + (coPay === 'cash' ? ' is-sel' : '') + '" data-action="set-pay" data-pay="cash">🚚<b>À la livraison</b></button>' +
      '</div></div>' +
      '<div class="co-recap" id="coRecap"></div>' +
      '<button class="btn btn-gold btn-full" data-action="checkout-confirm">Valider &amp; envoyer sur WhatsApp</button>' +
      '<p class="discreet-note">🤫 Récapitulatif prêt à envoyer sur WhatsApp — emballage neutre et soigné.</p>' +
    '</div>';
  updateRecap();
  openModal('#checkoutModal');
}
function updateRecap(){
  const zone = $('#coZone').value;
  const fee = cartNet() >= FREE_SHIPPING ? 0 : (ZONES.find(z => z.id === zone) || ZONES[0]).fee;
  $('#coRecap').innerHTML =
    '<div class="row"><span>Sous-total</span><span>' + fmt(cartSubtotal()) + '</span></div>' +
    (S.promo ? '<div class="row"><span class="minus">' + esc(S.promo.label) + '</span><span class="minus">− ' + fmt(cartDiscount()) + '</span></div>' : '') +
    '<div class="row"><span>Livraison</span><span>' + (fee ? fmt(fee) : 'Offerte 🎉') + '</span></div>' +
    '<div class="row grand"><span>À régler</span><span>' + fmt(cartNet() + fee) + '</span></div>';
}
function confirmCheckout(){
  const name = $('#coName').value.trim(), phone = $('#coPhone').value.trim(), address = $('#coAddress').value.trim();
  if (!name || !phone || !address) return toast('Merci de compléter nom, téléphone et adresse.');
  const zone = $('#coZone').value;
  const fee = cartNet() >= FREE_SHIPPING ? 0 : (ZONES.find(z => z.id === zone) || ZONES[0]).fee;
  const order = {
    code: orderCode(), date: Date.now(),
    client: { name, phone, email:(S.client && S.client.email) || '', address, zone, pay: coPay },
    items: S.cart.map(i => ({ id:i.id, name:i.name, brand:i.brand, price:i.price, qty:i.qty, emoji:i.emoji, source:i.source, sellerId:i.sellerId })),
    subtotal: cartSubtotal(), discount: cartDiscount(), discountLabel: S.promo ? S.promo.label : '',
    shipping: fee, total: cartNet() + fee, status:'En attente', paidToSeller:false
  };
  S.orders.unshift(order);
  S.cart.forEach(i => { const p = S.products.find(x => x.id === i.id); if (p && p.stock > 0) p.stock -= i.qty; });
  S.cart = []; S.promo = null; saveCart();
  if (S.client){ S.client.orders = S.client.orders || []; S.client.orders.unshift(order.code); DB.set(LS.client, S.client); }
  persistAll(); updateCounts(); renderCart(); renderShop();
  $('#checkoutBody').innerHTML =
    '<div class="co-success"><span class="ok-ico">🖤</span><h3>Commande ' + order.code + ' enregistrée</h3>' +
    '<p>Un récapitulatif prêt à l\'envoi s\'ouvre sur WhatsApp — nous confirmons en quelques minutes.</p>' +
    '<p class="order-code">' + fmt(order.total) + ' · ' + payLabel(order.client.pay) + ' · ' + zoneLabel(order.client.zone) + '</p>' +
    '<a class="btn btn-gold btn-full" href="' + waLink(WHATSAPP_BUSINESS, orderWhatsApp(order)) + '" target="_blank" rel="noopener">Envoyer sur WhatsApp</a>' +
    '<div style="margin-top:12px"><a class="btn btn-outline btn-full" href="' + waLink(WHATSAPP_BUSINESS, 'Bonjour Noir Éclat, je souhaite suivre ma commande ' + order.code) + '" target="_blank" rel="noopener">Suivre ma commande</a></div>' +
    '<p class="discreet-note">🤫 Livraison 100 % discrète — emballage neutre et soigné.</p></div>';
  toast('Commande ' + order.code + ' créée ✨');
}
function orderWhatsApp(o){
  const lines = ['🖤 NOIR ÉCLAT — Nouvelle commande ' + o.code, '', '👤 ' + o.client.name + ' — ' + o.client.phone, '📍 ' + o.client.address + ' (' + zoneLabel(o.client.zone) + ')', '💳 ' + payLabel(o.client.pay), '', '🛍️ Articles :'];
  o.items.forEach(i => lines.push('• ' + i.name + ' ×' + i.qty + ' — ' + fmt(i.price * i.qty) + (i.source === 'seller' ? ' [' + i.brand + ']' : '')));
  if (o.discount) lines.push('− ' + o.discountLabel + ' : −' + fmt(o.discount));
  lines.push('🚚 Livraison : ' + (o.shipping ? fmt(o.shipping) : 'OFFERTE'), '💰 TOTAL : ' + fmt(o.total), '', '🤫 Livraison 100 % discrète.');
  return lines.join('\n');
}

/* ================= DIAGNOSTIC RITUEL ================= */
const QUIZ = [
  { q:'Quel est votre objectif du moment ?', key:'goal', opts:[
    { v:'Eclat du teint', ico:'✨', t:'Révéler un teint lumineux et unifié' },
    { v:'Soin capillaire', ico:'🌀', t:'Nourrir, définir et faire briller la matière' },
    { v:'Rituel intime & bien-être féminin', ico:'🌸', t:'Se reconnecter aux plantes, post-cycle, douceur' },
    { v:'Ambiance parfumée', ico:'🪔', t:'Parfumer la maison, le corps, les moments' } ] },
  { q:'Votre préférence sensorielle ?', key:'pref', opts:[
    { v:'Textures riches & onctueuses', ico:'🥣', t:'Karité, baumes, huiles nourricières' },
    { v:'Fines & pénétrantes', ico:'💧', t:'Sérums, huiles sèches, brumes' },
    { v:'100 % plantes brutes', ico:'🌿', t:'Botanique traditionnelle, sans chimie' },
    { v:'Sillages profonds', ico:'🌙', t:'Encens, bois, ambré' } ] },
  { q:'Votre budget pour la routine ?', key:'budget', opts:[
    { v:'15000', ico:'🤍', t:'Jusqu\'à 15 000 FCFA par produit' },
    { v:'30000', ico:'💛', t:'Jusqu\'à 30 000 FCFA par produit' },
    { v:'60000', ico:'🖤', t:'Sans limite — je vise l\'exception' } ] }
];
const RECO = {
  'Eclat du teint':['p3','p1','p4'],
  'Soin capillaire':['p5','p6','p2'],
  'Rituel intime & bien-être féminin':['p7','p8','p10'],
  'Ambiance parfumée':['p12','p14','p15']
};
function quizRecommend(){
  const ids = RECO[S.quiz.a.goal] || [];
  const max = Number(S.quiz.a.budget) || 60000;
  let picks = ids.map(id => S.products.find(p => p.id === id && p.status === 'active')).filter(Boolean);
  picks = picks.filter(p => p.price <= max);
  if (picks.length < 3) picks = ids.map(id => S.products.find(p => p.id === id)).filter(Boolean).slice(0, 3);
  return picks.slice(0, 3);
}
function renderQuiz(){
  const dots = $('#quizSteps'), body = $('#quizBody');
  dots.innerHTML = QUIZ.map((_, i) => '<span class="quiz-step-dot' + (i <= S.quiz.step ? ' is-active' : '') + '"></span>').join('');
  if (S.quiz.step < QUIZ.length){
    const st = QUIZ[S.quiz.step];
    body.innerHTML = '<p class="quiz-q">' + st.q + '</p><p class="quiz-help">Étape ' + (S.quiz.step + 1) + ' sur 3</p><div class="quiz-options">' +
      st.opts.map(o => '<button class="quiz-opt" data-action="quiz-opt" data-key="' + st.key + '" data-val="' + esc(o.v) + '"><span class="q-ico">' + o.ico + '</span><span class="q-txt"><b>' + o.v + '</b><span>' + o.t + '</span></span></button>').join('') +
      '</div>' + (S.quiz.step > 0 ? '<div class="quiz-nav"><button class="btn btn-outline btn-sm" data-action="quiz-back">← Retour</button><span></span></div>' : '');
  } else {
    const picks = quizRecommend();
    const sub = picks.reduce((s,p) => s + p.price, 0);
    const disc = Math.round(sub * RITUEL_DISCOUNT);
    body.innerHTML = '<p class="quiz-q">Votre rituel sur mesure 🖤</p><p class="quiz-help">Objectif « ' + esc(S.quiz.a.goal) + ' » — préférence « ' + esc(S.quiz.a.pref) + ' »</p>' +
      '<div class="quiz-result">' + picks.map(p => '<div class="qr-row"><div class="cart-thumb">' + mediaHTML(p) + '</div><span class="qr-name">' + esc(p.name) + '</span><span class="qr-price">' + fmt(p.price) + '</span></div>').join('') +
      '<div class="qr-total"><span>Total : ' + fmt(sub) + ' <span class="minus">− ' + fmt(disc) + '</span></span><span class="final">' + fmt(sub - disc) + '</span></div></div>' +
      '<div class="quiz-nav"><button class="btn btn-outline btn-sm" data-action="quiz-restart">Refaire le diagnostic</button><span></span></div>' +
      '<button class="btn btn-gold btn-full" style="margin-top:14px" data-action="quiz-add">Ajouter tout mon rituel au panier (−10 %)</button>' +
      '<button class="btn btn-outline btn-full" style="margin-top:10px" data-action="quiz-save">Enregistrer mon rituel dans Mon Compte</button>';
  }
}
function startQuiz(){ S.quiz = { step:0, a:{} }; renderQuiz(); openModal('#quizModal'); }
function quizAdd(){
  const picks = quizRecommend();
  picks.forEach(p => addToCart(p, 1));
  S.promo = { label:'Rituel Diagnostic Éclat (−10 %)', pct:RITUEL_DISCOUNT };
  saveCart(); updateCounts(); renderCart();
  closeModal('#quizModal'); openDrawer();
  toast('Rituel ajouté au panier avec −10 % 🖤');
}
function quizSave(){
  if (!S.client) return toast('Connectez-vous dans « Mon Compte » pour enregistrer votre rituel.');
  const picks = quizRecommend();
  S.client.rituals = S.client.rituals || [];
  S.client.rituals.unshift({ id:uid('rt'), goal:S.quiz.a.goal, pref:S.quiz.a.pref, budget:Number(S.quiz.a.budget), productIds:picks.map(p => p.id), date:Date.now() });
  DB.set(LS.client, S.client);
  toast('Rituel enregistré dans votre tableau de bord ✨');
}

/* ================= ATELIER COFFRET ================= */
const CRIBS = [
  { id:'noir', label:'Écrin Noir & Or', ico:'🖤', desc:'Velours noir, ruban doré, carte dorée', fee:3500 },
  { id:'ivoire', label:'Écrin Ivoire', ico:'🤍', desc:'Papier ivoire texturé, dorure champagne', fee:3000 }
];
function renderBox(){
  const body = $('#boxBody');
  body.innerHTML =
    '<div class="box-section"><h3>1 · Choisir mon écrin</h3><div class="box-cribs">' +
      CRIBS.map(c => '<button class="crib' + (S.box.crib === c.id ? ' is-sel' : '') + '" data-action="box-crib" data-id="' + c.id + '"><span class="crib-ico">' + c.ico + '</span><b>' + c.label + '</b><span>' + c.desc + '</span><span class="crib-price">+' + fmt(c.fee) + '</span></button>').join('') +
    '</div></div>' +
    '<div class="box-section"><h3>2 · Sélectionner 3 produits (' + S.box.items.length + '/3)</h3><div class="box-picker">' +
      activeProducts().slice(0, 15).map(p => {
        const sel = S.box.items.includes(p.id);
        return '<button class="pick' + (sel ? ' is-sel' : '') + '" data-action="box-pick" data-id="' + p.id + '"' + (!sel && S.box.items.length >= 3 ? ' disabled' : '') + '><span class="pick-check">✓</span><span class="pick-emoji">' + p.emoji + '</span><b>' + esc(p.name) + '</b><span>' + fmt(p.price) + '</span></button>';
      }).join('') +
    '</div></div>' +
    '<div class="box-section"><h3>3 · Message pour la carte dorée</h3><textarea class="box-msg" id="boxMsg" rows="3" placeholder="Ex. À ma sœur, pour qu\'elle prenne soin d\'elle…">' + esc(S.box.msg) + '</textarea></div>' +
    '<div class="box-summary"><span>' + (S.box.crib ? CRIBS.find(c => c.id === S.box.crib).label : 'Écrin à choisir') + ' + ' + S.box.items.length + ' produit(s)</span><span class="bs-total">' + fmt(boxTotal()) + '</span></div>' +
    '<button class="btn btn-gold btn-full" data-action="box-add">Ajouter le coffret au panier</button>';
}
function boxTotal(){
  const crib = CRIBS.find(c => c.id === S.box.crib);
  const prods = S.box.items.map(id => S.products.find(p => p.id === id)).filter(Boolean);
  return prods.reduce((s,p) => s + p.price, 0) + (crib ? crib.fee : 0);
}
function boxAdd(){
  const m = $('#boxMsg'); if (m) S.box.msg = m.value;
  if (!S.box.crib) return toast('Choisissez d\'abord un écrin.');
  if (S.box.items.length !== 3) return toast('Sélectionnez exactement 3 produits.');
  const prods = S.box.items.map(id => S.products.find(p => p.id === id));
  const crib = CRIBS.find(c => c.id === S.box.crib);
  S.cart.push({ id:uid('box'), type:'box', name:'Coffret Cadeau ' + crib.label, brand:'Atelier Coffret Noir Éclat', price:boxTotal(), qty:1, emoji:'🎁', source:'ne', sub:prods.map(p => ({ name:p.name })), msg:S.box.msg });
  saveCart(); updateCounts(); renderCart();
  S.box = { crib:null, items:[], msg:'' };
  closeModal('#boxModal'); openDrawer();
  toast('Coffret ajouté au panier 🎁');
}

/* ================= MODALES / TIROIR ================= */
function openModal(sel){ const m = $(sel); m.classList.add('is-open'); m.setAttribute('aria-hidden','false'); document.body.style.overflow = 'hidden'; }
function closeModal(sel){ const m = $(sel); m.classList.remove('is-open'); m.setAttribute('aria-hidden','true'); if (!$$('.modal.is-open').length && !$('#proOverlay').classList.contains('is-open') && !$('#clientOverlay').classList.contains('is-open')) document.body.style.overflow = ''; }
function closeAllModals(){ $$('.modal.is-open').forEach(m => closeModal('#' + m.id)); }
function openDrawer(){ renderCart(); $('#cartDrawer').classList.add('is-open'); $('#cartDrawer').setAttribute('aria-hidden','false'); }
function closeDrawer(){ $('#cartDrawer').classList.remove('is-open'); $('#cartDrawer').setAttribute('aria-hidden','true'); }

/* ================= COMMISSIONS ================= */
function orderSellerGross(o){ return o.items.filter(i => i.source === 'seller').reduce((s,i) => s + i.price * i.qty, 0); }
function orderCommission(o){ const g = orderSellerGross(o); return { gross:g, commission:Math.round(g * COMMISSION_RATE), net:Math.round(g * (1 - COMMISSION_RATE)) }; }
function orderNERevenue(o){ return o.items.filter(i => i.source !== 'seller').reduce((s,i) => s + i.price * i.qty, 0); }
function adminStats(){
  let ca = 0, comm = 0, ne = 0, toReverse = 0;
  S.orders.forEach(o => { ca += o.total; const c = orderCommission(o); comm += c.commission; ne += orderNERevenue(o); if (!o.paidToSeller) toReverse += c.net; });
  return { ca, comm, ne, orders:S.orders.length, avg: S.orders.length ? ca / S.orders.length : 0, toReverse };
}
function sellerStats(id){
  let gross = 0;
  S.orders.forEach(o => o.items.forEach(i => { if (i.source === 'seller' && i.sellerId === id) gross += i.price * i.qty; }));
  const net = Math.round(gross * (1 - COMMISSION_RATE));
  const myOrders = S.orders.filter(o => o.items.some(i => i.source === 'seller' && i.sellerId === id));
  const toPrepare = myOrders.filter(o => ['En attente','Confirmée','En livraison'].includes(o.status));
  const paid = myOrders.reduce((s,o) => s + (o.paidToSeller ? orderCommission(o).net : 0), 0);
  return { gross, net, commission: gross - net, toPrepare, paid, unpaid: net - paid, count: myOrders.length };
}

/* ================= ESPACE PRO (ADMIN / VENDEUR) ================= */
function openPro(tab){
  S.proTab = tab || null;
  $('#proOverlay').classList.add('is-open'); $('#proOverlay').setAttribute('aria-hidden','false');
  document.body.style.overflow = 'hidden';
  renderPro();
}
function closePro(){ $('#proOverlay').classList.remove('is-open'); $('#proOverlay').setAttribute('aria-hidden','true'); document.body.style.overflow = $$('.modal.is-open').length ? 'hidden' : ''; }

function tabbar(el, tabs, active, action){
  el.innerHTML = tabs.map(t => '<button class="pro-tab' + (t.id === active ? ' is-active' : '') + '" data-action="' + action + '" data-tab="' + t.id + '">' + t.label + (t.badge ? '<span class="tab-badge">' + t.badge + '</span>' : '') + '</button>').join('');
}

function renderPro(){
  const body = $('#proBody'), tabs = $('#proTabs'), tag = $('#proRoleTag'), out = $('#proLogout');
  const a = auth();
  out.classList.add('hidden');
  if (!a || (!a.admin && !a.sellerId)){ tag.textContent = 'Espace Pro'; tabs.innerHTML = ''; body.innerHTML = proChooser(); return; }
  if (a.admin){ tag.textContent = 'Tableau de Bord — Propriétaire'; out.classList.remove('hidden'); renderAdmin(); return; }
  const s = S.sellers.find(x => x.id === a.sellerId);
  if (!s){ setAuth(null); return renderPro(); }
  tag.textContent = 'Marque Partenaire — ' + s.brand; out.classList.remove('hidden'); renderSeller(s);
}

function proChooser(){
  return '<div class="pro-chooser">' +
    '<div class="chooser-card"><span class="c-ico">🖤</span><h3>Espace Administrateur</h3>' +
    '<p>Propriétaire Noir Éclat : CA, commissions 15 %, boutique officielle, modération &amp; commandes.</p>' +
    '<div class="pin-box">PIN démo : ' + S.settings.adminPin + '</div>' +
    '<div class="demo-note">Code affiché pour l\'accès immédiat — modifiable ensuite dans Paramètres.</div>' +
    '<label style="display:block;text-align:left;font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:var(--txt-dim);margin-bottom:6px">Code PIN</label>' +
    '<input id="adminPin" type="password" inputmode="numeric" placeholder="••••" style="width:100%;background:rgba(250,248,245,.05);border:1px solid var(--line-soft);border-radius:12px;padding:13px 15px;color:var(--txt);outline:none;margin-bottom:12px;letter-spacing:.3em;text-align:center">' +
    '<button class="btn btn-gold btn-full" data-action="admin-login">Entrer</button>' +
    '<button class="btn btn-outline btn-full" style="margin-top:10px" data-action="admin-demo">⚡ Accès Démo Admin</button></div>' +
    '<div class="chooser-card"><span class="c-ico">🌿</span><h3>Espace Vendeur / Marque</h3>' +
    '<p>Créateurs &amp; artisans : catalogue, soumission de produits, ventes &amp; reversement 85 %.</p>' +
    '<label style="display:block;text-align:left;font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:var(--txt-dim);margin-bottom:6px">E-mail</label>' +
    '<input id="sellerEmail" type="email" placeholder="vendeur@demo.sn" style="width:100%;background:rgba(250,248,245,.05);border:1px solid var(--line-soft);border-radius:12px;padding:13px 15px;color:var(--txt);outline:none;margin-bottom:10px">' +
    '<label style="display:block;text-align:left;font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:var(--txt-dim);margin-bottom:6px">Mot de passe</label>' +
    '<input id="sellerPass" type="password" placeholder="demo1234" style="width:100%;background:rgba(250,248,245,.05);border:1px solid var(--line-soft);border-radius:12px;padding:13px 15px;color:var(--txt);outline:none;margin-bottom:12px">' +
    '<button class="btn btn-gold btn-full" data-action="seller-login">Connexion</button>' +
    '<button class="btn btn-outline btn-full" style="margin-top:10px" data-action="seller-demo">⚡ Compte démo vendeur</button>' +
    '<p class="auth-switch">Pas encore de compte ? <button data-action="seller-register-open">Créer mon espace marque</button></p></div></div>';
}

function proSellerRegister(){
  $('#proBody').innerHTML = '<div class="auth-card"><h3>Créer mon espace marque</h3><p class="auth-sub">10 secondes — validation par la Direction sous 48 h.</p>' +
    '<label>Nom de la marque<input id="regBrand" placeholder="Ex. Terre de Baobab"></label>' +
    '<label>Spécialité<input id="regSpec" placeholder="Ex. Huiles pressées à froid"></label>' +
    '<label>Ville<input id="regCity" placeholder="Ex. Dakar"></label>' +
    '<label>WhatsApp<input id="regPhone" placeholder="77 000 00 00"></label>' +
    '<label>E-mail<input id="regEmail" type="email" placeholder="vous@email.sn"></label>' +
    '<label>Mot de passe<input id="regPass" type="password" placeholder="min. 6 caractères"></label>' +
    '<button class="btn btn-gold btn-full" data-action="seller-register">Envoyer ma candidature</button>' +
    '<p class="auth-switch"><button data-action="pro-back">← Retour</button></p></div>';
}

/* ---------- ADMIN ---------- */
function renderAdmin(){
  const pendingP = S.products.filter(p => p.status === 'pending').length;
  const pendingS = S.sellers.filter(s => s.status === 'pending').length;
  tabbar($('#proTabs'), [
    { id:'overview', label:'Vue d\'ensemble' },
    { id:'products', label:'Boutique Officielle' },
    { id:'moderation', label:'Modération', badge: pendingP + pendingS || null },
    { id:'orders', label:'Commandes' },
    { id:'settings', label:'Paramètres' }
  ], S.proTab, 'pro-tab');

  const body = $('#proBody');
  if (S.proTab === 'products') return renderAdminProducts(body);
  if (S.proTab === 'moderation') return renderAdminModeration(body);
  if (S.proTab === 'orders') return renderAdminOrders(body);
  if (S.proTab === 'settings') return renderAdminSettings(body);

  const st = adminStats();
  const bySeller = S.sellers.filter(s => s.id !== 'sl2' || true).map(s => {
    const ss = sellerStats(s.id);
    return { s, ...ss };
  }).filter(x => x.gross > 0);
  body.innerHTML =
    '<div class="kpi-grid">' +
      '<div class="kpi"><p class="k-label">Chiffre d\'affaires total</p><p class="k-value">' + fmt(st.ca) + '</p><p class="k-sub">' + st.orders + ' commandes</p></div>' +
      '<div class="kpi"><p class="k-label">Ventes Boutique Officielle</p><p class="k-value ne">' + fmt(st.ne) + '</p><p class="k-sub">100 % pour vous</p></div>' +
      '<div class="kpi"><p class="k-label">Commissions 15 %</p><p class="k-value">' + fmt(st.comm) + '</p><p class="k-sub">Sur ventes partenaires</p></div>' +
      '<div class="kpi"><p class="k-label">Net à reverser (85 %)</p><p class="k-value vendeur">' + fmt(st.toReverse) + '</p><p class="k-sub">Commandes non reversées</p></div>' +
      '<div class="kpi"><p class="k-label">Panier moyen</p><p class="k-value">' + fmt(st.avg) + '</p><p class="k-sub">Toutes zones</p></div>' +
    '</div>' +
    '<div class="pro-section"><h3>Reversements vendeurs — 15 % plateforme / 85 % vendeur</h3>' +
      (bySeller.length ? bySeller.map(x =>
        '<div class="pro-card"><h4>' + esc(x.s.brand) + '</h4>' +
        '<div class="commission-box">' +
          '<div class="cb-cell"><p class="cb-label">Total client (100 %)</p><p class="cb-val total">' + fmt(x.gross) + '</p></div>' +
          '<div class="cb-cell"><p class="cb-label">Commission Noir Éclat (15 %)</p><p class="cb-val commission">' + fmt(x.commission) + '</p></div>' +
          '<div class="cb-cell"><p class="cb-label">Net vendeur (85 %)</p><p class="cb-val net">' + fmt(x.net) + '</p></div>' +
        '</div>' +
        '<p style="font-size:12.5px;color:var(--txt-dim)">Déjà reversé : ' + fmt(x.paid) + ' · Reste dû : <b style="color:var(--or-2)">' + fmt(x.unpaid) + '</b></p></div>').join('')
      : '<div class="empty-pro">Aucune vente partenaire pour l\'instant.</div>') +
    '</div>' +
    '<div class="pro-section"><h3>Dernières commandes</h3>' + ordersTable(S.orders.slice(0, 4)) + '</div>';
}

function renderAdminProducts(body){
  const list = S.products.filter(p => p.source === 'ne');
  const e = S.editing;
  body.innerHTML =
    '<div class="pro-card"><h4>' + (e ? 'Modifier le produit' : 'Ajouter un produit à la Boutique Officielle') + '</h4>' +
    '<div class="pro-form">' +
      '<label>Nom<input id="epName" value="' + esc(e ? e.name : '') + '"></label>' +
      '<label>Marque<input id="epBrand" value="' + esc(e ? e.brand : 'Noir Éclat Curated') + '"></label>' +
      '<label>Univers<select id="epUniv">' + Object.keys(UNIVERSES).map(k => '<option value="' + k + '"' + (e && e.univ === k ? ' selected' : '') + '>' + UNIVERSES[k] + '</option>').join('') + '</select></label>' +
      '<label>Prix (FCFA)<input id="epPrice" type="number" min="500" value="' + (e ? e.price : '') + '"></label>' +
      '<label>Contenance<input id="epSize" value="' + esc(e ? e.size : '') + '" placeholder="Ex. 100 ml"></label>' +
      '<label>Stock<input id="epStock" type="number" min="0" value="' + (e ? e.stock : 24) + '"></label>' +
      '<label class="full">Description sensorielle<textarea id="epDesc" rows="2">' + esc(e ? e.desc : '') + '</textarea></label>' +
      '<label class="full">Ingrédients / plantes clés<textarea id="epIng" rows="2">' + esc(e ? e.ing : '') + '</textarea></label>' +
      '<label class="full">Conseils d\'utilisation<textarea id="epTips" rows="2">' + esc(e ? e.tips : '') + '</textarea></label>' +
      '<label>Émoji visuel<input id="epEmoji" maxlength="4" value="' + esc(e ? e.emoji : '🧴') + '"></label>' +
      '<label>Badges sélectifs<div class="badge-checks">' + ['editorial','brut','local','best'].map(b => '<label><input type="checkbox" class="ep-badge" value="' + b + '"' + (e && e.badges.includes(b) ? ' checked' : '') + '> ' + BADGE_LABEL[b] + '</label>').join('') + '</div></label>' +
      '<label class="full">Photo (optionnel)<div class="photo-zone" id="epPhotoZone"><span id="epPhotoLabel">Cliquer pour charger une image (ou garder l\'émoji)</span><input type="file" id="epPhoto" accept="image/*"></div></label>' +
    '</div>' +
    '<div class="pro-actions-row"><button class="btn btn-gold" data-action="p-save">' + (e ? 'Enregistrer les modifications' : 'Publier le produit') + '</button>' +
    (e ? '<button class="btn btn-outline" data-action="p-cancel">Annuler</button>' : '') + '</div></div>' +
    '<div class="pro-section"><h3>Mes produits (' + list.length + ')</h3><div class="table-scroll"><table class="pro-table"><thead><tr><th></th><th>Produit</th><th>Univers</th><th>Prix</th><th>Stock</th><th></th></tr></thead><tbody>' +
    list.map(p => '<tr><td><div class="t-thumb">' + mediaHTML(p) + '</div></td><td class="t-name">' + esc(p.name) + '<br><span style="font-size:11px;color:var(--txt-dim)">' + esc(p.brand) + '</span></td><td>' + UNIVERSES[p.univ] + '</td><td>' + fmt(p.price) + '</td><td>' + p.stock + '</td>' +
    '<td><div class="act-group"><button class="act-btn" data-action="p-edit" data-id="' + p.id + '">Modifier</button><button class="act-btn err" data-action="p-del" data-id="' + p.id + '">Supprimer</button></div></td></tr>').join('') +
    '</tbody></table></div></div>';
  const fi = $('#epPhoto');
  if (fi) fi.addEventListener('change', ev => {
    const f = ev.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => { $('#epPhotoLabel').innerHTML = '<img src="' + r.result + '" alt="aperçu">'; if (S.editing) S.editing.photo = r.result; else S._newPhoto = r.result; };
    r.readAsDataURL(f);
  });
}

function renderAdminModeration(body){
  const pendP = S.products.filter(p => p.status === 'pending');
  const rejP = S.products.filter(p => p.status === 'rejected');
  const pendS = S.sellers.filter(s => s.status === 'pending');
  body.innerHTML =
    '<div class="pro-section"><h3>Produits soumis par les vendeurs (' + pendP.length + ')</h3>' +
    (pendP.length ? pendP.map(p =>
      '<div class="mod-item"><div class="t-thumb">' + mediaHTML(p) + '</div>' +
      '<div class="m-info"><b>' + esc(p.name) + '</b><span>' + esc(p.brand) + ' · ' + UNIVERSES[p.univ] + ' · ' + esc(p.size) + ' · stock ' + p.stock + '</span></div>' +
      '<span class="m-price">' + fmt(p.price) + '</span>' +
      '<div class="act-group"><button class="act-btn ok" data-action="mod-approve" data-id="' + p.id + '">✓ Valider</button><button class="act-btn err" data-action="mod-reject" data-id="' + p.id + '">✕ Refuser</button></div></div>').join('')
    : '<div class="empty-pro">Aucun produit en attente de validation.</div>') +
    (rejP.length ? '<p style="font-size:12px;color:var(--txt-dim);margin-top:8px">Refusés : ' + rejP.map(p => esc(p.name)).join(', ') + '</p>' : '') + '</div>' +
    '<div class="pro-section"><h3>Demandes d\'inscription marques (' + pendS.length + ')</h3>' +
    (pendS.length ? pendS.map(s =>
      '<div class="mod-item"><div class="t-thumb">🏷️</div>' +
      '<div class="m-info"><b>' + esc(s.brand) + '</b><span>' + esc(s.specialty) + ' · ' + esc(s.city) + ' · ' + esc(s.phone) + ' · ' + esc(s.email) + '</span></div>' +
      '<div class="act-group"><button class="act-btn ok" data-action="app-approve" data-id="' + s.id + '">✓ Valider</button><button class="act-btn err" data-action="app-reject" data-id="' + s.id + '">✕ Refuser</button></div></div>').join('')
    : '<div class="empty-pro">Aucune demande en attente.</div>') + '</div>';
}

function ordersTable(list){
  return '<div class="table-scroll"><table class="pro-table"><thead><tr><th>Commande</th><th>Client</th><th>Zone</th><th>Paiement</th><th>NE</th><th>Comm. 15 %</th><th>Net 85 %</th><th>Total</th><th>Statut</th></tr></thead><tbody>' +
    list.map(o => {
      const c = orderCommission(o);
      return '<tr><td class="t-name">' + o.code + '<br><span style="font-size:11px;color:var(--txt-dim)">' + dateFR(o.date) + '</span></td>' +
      '<td>' + esc(o.client.name) + '<br><span style="font-size:11px;color:var(--txt-dim)">' + esc(o.client.phone) + '</span></td>' +
      '<td>' + zoneLabel(o.client.zone) + '</td><td>' + payLabel(o.client.pay) + '</td>' +
      '<td>' + fmt(orderNERevenue(o)) + '</td>' +
      '<td>' + (c.gross ? '<span style="color:var(--or-2)">' + fmt(c.commission) + '</span>' : '—') + '</td>' +
      '<td>' + (c.gross ? '<span style="color:var(--ok)">' + fmt(c.net) + '</span>' + (o.paidToSeller ? ' <span class="pill pill-ok">Reversé</span>' : ' <button class="act-btn ok" data-action="reverse-paid" data-code="' + o.code + '">Marquer 85 % reversés (Wave/OM)</button>') : '—') + '</td>' +
      '<td class="t-name">' + fmt(o.total) + '</td>' +
      '<td><select class="status-select" data-change="order-status" data-code="' + o.code + '">' + ORDER_STATUSES.map(s => '<option' + (o.status === s ? ' selected' : '') + '>' + s + '</option>').join('') + '</select></td></tr>';
    }).join('') + '</tbody></table></div>';
}
function renderAdminOrders(body){
  const counts = ORDER_STATUSES.map(s => s + ' : ' + S.orders.filter(o => o.status === s).length).join(' · ');
  body.innerHTML = '<div class="pro-section"><h3>Suivi des commandes clients (' + S.orders.length + ')</h3><p style="font-size:12.5px;color:var(--txt-dim);margin-bottom:16px">' + counts + '</p>' + ordersTable(S.orders) + '</div>';
}
function renderAdminSettings(body){
  body.innerHTML = '<div class="pro-card" style="max-width:520px"><h4>Modifier le code PIN administrateur</h4>' +
    '<div class="pro-form"><label class="full">Nouveau PIN<input id="newPin" type="password" inputmode="numeric" placeholder="4 chiffres minimum" style="letter-spacing:.3em;text-align:center"></label></div>' +
    '<div class="pro-actions-row"><button class="btn btn-gold" data-action="pin-save">Enregistrer</button></div>' +
    '<p style="font-size:12px;color:var(--txt-dim);margin-top:14px">Actuel : ' + S.settings.adminPin + ' (affiché sur l\'écran d\'accès démo).</p></div>' +
    '<div class="pro-card" style="max-width:520px"><h4>Contacts officiels</h4><p style="font-size:13.5px;color:var(--txt-dim)">WhatsApp Business : +221 77 768 96 03<br>Direction partenariats : +221 77 768 96 03<br>Instagram : @oceane_apps</p>' +
    '<div class="pro-actions-row"><a class="btn btn-outline btn-sm" href="' + waLink(WHATSAPP_DIRECTION, 'Test Direction Noir Éclat') + '" target="_blank" rel="noopener">Tester WhatsApp</a><a class="btn btn-outline btn-sm" href="' + INSTAGRAM_URL + '" target="_blank" rel="noopener">Instagram</a></div></div>';
}

/* ---------- VENDEUR ---------- */
function renderSeller(s){
  const st = sellerStats(s.id);
  const mine = S.products.filter(p => p.sellerId === s.id);
  tabbar($('#proTabs'), [
    { id:'revenue', label:'Ventes & Revenus' },
    { id:'catalog', label:'Mon Catalogue' },
    { id:'submit', label:'Soumettre un produit' },
    { id:'profile', label:'Ma Marque' }
  ], S.proTab === 'submit' || S.proTab === 'profile' ? S.proTab : (S.proTab || 'revenue'), 'pro-tab');
  const body = $('#proBody');

  if (S.proTab === 'catalog'){
    body.innerHTML = '<div class="pro-section"><h3>Mes produits (' + mine.length + ')</h3>' +
      (mine.length ? mine.map(p => '<div class="mod-item"><div class="t-thumb">' + mediaHTML(p) + '</div><div class="m-info"><b>' + esc(p.name) + '</b><span>' + UNIVERSES[p.univ] + ' · ' + esc(p.size) + ' · stock ' + p.stock + '</span></div>' +
        '<span class="m-price">' + fmt(p.price) + '</span>' +
        (p.status === 'active' ? '<span class="pill pill-ok">En ligne</span>' : p.status === 'pending' ? '<span class="pill pill-wait">En attente de validation</span>' : '<span class="pill pill-err">Refusé</span>') +
        '<div class="act-group"><button class="act-btn err" data-action="seller-del" data-id="' + p.id + '">Retirer</button></div></div>').join('')
      : '<div class="empty-pro">Aucun produit. Soumettez votre premier article !</div>') + '</div>';
    return;
  }
  if (S.proTab === 'submit'){
    body.innerHTML = '<div class="pro-card"><h4>Soumettre un nouveau produit</h4><p style="font-size:12.5px;color:var(--txt-dim);margin-bottom:18px">Statut « En attente de validation » — la curatrice Noir Éclat valide sous 48 h, puis votre produit apparaît immédiatement dans la boutique.</p>' +
      '<div class="pro-form">' +
      '<label>Nom<input id="spName" placeholder="Ex. Savon Noir Beldi"></label>' +
      '<label>Univers<select id="spUniv">' + Object.keys(UNIVERSES).map(k => '<option value="' + k + '">' + UNIVERSES[k] + '</option>').join('') + '</select></label>' +
      '<label>Prix (FCFA)<input id="spPrice" type="number" min="500"></label>' +
      '<label>Contenance<input id="spSize" placeholder="Ex. 200 g"></label>' +
      '<label>Stock<input id="spStock" type="number" min="1" value="10"></label>' +
      '<label>Émoji<input id="spEmoji" maxlength="4" value="🌿"></label>' +
      '<label class="full">Description<textarea id="spDesc" rows="2"></textarea></label>' +
      '<label class="full">Ingrédients<textarea id="spIng" rows="2"></textarea></label>' +
      '<label class="full">Conseils d\'utilisation<textarea id="spTips" rows="2"></textarea></label>' +
      '<label class="full">Photo<div class="photo-zone"><span id="spPhotoLabel">Charger une image (optionnel)</span><input type="file" id="spPhoto" accept="image/*"></div></label>' +
      '</div><div class="pro-actions-row"><button class="btn btn-gold" data-action="seller-submit">Soumettre à validation</button></div></div>';
    $('#spPhoto').addEventListener('change', ev => {
      const f = ev.target.files[0]; if (!f) return;
      const r = new FileReader(); r.onload = () => { $('#spPhotoLabel').innerHTML = '<img src="' + r.result + '" alt="aperçu">'; S._sellerPhoto = r.result; }; r.readAsDataURL(f);
    });
    return;
  }
  if (S.proTab === 'profile'){
    body.innerHTML = '<div class="pro-card" style="max-width:560px"><h4>Profil de ma marque</h4>' +
      '<div class="pro-form">' +
      '<label>Nom de la marque<input id="mpBrand" value="' + esc(s.brand) + '"></label>' +
      '<label>Spécialité<input id="mpSpec" value="' + esc(s.specialty) + '"></label>' +
      '<label>Ville<input id="mpCity" value="' + esc(s.city) + '"></label>' +
      '<label>WhatsApp<input id="mpPhone" value="' + esc(s.phone) + '"></label>' +
      '</div><div class="pro-actions-row"><button class="btn btn-gold" data-action="seller-profile">Enregistrer</button></div>' +
      '<p style="font-size:12px;color:var(--txt-dim);margin-top:14px">Statut : ' + (s.status === 'active' ? 'Marque labellisée ✓' : 'En attente de validation Direction') + '</p></div>';
    return;
  }
  /* revenue (défaut) */
  const myOrders = S.orders.filter(o => o.items.some(i => i.source === 'seller' && i.sellerId === s.id));
  body.innerHTML =
    '<div class="kpi-grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><p class="k-label">CA brut (100 %)</p><p class="k-value">' + fmt(st.gross) + '</p><p class="k-sub">' + st.count + ' commandes</p></div>' +
      '<div class="kpi"><p class="k-label">Commission plateforme −15 %</p><p class="k-value" style="color:var(--err)">− ' + fmt(st.commission) + '</p></div>' +
      '<div class="kpi"><p class="k-label">Net à recevoir (85 %)</p><p class="k-value ne">' + fmt(st.net) + '</p><p class="k-sub">Déjà versé : ' + fmt(st.paid) + '</p></div>' +
      '<div class="kpi"><p class="k-label">Solde en attente</p><p class="k-value vendeur">' + fmt(st.unpaid) + '</p><p class="k-sub">Wave / Orange Money</p></div>' +
    '</div>' +
    '<div class="pro-section"><h3>Commandes à préparer (' + st.toPrepare.length + ')</h3>' +
    (st.toPrepare.length ? st.toPrepare.map(o => '<div class="mod-item"><div class="t-thumb">📦</div><div class="m-info"><b>' + o.code + ' — ' + esc(o.client.name) + '</b><span>' + zoneLabel(o.client.zone) + ' · ' + payLabel(o.client.pay) + ' · ' + o.status + '</span></div>' +
      '<span class="m-price">' + fmt(o.items.filter(i => i.sellerId === s.id && i.source === 'seller').reduce((a,i) => a + i.price * i.qty, 0)) + '</span></div>').join('')
    : '<div class="empty-pro">Rien à préparer pour l\'instant.</div>') + '</div>' +
    '<div class="pro-section"><h3>Détail de mes ventes</h3>' +
    (myOrders.length ? '<div class="table-scroll"><table class="pro-table"><thead><tr><th>Commande</th><th>Articles</th><th>Brut</th><th>Net 85 %</th><th>Statut reversement</th></tr></thead><tbody>' +
      myOrders.map(o => { const c = orderCommission(o); return '<tr><td class="t-name">' + o.code + '</td><td>' + o.items.filter(i => i.sellerId === s.id && i.source === 'seller').map(i => esc(i.name) + ' ×' + i.qty).join('<br>') + '</td><td>' + fmt(c.gross) + '</td><td style="color:var(--ok)">' + fmt(c.net) + '</td><td>' + (o.paidToSeller ? '<span class="pill pill-ok">Reversé</span>' : '<span class="pill pill-wait">En attente</span>') + '</td></tr>'; }).join('') +
      '</tbody></table></div>' : '<div class="empty-pro">Vos ventes apparaîtront ici dès la première commande.</div>') + '</div>';
}

/* ================= ESPACE CLIENT ================= */
function openClient(){
  $('#clientOverlay').classList.add('is-open'); $('#clientOverlay').setAttribute('aria-hidden','false');
  document.body.style.overflow = 'hidden';
  renderClient();
}
function closeClient(){ $('#clientOverlay').classList.remove('is-open'); $('#clientOverlay').setAttribute('aria-hidden','true'); document.body.style.overflow = $$('.modal.is-open').length ? 'hidden' : ''; }

function clientTier(total){
  const pts = Math.floor(total / 100);
  if (total >= 250000) return { name:'Or Noir', pts };
  if (total >= 100000) return { name:'Champagne', pts };
  return { name:'Ivoire', pts };
}
function clientTotals(){
  if (!S.client) return 0;
  return (S.client.orders || []).map(code => S.orders.find(o => o.code === code)).filter(Boolean).reduce((s,o) => s + o.total, 0);
}
function renderClient(){
  const tabs = $('#clientTabs'), body = $('#clientBody'), tag = $('#clientRoleTag'), out = $('#clientLogout');
  if (!S.client){
    tag.textContent = 'Mon Compte'; tabs.innerHTML = ''; out.classList.add('hidden');
    body.innerHTML = '<div class="auth-card"><h3>Mon Compte Client</h3><p class="auth-sub">Suivi de commandes, rituels enregistrés, favoris &amp; points Club Éclat.</p>' +
      '<label>Nom<input id="clName" placeholder="Ex. Awa Diop"></label>' +
      '<label>Téléphone WhatsApp<input id="clPhone" placeholder="77 000 00 00"></label>' +
      '<label>E-mail (optionnel)<input id="clEmail" type="email"></label>' +
      '<button class="btn btn-gold btn-full" data-action="client-register">Créer mon profil</button>' +
      '<button class="btn btn-outline btn-full" style="margin-top:10px" data-action="client-demo">⚡ Compte démo client</button></div>';
    return;
  }
  out.classList.remove('hidden');
  tag.textContent = 'Mon Compte — ' + S.client.name;
  const myOrders = (S.client.orders || []).map(code => S.orders.find(o => o.code === code)).filter(Boolean);
  const tier = clientTier(clientTotals());
  tabs.innerHTML = '';
  tabbar(tabs, [
    { id:'orders', label:'Mes Commandes', badge: myOrders.filter(o => o.status !== 'Livrée').length || null },
    { id:'rituals', label:'Mes Rituels' },
    { id:'wish', label:'Mes Favoris' },
    { id:'loyalty', label:'Club Éclat' }
  ], S.clientTab, 'client-tab');

  if (S.clientTab === 'orders'){
    body.innerHTML = '<div class="client-welcome"><div class="client-avatar">' + initials(S.client.name) + '</div><div><h3>Bonjour ' + esc(S.client.name.split(' ')[0]) + '</h3><p>' + myOrders.length + ' commande(s) · ' + fmt(clientTotals()) + ' dépensés</p></div></div>' +
      (myOrders.length ? myOrders.map(o =>
        '<div class="pro-card"><h4>' + o.code + ' — ' + dateFR(o.date) + ' <span class="pill ' + (o.status === 'Livrée' ? 'pill-done' : o.status === 'En livraison' ? 'pill-ship' : o.status === 'Confirmée' ? 'pill-ok' : 'pill-wait') + '">' + o.status + '</span></h4>' +
        o.items.map(i => '<div class="rituel-product" style="display:flex;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line-soft)"><span style="font-size:22px">' + i.emoji + '</span><span style="flex:1;font-size:13.5px">' + esc(i.name) + ' ×' + i.qty + '</span><span style="font-size:13.5px;color:var(--or-2)">' + fmt(i.price * i.qty) + '</span></div>').join('') +
        '<div style="display:flex;justify-content:space-between;margin-top:12px;flex-wrap:wrap;gap:10px"><span style="font-size:14px;font-family:var(--serif);font-weight:700">' + fmt(o.total) + ' · ' + payLabel(o.client.pay) + ' · ' + zoneLabel(o.client.zone) + '</span>' +
        '<a class="act-btn" href="' + waLink(WHATSAPP_BUSINESS, 'Bonjour Noir Éclat, où en est ma commande ' + o.code + ' ?') + '" target="_blank" rel="noopener">Suivre sur WhatsApp</a></div></div>').join('')
      : '<div class="empty-pro">Aucune commande pour l\'instant.</div>');
  }
  if (S.clientTab === 'rituals'){
    const r = S.client.rituals || [];
    body.innerHTML = r.length ? r.map(rt => {
      const prods = (rt.productIds || []).map(id => S.products.find(p => p.id === id)).filter(Boolean);
      const sub = prods.reduce((s,p) => s + p.price, 0), disc = Math.round(sub * RITUEL_DISCOUNT);
      return '<div class="rituel-card"><h4>' + esc(rt.goal) + ' — ' + dateFR(rt.date) + '</h4><div class="rituel-products">' +
        prods.map(p => '<div class="rituel-product"><div class="cart-thumb">' + mediaHTML(p) + '</div><div><b>' + esc(p.name) + '</b><span>' + esc(p.brand) + ' · ' + fmt(p.price) + '</span></div></div>').join('') +
        '</div><div class="act-group"><button class="act-btn" data-action="ritual-cart" data-id="' + rt.id + '">Recommander au panier (−10 %)</button><button class="act-btn err" data-action="ritual-del" data-id="' + rt.id + '">Supprimer</button></div></div>';
    }).join('') : '<div class="empty-pro">Aucun rituel enregistré. Faites le Diagnostic Éclat puis « Enregistrer mon rituel ».</div>';
  }
  if (S.clientTab === 'wish'){
    const items = S.wish.map(id => S.products.find(p => p.id === id)).filter(Boolean);
    body.innerHTML = items.length ? items.map(p =>
      '<div class="wish-item"><div class="cart-thumb">' + mediaHTML(p) + '</div><div class="w-info"><b>' + esc(p.name) + '</b><span>' + esc(p.brand) + ' · ' + fmt(p.price) + '</span></div>' +
      '<button class="btn btn-gold btn-sm" data-action="add-cart" data-id="' + p.id + '">Ajouter</button></div>').join('')
      + '<button class="btn btn-outline btn-full" style="margin-top:14px" data-action="wish-all">Tout ajouter au panier</button>'
      : '<div class="empty-pro">Aucun favori. Touchez un ♡ sur un produit.</div>';
  }
  if (S.clientTab === 'loyalty'){
    const total = clientTotals();
    body.innerHTML = '<div class="client-welcome"><div class="client-avatar">' + tier.pts + '</div><div><h3>Niveau ' + tier.name + '</h3><p>' + tier.pts + ' points Club Éclat · ' + fmt(total) + ' cumulés</p>' +
      '<span class="tier-badge">' + (total >= 100000 ? 'Livraison offerte à vie sur Dakar ✦' : 'Encore ' + fmt(Math.max(0, 100000 - total)) + ' pour le niveau Champagne') + '</span></div></div>' +
      '<div class="pro-card"><h4>Vos avantages</h4><ul class="partner-list"><li>✦ 1 point par tranche de 100 FCFA dépensés</li><li>✦ −5 % anniversaire dès Ivoire</li><li>✦ Coffret découverte trimestriel dès Champagne</li></ul>' +
      '<div class="pro-actions-row"><a class="btn btn-gold" href="' + waLink(WHATSAPP_BUSINESS, 'Je vous recommande Noir Éclat ! ' + INSTAGRAM_URL + ' — Concept-store beauté afro-chic 🖤') + '" target="_blank" rel="noopener">Recommander en 1 clic</a>' +
      '<a class="btn btn-outline" href="' + INSTAGRAM_URL + '" target="_blank" rel="noopener">Vitrine Instagram</a></div></div>';
  }
}
function clientLogin(name, phone, email){
  S.client = { name, phone, email: email || '', orders: [], rituals: [] };
  DB.set(LS.client, S.client); updateCounts();
  toast('Bienvenue ' + name.split(' ')[0] + ' ✨');
}

/* ================= ACTIONS GLOBALES (délégation) ================= */
document.addEventListener('click', ev => {
  const wa = ev.target.closest('[data-wa]');
  if (wa){
    ev.preventDefault();
    const msg = wa.getAttribute('data-wa');
    const num = /partenariat|proposer ma marque/i.test(msg) ? WHATSAPP_DIRECTION : WHATSAPP_BUSINESS;
    window.open(waLink(num, msg), '_blank');
    return;
  }
  if (ev.target.closest('[data-close]')){
    const m = ev.target.closest('.modal'); if (m) closeModal('#' + m.id); return;
  }
  if (ev.target.closest('[data-close-cart]')){ closeDrawer(); return; }
  const el = ev.target.closest('[data-action]');
  if (!el) return;
  const act = el.dataset.action, id = el.dataset.id, code = el.dataset.code;
  const prod = () => S.products.find(p => p.id === id);

  switch (act){
    /* boutique */
    case 'open-quick': openQuick(id); break;
    case 'add-cart': { const p = prod(); if (p){ if (p.stock <= 0) return toast('Stock épuisé 😔'); addToCart(p, 1); } break; }
    case 'toggle-wish': toggleWish(id); break;
    case 'set-filter': S.filter = el.dataset.filter; $$('.chip').forEach(c => c.classList.toggle('is-active', c === el)); renderShop(); break;
    case 'go-uni': S.filter = el.dataset.univ; $$('.chip').forEach(c => c.classList.toggle('is-active', c.dataset.filter === S.filter)); renderShop(); closeMobile(); document.getElementById('boutique').scrollIntoView({ behavior:'smooth' }); break;
    /* panier */
    case 'cart-inc': { const i = S.cart.find(x => x.id === id); if (i){ i.qty++; saveCart(); renderCart(); updateCounts(); } break; }
    case 'cart-dec': { const i = S.cart.find(x => x.id === id); if (i){ i.qty--; if (i.qty <= 0) S.cart = S.cart.filter(x => x !== i); saveCart(); renderCart(); updateCounts(); } break; }
    case 'cart-remove': S.cart = S.cart.filter(x => x.id !== id); saveCart(); renderCart(); updateCounts(); break;
    case 'drop-promo': S.promo = null; saveCart(); renderCart(); break;
    case 'open-cart': openDrawer(); break;
    case 'checkout-open': openCheckout(); break;
    case 'set-pay': coPay = el.dataset.pay; $$('.pay-opt').forEach(b => b.classList.toggle('is-sel', b === el)); break;
    case 'checkout-confirm': confirmCheckout(); break;
    /* favoris */
    case 'open-wish': renderWish(); openModal('#wishModal'); break;
    case 'wish-all': S.wish.map(i => S.products.find(p => p.id === i)).filter(Boolean).forEach(p => addToCart(p, 1)); closeModal('#wishModal'); openDrawer(); break;
    /* quiz */
    case 'quiz-open': case 'quiz-start': startQuiz(); break;
    case 'quiz-opt': S.quiz.a[el.dataset.key] = el.dataset.val; S.quiz.step++; renderQuiz(); break;
    case 'quiz-back': S.quiz.step--; renderQuiz(); break;
    case 'quiz-restart': S.quiz = { step:0, a:{} }; renderQuiz(); break;
    case 'quiz-add': quizAdd(); break;
    case 'quiz-save': quizSave(); break;
    /* coffret */
    case 'box-open': renderBox(); openModal('#boxModal'); break;
    case 'box-crib': S.box.crib = id; renderBox(); break;
    case 'box-pick': { const k = S.box.items.indexOf(id); if (k >= 0) S.box.items.splice(k, 1); else if (S.box.items.length < 3) S.box.items.push(id); renderBox(); break; }
    case 'box-add': boxAdd(); break;
    /* pro */
    case 'open-pro': openPro(); break;
    case 'close-pro': closePro(); break;
    case 'pro-back': renderPro(); break;
    case 'pro-tab': S.proTab = el.dataset.tab; renderPro(); break;
    case 'pro-logout': setAuth(null); renderPro(); break;
    case 'admin-login': { const v = $('#adminPin').value.trim(); if (v === S.settings.adminPin){ setAuth({ admin:true }); renderPro(); toast('Bienvenue, Propriétaire 🖤'); } else toast('Code PIN incorrect.'); break; }
    case 'admin-demo': setAuth({ admin:true }); renderPro(); toast('Accès démo accordé 🖤'); break;
    case 'seller-login': { const em = $('#sellerEmail').value.trim().toLowerCase(), pw = $('#sellerPass').value;
      const s = S.sellers.find(x => x.email.toLowerCase() === em && x.password === pw);
      if (!s) return toast('Compte introuvable.');
      if (s.status === 'pending') return toast('Votre marque est en attente de validation Direction.');
      if (s.status === 'rejected') return toast('Candidature refusée — contactez la Direction.');
      setAuth({ sellerId:s.id }); S.proTab = 'revenue'; renderPro(); toast('Bonjour ' + s.brand + ' 🌿'); break; }
    case 'seller-demo': setAuth({ sellerId:'sl1' }); S.proTab = 'revenue'; renderPro(); toast('Compte démo vendeur activé 🌿'); break;
    case 'seller-register-open': proSellerRegister(); break;
    case 'seller-register': {
      const brand = $('#regBrand').value.trim(), spec = $('#regSpec').value.trim(), city = $('#regCity').value.trim(), phone = $('#regPhone').value.trim(), email = $('#regEmail').value.trim(), pass = $('#regPass').value;
      if (!brand || !phone || !email || pass.length < 6) return toast('Marque, WhatsApp, e-mail et mot de passe (6+ caractères) requis.');
      if (S.sellers.some(s => s.email.toLowerCase() === email.toLowerCase())) return toast('Cet e-mail existe déjà.');
      const ns = { id:uid('sl'), email, password:pass, brand, specialty:spec || 'Beauté naturelle', phone, city:city || 'Dakar', status:'pending', createdAt:Date.now() };
      S.sellers.push(ns); persistAll();
      toast('Candidature envoyée ! Validation Direction sous 48 h 🌿');
      window.open(waLink(WHATSAPP_DIRECTION, 'Bonjour Direction Noir Éclat, nouvelle candidature marque : ' + brand + ' (' + city + ') — ' + phone), '_blank');
      renderPro(); break; }
    case 'mod-approve': { const p = prod(); if (p){ p.status = 'active'; persistAll(); renderAdminModeration($('#proBody')); renderShop(); toast('Produit validé et publié ✓'); } break; }
    case 'mod-reject': { const p = prod(); if (p){ p.status = 'rejected'; persistAll(); renderAdminModeration($('#proBody')); toast('Produit refusé ✕'); } break; }
    case 'app-approve': { const s = S.sellers.find(x => x.id === id); if (s){ s.status = 'active'; persistAll(); renderAdminModeration($('#proBody')); toast('Marque ' + s.brand + ' labellisée ✓'); } break; }
    case 'app-reject': { const s = S.sellers.find(x => x.id === id); if (s){ s.status = 'rejected'; persistAll(); renderAdminModeration($('#proBody')); toast('Candidature refusée ✕'); } break; }
    case 'reverse-paid': { const o = S.orders.find(x => x.code === code); if (o){ o.paidToSeller = true; persistAll(); renderAdmin(); toast('85 % marqués comme reversés (Wave/OM) ✓'); } break; }
    case 'p-edit': S.editing = Object.assign({}, prod(), { badges: prod().badges.slice() }); renderAdminProducts($('#proBody')); break;
    case 'p-cancel': S.editing = null; S._newPhoto = null; renderAdminProducts($('#proBody')); break;
    case 'p-del': if (confirm('Supprimer ce produit de la boutique officielle ?')){ S.products = S.products.filter(p => p.id !== id); persistAll(); renderAdminProducts($('#proBody')); renderShop(); toast('Produit supprimé'); } break;
    case 'p-save': {
      const name = $('#epName').value.trim(), price = Number($('#epPrice').value), univ = $('#epUniv').value;
      if (!name || !price) return toast('Nom et prix obligatoires.');
      const data = { name, brand: $('#epBrand').value.trim() || 'Noir Éclat Curated', univ, price, size: $('#epSize').value.trim() || 'Format standard',
        stock: Number($('#epStock').value) || 0, desc: $('#epDesc').value.trim(), ing: $('#epIng').value.trim(), tips: $('#epTips').value.trim(),
        emoji: $('#epEmoji').value || '🧴', badges: $$('.ep-badge:checked').map(c => c.value) };
      if (S.editing){ const p = S.products.find(x => x.id === S.editing.id); Object.assign(p, data); p.photo = S.editing.photo || p.photo; S.editing = null; toast('Produit mis à jour ✓'); }
      else { S.products.push(Object.assign({ id:uid('np'), t1:'#EDE6DB', t2:'#C9B189', rating:5, reviews:[], source:'ne', status:'active', photo:S._newPhoto || null }, data)); S._newPhoto = null; toast('Produit publié dans la boutique ✓'); }
      persistAll(); renderAdminProducts($('#proBody')); renderShop(); break; }
    case 'seller-del': { const p = prod(); if (p && p.source === 'seller'){ S.products = S.products.filter(x => x.id !== id); persistAll(); renderSeller(S.sellers.find(s => s.id === auth().sellerId)); renderShop(); toast('Produit retiré'); } break; }
    case 'seller-submit': {
      const name = $('#spName').value.trim(), price = Number($('#spPrice').value);
      if (!name || !price) return toast('Nom et prix obligatoires.');
      S.products.push({ id:uid('sp'), name, brand: S.sellers.find(s => s.id === auth().sellerId).brand, univ: $('#spUniv').value, price,
        size: $('#spSize').value.trim() || 'Format standard', badges:['partenaire'], emoji: $('#spEmoji').value || '🌿', t1:'#EDE6DB', t2:'#C9B189',
        rating:5, desc: $('#spDesc').value.trim(), ing: $('#spIng').value.trim(), tips: $('#spTips').value.trim(), reviews:[],
        stock: Number($('#spStock').value) || 10, source:'seller', sellerId: auth().sellerId, status:'pending', photo: S._sellerPhoto || null });
      S._sellerPhoto = null; persistAll(); S.proTab = 'catalog'; renderSeller(S.sellers.find(s => s.id === auth().sellerId)); renderShop();
      toast('Soumis à validation Noir Éclat 🌿'); break; }
    case 'seller-profile': { const s = S.sellers.find(x => x.id === auth().sellerId); s.brand = $('#mpBrand').value.trim() || s.brand; s.specialty = $('#mpSpec').value.trim(); s.city = $('#mpCity').value.trim(); s.phone = $('#mpPhone').value.trim(); persistAll(); renderPro(); toast('Profil enregistré ✓'); break; }
    case 'pin-save': { const v = $('#newPin').value.trim(); if (v.length < 4) return toast('PIN trop court (4+ caractères).'); S.settings.adminPin = v; persistAll(); toast('Nouveau PIN enregistré 🔐'); renderAdminSettings($('#proBody')); break; }
    /* client */
    case 'open-account': openClient(); break;
    case 'close-account': closeClient(); break;
    case 'client-tab': S.clientTab = el.dataset.tab; renderClient(); break;
    case 'client-logout': S.client = null; DB.set(LS.client, null); updateCounts(); renderClient(); break;
    case 'client-register': { const n = $('#clName').value.trim(), p = $('#clPhone').value.trim(); if (!n || !p) return toast('Nom et téléphone requis.'); clientLogin(n, p, $('#clEmail').value.trim()); renderClient(); break; }
    case 'client-demo': S.client = seedClient(); DB.set(LS.client, S.client); updateCounts(); S.clientTab = 'orders'; renderClient(); toast('Compte démo client chargé ✨'); break;
    case 'ritual-cart': { const rt = (S.client.rituals || []).find(r => r.id === id); if (rt){ rt.productIds.map(i => S.products.find(p => p.id === i)).filter(Boolean).forEach(p => addToCart(p, 1)); S.promo = { label:'Rituel enregistré (−10 %)', pct:RITUEL_DISCOUNT }; saveCart(); updateCounts(); renderCart(); closeClient(); openDrawer(); } break; }
    case 'ritual-del': S.client.rituals = S.client.rituals.filter(r => r.id !== id); DB.set(LS.client, S.client); renderClient(); break;
  }
});

document.addEventListener('change', ev => {
  const sel = ev.target.closest('[data-change="order-status"]');
  if (sel){ const o = S.orders.find(x => x.code === sel.dataset.code); if (o){ o.status = sel.value; persistAll(); renderAdminOrders($('#proBody')); toast('Commande ' + o.code + ' : ' + o.status); } }
  if (ev.target.id === 'coZone') updateRecap();
});

/* ================= BINDINGS HEADER / FOOTER / FORMS ================= */
function closeMobile(){ $('#mobileNav').classList.remove('is-open'); $('#burgerBtn').classList.remove('is-open'); }

$('#burgerBtn').addEventListener('click', () => {
  $('#mobileNav').classList.toggle('is-open');
  $('#burgerBtn').classList.toggle('is-open');
});
$$('.top-nav a, .mobile-nav a[data-univ]').forEach(a => a.addEventListener('click', () => {
  S.filter = a.dataset.univ;
  $$('.chip').forEach(c => c.classList.toggle('is-active', c.dataset.filter === S.filter));
  renderShop(); closeMobile();
}));
$$('.uni-card').forEach(c => c.setAttribute('data-action', 'go-uni'));

let sTm;
$('#searchInput').addEventListener('input', e => {
  clearTimeout(sTm);
  sTm = setTimeout(() => { S.search = e.target.value.trim(); renderShop(); }, 180);
});

$('#wishBtn').addEventListener('click', () => { renderWish(); openModal('#wishModal'); });
$('#cartBtn').addEventListener('click', openDrawer);
$('#accountBtn').addEventListener('click', openClient);
$('#accountBtnMobile').addEventListener('click', () => { closeMobile(); openClient(); });
$('#accountBtnFoot').addEventListener('click', openClient);
$('#proLinkBtn').addEventListener('click', () => openPro());
$('#proLinkBtnMobile').addEventListener('click', () => { closeMobile(); openPro(); });
$('#proLinkBtnFoot').addEventListener('click', () => openPro());
$('#proClose').addEventListener('click', closePro);
$('#proLogout').addEventListener('click', () => { setAuth(null); renderPro(); });
$('#clientClose').addEventListener('click', closeClient);
$('#clientLogout').addEventListener('click', () => { S.client = null; DB.set(LS.client, null); updateCounts(); renderClient(); });
$('#checkoutBtn').addEventListener('click', openCheckout);
$('#heroQuizBtn').addEventListener('click', startQuiz);
$('#quizOpenBtn').addEventListener('click', startQuiz);
$('#footQuizBtn').addEventListener('click', e => { e.preventDefault(); startQuiz(); });
$('#boxOpenBtn').addEventListener('click', () => { renderBox(); openModal('#boxModal'); });
$('#footBoxBtn').addEventListener('click', e => { e.preventDefault(); renderBox(); openModal('#boxModal'); });
$('#sellerJoinBtn').addEventListener('click', () => { openPro(); proSellerRegister(); });

$('#partnerForm').addEventListener('submit', e => {
  e.preventDefault();
  const msg = 'Bonjour Direction Noir Éclat, je souhaite proposer ma marque :\n\nMarque : ' + $('#pfBrand').value + '\nContact : ' + $('#pfName').value + '\nVille : ' + $('#pfCity').value + '\nWhatsApp : ' + $('#pfPhone').value + '\nProduits : ' + $('#pfProducts').value;
  window.open(waLink(WHATSAPP_DIRECTION, msg), '_blank');
  toast('Candidature transmise à la Direction 🌿');
  e.target.reset();
});
$('#newsForm').addEventListener('submit', e => { e.preventDefault(); toast('Merci ! Bienvenue dans la lettre Éclat ✉️'); e.target.reset(); });

document.addEventListener('keydown', e => {
  if (e.key === 'Escape'){ closeAllModals(); closeDrawer(); closePro(); closeClient(); closeMobile(); }
});

/* ================= REVEAL & INIT ================= */
if ('IntersectionObserver' in window){
  const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting){ x.target.classList.add('in'); io.unobserve(x.target); } }), { threshold:.12 });
  $$('.reveal').forEach(el => io.observe(el));
}
$('#year').textContent = new Date().getFullYear();
renderShop();
renderCart();
updateCounts();
