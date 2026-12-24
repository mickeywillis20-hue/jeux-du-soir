/* --------------------------------------------------------------------------
   Défi ou devinette du soir
   Tout le jeu tient dans ce fichier : les idées, les tirages, les compteurs
   et la sauvegarde dans le navigateur (localStorage). Aucune image externe.
   -------------------------------------------------------------------------- */

(function () {
  "use strict";

  const STORAGE_KEY = "defi-devinette-du-soir-v1";
  const HISTORY_LIMIT = 50;
  const MAX_NAME = 18;
  const MAX_TEXT = 260;
  const MAX_ANSWER = 120;
  const STAR_SLOTS = 5;

  /* ------------------------------ Les défis ------------------------------ */

  const DEFIS = [
    // 1 à 10
    "Danse pendant 30 secondes sans t’arrêter.",
    "Parle uniquement en rimes pendant 2 minutes.",
    "Fais la grimace la plus rigolote à ton reflet dans le miroir.",
    "Raconte ta journée en 3 mots seulement.",
    "Imite un animal et fais deviner lequel aux autres.",
    "Chante le refrain de ta chanson préférée avec une voix de robot.",
    "Fais 5 sauts de grenouille.",
    "Marche à reculons jusqu’à la porte, puis reviens.",
    "Fais un câlin à quelqu’un de ta famille.",
    "Invente un nouveau nom pour la lune et explique pourquoi.",
    // 11 à 20
    "Tiens sur une jambe pendant 20 secondes sans tomber.",
    "Fais deviner un métier en mimant, sans parler.",
    "Range 5 jouets ou objets qui traînent autour de toi.",
    "Fais un dessin de ta famille en moins de 2 minutes.",
    "Essaie de dire l’alphabet à l’envers pendant 30 secondes.",
    "Fais semblant d’être un chef cuisinier et invente un plat bizarre.",
    "Raconte une blague, même toute petite.",
    "Fais 10 sauts en frappant des mains au-dessus de la tête.",
    "Imite un chat qui réclame son dîner.",
    "Donne 3 qualités à quelqu’un près de toi.",
    // 21 à 30
    "Fais le tour de la pièce en marchant comme un pingouin.",
    "Chuchote « bonne nuit » dans 3 langues… ou invente-les !",
    "Trouve 3 objets bleus autour de toi.",
    "Invente une histoire en 3 phrases avec un ours et une étoile.",
    "Fais un pont avec tes bras au-dessus de ta tête et reste 10 secondes.",
    "Imite une horloge qui sonne 6 heures.",
    "Fais un compliment à quelqu’un de ta famille.",
    "Invente une danse avec tes bras, puis fais-la deux fois.",
    "Raconte ton rêve le plus drôle, même s’il est inventé.",
    "Fais 5 grimaces différentes en 10 secondes.",
    // 31 à 40
    "Prends une grande inspiration, souffle doucement et compte jusqu’à 10.",
    "Trouve un mot qui rime avec « soir ».",
    "Imite un escargot qui traverse le salon.",
    "Fais un dessin les yeux fermés : un soleil, une maison, un chat.",
    "Dis « je suis un chamallow géant » avec la voix la plus grave possible.",
    "Fais deviner un dessin animé en donnant 3 indices.",
    "Saute 10 fois comme si tu étais sur un trampoline.",
    "Invente une nouvelle façon de dire « bonsoir ».",
    "Raconte ce qui t’a fait sourire aujourd’hui.",
    "Fais semblant de dormir comme un ours… puis réveille-toi en sursaut !",
    // 41 à 50
    "Mets un accessoire rigolo sur ta tête, ou coiffe-toi drôlement.",
    "Compte de 10 à 1 en chuchotant comme un espion.",
    "Fais un « high five » à chaque personne de la pièce.",
    "Invente un super-pouvoir et explique ce que tu ferais avec.",
    "Imite la première lettre de ton prénom avec ton corps.",
    "Chante « Joyeux anniversaire » en remplaçant les mots par « la la la ».",
    "Fais une sieste de 10 secondes, chrono en main.",
    "Trouve 3 choses douces à toucher autour de toi.",
    "Fais le bruit d’une fusée qui décolle, puis d’une fusée qui atterrit.",
    "Dis un vœu pour demain.",
    // 51 à 60
    "Fais deviner un légume en le décrivant, sans dire son nom.",
    "Marche comme un crabe jusqu’au bout de la pièce.",
    "Fais un sourire à quelqu’un et garde-le pendant 10 secondes.",
    "Invente une comptine de 2 lignes pour l’heure du coucher.",
    "Joue au présentateur météo et annonce le temps de demain.",
    "Prends 3 objets et range-les du plus petit au plus grand.",
    "Imite un ours qui découvre un pot de miel.",
    "Fais 3 pas de danse très lents, comme au ralenti.",
    "Dis 5 mots qui commencent par la première lettre de ton prénom.",
    "Dessine avec ton doigt dans le dos de quelqu’un et fais-lui deviner le dessin.",
    // 61 à 70
    "Raconte une histoire avec seulement 5 mots.",
    "Fais le bruit d’un train qui passe de plus en plus vite.",
    "Trouve quelque chose de rond, quelque chose de carré et quelque chose de doux.",
    "Envoie un baiser volant à quelqu’un.",
    "Fais la statue pendant 15 secondes sans bouger ni rire.",
    "Invente un animal moitié dragon, moitié lapin, et décris-le.",
    "Dis « bonne nuit » comme un pirate.",
    "Fais 3 cercles avec tes épaules, en avant puis en arrière.",
    "Raconte ton plus beau souvenir de la semaine.",
    "Fais semblant de planter une graine imaginaire et raconte ce qui pousse."
  ];

  /* ---------------------------- Les devinettes ---------------------------- */

  const DEVINETTES = [
    // 1 à 10 — les animaux
    ["Je porte des piquants sur le dos et j’adore les pommes. Qui suis-je ?", "Le hérisson"],
    ["Je donne du lait et je dis « meuh ». Qui suis-je ?", "La vache"],
    ["Je dors le jour, je vole la nuit et je dis « hou hou ». Qui suis-je ?", "Le hibou"],
    ["J’ai quatre pattes, une queue et j’adore les souris. Qui suis-je ?", "Le chat"],
    ["J’ai une trompe, de grandes oreilles et je suis très grand. Qui suis-je ?", "L’éléphant"],
    ["Je nage dans la mer et j’ai huit bras. Qui suis-je ?", "La pieuvre"],
    ["Je suis le roi des animaux et j’ai une belle crinière. Qui suis-je ?", "Le lion"],
    ["Je saute de nénuphar en nénuphar et je dis « coa coa ». Qui suis-je ?", "La grenouille"],
    ["Je porte ma maison sur mon dos et je marche très lentement. Qui suis-je ?", "La tortue"],
    ["J’ai cinq bras et je vis au fond de la mer. Qui suis-je ?", "L’étoile de mer"],
    // 11 à 20
    ["Je suis jaune, je suis courbée et les singes m’adorent. Qui suis-je ?", "La banane"],
    ["J’ai des écailles et des nageoires, et je vis dans l’eau. Qui suis-je ?", "Le poisson"],
    ["Je suis rayée, je fais du miel et je vis dans une ruche. Qui suis-je ?", "L’abeille"],
    ["Je suis le meilleur ami de l’homme et je dis « ouaf ». Qui suis-je ?", "Le chien"],
    ["J’ai une queue en tire-bouchon et je dis « groin groin ». Qui suis-je ?", "Le cochon"],
    ["Je suis un oiseau noir et blanc, je ne vole pas mais je nage très bien. Qui suis-je ?", "Le manchot (ou le pingouin)"],
    ["Je bondis pour avancer et je porte mes petits dans une poche. Qui suis-je ?", "Le kangourou"],
    ["J’ai de longues dents pointues et je vis dans les rivières. Qui suis-je ?", "Le crocodile"],
    ["Je change de couleur pour me cacher et j’ai une langue très longue. Qui suis-je ?", "Le caméléon"],
    ["Je suis un oiseau coloré qui peut répéter ce que tu dis. Qui suis-je ?", "Le perroquet"],
    // 21 à 32
    ["Je suis un insecte aux ailes colorées et je me pose sur les fleurs. Qui suis-je ?", "Le papillon"],
    ["Je suis une petite bête à points noirs sur le dos et j’aide les jardiniers. Qui suis-je ?", "La coccinelle"],
    ["Je tisse une toile dans les coins et j’attrape les mouches. Qui suis-je ?", "L’araignée"],
    ["Je suis un oiseau qui ne sait pas voler mais qui court très vite. Qui suis-je ?", "L’autruche"],
    ["Je suis le plus grand animal du monde et je vis dans la mer. Qui suis-je ?", "La baleine"],
    ["J’ai une queue touffue, je grimpe aux arbres et j’adore les noisettes. Qui suis-je ?", "L’écureuil"],
    ["Je suis noir et blanc et je mange du bambou. Qui suis-je ?", "Le panda"],
    ["Je porte de grands bois sur ma tête. Qui suis-je ?", "Le cerf"],
    ["Je suis un petit insecte qui marche en file indienne. Qui suis-je ?", "La fourmi"],
    ["Je vis dans le désert et j’ai une bosse sur le dos. Qui suis-je ?", "Le dromadaire"],
    ["Je ressemble à un cheval et j’ai des rayures noires et blanches. Qui suis-je ?", "Le zèbre"],
    ["Je suis le plus grand des singes et je vis en Afrique. Qui suis-je ?", "Le gorille"],
    // 33 à 51 — la nature et l’espace
    ["Je brille dans le ciel la nuit et je change de forme. Qui suis-je ?", "La lune"],
    ["Je suis jaune, je brille dans le ciel le jour et je réchauffe la Terre. Qui suis-je ?", "Le soleil"],
    ["Je tombe du ciel en gouttes et je remplis les flaques. Qui suis-je ?", "La pluie"],
    ["Je tombe du ciel en flocons blancs quand il fait très froid. Qui suis-je ?", "La neige"],
    ["J’ai un tronc, des branches et des feuilles, et les oiseaux aiment s’y poser. Qui suis-je ?", "L’arbre"],
    ["Je suis un petit point de lumière qui clignote dans le ciel, la nuit. Qui suis-je ?", "Une étoile"],
    ["Je suis une planète avec de beaux anneaux. Qui suis-je ?", "Saturne"],
    ["Je suis la planète bleue où vivent les humains. Qui suis-je ?", "La Terre"],
    ["Je souffle fort et je fais tourner les moulins. Qui suis-je ?", "Le vent"],
    ["Je suis blanc ou gris, je flotte dans le ciel et je porte la pluie. Qui suis-je ?", "Le nuage"],
    ["Je brille de mille couleurs après la pluie. Qui suis-je ?", "L’arc-en-ciel"],
    ["Je suis une montagne qui crache du feu. Qui suis-je ?", "Le volcan"],
    ["Je suis une grande étendue d’eau salée. Qui suis-je ?", "La mer"],
    ["Je suis une grande fleur jaune qui regarde toujours le soleil. Qui suis-je ?", "Le tournesol"],
    ["Je suis la fleur préférée des amoureux, souvent rouge. Qui suis-je ?", "La rose"],
    ["Je suis la saison où les feuilles tombent des arbres. Qui suis-je ?", "L’automne"],
    ["Je suis la saison où l’on fait des bonshommes de neige. Qui suis-je ?", "L’hiver"],
    ["Je suis la saison où les fleurs poussent et où il fait doux. Qui suis-je ?", "Le printemps"],
    ["Je suis la saison des vacances, du soleil et des glaces. Qui suis-je ?", "L’été"],
    // 52 à 61 — les petites choses à croquer
    ["Je suis rouge, ronde et j’ai plein de petites graines dedans. Qui suis-je ?", "La tomate"],
    ["Je suis orange, longue et croquante, et les lapins m’adorent. Qui suis-je ?", "La carotte"],
    ["Je suis un légume vert en forme de petit arbre. Qui suis-je ?", "Le brocoli"],
    ["Je suis un fruit à la peau velue et je suis vert à l’intérieur. Qui suis-je ?", "Le kiwi"],
    ["Je suis un fruit rond, rouge ou vert, et je croque sous la dent. Qui suis-je ?", "La pomme"],
    ["Je suis un petit fruit rouge avec des petites graines sur la peau. Qui suis-je ?", "La fraise"],
    ["Je suis un légume qui fait pleurer quand on me coupe. Qui suis-je ?", "L’oignon"],
    ["Je suis une pâtisserie ronde avec des bougies le jour de mon anniversaire. Qui suis-je ?", "Le gâteau d’anniversaire"],
    ["Je suis une boisson chaude au goût de cacao. Qui suis-je ?", "Le chocolat chaud"],
    ["Je suis le premier repas de la journée. Qui suis-je ?", "Le petit-déjeuner"],
    // 62 à 79 — les objets de la maison
    ["Je suis posée sur le mur ou sur la table, et mes aiguilles disent « tic tac ». Qui suis-je ?", "L’horloge"],
    ["Je suis dans la trousse et je sers à effacer les erreurs. Qui suis-je ?", "La gomme"],
    ["J’ai des pages, des images et parfois des mots. Je raconte des histoires. Qui suis-je ?", "Le livre"],
    ["Je suis une petite maison que les oiseaux construisent dans les arbres. Qui suis-je ?", "Le nid"],
    ["J’ai une tête et des dents, et je sers à ouvrir une porte. Qui suis-je ?", "La clé"],
    ["Je suis ronde, je roule et je rebondis quand on me lance. Qui suis-je ?", "Le ballon"],
    ["J’ai six cordes et je fais de la musique quand on me gratte. Qui suis-je ?", "La guitare"],
    ["J’ai des touches noires et blanches et je fais de la musique. Qui suis-je ?", "Le piano"],
    ["Je sers à couper le papier et j’ai deux lames. Qui suis-je ?", "Les ciseaux"],
    ["Je suis un meuble à quatre pieds où l’on mange. Qui suis-je ?", "La table"],
    ["Je suis un grand meuble tout doux où plusieurs personnes peuvent s’asseoir. Qui suis-je ?", "Le canapé"],
    ["Je fais de la mousse et je sers à laver les mains. Qui suis-je ?", "Le savon"],
    ["Je suis une petite boîte qui garde les aliments au froid. Qui suis-je ?", "Le réfrigérateur"],
    ["Je suis un véhicule à deux roues que l’on conduit avec un guidon. Qui suis-je ?", "Le vélo"],
    ["Je roule sur des rails et je transporte des voyageurs. Qui suis-je ?", "Le train"],
    ["Je suis dans la salle de bain et je sers à peigner les cheveux. Qui suis-je ?", "Le peigne"],
    ["Je suis un objet doux sur lequel on pose sa tête pour dormir. Qui suis-je ?", "L’oreiller"],
    ["Je suis un endroit où l’on emprunte des livres. Qui suis-je ?", "La bibliothèque"],
    // 80 à 85 — le corps et la vie de tous les jours
    ["Je sers à sentir les fleurs. Qui suis-je ?", "Le nez"],
    ["Je suis dans ta bouche et je sers à parler et à goûter. Qui suis-je ?", "La langue"],
    ["J’ai cinq doigts et je sers à tenir un crayon. Qui suis-je ?", "La main"],
    ["Je pousse sur ta tête, et on me brosse chaque matin. Qui suis-je ?", "Les cheveux"],
    ["Je suis la couleur que l’on obtient en mélangeant du bleu et du jaune. Qui suis-je ?", "Le vert"],
    ["Je suis le repas du soir. Qui suis-je ?", "Le dîner"]
  ];

  /* Les thèmes des devinettes. Les anciennes devinettes sont rangées par
     leur place dans la liste : animaux, nature, nourriture, maison, corps. */
  function themeForIndex(index) {
    if (index < 32) return "animaux";
    if (index < 51) return "nature";
    if (index < 61) return "nourriture";
    if (index < 79) return "maison";
    return "corps";
  }

  const DEVINETTES_NOEL = [
    ["Je suis un homme habillé de rouge qui apporte des cadeaux la nuit de Noël. Qui suis-je ?", "Le Père Noël"],
    ["Je suis un bonhomme de neige avec un nez en forme de carotte. Qui suis-je ?", "Le bonhomme de neige"],
    ["Je décore le sommet du sapin de Noël. Qui suis-je ?", "L’étoile"],
    ["Je suis un petit nain qui fabrique des jouets au pôle Nord. Qui suis-je ?", "Le lutin"],
    ["Je vole dans le ciel avec le Père Noël et je tire son traîneau. Qui suis-je ?", "Le renne"],
    ["Je suis un bas que l’on accroche pour recevoir des cadeaux. Qui suis-je ?", "La chaussette de Noël"],
    ["Je suis un calendrier avec une petite surprise à ouvrir chaque jour de décembre. Qui suis-je ?", "Le calendrier de l’Avent"],
    ["Je danse dans la cheminée et je réchauffe le salon. Qui suis-je ?", "Le feu"],
    ["Je suis une boule colorée que l’on accroche dans le sapin. Qui suis-je ?", "La boule de Noël"],
    ["Je suis une couronne de branches avec des baies rouges que l’on accroche à la porte. Qui suis-je ?", "La couronne de houx"],
    ["Je suis le repas que l’on partage en famille le 24 décembre au soir. Qui suis-je ?", "Le réveillon de Noël"],
    ["Je suis une chanson que l’on chante sous le sapin ou devant la cheminée. Qui suis-je ?", "Un chant de Noël"]
  ];

  const DEVINETTES_ZELDA = [
    ["Je suis le héros vêtu de vert qui manie l’épée et sauve Hyrule. Qui suis-je ?", "Link"],
    ["Je suis la princesse de Hyrule, souvent enlevée par Ganon. Qui suis-je ?", "Zelda"],
    ["Je suis le royaume magique où vivent Link et Zelda. Qui suis-je ?", "Hyrule"],
    ["Je suis la fidèle jument de Link. Qui suis-je ?", "Epona"],
    ["Je suis la petite fée qui accompagne Link et lui donne des conseils. Qui suis-je ?", "Navi"],
    ["Je suis l’épée légendaire que seul le héros élu peut tirer de son socle. Qui suis-je ?", "L’Épée de légende"],
    ["Je suis la relique sacrée formée de trois triangles d’or. Qui suis-je ?", "La Triforce"],
    ["Je suis le grand méchant qui veut s’emparer de la Triforce. Qui suis-je ?", "Ganon (Ganondorf)"],
    ["Je suis une petite graine de bois avec une feuille sur la tête. Qui suis-je ?", "Un Korogu"],
    ["Je suis une pierre précieuse rouge que Link ramasse dans les donjons. Qui suis-je ?", "Un rubis"],
    ["Je suis l’instrument dont jouent Link et Zelda pour ralentir le temps. Qui suis-je ?", "L’ocarina"]
  ];

  // Les devinettes les plus simples, pour les petits (6-7 ans).
  // Les numéros suivent l’ordre de la liste complète des devinettes.
  var SIMPLE_INDEX = new Set([
    1, 3, 4, 6, 7, 8, 10, 12, 13, 14, 19,
    32, 33, 34, 35, 37, 40, 41, 42, 45, 46, 47, 48, 49, 50,
    51, 52, 53, 55, 56, 57, 59, 60,
    61, 62, 63, 65, 66, 70, 71, 72, 73, 74, 75, 77,
    79, 80, 81, 82, 84,
    85, 86, 87, 88, 89, 90, 92, 93
  ]);

  function builtinDevinettes() {
    var list = DEVINETTES.map(function (pair, index) {
      return { text: pair[0], answer: pair[1], theme: themeForIndex(index), age: SIMPLE_INDEX.has(index) ? "petit" : "tous" };
    });
    DEVINETTES_NOEL.forEach(function (pair, offset) {
      list.push({ text: pair[0], answer: pair[1], theme: "noel", age: SIMPLE_INDEX.has(85 + offset) ? "petit" : "tous" });
    });
    DEVINETTES_ZELDA.forEach(function (pair, offset) {
      list.push({ text: pair[0], answer: pair[1], theme: "zelda", age: "tous" });
    });
    return list.map(function (item, index) {
      return {
        id: "devinette-" + String(index + 1).padStart(2, "0"),
        text: item.text,
        answer: item.answer,
        theme: item.theme,
        age: item.age
      };
    });
  }

  const BUILTIN = {
    defi: DEFIS.map(function (text, index) {
      return { id: "defi-" + String(index + 1).padStart(2, "0"), text: text };
    }),
    devinette: builtinDevinettes()
  };

  const THEMES = {
    noel: { label: "Noël", icon: "tree" },
    animaux: { label: "Animaux", icon: "paw" },
    zelda: { label: "Zelda", icon: "sword" },
    nature: { label: "Nature", icon: "leaf" },
    nourriture: { label: "À croquer", icon: "apple" },
    maison: { label: "Maison", icon: "home" },
    corps: { label: "Corps", icon: "heart" },
    perso: { label: "Mes idées", icon: "sparkle" }
  };
  const THEME_ORDER = ["noel", "animaux", "zelda", "nature", "nourriture", "maison", "corps", "perso"];

  const TYPES = {
    defi: {
      label: "Défi",
      plural: "Défis",
      icon: "bolt",
      doneLabel: "Défi réussi",
      historyDone: "réussi"
    },
    devinette: {
      label: "Devinette",
      plural: "Devinettes",
      icon: "question",
      doneLabel: "Devinette réussie",
      historyDone: "réussie"
    }
  };

  /* ------------------------------ Petits outils --------------------------- */

  const ESCAPE_MAP = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
      return ESCAPE_MAP[character];
    });
  }

  function icon(name, extraClass) {
    return '<svg class="icon ' + (extraClass || "") + '" aria-hidden="true"><use href="#i-' + name + '"></use></svg>';
  }

  function uid(prefix) {
    return prefix + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
  }

  function plural(count, singular, many) {
    return count > 1 ? many : singular;
  }

  function toCount(value) {
    var number = Number(value);
    return Number.isFinite(number) && number > 0 ? Math.floor(number) : 0;
  }

  function normalizeName(value) {
    var clean = String(value || "").replace(/\s+/g, " ").trim().slice(0, MAX_NAME).trim();
    if (!clean) return "";
    return clean.charAt(0).toLocaleUpperCase("fr-FR") + clean.slice(1);
  }

  function normalizeCustomText(value) {
    return String(value || "")
      .replace(/\r\n/g, "\n")
      .replace(/[ \t]+/g, " ")
      .replace(/ *\n */g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }

  function safeIso(timestamp) {
    var date = new Date(timestamp);
    return Number.isNaN(date.getTime()) ? "" : date.toISOString();
  }

  function formatDate(timestamp) {
    var date = new Date(timestamp);
    if (Number.isNaN(date.getTime())) return "";

    var now = new Date();
    var startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    var startDate = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
    var dayDiff = Math.round((startToday - startDate) / 86400000);
    var time = date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });

    if (dayDiff === 0) return "Aujourd’hui à " + time;
    if (dayDiff === 1) return "Hier à " + time;

    var day = date.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
    var year = date.getFullYear() !== now.getFullYear() ? " " + date.getFullYear() : "";
    return day + year + " à " + time;
  }

  /* ------------------------------ La sauvegarde ---------------------------- */

  function emptyStat() {
    return { drawn: 0, done: 0 };
  }

  function emptyStats() {
    return { defi: emptyStat(), devinette: emptyStat() };
  }

  function freshState() {
    return {
      children: [],
      stats: {},
      activeChildId: null,
      custom: [],
      history: [],
      currentId: null,
      revealed: false,
      lastMode: null,
      themeFilter: "tous",
      tournament: { weekStart: "", scores: {} },
      ageFilter: "tous",
      teamMode: false,
      teams: { parents: 0, enfants: 0 },
      activeTeam: "parents"
    };
  }

  function loadState() {
    var state = freshState();
    var raw;

    try {
      raw = window.localStorage.getItem(STORAGE_KEY);
    } catch (error) {
      return state;
    }

    if (!raw) return state;

    var parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (error) {
      return state;
    }

    if (!parsed || typeof parsed !== "object") return state;

    // Les enfants et leurs compteurs.
    if (Array.isArray(parsed.children)) {
      var seenChildren = new Set();
      parsed.children.forEach(function (child) {
        if (!child || typeof child.id !== "string" || typeof child.name !== "string") return;
        if (seenChildren.has(child.id)) return;
        var name = normalizeName(child.name);
        if (!name) return;
        seenChildren.add(child.id);
        state.children.push({ id: child.id, name: name });
      });
    }

    var rawStats = parsed.stats && typeof parsed.stats === "object" ? parsed.stats : {};
    state.children.forEach(function (child) {
      var saved = rawStats[child.id] && typeof rawStats[child.id] === "object" ? rawStats[child.id] : {};
      var defi = saved.defi && typeof saved.defi === "object" ? saved.defi : {};
      var devinette = saved.devinette && typeof saved.devinette === "object" ? saved.devinette : {};
      state.stats[child.id] = {
        defi: { drawn: toCount(defi.drawn), done: toCount(defi.done) },
        devinette: { drawn: toCount(devinette.drawn), done: toCount(devinette.done) }
      };
    });

    if (typeof parsed.activeChildId === "string" && state.children.some(function (child) { return child.id === parsed.activeChildId; })) {
      state.activeChildId = parsed.activeChildId;
    } else if (state.children.length) {
      state.activeChildId = state.children[0].id;
    }

    // Le carnet de créations maison.
    if (Array.isArray(parsed.custom)) {
      var seenCustom = new Set();
      parsed.custom.forEach(function (item) {
        if (!item || typeof item.id !== "string" || typeof item.text !== "string") return;
        if (!TYPES[item.type] || seenCustom.has(item.id)) return;
        var text = normalizeCustomText(item.text).slice(0, MAX_TEXT);
        if (!text) return;
        var answer = item.type === "devinette" ? normalizeCustomText(item.answer).replace(/\n+/g, " ").slice(0, MAX_ANSWER) : "";
        if (item.type === "devinette" && !answer) return;
        var customTheme = "";
        if (item.type === "devinette") {
          customTheme = typeof item.theme === "string" && item.theme !== "tous" && THEMES[item.theme] ? item.theme : "perso";
        }
        seenCustom.add(item.id);
        state.custom.push({ id: item.id, type: item.type, text: text, answer: answer, theme: customTheme });
      });
    }

    // L’historique, du plus récent au plus ancien.
    if (Array.isArray(parsed.history)) {
      var seenHistory = new Set();
      parsed.history.forEach(function (entry) {
        if (state.history.length >= HISTORY_LIMIT) return;
        if (!entry || typeof entry.uid !== "string" || typeof entry.text !== "string") return;
        if (!TYPES[entry.type] || seenHistory.has(entry.uid)) return;
        if (!Number.isFinite(entry.date) || Number.isNaN(new Date(entry.date).getTime())) return;
        seenHistory.add(entry.uid);
        var entryTheme = entry.type === "devinette" && typeof entry.theme === "string" && entry.theme !== "tous" && THEMES[entry.theme] ? entry.theme : "";
        state.history.push({
          uid: entry.uid,
          itemId: typeof entry.itemId === "string" ? entry.itemId : "",
          type: entry.type,
          text: entry.text,
          answer: entry.type === "devinette" && typeof entry.answer === "string" ? entry.answer : "",
          theme: entryTheme,
          childId: typeof entry.childId === "string" ? entry.childId : null,
          childName: typeof entry.childName === "string" ? entry.childName : null,
          date: entry.date,
          done: entry.done === true
        });
      });
    }

    if (typeof parsed.currentId === "string" && state.history.some(function (entry) { return entry.uid === parsed.currentId; })) {
      state.currentId = parsed.currentId;
      state.revealed = parsed.revealed === true;
    }

    if (parsed.lastMode === "defi" || parsed.lastMode === "devinette" || parsed.lastMode === "surprise") {
      state.lastMode = parsed.lastMode;
    }

    if (parsed.themeFilter === "tous" || THEMES[parsed.themeFilter]) {
      state.themeFilter = parsed.themeFilter;
    }

    // Le tournoi : les points de la semaine en cours seulement.
    var savedTournament = parsed.tournament && typeof parsed.tournament === "object" ? parsed.tournament : null;
    if (savedTournament && typeof savedTournament.weekStart === "string" && savedTournament.scores && typeof savedTournament.scores === "object") {
      var savedScores = {};
      state.children.forEach(function (child) {
        var rawScore = savedTournament.scores[child.id] && typeof savedTournament.scores[child.id] === "object" ? savedTournament.scores[child.id] : {};
        savedScores[child.id] = { defi: toCount(rawScore.defi), devinette: toCount(rawScore.devinette) };
      });
      state.tournament = { weekStart: savedTournament.weekStart, scores: savedScores };
    }

    if (parsed.ageFilter === "petit") state.ageFilter = "petit";
    state.teamMode = parsed.teamMode === true;
    if (parsed.teams && typeof parsed.teams === "object") {
      state.teams = { parents: toCount(parsed.teams.parents), enfants: toCount(parsed.teams.enfants) };
    }
    if (parsed.activeTeam === "enfants") state.activeTeam = "enfants";

    return state;
  }

  var state = loadState();
  var toastTimer = null;

  /* ------------------------------ Les écrans ------------------------------- */

  function showView(name) {
    if (name !== "defi" && name !== "lutins") name = "home";
    ["home", "defi", "lutins"].forEach(function (key) {
      var view = document.getElementById("view" + key.charAt(0).toUpperCase() + key.slice(1));
      if (!view) return;
      view.hidden = key !== name;
    });
    if (els.toast) els.toast.classList.remove("is-visible");
    window.scrollTo(0, 0);
  }

  function getChild(childId) {
    for (var i = 0; i < state.children.length; i += 1) {
      if (state.children[i].id === childId) return state.children[i];
    }
    return null;
  }

  function getStats(childId) {
    if (!state.stats[childId]) state.stats[childId] = emptyStats();
    return state.stats[childId];
  }

  function getActiveChild() {
    return getChild(state.activeChildId);
  }

  function getCurrentEntry() {
    if (!state.currentId) return null;
    for (var i = 0; i < state.history.length; i += 1) {
      if (state.history[i].uid === state.currentId) return state.history[i];
    }
    return null;
  }

  /* ------------------------------ Le tournoi ------------------------------- */

  function startOfDay(date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  // La semaine commence le lundi à minuit, heure du téléphone.
  function startOfWeek(date) {
    var day = startOfDay(date);
    var offset = (day.getDay() + 6) % 7;
    day.setDate(day.getDate() - offset);
    return day;
  }

  function weekKey(date) {
    var month = String(date.getMonth() + 1).padStart(2, "0");
    var day = String(date.getDate()).padStart(2, "0");
    return date.getFullYear() + "-" + month + "-" + day;
  }

  // Remet les points à zéro quand une nouvelle semaine commence.
  function ensureWeek() {
    var key = weekKey(startOfWeek(new Date()));
    if (!state.tournament || state.tournament.weekStart !== key) {
      state.tournament = { weekStart: key, scores: {} };
      return true;
    }
    return false;
  }

  function getScore(childId) {
    if (!state.tournament.scores[childId]) state.tournament.scores[childId] = { defi: 0, devinette: 0 };
    return state.tournament.scores[childId];
  }

  function scoreTotal(score) {
    return score.defi + score.devinette;
  }

  function addTournamentPoint(childId, type) {
    ensureWeek();
    getScore(childId)[type] += 1;
  }

  function joinNames(names) {
    if (names.length <= 1) return names[0] || "";
    if (names.length === 2) return names[0] + " et " + names[1];
    return names.slice(0, -1).join(", ") + " et " + names[names.length - 1];
  }

  /* ------------------------------ Les éléments ----------------------------- */

  var els = {
    kidsRow: document.getElementById("kidsRow"),
    resultCard: document.getElementById("resultCard"),
    modeButtons: Array.prototype.slice.call(document.querySelectorAll(".pick-btn")),
    starsList: document.getElementById("starsList"),
    historyList: document.getElementById("historyList"),
    historyCount: document.getElementById("historyCount"),
    drawBtnHint: document.getElementById("drawBtnHint"),
    themePicker: document.getElementById("themePicker"),
    agePicker: document.getElementById("agePicker"),
    teamBoard: document.getElementById("teamBoard"),
    tournamentCountdown: document.getElementById("tournamentCountdown"),
    tournamentWeek: document.getElementById("tournamentWeek"),
    tournamentChampion: document.getElementById("tournamentChampion"),
    tournamentList: document.getElementById("tournamentList"),
    kidsDialog: document.getElementById("kidsDialog"),
    kidsDialogList: document.getElementById("kidsDialogList"),
    kidForm: document.getElementById("kidForm"),
    kidName: document.getElementById("kidName"),
    kidError: document.getElementById("kidError"),
    carnetDialog: document.getElementById("carnetDialog"),
    customForm: document.getElementById("customForm"),
    customText: document.getElementById("customText"),
    customTextLabel: document.getElementById("customTextLabel"),
    customAnswer: document.getElementById("customAnswer"),
    answerField: document.getElementById("answerField"),
    customThemeField: document.getElementById("customThemeField"),
    customTheme: document.getElementById("customTheme"),
    customError: document.getElementById("customError"),
    customTypeInputs: Array.prototype.slice.call(document.querySelectorAll('input[name="customType"]')),
    customList: document.getElementById("customList"),
    customCount: document.getElementById("customCount"),
    toast: document.getElementById("toast")
  };

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (error) {
      showToast(icon("sparkle") + "<span>La sauvegarde est impossible dans ce navigateur.</span>");
      return false;
    }
  }

  function showToast(html) {
    if (!els.toast) return;
    els.toast.innerHTML = html;
    els.toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      els.toast.classList.remove("is-visible");
    }, 2800);
  }

  function clearFormError(errorEl) {
    errorEl.textContent = "";
    errorEl.hidden = true;
  }

  function showFormError(errorEl, message, field) {
    errorEl.textContent = message;
    errorEl.hidden = false;
    if (field) field.focus();
  }

  /* ------------------------------ Les rendus ------------------------------- */

  function renderKidsRow() {
    if (!state.children.length) {
      els.kidsRow.innerHTML =
        '<button class="kids-empty" type="button" data-action="open-kids">' +
        icon("plus") +
        "<span>Ajoute les prénoms des enfants pour commencer</span>" +
        "</button>";
      return;
    }

    els.kidsRow.innerHTML = state.children.map(function (child, index) {
      var active = child.id === state.activeChildId;
      var initial = Array.from(child.name)[0] || "?";
      return (
        '<button class="kid-chip' + (active ? " is-active" : "") + '" type="button" data-action="select-kid" data-child-id="' + esc(child.id) + '" aria-pressed="' + active + '">' +
        '<span class="kid-avatar kid-color-' + (index % 6) + '" aria-hidden="true">' + esc(initial) + "</span>" +
        "<span>" + esc(child.name) + "</span>" +
        "</button>"
      );
    }).join("");
  }

  function starsMarkup(done) {
    var full = Math.min(done, STAR_SLOTS);
    var html = "";
    for (var i = 0; i < STAR_SLOTS; i += 1) {
      html += icon("star", i < full ? "" : "is-off");
    }
    if (done > STAR_SLOTS) {
      html += '<span class="star-more">+' + (done - STAR_SLOTS) + "</span>";
    }
    return html;
  }

  function statRow(type, stat) {
    var cfg = TYPES[type];
    var doneWord = type === "defi" ? plural(stat.done, "réussi", "réussis") : plural(stat.done, "réussie", "réussies");
    var drawnWord = type === "defi" ? plural(stat.drawn, "tiré", "tirés") : plural(stat.drawn, "tirée", "tirées");

    return (
      '<span class="stat-row is-' + type + '">' +
      '<span class="stat-label">' + icon(cfg.icon, "icon-sm") + " " + cfg.plural + "</span>" +
      '<span class="stars" aria-hidden="true">' + starsMarkup(stat.done) + "</span>" +
      '<span class="stat-count"><strong>' + stat.done + "</strong> " + doneWord + " · " + stat.drawn + " " + drawnWord + "</span>" +
      "</span>"
    );
  }

  function renderStars() {
    if (!state.children.length) {
      els.starsList.innerHTML =
        '<div class="empty-block">' +
        '<span class="empty-mini-icon" aria-hidden="true">' + icon("star") + "</span>" +
        "<p>Ajoute un prénom pour commencer la collection d’étoiles de la famille.</p>" +
        '<button class="btn-soft" type="button" data-action="open-kids">' + icon("plus", "icon-sm") + "Ajouter un enfant</button>" +
        "</div>";
      return;
    }

    els.starsList.innerHTML = state.children.map(function (child, index) {
      var active = child.id === state.activeChildId;
      var stats = getStats(child.id);
      var initial = Array.from(child.name)[0] || "?";
      return (
        '<button class="star-card' + (active ? " is-active" : "") + '" type="button" data-action="select-kid" data-child-id="' + esc(child.id) + '" aria-pressed="' + active + '">' +
        '<span class="star-card-head">' +
        '<span class="kid-avatar kid-color-' + (index % 6) + '" aria-hidden="true">' + esc(initial) + "</span>" +
        '<span class="star-card-name">' + esc(child.name) + "</span>" +
        (active ? '<span class="tonight-tag">Ce soir</span>' : "") +
        "</span>" +
        statRow("defi", stats.defi) +
        statRow("devinette", stats.devinette) +
        "</button>"
      );
    }).join("");
  }

  function renderModes() {
    els.modeButtons.forEach(function (button) {
      var active = button.dataset.mode === state.lastMode;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  }

  function renderResult(options) {
    var animate = !!(options && options.animate);
    var entry = getCurrentEntry();
    var card = els.resultCard;
    var canPlayTeam = state.teamMode;

    if (!entry) {
      state.currentId = null;
      card.className = "result-card result-empty";
      card.innerHTML =
        '<div class="empty-visual" aria-hidden="true">' +
        '<span class="orbit-dot orbit-dot-one"></span>' +
        '<span class="orbit-dot orbit-dot-two"></span>' +
        '<span class="orbit-dot orbit-dot-three"></span>' +
        '<span class="dice-badge">' + icon("dice") + "</span>" +
        "</div>" +
        '<p class="empty-kicker">Ce soir, on joue !</p>' +
        '<h2 class="empty-title">Prêt pour le tirage ?</h2>' +
        '<p class="empty-text">Appuie sur <strong>« Tirer ce soir »</strong> pour découvrir un défi ou une devinette.</p>';
      return;
    }

    var cfg = TYPES[entry.type];
    var forChild = entry.childId ? getChild(entry.childId) : null;
    var who = forChild ? forChild.name : (entry.done && entry.childName ? entry.childName : "");
    var kidNameInBanner = entry.childName || (forChild ? forChild.name : "");
    var themeLabel = entry.type === "devinette" && entry.theme && THEMES[entry.theme] ? THEMES[entry.theme].label : "";
    var badgeLabel = cfg.label + (themeLabel ? " · " + themeLabel : "");
    var top =
      '<div class="result-top">' +
      '<span class="type-badge is-' + entry.type + '">' + icon(cfg.icon) + " " + badgeLabel + "</span>" +
      (who ? '<span class="for-kid">' + icon("star") + " Pour " + esc(who) + "</span>" : "") +
      "</div>" +
      '<p class="result-text">' + esc(entry.text) + "</p>";

    var doneBy = kidNameInBanner;
    if (entry.team && !doneBy) doneBy = "l’équipe " + teamName(entry.team);
    else if (entry.team && doneBy) doneBy += " (équipe " + teamName(entry.team) + ")";
    var successBanner =
      '<div class="done-banner">' + icon("check") +
      "<span>" + cfg.doneLabel + " par " + esc(doneBy) + " !</span>" +
      '<span class="done-points">+1 pt</span></div>';

    var kidHint =
      '<div class="no-kid-hint">' + icon("users") +
      "<span>Ajoute un prénom d’enfant pour gagner des étoiles et des points.</span>" +
      '<button class="link-btn" type="button" data-action="open-kids">Ajouter un prénom</button>' +
      "</div>";

    var foot;

    var teamHint = canPlayTeam
      ? "Pour l’équipe " + teamName(state.activeTeam) + (forChild ? " et pour " + esc(forChild.name) : "") + "."
      : "Quand c’est terminé, touche le bouton pour gagner une étoile et 1 point pour le tournoi.";

    if (entry.type === "defi") {
      if (entry.done) {
        foot = successBanner;
      } else if (forChild || canPlayTeam) {
        foot =
          '<button class="done-btn" type="button" data-action="done">' +
          icon("check") + "<span>Défi réussi !</span>" + icon("star", "icon-end") +
          "</button>" +
          '<p class="result-hint">' + teamHint + "</p>";
      } else {
        foot = kidHint;
      }
    } else if (!state.revealed) {
      foot =
        '<button class="reveal-btn" type="button" data-action="reveal">' +
        icon("eye") + "<span>Voir la réponse</span>" +
        "</button>" +
        '<p class="result-hint">Prends ton temps pour réfléchir… puis touche pour vérifier.</p>';
    } else {
      var answerBox =
        '<div class="answer-box">' +
        '<span class="answer-label">La réponse</span>' +
        '<p class="answer-text">' + esc(entry.answer) + "</p>" +
        "</div>";

      if (entry.done) {
        foot = answerBox + successBanner;
      } else if (forChild || canPlayTeam) {
        foot =
          answerBox +
          '<button class="done-btn" type="button" data-action="done">' +
          icon("star", "icon-end") + "<span>J’ai trouvé !</span>" +
          "</button>" +
          (canPlayTeam && !forChild ? '<p class="result-hint">' + teamHint + "</p>" : "");
      } else {
        foot = answerBox + kidHint;
      }
    }

    card.className = "result-card";
    card.innerHTML = top + '<div class="result-foot">' + foot + "</div>";

    if (animate) {
      // Force le navigateur à rejouer la petite animation d’apparition.
      void card.offsetWidth;
      card.classList.add("is-animating");
    }
  }

  function renderHistory() {
    var count = state.history.length;
    els.historyCount.textContent = count
      ? count + " " + plural(count, "tirage", "tirages") + " · 50 max."
      : "50 derniers max.";

    if (!count) {
      els.historyList.innerHTML =
        '<li class="history-empty">' + icon("clock") +
        "<span>Tes tirages de ce soir apparaîtront ici, du plus récent au plus ancien.</span></li>";
      return;
    }

    els.historyList.innerHTML = state.history.map(function (entry) {
      var cfg = TYPES[entry.type];
      var historyTheme = entry.type === "devinette" && entry.theme && THEMES[entry.theme] ? " · " + THEMES[entry.theme].label : "";
      var forWhom = historyTheme + (entry.childName ? " · " + esc(entry.childName) : "");
      var done = entry.done
        ? '<span class="history-done">' + icon("star") + " " + cfg.historyDone + "</span>"
        : "";

      return (
        '<li class="history-item">' +
        '<span class="history-icon is-' + entry.type + '" aria-hidden="true">' + icon(cfg.icon) + "</span>" +
        '<div class="history-body">' +
        '<div class="history-meta"><span class="history-type">' + cfg.label + forWhom + "</span>" + done + "</div>" +
        '<p class="history-text">' + esc(entry.text) + "</p>" +
        '<time class="history-date" datetime="' + safeIso(entry.date) + '">' + esc(formatDate(entry.date)) + "</time>" +
        "</div>" +
        "</li>"
      );
    }).join("");
  }

  function renderKidsDialogList() {
    if (!state.children.length) {
      els.kidsDialogList.innerHTML =
        '<p class="manage-empty">Aucun prénom pour l’instant. Ajoute-en un ci-dessous.</p>';
      return;
    }

    els.kidsDialogList.innerHTML = state.children.map(function (child, index) {
      var stats = getStats(child.id);
      var total = stats.defi.done + stats.devinette.done;
      var initial = Array.from(child.name)[0] || "?";
      var starsText = total + " " + plural(total, "étoile", "étoiles") + " gagnée" + (total > 1 ? "s" : "");

      return (
        '<div class="manage-row">' +
        '<span class="kid-avatar kid-color-' + (index % 6) + '" aria-hidden="true">' + esc(initial) + "</span>" +
        '<div class="manage-info"><strong>' + esc(child.name) + "</strong><span>" + starsText + "</span></div>" +
        '<button class="icon-btn danger" type="button" data-action="remove-kid" data-child-id="' + esc(child.id) + '" aria-label="Retirer ' + esc(child.name) + ' de la liste">' + icon("trash") + "</button>" +
        "</div>"
      );
    }).join("");
  }

  function renderCustomList() {
    var items = state.custom;
    var count = items.length;
    els.customCount.textContent = count ? count + " " + plural(count, "création", "créations") : "";

    if (!count) {
      els.customList.innerHTML =
        '<p class="manage-empty">Ton carnet est encore vide. Invente ton premier défi ou ta première devinette juste au-dessus !</p>';
      return;
    }

    els.customList.innerHTML = items.map(function (item) {
      var cfg = TYPES[item.type];
      var label = item.type === "defi" ? "ce défi" : "cette devinette";
      var customThemeLabel = item.type === "devinette" && item.theme && THEMES[item.theme] ? " · " + THEMES[item.theme].label : "";

      return (
        '<article class="custom-item">' +
        '<div class="custom-item-top">' +
        '<span class="custom-badge is-' + item.type + '">' + icon(cfg.icon) + " " + cfg.label + customThemeLabel + "</span>" +
        '<button class="icon-btn danger" type="button" data-action="remove-custom" data-custom-id="' + esc(item.id) + '" aria-label="Supprimer ' + label + '">' + icon("trash") + "</button>" +
        "</div>" +
        '<p class="custom-text">' + esc(item.text) + "</p>" +
        (item.type === "devinette"
          ? '<p class="custom-answer"><span>Réponse :</span> ' + esc(item.answer) + "</p>"
          : "") +
        "</article>"
      );
    }).join("");
  }

  function renderAgePicker() {
    var options = [
      { key: "tous", label: "Tous les âges", icon: "sparkle" },
      { key: "petit", label: "Petits (6-7 ans)", icon: "star" }
    ];
    els.agePicker.innerHTML = options.map(function (item) {
      var active = item.key === state.ageFilter;
      return (
        '<button class="theme-btn' + (active ? " is-active" : "") + '" type="button" data-action="select-age" data-age="' + item.key + '" aria-pressed="' + active + '">' +
        icon(item.icon, "icon-sm") + "<span>" + esc(item.label) + "</span>" +
        "</button>"
      );
    }).join("");
  }

  var TEAM_LABELS = { parents: "Parents", enfants: "Enfants" };

  function teamName(key) {
    return TEAM_LABELS[key] || "";
  }

  function renderTeam() {
    var on = state.teamMode;
    var html =
      '<button class="team-switch' + (on ? " is-on" : "") + '" type="button" data-action="toggle-team" role="switch" aria-checked="' + on + '">' +
      '<span class="team-switch-track" aria-hidden="true"><span class="team-switch-knob"></span></span>' +
      '<span class="team-switch-text"><strong>Mode équipe</strong><small>' + (on ? "Chaque réussite donne 1 point à l’équipe qui joue." : "Active-le pour jouer parents contre enfants.") + "</small></span>" +
      "</button>";

    if (on) {
      var lead = "";
      if (state.teams.parents > state.teams.enfants) lead = "Les parents mènent !";
      else if (state.teams.enfants > state.teams.parents) lead = "Les enfants mènent !";
      else if (state.teams.parents > 0) lead = "Égalité parfaite !";
      else lead = "À vous de jouer : choisis l’équipe qui joue ce tour.";

      html +=
        '<div class="team-board">' +
        '<div class="team-cards">' +
        ["parents", "enfants"].map(function (key) {
          var active = state.activeTeam === key;
          return (
            '<button class="team-card is-' + key + (active ? " is-active" : "") + '" type="button" data-action="select-team" data-team="' + key + '" aria-pressed="' + active + '">' +
            '<span class="team-card-name">' + teamName(key) + (active ? " · À ce tour" : "") + "</span>" +
            '<span class="team-card-score">' + state.teams[key] + '</span>' +
            '<span class="team-card-unit">' + plural(state.teams[key], "point", "points") + "</span>" +
            "</button>"
          );
        }).join("") +
        "</div>" +
        '<p class="team-lead">' + esc(lead) + "</p>" +
        '<button class="btn-soft team-reset" type="button" data-action="reset-team">' + icon("undo", "icon-sm") + "Nouvelle partie (remettre les scores à zéro)</button>" +
        "</div>";
    }

    els.teamBoard.innerHTML = html;
  }

  function renderThemePicker() {
    var hasCustom = state.custom.some(function (item) { return item.type === "devinette"; });
    if (state.themeFilter === "perso" && !hasCustom) state.themeFilter = "tous";

    var buttons = [{ key: "tous", label: "Tous", icon: "sparkle" }].concat(
      THEME_ORDER.filter(function (key) { return key !== "perso" || hasCustom; }).map(function (key) {
        return { key: key, label: THEMES[key].label, icon: THEMES[key].icon };
      })
    );

    els.themePicker.innerHTML = buttons.map(function (item) {
      var active = item.key === state.themeFilter;
      return (
        '<button class="theme-btn' + (active ? " is-active" : "") + '" type="button" data-action="select-theme" data-theme="' + item.key + '" aria-pressed="' + active + '">' +
        icon(item.icon, "icon-sm") + "<span>" + esc(item.label) + "</span>" +
        "</button>"
      );
    }).join("");

    var activeTheme = state.themeFilter !== "tous" ? THEMES[state.themeFilter] : null;
    if (els.drawBtnHint) {
      els.drawBtnHint.textContent = activeTheme
        ? "Une devinette du thème « " + activeTheme.label + " »"
        : "Un défi ou une devinette, au hasard";
    }
  }

  function formatWeekLabel(monday) {
    var sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6);
    var startDay = monday.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric" });
    var endDay = sunday.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
    if (monday.getMonth() === sunday.getMonth()) {
      endDay = sunday.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric" }) + " " + sunday.toLocaleDateString("fr-FR", { month: "long" });
    } else {
      startDay = monday.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
    }
    return "Semaine du " + startDay + " au " + endDay;
  }

  function renderTournament() {
    var monday = startOfWeek(new Date());
    var today = startOfDay(new Date());
    var nextMonday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 7);
    var daysLeft = Math.round((nextMonday.getTime() - today.getTime()) / 86400000);

    els.tournamentWeek.textContent = formatWeekLabel(monday);
    els.tournamentCountdown.textContent = daysLeft <= 1 ? "Dernier jour !" : "Dans " + daysLeft + " jours";

    if (!state.children.length) {
      els.tournamentChampion.innerHTML = "";
      els.tournamentList.innerHTML =
        '<li class="tournament-empty">' +
        icon("crown") +
        "<span>Ajoute un prénom pour ouvrir le tournoi de la semaine.</span>" +
        '<button class="btn-soft" type="button" data-action="open-kids">' + icon("plus", "icon-sm") + "Ajouter un enfant</button>" +
        "</li>";
      return;
    }

    var rows = state.children.map(function (child, index) {
      var score = getScore(child.id);
      return { child: child, index: index, score: score, total: scoreTotal(score) };
    }).sort(function (a, b) {
      if (b.total !== a.total) return b.total - a.total;
      return a.child.name.localeCompare(b.child.name, "fr", { sensitivity: "base" });
    });

    var max = rows.length ? rows[0].total : 0;
    var champions = rows.filter(function (row) { return max > 0 && row.total === max; }).map(function (row) { return row.child.name; });

    if (champions.length) {
      var many = champions.length > 1;
      els.tournamentChampion.innerHTML =
        '<div class="champion-card">' +
        '<span class="champion-icon" aria-hidden="true">' + icon("crown") + "</span>" +
        '<div class="champion-text">' +
        '<span class="champion-kicker">' + (many ? "Champions de la semaine" : "Champion de la semaine") + "</span>" +
        "<strong>" + esc(joinNames(champions)) + "</strong>" +
        '<span class="champion-points">' + max + " " + plural(max, "point", "points") + (many ? " chacun" : "") + "</span>" +
        "</div>" +
        "</div>";
    } else {
      els.tournamentChampion.innerHTML =
        '<p class="tournament-empty-text">' + icon("sparkle", "icon-sm") + "<span>Aucun point cette semaine. Réussis un défi ou une devinette pour ouvrir le tournoi !</span></p>";
    }

    var previousTotal = null;
    var previousRank = 0;
    els.tournamentList.innerHTML = rows.map(function (row, position) {
      var rank = position + 1;
      if (previousTotal !== null && row.total === previousTotal) rank = previousRank;
      previousTotal = row.total;
      previousRank = rank;
      var isChampion = max > 0 && row.total === max;
      var initial = Array.from(row.child.name)[0] || "?";
      var detail = row.score.defi + " " + plural(row.score.defi, "défi", "défis") + " · " + row.score.devinette + " " + plural(row.score.devinette, "devinette", "devinettes");
      return (
        '<li class="tournament-row' + (isChampion ? " is-champion" : "") + '">' +
        '<span class="tournament-rank" aria-label="' + (rank === 1 ? "1re place" : rank + "e place") + '">' + rank + "</span>" +
        '<span class="kid-avatar kid-color-' + (row.index % 6) + '" aria-hidden="true">' + esc(initial) + "</span>" +
        '<span class="tournament-info">' +
        '<span class="tournament-name">' + esc(row.child.name) + (isChampion ? '<span class="champion-tag">' + icon("crown", "icon-sm") + "Champion</span>" : "") + "</span>" +
        '<span class="tournament-detail">' + detail + "</span>" +
        "</span>" +
        '<span class="tournament-points"><strong>' + row.total + "</strong><small>" + plural(row.total, "pt", "pts") + "</small></span>" +
        "</li>"
      );
    }).join("");
  }

  function renderAll(options) {
    var weekRolled = ensureWeek();
    if (state.themeFilter === "perso" && !state.custom.some(function (item) { return item.type === "devinette"; })) {
      state.themeFilter = "tous";
    }
    renderKidsRow();
    renderResult(options);
    renderStars();
    renderTournament();
    renderHistory();
    renderModes();
    renderThemePicker();
    renderAgePicker();
    renderTeam();
    if (els.kidsDialog.open) renderKidsDialogList();
    if (els.carnetDialog.open) renderCustomList();
    if (weekRolled) saveState();
  }

  /* ------------------------------ Les actions ------------------------------ */

  function draw(mode) {
    if (mode !== "defi" && mode !== "devinette" && mode !== "surprise") mode = "surprise";
    ensureWeek();

    var themeFilter = state.themeFilter;
    var themed = themeFilter !== "tous" && mode !== "defi";

    var type = mode === "defi"
      ? "defi"
      : (mode === "devinette" || themed)
        ? "devinette"
        : (Math.random() < 0.5 ? "defi" : "devinette");

    var ageFilter = state.ageFilter;

    // Le thème et l’âge choisis filtrent les devinettes ; un défi reste un défi.
    var pool = BUILTIN[type].filter(function (item) {
      if (type !== "devinette") return true;
      if (themeFilter !== "tous" && item.theme !== themeFilter) return false;
      if (ageFilter === "petit" && item.age !== "petit") return false;
      return true;
    }).concat(state.custom.filter(function (item) {
      if (item.type !== type) return false;
      if (type !== "devinette") return true;
      if (ageFilter === "petit") return false;
      if (themeFilter === "tous") return true;
      return (item.theme || "perso") === themeFilter;
    }));

    if (!pool.length) {
      state.themeFilter = "tous";
      state.ageFilter = "tous";
      saveState();
      renderAll();
      showToast("<span>Aucune devinette avec ces filtres. Reviens à tous les thèmes et tous les âges.</span>");
      return;
    }

    var seenIds = new Set(
      state.history
        .filter(function (entry) { return entry.type === type; })
        .map(function (entry) { return entry.itemId; })
    );

    // On évite tous les textes déjà tirés dans l’historique (50 tirages).
    var choices = pool.filter(function (item) { return !seenIds.has(item.id); });

    if (!choices.length) {
      // Si tout a déjà été vu, on évite au moins de retomber sur le dernier.
      var lastOfType = state.history.find(function (entry) { return entry.type === type; });
      choices = pool.filter(function (item) { return !lastOfType || item.id !== lastOfType.itemId; });
      if (!choices.length) choices = pool;
    }

    var item = choices[Math.floor(Math.random() * choices.length)];
    var child = getActiveChild();

    var entry = {
      uid: uid("tirage"),
      itemId: item.id,
      type: type,
      text: item.text,
      answer: type === "devinette" ? item.answer : "",
      theme: type === "devinette" ? (item.theme || "perso") : "",
      childId: child ? child.id : null,
      childName: child ? child.name : null,
      date: Date.now(),
      done: false
    };

    state.history.unshift(entry);
    state.history = state.history.slice(0, HISTORY_LIMIT);
    state.currentId = entry.uid;
    state.revealed = false;
    state.lastMode = themed ? "devinette" : mode;

    if (child) getStats(child.id)[type].drawn += 1;

    saveState();
    renderAll({ animate: true });

    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.requestAnimationFrame(function () {
      els.resultCard.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
    });
  }

  function revealAnswer() {
    var entry = getCurrentEntry();
    if (!entry || entry.type !== "devinette" || state.revealed) return;
    state.revealed = true;
    saveState();
    renderResult();
  }

  function markDone() {
    var entry = getCurrentEntry();
    if (!entry || entry.done) return;

    var child = entry.childId ? getChild(entry.childId) : null;
    if (!child && !state.teamMode) return;

    entry.done = true;
    if (state.teamMode) {
      entry.team = state.activeTeam;
      state.teams[state.activeTeam] += 1;
    }
    if (child) {
      entry.childName = child.name;
      getStats(child.id)[entry.type].done += 1;
      addTournamentPoint(child.id, entry.type);
    }

    saveState();
    renderAll();
    var who = state.teamMode ? "l’équipe " + teamName(entry.team) : (child ? child.name : "");
    showToast(icon("star") + "<span>Bravo " + esc(who) + " ! " + (child ? "Une étoile et 1 point de plus." : "1 point de plus pour l’équipe.") + "</span>");
  }

  function selectAge(age) {
    if (age !== "tous" && age !== "petit") return;
    if (state.ageFilter === age) return;
    state.ageFilter = age;
    saveState();
    renderAll();
  }

  function toggleTeam() {
    state.teamMode = !state.teamMode;
    saveState();
    renderAll();
    showToast("<span>" + (state.teamMode ? "Mode équipe activé : parents contre enfants !" : "Mode équipe désactivé.") + "</span>");
  }

  function selectTeam(team) {
    if (team !== "parents" && team !== "enfants") return;
    if (state.activeTeam === team) return;
    state.activeTeam = team;
    saveState();
    renderAll();
  }

  function resetTeam() {
    state.teams = { parents: 0, enfants: 0 };
    saveState();
    renderAll();
    showToast("<span>Nouvelle partie : les scores repartent à zéro.</span>");
  }

  function selectTheme(theme) {
    if (theme !== "tous" && !THEMES[theme]) return;
    if (state.themeFilter === theme) return;
    state.themeFilter = theme;
    saveState();
    renderAll();
  }

  function selectChild(childId) {
    if (!getChild(childId) || state.activeChildId === childId) return;
    state.activeChildId = childId;
    saveState();
    renderAll();
  }

  function addChild(rawName) {
    var name = normalizeName(rawName);

    if (!name) {
      showFormError(els.kidError, "Écris un prénom pour l’ajouter.", els.kidName);
      return;
    }

    var duplicate = state.children.some(function (child) {
      return child.name.localeCompare(name, "fr", { sensitivity: "base" }) === 0;
    });

    if (duplicate) {
      showFormError(els.kidError, name + " est déjà dans la liste.", els.kidName);
      return;
    }

    var wasEmpty = state.children.length === 0;
    var child = { id: uid("enfant"), name: name };
    state.children.push(child);
    state.stats[child.id] = emptyStats();

    if (!getActiveChild()) state.activeChildId = child.id;

    // Si un tirage vient d’être fait sans prénom, on l’attribue au premier enfant ajouté.
    if (wasEmpty) {
      var entry = getCurrentEntry();
      if (entry && !entry.childId) {
        entry.childId = child.id;
        entry.childName = child.name;
        state.stats[child.id][entry.type].drawn += 1;
      }
    }

    clearFormError(els.kidError);
    els.kidName.value = "";
    saveState();
    renderAll();
    showToast(icon("star") + "<span>" + esc(name) + " rejoint la soirée !</span>");
  }

  function removeKid(childId) {
    var child = getChild(childId);
    if (!child) return;

    var stats = getStats(childId);
    var total = stats.defi.done + stats.devinette.done;
    var drawn = stats.defi.drawn + stats.devinette.drawn;
    var question = (total > 0 || drawn > 0)
      ? "Retirer " + child.name + " de la liste ? Ses étoiles, ses points et son compteur seront perdus."
      : "Retirer " + child.name + " de la liste ?";

    if (!window.confirm(question)) return;

    state.children = state.children.filter(function (item) { return item.id !== childId; });
    delete state.stats[childId];
    delete state.tournament.scores[childId];

    if (state.activeChildId === childId) {
      state.activeChildId = state.children.length ? state.children[0].id : null;
    }

    saveState();
    renderAll();
    showToast("<span>" + esc(child.name) + " n’est plus dans la liste.</span>");
  }

  function getCustomType() {
    for (var i = 0; i < els.customTypeInputs.length; i += 1) {
      if (els.customTypeInputs[i].checked) return els.customTypeInputs[i].value;
    }
    return "defi";
  }

  function updateCustomForm(type) {
    var isDefi = type !== "devinette";
    els.customTextLabel.textContent = isDefi ? "Ton défi" : "Ta devinette";
    els.customText.placeholder = isDefi
      ? "Ex. : Imite un dinosaure qui découvre la neige."
      : "Ex. : Je suis rond et je brille dans le ciel. Qui suis-je ?";
    els.answerField.hidden = isDefi;
    els.customThemeField.hidden = isDefi;
    els.customAnswer.required = !isDefi;
    if (isDefi) {
      els.customAnswer.value = "";
      els.customTheme.value = "perso";
    }
  }

  function fillThemeSelect() {
    if (!els.customTheme) return;
    els.customTheme.innerHTML = THEME_ORDER.map(function (key) {
      return '<option value="' + key + '">' + esc(THEMES[key].label) + "</option>";
    }).join("");
    els.customTheme.value = "perso";
  }

  function addCustom() {
    var type = getCustomType();
    var text = normalizeCustomText(els.customText.value);
    var answer = type === "devinette" ? normalizeCustomText(els.customAnswer.value).replace(/\n+/g, " ") : "";

    clearFormError(els.customError);

    if (!text) {
      showFormError(els.customError, type === "devinette" ? "Écris ta devinette." : "Écris ton défi.", els.customText);
      return;
    }

    if (text.length > MAX_TEXT) {
      showFormError(els.customError, "Le texte est un peu trop long (" + MAX_TEXT + " caractères maximum).", els.customText);
      return;
    }

    if (type === "devinette" && !answer) {
      showFormError(els.customError, "Écris la réponse de ta devinette.", els.customAnswer);
      return;
    }

    if (answer.length > MAX_ANSWER) {
      showFormError(els.customError, "La réponse est un peu trop longue (" + MAX_ANSWER + " caractères maximum).", els.customAnswer);
      return;
    }

    var compare = function (value) {
      return String(value).toLocaleLowerCase("fr-FR").replace(/\s+/g, " ").trim();
    };

    var sameText = BUILTIN[type].concat(state.custom.filter(function (item) { return item.type === type; })).some(function (item) {
      return compare(item.text) === compare(text);
    });

    if (sameText) {
      showFormError(
        els.customError,
        type === "devinette" ? "Cette devinette est déjà dans la liste." : "Ce défi est déjà dans la liste.",
        els.customText
      );
      return;
    }

    var customTheme = "";
    if (type === "devinette") {
      customTheme = els.customTheme.value;
      if (customTheme === "tous" || !THEMES[customTheme]) customTheme = "perso";
    }

    state.custom.unshift({
      id: uid("perso"),
      type: type,
      text: text,
      answer: answer,
      theme: customTheme
    });

    saveState();
    renderAll();

    els.customText.value = "";
    els.customAnswer.value = "";
    els.customTheme.value = "perso";
    clearFormError(els.customError);

    showToast(
      icon("check") +
      "<span>" + (type === "devinette" ? "Ta devinette est ajoutée au carnet." : "Ton défi est ajouté au carnet.") + "</span>"
    );

    els.customText.focus({ preventScroll: true });
  }

  function removeCustom(customId) {
    var item = null;
    for (var i = 0; i < state.custom.length; i += 1) {
      if (state.custom[i].id === customId) {
        item = state.custom[i];
        break;
      }
    }
    if (!item) return;

    var question = item.type === "devinette"
      ? "Supprimer cette devinette de ton carnet ?"
      : "Supprimer ce défi de ton carnet ?";

    if (!window.confirm(question)) return;

    state.custom = state.custom.filter(function (creation) { return creation.id !== customId; });
    saveState();
    renderAll();
    showToast(
      "<span>" + (item.type === "devinette" ? "La devinette est supprimée du carnet." : "Le défi est supprimé du carnet.") + "</span>"
    );
  }

  /* ------------------------------ Les fenêtres ----------------------------- */

  function syncBodyLock() {
    document.body.classList.toggle("no-scroll", els.kidsDialog.open || els.carnetDialog.open);
  }

  function openSheet(dialog) {
    if (typeof dialog.showModal === "function") {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
    syncBodyLock();
  }

  function closeSheet(dialog) {
    if (typeof dialog.close === "function") {
      if (dialog.open) dialog.close();
    } else {
      dialog.removeAttribute("open");
    }
    syncBodyLock();
  }

  function openKidsDialog() {
    clearFormError(els.kidError);
    els.kidName.value = "";
    renderKidsDialogList();
    openSheet(els.kidsDialog);
  }

  function openCarnetDialog() {
    clearFormError(els.customError);
    updateCustomForm(getCustomType());
    renderCustomList();
    openSheet(els.carnetDialog);
  }

  /* ------------------------------ Les clics -------------------------------- */

  document.addEventListener("click", function (event) {
    var target = event.target.closest("[data-action]");
    if (!target) return;

    var action = target.dataset.action;

    if (action === "draw") {
      draw(target.dataset.mode);
    } else if (action === "reveal") {
      revealAnswer();
    } else if (action === "done") {
      markDone();
    } else if (action === "select-age") {
      selectAge(target.dataset.age);
    } else if (action === "toggle-team") {
      toggleTeam();
    } else if (action === "select-team") {
      selectTeam(target.dataset.team);
    } else if (action === "reset-team") {
      resetTeam();
    } else if (action === "open-view") {
      showView(target.dataset.view);
    } else if (action === "back-home") {
      showView("home");
    } else if (action === "select-kid") {
      selectChild(target.dataset.childId);
    } else if (action === "select-theme") {
      selectTheme(target.dataset.theme);
    } else if (action === "open-kids") {
      openKidsDialog();
    } else if (action === "open-carnet") {
      openCarnetDialog();
    } else if (action === "remove-kid") {
      removeKid(target.dataset.childId);
    } else if (action === "remove-custom") {
      removeCustom(target.dataset.customId);
    } else if (action === "close-dialog") {
      var dialog = document.getElementById(target.dataset.dialog);
      if (dialog) closeSheet(dialog);
    }
  });

  [els.kidsDialog, els.carnetDialog].forEach(function (dialog) {
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) closeSheet(dialog);
    });
    dialog.addEventListener("close", syncBodyLock);
  });

  els.resultCard.addEventListener("animationend", function () {
    els.resultCard.classList.remove("is-animating");
  });

  // Formulaire « enfant ».
  els.kidForm.addEventListener("submit", function (event) {
    event.preventDefault();
    addChild(els.kidName.value);
  });

  els.kidName.addEventListener("input", function () {
    clearFormError(els.kidError);
  });

  // Formulaire « mon carnet ».
  els.customForm.addEventListener("submit", function (event) {
    event.preventDefault();
    addCustom();
  });

  els.customTypeInputs.forEach(function (input) {
    input.addEventListener("change", function () {
      if (!input.checked) return;
      updateCustomForm(input.value);
      clearFormError(els.customError);
    });
  });

  els.customText.addEventListener("input", function () {
    clearFormError(els.customError);
  });

  els.customAnswer.addEventListener("input", function () {
    clearFormError(els.customError);
  });

  /* ------------------------------ Au démarrage ----------------------------- */

  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) renderAll();
  });

  fillThemeSelect();
  updateCustomForm(getCustomType());
  renderAll();
  syncBodyLock();
})();
