// Contenu de l'appli Maroc : villes, idées, trames, phrases, listes.
// Aucune donnée personnelle ici (réservations et adresses restent dans le téléphone).

const JOURS = ['2027-01-09','2027-01-10','2027-01-11','2027-01-12','2027-01-13','2027-01-14','2027-01-15','2027-01-16'];

// nom, couleur d'en-tête, latitude, longitude, mini/maxi habituels en janvier
const VILLES = {
  marrakech:   ['Marrakech',        '#A33F2C', 31.63, -7.99,  6, 18],
  agafay:      ['Désert d’Agafay',  '#77573A', 31.45, -8.20,  4, 18],
  atlas:       ['Haut Atlas',       '#46603A', 31.14, -7.92, -1, 10],
  essaouira:   ['Essaouira',        '#1D5A96', 31.51, -9.77, 11, 18],
  imsouane:    ['Imsouane',         '#0E6C7A', 30.84, -9.82, 11, 19],
  ouarzazate:  ['Ouarzazate',       '#8B4826', 30.92, -6.90,  2, 17],
  dades:       ['Dadès et Todgha',  '#93402F', 31.37, -5.99,  0, 14],
  merzouga:    ['Merzouga',         '#A2510F', 31.10, -4.01,  2, 17],
  fes:         ['Fès',              '#0D6A51', 34.06, -4.98,  4, 16],
  meknes:      ['Meknès, Volubilis','#5A6B2C', 33.89, -5.55,  5, 15],
  chefchaouen: ['Chefchaouen',      '#2A5FC0', 35.17, -5.27,  6, 14],
  tanger:      ['Tanger',           '#126C85', 35.78, -5.81,  9, 16],
  rabat:       ['Rabat',            '#2C5A70', 34.02, -6.84,  8, 17],
  casablanca:  ['Casablanca',       '#3B5068', 33.59, -7.61,  8, 17]
};

