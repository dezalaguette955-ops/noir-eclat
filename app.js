/* =========================================================
   NOIR ÉCLAT — Application e-commerce + Espace Pro
   (Admin & Marque Partenaire) — données synchronisées localStorage
   ========================================================= */
'use strict';

/* ---------- Configuration officielle ---------- */
const WHATSAPP_BUSINESS = '221777689603';   // Commandes & service client
const WHATSAPP_DIRECTION = '221777689603';  // Partenariats & marques (Direction)
const INSTAGRAM_URL = 'https://instagram.com/oceane_apps';
const FREE_SHIPPING = 35000;
const RITUEL_DISCOUNT = 0.10;
const COMMISSION_RATE = 0.15;               // Commission plateforme sur produits vendeurs
const ADMIN_PIN_DEFAULT = '1234';

const ZONES = [
  { id:'dakar',    label:'Dakar Centre / Almadies', fee:2000 },
  { id:'banlieue', label:'Banlieue de Dakar',       fee:2500 },
  { id:'regions',  label:'Régions du Sénégal',      fee:4000 }
];
const ORDER_STATUSES = ['En attente','Confirmée','En livraison','Livrée'];

const UNIVERSES = {
  peau:'Soins Peau & Cheveux', intime:'Rituels Intimes & Plantes',
  senteurs:'Parfums, Encens & Senteurs', maquillage:'Maquillage & Accessoires',
  artdevivre:'Art de Vivre & Bien-être'
};
const BADGE_LABEL = {
  editorial:'Sélection Éditoriale', brut:'100 % Plantes Brutes',
  local:'Marque Locale', best:'Best-seller', partenaire:'Marque Partenaire'
};

/* ---------- Helpers ---------- */
const $  = (s,el=document)=>el.querySelector(s);
const $$ = (s,el=document)=>[...el.querySelectorAll(s)];
const fmt = n => Math.round(n).toLocaleString('fr-FR')+' FCFA';
const esc = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const waLink = (num,msg) => `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;
const uid = p => p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const orderCode = () => 'NE-'+Date.now().toString(36).slice(-5).toUpperCase();

function toast(msg){
  const t=$('#toast'); t.textContent=msg; t.classList.add('show');
  clearTimeout(t._tm); t._tm=setTimeout(()=>t.classList.remove('show'),2600);
}

/* ---------- Store localStorage ---------- */
const DB = {
  get(k,def){ try{ const v=localStorage.getItem(k); return v?JSON.parse(v):def; }catch(e){ return def; } },
  set(k,v){ localStorage.setItem(k,JSON.stringify(v)); }
};

/* ---------- Seed catalogue officiel Noir Éclat ---------- */
function mk(id,name,brand,univ,price,size,badges,emoji,t1,t2,rating,desc,ing,tips,reviews,stock){
  return {id,name,brand,univ,price,size,badges,emoji,t1,t2,rating,desc,ing,tips,reviews,
          stock:stock??24,source:'ne',status:'active',photo:null};
}
const SEED_PRODUCTS = [
  /* SOINS PEAU & CHEVEUX */
  mk('p1','Huile Précieuse de Baobab','Terre de Baobab','peau',12500,'100 ml',['editorial','brut'],'🧴','#EDE6DB','#C9B189',4.9,
    'Trésor liquide du baobab, pressée à froid. Nourrit en profondeur, sublime le teint et dompte les pointes sans effet gras.',
    '100 % huile de graine de baobab pure, pressée à froid. Riche en oméga 3-6-9 et vitamines A, D, E.',
    'Le soir, 4 gouttes sur peau humide en massage ascendant. Sur pointes sèches, 2 gouttes en scellant du bout des doigts.',
    [{a:'Fatou N.',s:5,t:'Ma peau n’a jamais été aussi douce. Odeur neutre, texture parfaite.'},{a:'Mariama S.',s:5,t:'Utilisée sur mes longueurs tressées : souplesse incroyable.'}],30),
  mk('p2','Beurre de Karité Brut Non Raffiné','Karité & Sens','peau',8000,'200 g',['brut','best'],'🥣','#F3EAD9','#D8C39A',4.8,
    'Le geste originel : un karité onctueux, fouetté à la main, pour une peau veloutée et des cheveux gainés de nutriments.',
    'Butyrospermum parkii 100 % brut, non raffiné, sans parfum ni additif.',
    'Fondre une noisette entre les paumes et appliquer sur corps et zones sèches. Idéal en masque capillaire 30 min sous bonnet.',
    [{a:'Awa D.',s:5,t:'Le vrai karité de nos grand-mères, en pot chic.'},{a:'Ndeye F.',s:4,t:'Épaisseur parfaite, un peu d’effort pour fondre — c’est bon signe !'}],40),
  mk('p3','Sérum Éclat Vitamine C & Baobab','Maison N’dor','peau',18000,'30 ml',['editorial'],'💧','#F6E7C9','#D9A94E',4.7,
    'Concentré illuminateur qui défroisse le teint terne et unifie la pigmentation. L’éclat « lumière de Dakar » en flacon.',
    'Vitamine C stabilisée 10 %, extrait de baobab, acide hyaluronique végétal, niacinamide.',
    'Matin, 3 gouttes avant la crème. Conserver à l’abri de la lumière. Résultats visibles en 3 semaines.',
    [{a:'Clarisse K.',s:5,t:'Teint visiblement plus lumineux en 2 semaines.'},{a:'Sokhna B.',s:4,t:'Texture légère, parfait sous le maquillage.'}],18),
  mk('p4','Huile de Moringa Pure','Terre de Baobab','peau',10500,'100 ml',['brut','local'],'🌿','#E7EDDC','#A8B98A',4.8,
    'L’« arbre de vie » en huile fine et pénétrante, anti-oxydante, qui apaise les peaux réactives et fait briller la matière.',
    'Huile de graine de moringa pressée à froid, 100 % pure.',
    'En soin visage le soir, ou en base avant le maquillage. Aussi sublime sur les ongles et cuticules.',
    [{a:'Aminata T.',s:5,t:'Peau mixte : elle ne me couvre pas et hydrate vraiment.'},{a:'Rama G.',s:5,t:'Multi-usages, mon indispensable.'}],25),
  mk('p5','Crème Capillaire Define & Shine','Afro Lisse','peau',9500,'250 ml',['best'],'🌀','#E9E2F0','#B7A3C9',4.7,
    'Définition sans croûte pour boucles, twists