// identifiant, ville, nom, durée, pourquoi et conseil, nom arabe, recherche Google Maps
const IDEES = [
  ['mk1','marrakech','Place Jemaa el-Fna','1 h 30','À voir à la tombée du jour, depuis une terrasse. Charmeurs de serpents et singes : une photo se paie, même prise de loin.','ساحة جامع الفنا','Jemaa el-Fna, Marrakech'],
  ['mk11','marrakech','Médina de Marrakech','3 h','Perds-toi dans les ruelles autour de Jemaa el-Fna. Garde la Koutoubia comme repère.','المدينة القديمة مراكش','Médina, Marrakech'],
  ['mk2','marrakech','Médersa Ben Youssef','1 h','Ancienne école coranique, la plus belle cour de la ville. Viens à l’ouverture.','مدرسة ابن يوسف','Médersa Ben Youssef, Marrakech'],
  ['mk3','marrakech','Palais de la Bahia','1 h','Plafonds peints et patios. Les groupes arrivent en milieu de matinée.','قصر الباهية','Palais Bahia, Marrakech'],
  ['mk4','marrakech','Palais El Badi','1 h','Ruines immenses, cigognes sur les murs, vue sur la médina.','قصر البديع','Palais El Badi, Marrakech'],
  ['mk5','marrakech','Tombeaux saadiens','45 min','Petit et très fréquenté. À coupler avec El Badi et la Bahia, tout se fait à pied.','قبور السعديين','Tombeaux Saadiens, Marrakech'],
  ['mk6','marrakech','Jardin Majorelle et musée YSL','2 h','Billet à prendre en ligne avant de venir, avec créneau horaire.','حديقة ماجوريل','Jardin Majorelle, Marrakech'],
  ['mk7','marrakech','Le Jardin Secret','1 h','Pause au calme au milieu des souks, avec une tour pour la vue.','الحديقة السرية','Le Jardin Secret, Marrakech'],
  ['mk8','marrakech','Souks de la médina','2 h','Teinturiers, cuir, lanternes. Annonce ton prix une seule fois et sois prêt à partir.','أسواق مراكش','Souk Semmarine, Marrakech'],
  ['mk9','marrakech','Koutoubia et ses jardins','30 min','L’intérieur est réservé aux musulmans. Très belle au coucher du soleil.','جامع الكتبية','Mosquée Koutoubia, Marrakech'],
  ['mk10','marrakech','Hammam traditionnel','1 h 30','Idéal après la route ou le désert. Réserve la veille.','حمام','Hammam, Médina, Marrakech'],
  ['ag1','agafay','Coucher de soleil à Agafay','Demi-journée','Désert de pierre à moins d’une heure de Marrakech. Il fait froid dès que le soleil passe.','صحراء أكفاي','Agafay Desert'],
  ['at1','atlas','Imlil et les villages berbères','Journée','Marche facile entre les villages, face au Toubkal. Neige possible en janvier.','إمليل','Imlil, Maroc'],
  ['at2','atlas','Vallée de l’Ourika','Journée','Cascades de Setti Fatma. Chaussures qui tiennent, les rochers glissent.','وادي أوريكا','Setti Fatma, Ourika'],
  ['at3','atlas','Cascades d’Ouzoud','Journée','Environ 2 h 30 de route depuis Marrakech. Singes magots en liberté.','شلالات أوزود','Cascades d’Ouzoud'],
  ['es1','essaouira','Remparts et Skala','1 h','Canons face à l’océan, lumière superbe en fin de journée.','صقالة الصويرة','Skala de la Ville, Essaouira'],
  ['es2','essaouira','Port de pêche','1 h','Barques bleues et retour des pêcheurs. Fais-toi confirmer le prix du poisson avant la cuisson.','ميناء الصويرة','Port d’Essaouira'],
  ['es3','essaouira','Médina d’Essaouira','2 h','Plus calme que Marrakech. Ateliers de marqueterie en thuya.','المدينة القديمة الصويرة','Médina d’Essaouira'],
  ['es4','essaouira','Plage et balade vers Diabat','2 h','À pied, à cheval ou à dromadaire. Coupe-vent obligatoire.','شاطئ الصويرة','Plage d’Essaouira'],
  ['es5','essaouira','Sidi Kaouki','Demi-journée','Grande plage sauvage et surf, à environ 25 km.','سيدي كاوكي','Sidi Kaouki'],
  ['im1','imsouane','Surf à la Baie','2 h','La vague longue et douce, idéale pour débuter. Mieux de marée basse à mi-marée, quand l’eau remonte. Combinaison utile.','شاطئ إمسوان','Magic Bay, Imsouane'],
  ['im2','imsouane','Cathedral Point','1 h','Le spot des surfeurs confirmés, de l’autre côté du village. Très beau à regarder depuis les rochers.','إمسوان','Cathedral Point, Imsouane'],
  ['im3','imsouane','Port de pêche et poisson grillé','1 h 30','Le retour des barques, puis un poisson grillé au port. Demande le prix avant la cuisson.','ميناء إمسوان','Port d’Imsouane'],
  ['im4','imsouane','Coucher de soleil sur la Baie','1 h','Face à l’océan. Prends un pull, le vent se lève vite.','شاطئ إمسوان','Plage d’Imsouane'],
  ['im5','imsouane','Soirée musique','Le soir','Le village est calme le soir : demande aux cafés et aux maisons de surf qui joue, ou faites votre musique sur la terrasse.','إمسوان','Imsouane'],
  ['oz1','ouarzazate','Col du Tizi n’Tichka','Sur la route','Route spectaculaire entre Marrakech et le sud. Peut fermer s’il neige : vérifie le matin même.','تيزي ن تيشكا','Tizi n’Tichka'],
  ['oz2','ouarzazate','Ksar d’Aït Ben Haddou','2 h','Village de terre classé à l’Unesco. Monte jusqu’au grenier pour la vue.','قصر آيت بن حدو','Aït Ben Haddou'],
  ['oz3','ouarzazate','Kasbah de Taourirt','1 h','Ancienne demeure du Glaoui, au centre de Ouarzazate. Vérifie qu’elle est ouverte.','قصبة تاوريرت','Kasbah Taourirt, Ouarzazate'],
  ['oz4','ouarzazate','Palmeraie de Skoura','2 h','Kasbah Amridil et promenade sous les palmiers.','قصبة أمريديل','Kasbah Amridil, Skoura'],
  ['da1','dades','Gorges du Dadès','2 h','La route en lacets, puis les rochers appelés « doigts de singe ».','مضايق دادس','Gorges du Dadès'],
  ['da2','dades','Gorges du Todgha','1 h 30','Parois d’environ 300 m, on marche au fond.','مضايق تودغى','Gorges du Todgha, Tinghir'],
  ['mz1','merzouga','Dunes de l’Erg Chebbi','Fin de journée','Coucher de soleil depuis les crêtes, à pied ou à dromadaire.','عرق الشبي','Erg Chebbi, Merzouga'],
  ['mz2','merzouga','Nuit en bivouac','Nuit','Demande s’il y a du chauffage et assez de couvertures : proche de 0 °C la nuit.','مخيم مرزوكة','Merzouga'],
  ['mz3','merzouga','Musique gnaoua à Khamlia','1 h','Village connu pour ses musiciens, à quelques kilomètres de Merzouga.','خملية','Khamlia, Maroc'],
  ['fe1','fes','Médina de Fès el-Bali','Demi-journée','Un vrai labyrinthe. Un guide officiel (badge) le premier matin fait gagner du temps.','فاس البالي','Bab Boujloud, Fès'],
  ['fe2','fes','Médersa Bou Inania','45 min','Zelliges et cèdre sculpté du XIVe siècle.','المدرسة البوعنانية','Médersa Bou Inania, Fès'],
  ['fe3','fes','Tanneries Chouara','45 min','Vue depuis les terrasses des boutiques. L’accès n’oblige pas à acheter.','دار الدباغة شوارة','Tannerie Chouara, Fès'],
  ['fe4','fes','Tombeaux mérinides','1 h','Le point de vue sur toute la médina, au coucher du soleil. Prends un taxi.','قبور المرينيين','Tombeaux Mérinides, Fès'],
  ['fe5','fes','Jardin Jnan Sbil','45 min','Grand jardin à deux pas de Bab Boujloud.','جنان السبيل','Jardin Jnan Sbil, Fès'],
  ['me1','meknes','Ruines de Volubilis','2 h','Mosaïques romaines en plein air. Peu d’ombre, peu d’abri s’il pleut.','وليلي','Volubilis, Maroc'],
  ['me2','meknes','Bab Mansour et la médina','2 h','Porte monumentale face à la place el-Hedim.','باب منصور','Bab Mansour, Meknès'],
  ['me3','meknes','Moulay Idriss Zerhoun','1 h 30','Ville sainte perchée, tout près de Volubilis.','مولاي إدريس زرهون','Moulay Idriss Zerhoun'],
  ['ch1','chefchaouen','Médina bleue','Demi-journée','Ruelles vides avant 9 h, c’est le moment des photos.','المدينة القديمة شفشاون','Place Outa el Hammam, Chefchaouen'],
  ['ch2','chefchaouen','Mosquée espagnole','1 h 30','Petite montée depuis Ras el Maa, vue sur la ville au couchant.','المسجد الإسباني شفشاون','Mosquée espagnole, Chefchaouen'],
  ['ch3','chefchaouen','Cascades d’Akchour','Journée','Randonnée dans le Rif. À éviter après de fortes pluies.','شلالات أقشور','Cascades d’Akchour'],
  ['ta1','tanger','Kasbah de Tanger','2 h','Vue sur le détroit, musée et ruelles blanches.','قصبة طنجة','Kasbah de Tanger'],
  ['ta2','tanger','Cap Spartel et grottes d’Hercule','Demi-journée','Le point où l’Atlantique rencontre la Méditerranée.','رأس سبارطيل','Cap Spartel, Tanger'],
  ['ra1','rabat','Tour Hassan et mausolée','1 h','Esplanade et mausolée Mohammed V, tenue correcte.','صومعة حسان','Tour Hassan, Rabat'],
  ['ra2','rabat','Kasbah des Oudayas','1 h 30','Ruelles bleues et blanches au-dessus de l’océan.','قصبة الأوداية','Kasbah des Oudayas, Rabat'],
  ['ca1','casablanca','Mosquée Hassan II','1 h 30','L’intérieur se visite avec un guide, à horaires fixes, sauf pendant les prières.','مسجد الحسن الثاني','Mosquée Hassan II, Casablanca']
].map(a => ({id:a[0], ville:a[1], nom:a[2], duree:a[3], texte:a[4], ar:a[5], map:a[6]}));

// Trames : une ligne par jour = [ville, [[moment, idée ou texte de trajet], ...]]
// moments : 0 matin, 1 midi, 2 après-midi, 3 soir
const TRAMES = [
  {id:'desert', nom:'Marrakech et le grand désert', texte:'Beaucoup de route, paysages très forts. Arrivée et départ à Marrakech.', jours:[
    ['marrakech', [[2,'>Arrivée à Marrakech'],[3,'mk1']]],
    ['marrakech', [[0,'mk2'],[2,'mk3'],[2,'mk8']]],
    ['ouarzazate',[[0,'>Route Marrakech → Ouarzazate, environ 4 h'],[0,'oz1'],[2,'oz2']]],
    ['dades',     [[0,'oz4'],[2,'da1']]],
    ['merzouga',  [[0,'da2'],[1,'>Route Todgha → Merzouga, environ 3 h'],[2,'mz1'],[3,'mz2']]],
    ['ouarzazate',[[0,'mz3'],[1,'>Route Merzouga → Ouarzazate, environ 6 h']]],
    ['marrakech', [[0,'>Route Ouarzazate → Marrakech, environ 4 h'],[2,'mk10']]],
    ['marrakech', [[0,'>Départ de Marrakech']]]
  ]},
  {id:'cote', nom:'Marrakech, Atlas et Essaouira', texte:'Rythme tranquille, trajets courts. Arrivée et départ à Marrakech.', jours:[
    ['marrakech', [[2,'>Arrivée à Marrakech'],[3,'mk1']]],
    ['marrakech', [[0,'mk2'],[1,'mk7'],[2,'mk8']]],
    ['marrakech', [[0,'mk6'],[2,'mk3'],[2,'mk4']]],
    ['atlas',     [[0,'at1']]],
    ['essaouira', [[0,'>Route Marrakech → Essaouira, environ 3 h'],[2,'es3'],[2,'es1']]],
    ['essaouira', [[0,'es2'],[2,'es4']]],
    ['agafay',    [[0,'>Route Essaouira → Agafay, environ 3 h'],[2,'ag1']]],
    ['marrakech', [[0,'>Départ de Marrakech']]]
  ]},
  {id:'nord', nom:'Fès, Chefchaouen et Tanger', texte:'Médinas et montagnes du Rif. Arrivée à Fès, départ de Tanger.', jours:[
    ['fes',        [[2,'>Arrivée à Fès'],[3,'fe4']]],
    ['fes',        [[0,'fe1'],[1,'fe2'],[2,'fe3']]],
    ['meknes',     [[0,'me1'],[1,'me3'],[2,'me2']]],
    ['chefchaouen',[[0,'>Route Fès → Chefchaouen, environ 4 h'],[2,'ch2']]],
    ['chefchaouen',[[0,'ch1'],[2,'ch3']]],
    ['tanger',     [[0,'>Route Chefchaouen → Tanger, environ 2 h'],[2,'ta1']]],
    ['tanger',     [[0,'ta2']]],
    ['tanger',     [[0,'>Départ de Tanger']]]
  ]}
];

// Marées hautes et basses de référence, en heure marocaine (remplacées par la prévision quand il y a du réseau).
// Calcul maison à partir des relevés Open-Meteo, à une demi-heure près environ.
const MAREES = {'2027-01-12':['10 h','16 h 30'], '2027-01-13':['11 h','17 h'], '2027-01-14':['11 h 30','18 h'], '2027-01-15':['13 h','']};

const ALERTES = {
  '2027-01-11': 'Jour férié (Manifeste de l’Indépendance). Banques et administrations fermées, souks ouverts en général.',
  '2027-01-14': 'Nouvel An amazigh, jour férié. Banques et administrations fermées.',
  '2027-01-15': 'Vendredi : beaucoup de boutiques des médinas ferment à partir de midi. C’est aussi le jour du couscous.'
};

const PHRASES = [
  ['Bonjour','Salam alaykoum','السلام عليكم'],
  ['Merci','Choukrane','شكرا'],
  ['Non merci','La, choukrane','لا، شكرا'],
  ['Ça suffit, merci (ferme et poli)','Safi, choukrane','صافي، شكرا'],
  ['S’il te plaît','Afak','عفاك'],
  ['Combien ?','Bch-hal ?','بشحال؟'],
  ['C’est trop cher','Ghali bezzaf','غالي بزاف'],
  ['Baisse un peu','Nqess chwiya','نقص شوية'],
  ['Mets le compteur, s’il te plaît','Dir l-compteur, afak','دير الكونتور عفاك'],
  ['Où est… ?','Fine kayn… ?','فين كاين…؟'],
  ['L’addition, s’il te plaît','L-hsab, afak','الحساب عفاك'],
  ['Sans sucre','Bla soukkar','بلا سكر'],
  ['Sans viande','Bla lham','بلا لحم'],
  ['C’est délicieux','Bnine','بنين'],
  ['Je suis allergique à…','Andi l-hassassiya men…','عندي الحساسية من…'],
  ['J’ai besoin d’un médecin','Bghit tbib','بغيت طبيب'],
  ['Aide-moi, s’il te plaît','Awenni, afak','عاوني عفاك'],
  ['Au revoir','Bslama','بالسلامة']
];

const LISTES = [
  ['Papiers et argent', [
    ['p1','Passeport valide pendant tout le séjour (la carte d’identité seule est refusée)'],
    ['p2','Billet de retour accessible hors connexion'],
    ['p3','Photo du passeport gardée à part de l’original'],
    ['p4','Assurance voyage ou carte bancaire : numéro d’assistance noté'],
    ['p5','Banque prévenue, plafond de retrait vérifié'],
    ['p6','Quelques billets en euros à changer en arrivant']
  ]],
  ['Téléphone', [
    ['t1','Google Maps : télécharger la carte hors connexion de chaque étape'],
    ['t2','Cette appli installée sur l’écran d’accueil, ouverte une fois en mode avion'],
    ['t3','eSIM ou carte SIM marocaine (le Maroc est hors forfait européen)'],
    ['t4','Google Traduction : français et arabe téléchargés'],
    ['t5','Batterie externe, en bagage cabine']
  ]],
  ['Valise', [
    ['v1','Vraie veste chaude : les nuits de janvier sont froides, même à Marrakech'],
    ['v2','Couches à superposer, pyjama chaud (les riads sont peu chauffés)'],
    ['v3','Chaussures fermées confortables'],
    ['v4','Foulard : vent, sable, soleil'],
    ['v5','Coupe-vent ou veste de pluie'],
    ['v6','Maillot et claquettes pour le hammam'],
    ['v7','Crème solaire, baume à lèvres, lunettes'],
    ['v8','Petite pharmacie : ventre, douleur, pansements'],
    ['v9','Gel pour les mains, mouchoirs (toilettes sans papier)'],
    ['v10','Pas de drone : interdit à l’entrée du pays']
  ]]
];

const SAVOIR = [
  ['L’heure','Depuis le 20 septembre 2026, le Maroc est à l’heure GMT toute l’année : une heure de moins qu’en France, la même heure qu’au Portugal. Beaucoup de guides disent encore le contraire, et un téléphone pas à jour peut avancer d’une heure. Compare avec l’horloge de l’aéroport.'],
  ['Taxis','En ville, les petits taxis ont un compteur : demande-le avant de monter. Sinon, fixe le prix avant de partir. Le tarif de nuit est majoré.'],
  ['« C’est fermé par là »','Un inconnu qui dit que la rue ou le monument est fermé veut souvent te conduire à une boutique. Remercie et continue.'],
  ['Négocier','Dans les souks, oui. Au restaurant, en pharmacie ou avec un prix affiché, non.'],
  ['Argent','Beaucoup d’endroits ne prennent que les espèces. Garde de la petite monnaie pour les taxis et les pourboires.'],
  ['Eau','Bois de l’eau en bouteille ou filtrée, pas celle du robinet.'],
  ['Google Maps sans réseau','Avec la carte téléchargée, tu as ta position et les trajets en voiture. Les trajets à pied et en bus demandent du réseau. Dans les médinas, suis ta position sur la carte.'],
  ['Photos','Demande avant de photographier quelqu’un. Ne photographie pas la police, l’armée ni leurs bâtiments.'],
  ['Prises','Les mêmes qu’en France et au Portugal, pas besoin d’adaptateur.']
];

const URGENCES = [
  ['Police, en ville','190','19 depuis un téléphone fixe'],
  ['Gendarmerie, hors des villes','177',''],
  ['Ambulance et pompiers','150','15 depuis un téléphone fixe']
];
