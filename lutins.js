/* --------------------------------------------------------------------------
   Bêtises des lutins
   Les idées, les tirages (matin / soir / demain), les bêtises déjà faites,
   le filtre par âge, le mode « Je suis coincé » et le carnet de bêtises.
   Les données restent dans les mêmes clés localStorage que l'ancienne appli.
   -------------------------------------------------------------------------- */

(function () {
  "use strict";

  var DATA = window.LUTINS_DATA || { BASE: [], AGES: [], MATERIEL: [] };

  // Les clés d'origine : rien n'est perdu en ouvrant la nouvelle appli.
  var CLE_HISTO = "lutins_histo_v1";
  var CLE_PERSO = "lutins_perso_v1";
  var CLE_CAT = "lutins_cat_v1";
  var CLE_AGE = "lutins_age_v1";
  var CLE_UTILISEES = "lutins_utilisees_v1";
  var CLE_SOIR = "lutins_soir_v1";
  var CLE_DEMAIN = "lutins_demain_v1";
  // Nouvelles clés pour la bêtise du matin et le moment choisi.
  var CLE_MATIN = "lutins_matin_v1";
  var CLE_MOMENT = "lutins_moment_v1";

  var HISTO_LIMIT = 200;

  var CATS = [
    { key: "toutes", label: "Toutes", icon: "sparkle" },
    { key: "rigolote", label: "Rigolote", icon: "star" },
    { key: "petite", label: "Petite", icon: "leaf" },
    { key: "grosse", label: "Grosse", icon: "bolt" }
  ];
  var AGES = [
    { key: "tous", label: "Tous les âges" },
    { key: "petits", label: "Petits (3-5 ans)" },
    { key: "moyens", label: "Moyens (6-8 ans)" },
    { key: "grands", label: "Grands (9 ans et +)" }
  ];
  var LIB_CAT = { rigolote: "Rigolote", petite: "Petite", grosse: "Grosse", libre: "Ma bêtise" };
  var LIB_AGE = { petits: "Petits", moyens: "Moyens", grands: "Grands", tous: "Tous âges" };
  var POINTS = { rigolote: "✨", petite: "🌿", grosse: "💥", libre: "⭐" };

  /* ------------------------------ Outils ---------------------------------- */

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function icon(name, extra) {
    return '<svg class="icon ' + (extra || "") + '" aria-hidden="true"><use href="#i-' + name + '"></use></svg>';
  }

  function catValide(cat) {
    return cat === "rigolote" || cat === "petite" || cat === "grosse" ? cat : null;
  }

  function ageValide(age) {
    return age === "petits" || age === "moyens" || age === "grands" || age === "tous" ? age : null;
  }

  function labelCat(cat) {
    return LIB_CAT[cat] || LIB_CAT.petite;
  }

  function labelAge(age) {
    return LIB_AGE[age] || LIB_AGE.tous;
  }

  function classeCat(cat) {
    return cat === "rigolote" || cat === "petite" || cat === "grosse" || cat === "libre" ? cat : "libre";
  }

  function cleTexte(texte) {
    return String(texte || "").trim().toLowerCase();
  }

  function lireJSON(cle, defaut) {
    try {
      var brut = localStorage.getItem(cle);
      if (!brut) return defaut;
      var val = JSON.parse(brut);
      return val == null ? defaut : val;
    } catch (e) {
      return defaut;
    }
  }

  function ecrireJSON(cle, val) {
    try {
      localStorage.setItem(cle, JSON.stringify(val));
      return true;
    } catch (e) {
      return false;
    }
  }

  function dateJour(d) {
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function jourDemain() {
    var d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
  }

  function jourLisible(d) {
    return String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0");
  }

  function dateLisible(iso) {
    try {
      var d = new Date(iso);
      if (isNaN(d.getTime())) return "";
      return jourLisible(d) + " à " + String(d.getHours()).padStart(2, "0") + "h" + String(d.getMinutes()).padStart(2, "0");
    } catch (e) {
      return "";
    }
  }

  function melanger(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i];
      arr[i] = arr[j];
      arr[j] = t;
    }
    return arr;
  }

  /* ------------------------------ Données --------------------------------- */

  var persos = lireJSON(CLE_PERSO, []);
  if (!Array.isArray(persos)) persos = [];
  persos = persos.filter(function (p) {
    return p && typeof p.texte === "string" && p.texte.trim();
  }).map(function (p) {
    return { texte: p.texte, cat: catValide(p.cat) || "petite", age: ageValide(p.age) || "tous" };
  });

  var histo = lireJSON(CLE_HISTO, []);
  if (!Array.isArray(histo)) histo = [];
  histo = histo.filter(function (h) {
    return h && typeof h.texte === "string";
  }).map(function (h) {
    return {
      texte: h.texte,
      cat: catValide(h.cat) || "petite",
      age: ageValide(h.age) || "tous",
      date: h.date || new Date().toISOString(),
      fait: h.fait === true,
      soir: h.soir === true,
      matin: h.matin === true
    };
  });

  var utilisees = lireJSON(CLE_UTILISEES, []);
  if (!Array.isArray(utilisees)) utilisees = [];
  utilisees = utilisees.filter(function (u) { return u && typeof u.texte === "string"; });

  var categorie = localStorage.getItem(CLE_CAT) || "toutes";
  if (["toutes", "rigolote", "petite", "grosse"].indexOf(categorie) === -1) categorie = "toutes";

  var ageCourant = localStorage.getItem(CLE_AGE) || "tous";
  if (["tous", "petits", "moyens", "grands"].indexOf(ageCourant) === -1) ageCourant = "tous";

  var momentCourant = localStorage.getItem(CLE_MOMENT) || "";
  if (momentCourant !== "matin" && momentCourant !== "soir") {
    momentCourant = new Date().getHours() < 14 ? "matin" : "soir";
  }

  function toutesLesBetises() {
    var liste = DATA.BASE.map(function (b, i) {
      return {
        texte: b[0],
        cat: b[1],
        age: DATA.AGES[i] || "moyens",
        mat: DATA.MATERIEL[i] || "",
        perso: false
      };
    });
    persos.forEach(function (p) {
      liste.push({ texte: p.texte, cat: catValide(p.cat) || "petite", age: ageValide(p.age) || "tous", mat: "", perso: true });
    });
    return liste;
  }

  function trouver(texte) {
    var cle = cleTexte(texte);
    var liste = toutesLesBetises();
    for (var i = 0; i < liste.length; i++) {
      if (cleTexte(liste[i].texte) === cle) return liste[i];
    }
    return null;
  }

  function estFaite(texte) {
    var cle = cleTexte(texte);
    for (var i = 0; i < histo.length; i++) {
      if (histo[i].fait && cleTexte(histo[i].texte) === cle) return true;
    }
    return false;
  }

  function estUtilisee(texte) {
    var cle = cleTexte(texte);
    for (var i = 0; i < utilisees.length; i++) {
      if (cleTexte(utilisees[i].texte) === cle) return true;
    }
    return false;
  }

  function filtrer(cat, age) {
    if (age === undefined) age = ageCourant;
    return toutesLesBetises().filter(function (b) {
      if (cat !== "toutes" && b.cat !== cat) return false;
      if (age !== "tous" && b.age !== age && b.age !== "tous") return false;
      return true;
    });
  }

  function nombreRestantes(cat, age) {
    return filtrer(cat, age).filter(function (b) {
      return !estUtilisee(b.texte) && !estFaite(b.texte);
    }).length;
  }

  // Oublie les tirages du filtre (catégorie + âge) pour repartir à zéro.
  function oublierUtilisees(pool) {
    var dansPool = {};
    pool.forEach(function (b) { dansPool[cleTexte(b.texte)] = true; });
    var avant = utilisees.length;
    utilisees = utilisees.filter(function (u) { return !dansPool[cleTexte(u.texte)]; });
    if (utilisees.length !== avant) {
      ecrireJSON(CLE_UTILISEES, utilisees);
      return true;
    }
    return false;
  }

  // Efface les marques « faite » des bêtises du filtre.
  function oublierFaites(pool) {
    var dansPool = {};
    pool.forEach(function (b) { dansPool[cleTexte(b.texte)] = true; });
    var change = false;
    for (var i = 0; i < histo.length; i++) {
      if (histo[i].fait && dansPool[cleTexte(histo[i].texte)]) {
        histo[i].fait = false;
        change = true;
      }
    }
    if (change) ecrireJSON(CLE_HISTO, histo);
    return change;
  }

  // Choisit une bêtise ni déjà tirée, ni déjà faite, dans le filtre choisi.
  function choisirBetise(cat, age) {
    if (age === undefined) age = ageCourant;
    var base = filtrer(cat, age);
    if (base.length === 0) return null;
    var message = "";
    var dispo = base.filter(function (b) { return !estUtilisee(b.texte) && !estFaite(b.texte); });

    if (dispo.length === 0) {
      if (oublierUtilisees(base)) message = "Toutes les bêtises ont été tirées ! On recommence 🔄";
      dispo = base.filter(function (b) { return !estFaite(b.texte); });
      if (dispo.length === 0) {
        oublierFaites(base);
        dispo = base.slice();
        message = "Toutes les bêtises étaient faites ! On repart à zéro 🔄";
      }
    }

    var b = dispo[Math.floor(Math.random() * dispo.length)];
    utilisees.push({ texte: b.texte, cat: b.cat });
    if (utilisees.length > 600) utilisees = utilisees.slice(utilisees.length - 600);
    ecrireJSON(CLE_UTILISEES, utilisees);
    return { betise: b, message: message };
  }

  function enregistrerTirage(b, moment) {
    var cle = cleTexte(b.texte);
    // Une seule ligne par bêtise du jour : on garde la plus récente.
    histo.push({
      texte: b.texte,
      cat: b.cat,
      age: b.age,
      date: new Date().toISOString(),
      fait: false,
      soir: moment === "soir",
      matin: moment === "matin"
    });
    if (histo.length > HISTO_LIMIT) histo = histo.slice(histo.length - HISTO_LIMIT);
    ecrireJSON(CLE_HISTO, histo);
    return cle;
  }

  function betiseDuMoment(moment) {
    var cleStock = moment === "matin" ? CLE_MATIN : CLE_SOIR;
    var today = dateJour(new Date());
    var stock = lireJSON(cleStock, null);
    if (stock && stock.date === today && typeof stock.texte === "string") {
      var b = trouver(stock.texte);
      if (b) return { betise: b, nouveau: false, message: "" };
    }
    var demain = lireJSON(CLE_DEMAIN, null);
    if (demain && demain.date === today && typeof demain.texte === "string") {
      var bd = trouver(demain.texte);
      if (bd) {
        ecrireJSON(cleStock, { date: today, texte: bd.texte, cat: bd.cat, age: bd.age });
        try { localStorage.removeItem(CLE_DEMAIN); } catch (e) {}
        return { betise: bd, nouveau: true, message: "La bêtise de demain est arrivée !" };
      }
    }
    var r = choisirBetise(categorie, ageCourant);
    if (!r) return null;
    ecrireJSON(cleStock, { date: today, texte: r.betise.texte, cat: r.betise.cat, age: r.betise.age });
    return { betise: r.betise, nouveau: true, message: r.message };
  }

  /* ------------------------------ Éléments -------------------------------- */

  function $(id) { return document.getElementById(id); }

  var els = {
    cats: $("luCats"),
    ages: $("luAges"),
    momentMatin: $("luMatinBtn"),
    momentSoir: $("luSoirBtn"),
    result: $("luResult"),
    tirer: $("luTirer"),
    tirerHint: $("luTirerHint"),
    coinceBtn: $("luCoinceBtn"),
    coince: $("luCoince"),
    coinceTitre: $("luCoinceTitre"),
    coinceList: $("luCoinceList"),
    demain: $("luDemain"),
    faitesCount: $("luFaitesCount"),
    faitesList: $("luFaitesList"),
    resetFaites: $("luResetFaites"),
    form: $("luForm"),
    newTexte: $("luNewTexte"),
    newCat: $("luNewCat"),
    newAge: $("luNewAge"),
    msgAjout: $("luMsgAjout"),
    msgImport: $("luMsgImport"),
    persoCount: $("luPersoCount"),
    persoList: $("luPersoList"),
    fichierImport: $("luFichierImport"),
    histo: $("luHisto"),
    histoCount: $("luHistoCount"),
    viderHisto: $("luViderHisto"),
    toast: $("toast")
  };

  var courant = null;
  var toastTimer = null;
  var derniersCoinces = [];
  var derniersCoincesCle = "";

  function toast(html) {
    if (!els.toast) return;
    els.toast.innerHTML = html;
    els.toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { els.toast.classList.remove("is-visible"); }, 2600);
  }

  /* ------------------------------ Rendus ---------------------------------- */

  function renderFiltres() {
    els.cats.innerHTML = CATS.map(function (c) {
      var active = c.key === categorie;
      return (
        '<button class="theme-btn' + (active ? " is-active" : "") + '" type="button" data-action="lu-cat" data-cat="' + c.key + '" aria-pressed="' + active + '">' +
        icon(c.icon, "icon-sm") + "<span>" + esc(c.label) + "</span></button>"
      );
    }).join("");

    els.ages.innerHTML = AGES.map(function (a) {
      var active = a.key === ageCourant;
      return (
        '<button class="theme-btn' + (active ? " is-active" : "") + '" type="button" data-action="lu-age" data-age="' + a.key + '" aria-pressed="' + active + '">' +
        "<span>" + esc(a.label) + "</span></button>"
      );
    }).join("");
  }

  function renderMomentButtons() {
    els.momentMatin.classList.toggle("is-active", momentCourant === "matin");
    els.momentSoir.classList.toggle("is-active", momentCourant === "soir");
    els.momentMatin.setAttribute("aria-pressed", String(momentCourant === "matin"));
    els.momentSoir.setAttribute("aria-pressed", String(momentCourant === "soir"));
  }

  function renderResult() {
    if (!courant) {
      els.result.innerHTML =
        '<p class="lu-result-vide">Choisis un moment ou tire une bêtise pour commencer.</p>';
      return;
    }
    var b = trouver(courant.texte) || {
      texte: courant.texte,
      cat: courant.cat,
      age: courant.age,
      mat: courant.mat || "",
      perso: true
    };
    var fait = estFaite(b.texte);
    var moment = courant.moment;
    var badge;
    if (moment === "matin") {
      badge = '<span class="lu-badge is-matin">' + icon("sun", "icon-sm") + " Bêtise du matin du " + jourLisible(new Date()) + "</span>";
    } else if (moment === "soir") {
      badge = '<span class="lu-badge is-soir">' + icon("moon", "icon-sm") + " Bêtise du soir du " + jourLisible(new Date()) + "</span>";
    } else {
      badge = '<span class="lu-badge is-hasard">' + icon("dice", "icon-sm") + " Tirée au hasard</span>";
    }
    var etiquette =
      '<span class="lu-etiquette ' + classeCat(b.cat) + '">' + POINTS[b.cat] + " " + labelCat(b.cat) +
      (b.age && b.age !== "tous" ? " · " + labelAge(b.age) : (b.age === "tous" && b.perso ? " · Tous âges" : "")) + "</span>";

    var mat = b.mat
      ? '<p class="lu-materiel"><strong>À préparer :</strong> ' + esc(b.mat) + "</p>"
      : "";

    var faitTag = fait
      ? '<p class="lu-deja-faite">' + icon("check", "icon-sm") + " Déjà faite : elle ne ressort plus au tirage.</p>"
      : "";

    var boutonFait = fait
      ? '<button class="lu-fait-btn is-fait" type="button" data-action="lu-fait">' + icon("check", "icon-sm") + " Faite (annuler)</button>"
      : '<button class="lu-fait-btn" type="button" data-action="lu-fait">' + icon("check", "icon-sm") + " Marquer comme faite</button>";

    els.result.innerHTML =
      '<div class="lu-result-top">' + badge + etiquette + "</div>" +
      '<p class="lu-betise">' + esc(b.texte) + "</p>" +
      mat + faitTag +
      '<div class="lu-result-actions">' +
      boutonFait +
      '<button class="lu-tool-btn" type="button" data-action="lu-copier" aria-label="Copier la bêtise">' + icon("copy", "icon-sm") + " Copier</button>" +
      '<button class="lu-tool-btn" type="button" data-action="lu-partager" aria-label="Partager la bêtise">' + icon("share", "icon-sm") + " Partager</button>" +
      "</div>";
  }

  function renderDemain() {
    var d = lireJSON(CLE_DEMAIN, null);
    var bouton;
    if (!d || typeof d.texte !== "string") {
      els.demain.innerHTML =
        '<p class="lu-result-vide">Aucune bêtise préparée pour demain pour l’instant.</p>' +
        '<button class="btn-primary btn-wide" type="button" data-action="lu-demain">' + icon("moon", "icon-sm") + " Préparer la bêtise de demain</button>";
      return;
    }
    var b = trouver(d.texte) || { texte: d.texte, cat: d.cat || "petite", age: d.age || "tous", mat: "" };
    var aujourdhui = d.date === dateJour(new Date());
    bouton = '<button class="btn-soft btn-wide" type="button" data-action="lu-demain">' + icon("undo", "icon-sm") + " Changer la bêtise de demain</button>";
    els.demain.innerHTML =
      '<div class="lu-result-top">' +
      '<span class="lu-badge is-demain">' + icon("moon", "icon-sm") + " " + (aujourdhui ? "C’est pour aujourd’hui !" : "Pour demain " + esc(String(d.date || "").split("-").reverse().slice(0, 2).join("/"))) + "</span>" +
      '<span class="lu-etiquette ' + classeCat(b.cat) + '">' + POINTS[b.cat] + " " + labelCat(b.cat) + (b.age && b.age !== "tous" ? " · " + labelAge(b.age) : "") + "</span>" +
      "</div>" +
      '<p class="lu-demain-texte">' + esc(b.texte) + "</p>" +
      (b.mat ? '<p class="lu-materiel"><strong>À préparer :</strong> ' + esc(b.mat) + "</p>" : "") +
      bouton;
  }

  function listeFaites() {
    var vus = {};
    var liste = [];
    for (var i = histo.length - 1; i >= 0; i--) {
      var h = histo[i];
      if (!h.fait) continue;
      var cle = cleTexte(h.texte);
      if (vus[cle]) continue;
      vus[cle] = true;
      liste.push(trouver(h.texte) || { texte: h.texte, cat: h.cat, age: h.age, mat: "", perso: true });
    }
    return liste;
  }

  function renderFaites() {
    var liste = listeFaites();
    els.faitesCount.textContent = liste.length ? liste.length + (liste.length > 1 ? " bêtises" : " bêtise") : "Aucune";
    els.resetFaites.classList.toggle("is-muted", liste.length === 0);
    if (!liste.length) {
      els.faitesList.innerHTML =
        '<p class="lu-aide">Aucune bêtise marquée « faite » pour l’instant. Quand une bêtise est faite, touche « Marquer comme faite » pour ne plus la revoir.</p>';
      return;
    }
    els.faitesList.innerHTML = liste.map(function (b, index) {
      return (
        '<div class="lu-faites-row">' +
        '<div class="lu-faites-body">' +
        '<span class="lu-etiquette ' + classeCat(b.cat) + '">' + POINTS[b.cat] + " " + labelCat(b.cat) + (b.age && b.age !== "tous" ? " · " + labelAge(b.age) : "") + "</span>" +
        '<p class="lu-faites-texte">' + esc(b.texte) + "</p>" +
        "</div>" +
        '<button class="lu-annuler-btn" type="button" data-action="lu-annuler-fait" data-index="' + index + '" aria-label="Réafficher cette bêtise">' + icon("undo", "icon-sm") + " Annuler</button>" +
        "</div>"
      );
    }).join("");
  }

  function renderPerso() {
    els.persoCount.textContent = persos.length ? persos.length + (persos.length > 1 ? " ajoutées" : " ajoutée") : "";
    if (!persos.length) {
      els.persoList.innerHTML = '<p class="lu-aide">Aucune bêtise ajoutée pour l’instant.</p>';
      return;
    }
    els.persoList.innerHTML = persos.map(function (p, index) {
      return (
        '<div class="lu-perso-row">' +
        '<div class="lu-faites-body">' +
        '<span class="lu-etiquette ' + classeCat(p.cat) + '">' + POINTS[p.cat] + " " + labelCat(p.cat) + " · " + labelAge(p.age) + "</span>" +
        '<p class="lu-faites-texte">' + esc(p.texte) + "</p>" +
        "</div>" +
        '<button class="icon-btn danger" type="button" data-action="lu-supprimer-perso" data-index="' + index + '" aria-label="Supprimer cette bêtise">' + icon("trash") + "</button>" +
        "</div>"
      );
    }).join("");
  }

  function renderHisto() {
    els.histoCount.textContent = histo.length ? histo.length + (histo.length > 1 ? " bêtises" : " bêtise") : "";
    if (!histo.length) {
      els.histo.innerHTML = '<li class="lu-histo-vide">' + icon("clock") + "<span>Aucune bêtise tirée pour l’instant. La première arrive bientôt…</span></li>";
      els.viderHisto.hidden = true;
      return;
    }
    els.viderHisto.hidden = false;

    var debut = Math.max(0, histo.length - 40);
    var lignes = [];
    for (var i = histo.length - 1; i >= debut; i--) {
      var h = histo[i];
      var fait = h.fait;
      lignes.push(
        '<li class="lu-histo-item' + (fait ? " is-faite" : "") + '">' +
        '<span class="lu-point ' + classeCat(h.cat) + '" aria-hidden="true"></span>' +
        '<div class="lu-histo-body">' +
        '<div class="lu-histo-meta">' +
        '<span class="lu-histo-date">' + esc(dateLisible(h.date)) + "</span>" +
        (h.matin ? '<span class="lu-histo-tag is-matin">' + icon("sun", "icon-sm") + " Matin</span>" : "") +
        (h.soir ? '<span class="lu-histo-tag is-soir">' + icon("moon", "icon-sm") + " Soir</span>" : "") +
        (fait ? '<span class="lu-histo-tag is-faite">' + icon("check", "icon-sm") + " Faite</span>" : "") +
        "</div>" +
        '<p class="lu-histo-texte">' + esc(h.texte) + "</p>" +
        "</div>" +
        '<button class="lu-histo-btn" type="button" data-action="lu-hist-fait" data-index="' + i + '">' + (fait ? "Annuler" : "Faite") + "</button>" +
        "</li>"
      );
    }
    els.histo.innerHTML = lignes.join("");
  }

  function renderAll() {
    renderFiltres();
    renderMomentButtons();
    renderResult();
    renderDemain();
    renderFaites();
    renderPerso();
    renderHisto();
    els.tirerHint.textContent = nombreRestantes(categorie, ageCourant) + " restante" + (nombreRestantes(categorie, ageCourant) > 1 ? "s" : "") + " dans ce filtre";
  }

  /* ------------------------------ Actions --------------------------------- */

  function montrerMoment(moment) {
    momentCourant = moment === "matin" ? "matin" : "soir";
    try { localStorage.setItem(CLE_MOMENT, momentCourant); } catch (e) {}
    var r = betiseDuMoment(momentCourant);
    if (!r) {
      courant = null;
      renderAll();
      return;
    }
    courant = { texte: r.betise.texte, cat: r.betise.cat, age: r.betise.age, mat: r.betise.mat, moment: momentCourant };
    if (r.nouveau) {
      enregistrerTirage(r.betise, momentCourant);
      if (r.message) toast(r.message);
      else toast(icon(momentCourant === "matin" ? "sun" : "moon") + "<span>" + (momentCourant === "matin" ? "La bêtise du matin est arrivée !" : "La bêtise du soir est arrivée !") + "</span>");
    }
    renderAll();
  }

  function tirer() {
    var r = choisirBetise(categorie, ageCourant);
    if (!r) {
      toast("Aucune bêtise dans ce filtre.");
      return;
    }
    courant = { texte: r.betise.texte, cat: r.betise.cat, age: r.betise.age, mat: r.betise.mat, moment: null };
    enregistrerTirage(r.betise, null);
    renderAll();
    toast(r.message || "Une nouvelle bêtise est prête ✨");
    setTimeout(function () {
      var el = document.getElementById("luResult");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 40);
  }

  function basculerFait(texte) {
    var cle = cleTexte(texte);
    var maintenant = !estFaite(texte);
    var trouve = false;
    for (var i = 0; i < histo.length; i++) {
      if (cleTexte(histo[i].texte) === cle) {
        histo[i].fait = maintenant;
        trouve = true;
      }
    }
    if (!trouve) {
      var b = trouver(texte);
      if (b) {
        histo.push({ texte: b.texte, cat: b.cat, age: b.age, date: new Date().toISOString(), fait: maintenant, soir: false, matin: false });
      }
    }
    ecrireJSON(CLE_HISTO, histo);
    renderAll();
    toast(maintenant ? icon("check") + "<span>Bêtise marquée comme faite. Elle ne ressortira plus.</span>" : icon("undo") + "<span>Bêtise remise dans le tirage.</span>");
  }

  function reafficherToutes() {
    var change = false;
    for (var i = 0; i < histo.length; i++) {
      if (histo[i].fait) {
        histo[i].fait = false;
        change = true;
      }
    }
    var avant = utilisees.length;
    utilisees = [];
    ecrireJSON(CLE_HISTO, histo);
    ecrireJSON(CLE_UTILISEES, utilisees);
    renderAll();
    if (change || avant > 0) toast(icon("undo") + "<span>Toutes les bêtises sont de nouveau disponibles !</span>");
    else toast("Tout est déjà disponible ✨");
  }

  function annulerFait(index) {
    var liste = listeFaites();
    var b = liste[index];
    if (!b) return;
    basculerFait(b.texte);
  }

  function preparerDemain() {
    var r = choisirBetise(categorie, ageCourant);
    if (!r) {
      toast("Aucune bêtise dans ce filtre.");
      return;
    }
    ecrireJSON(CLE_DEMAIN, { date: dateJour(jourDemain()), texte: r.betise.texte, cat: r.betise.cat, age: r.betise.age });
    renderAll();
    toast(r.message || icon("moon") + "<span>La bêtise de demain est prête 📅</span>");
  }

  function choisirDix() {
    var base = filtrer(categorie, ageCourant);
    if (base.length === 0) return null;
    var message = "";
    var dispo = base.filter(function (b) { return !estUtilisee(b.texte) && !estFaite(b.texte); });

    if (dispo.length < 10) {
      if (oublierUtilisees(base)) message = "Toutes les bêtises ont été tirées ! On recommence 🔄";
      dispo = base.filter(function (b) { return !estFaite(b.texte); });
      if (dispo.length < 10) {
        if (oublierFaites(base)) message = "Toutes les bêtises étaient faites ! On repart à zéro 🔄";
        else message = "";
        dispo = base.slice();
      }
    }

    var n = Math.min(10, dispo.length);
    var choix = [];
    for (var essai = 0; essai < 6; essai++) {
      var copie = dispo.slice();
      melanger(copie);
      choix = copie.slice(0, n);
      var cle = choix.map(function (b) { return cleTexte(b.texte); }).sort().join("|");
      if (cle !== derniersCoincesCle || dispo.length <= n) break;
      derniersCoincesCle = cle;
    }
    derniersCoinces = choix;
    return { betises: choix, message: message };
  }

  function afficherCoince() {
    var r = choisirDix();
    if (!r || r.betises.length === 0) {
      toast("Aucune bêtise dans ce filtre. Change de catégorie ou d’âge.");
      return;
    }
    els.coince.hidden = false;
    els.coinceBtn.setAttribute("aria-expanded", "true");
    els.coinceTitre.textContent = r.betises.length + (r.betises.length > 1 ? " idées" : " idée") + " pour ce filtre";
    els.coinceList.innerHTML = r.betises.map(function (b, index) {
      return (
        '<li><button type="button" data-action="lu-coince-choix" data-index="' + index + '"><span>' + esc(b.texte) + "</span></button></li>"
      );
    }).join("");
    if (r.message) toast(r.message);
    setTimeout(function () {
      if (els.coince && !els.coince.hidden) els.coince.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 40);
  }

  function fermerCoince() {
    els.coince.hidden = true;
    els.coinceBtn.setAttribute("aria-expanded", "false");
  }

  function choisirParmiCoinces(index) {
    var b = derniersCoinces[index];
    if (!b) return;
    courant = { texte: b.texte, cat: b.cat, age: b.age, mat: b.mat, moment: null };
    enregistrerTirage(b, null);
    fermerCoince();
    renderAll();
    toast("Bêtise choisie ✨");
    setTimeout(function () {
      var el = document.getElementById("luResult");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  }

  function texteCourant() {
    if (!courant) return "";
    var b = trouver(courant.texte) || courant;
    return b.texte + (b.mat ? "\nÀ préparer : " + b.mat : "");
  }

  function copier() {
    var txt = texteCourant();
    if (!txt) return;
    var fini = function () { toast(icon("copy") + "<span>Bêtise copiée !</span>"); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(fini, function () {
        toast("Copie impossible sur ce navigateur.");
      });
    } else {
      try {
        var ta = document.createElement("textarea");
        ta.value = txt;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        fini();
      } catch (e) {
        toast("Copie impossible sur ce navigateur.");
      }
    }
  }

  function partager() {
    var txt = texteCourant();
    if (!txt) return;
    if (navigator.share) {
      navigator.share({ title: "Bêtise des lutins", text: txt }).catch(function () {});
    } else {
      copier();
    }
  }

  function ajouterPerso() {
    var texte = String(els.newTexte.value || "").replace(/\s+/g, " ").trim();
    els.msgAjout.hidden = true;
    els.msgAjout.textContent = "";
    if (!texte) {
      els.msgAjout.textContent = "Écris une bêtise pour l’ajouter.";
      els.msgAjout.hidden = false;
      return;
    }
    if (texte.length > 180) {
      els.msgAjout.textContent = "La bêtise est un peu trop longue (180 caractères maximum).";
      els.msgAjout.hidden = false;
      return;
    }
    var cle = cleTexte(texte);
    var existe = toutesLesBetises().some(function (b) { return cleTexte(b.texte) === cle; });
    if (existe) {
      els.msgAjout.textContent = "Cette bêtise existe déjà !";
      els.msgAjout.hidden = false;
      return;
    }
    var cat = catValide(els.newCat.value) || "petite";
    var age = ageValide(els.newAge.value) || "tous";
    persos.push({ texte: texte, cat: cat, age: age });
    ecrireJSON(CLE_PERSO, persos);
    els.newTexte.value = "";
    els.newCat.value = "petite";
    els.newAge.value = "tous";
    renderAll();
    toast(icon("check") + "<span>Ta bêtise est ajoutée !</span>");
  }

  function supprimerPerso(index) {
    var p = persos[index];
    if (!p) return;
    if (!window.confirm("Supprimer cette bêtise de ta liste ?")) return;
    persos.splice(index, 1);
    ecrireJSON(CLE_PERSO, persos);
    renderAll();
    toast("<span>La bêtise est supprimée.</span>");
  }

  function viderHisto() {
    if (!histo.length) return;
    if (!window.confirm("Vider l’historique ? Les bêtises faites et les tirages repartiront à zéro.")) return;
    histo = [];
    utilisees = [];
    ecrireJSON(CLE_HISTO, histo);
    ecrireJSON(CLE_UTILISEES, utilisees);
    try {
      localStorage.removeItem(CLE_SOIR);
      localStorage.removeItem(CLE_MATIN);
      localStorage.removeItem(CLE_DEMAIN);
    } catch (e) {}
    montrerMoment(momentCourant);
    toast("<span>Historique vidé. Un nouveau tirage commence.</span>");
  }

  function dateFichier() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function exporter() {
    if (persos.length === 0) {
      els.msgImport.textContent = "Aucune bêtise ajoutée à exporter pour l’instant.";
      toast("Rien à exporter pour l’instant");
      return;
    }
    var contenu = JSON.stringify({
      version: 1,
      betises: persos.map(function (p) { return { texte: p.texte, cat: p.cat, age: ageValide(p.age) || "tous" }; })
    }, null, 2);
    try {
      var blob = new Blob([contenu], { type: "application/json" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = "betises-lutins-" + dateFichier() + ".json";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      els.msgImport.textContent = persos.length + (persos.length > 1 ? " bêtises exportées" : " bêtise exportée") + " dans le fichier " + a.download + ".";
      toast("Fichier d’export créé ⬇️");
    } catch (e) {
      els.msgImport.textContent = "Export impossible sur ce navigateur.";
      toast("Export impossible");
    }
  }

  function analyserImport(contenu) {
    var txt = String(contenu || "").replace(/^\uFEFF/, "").trim();
    if (!txt) return { erreur: "Le fichier est vide." };
    var brut = [];
    if (txt.charAt(0) === "[" || txt.charAt(0) === "{") {
      var data;
      try { data = JSON.parse(txt); }
      catch (e) { return { erreur: "Le fichier n’est pas lisible. Utilise un fichier créé par le bouton Exporter." }; }
      var arr = Array.isArray(data) ? data : (data && Array.isArray(data.betises) ? data.betises : (data && Array.isArray(data.persos) ? data.persos : null));
      if (!arr) return { erreur: "Aucune liste de bêtises trouvée dans ce fichier." };
      brut = arr.map(function (item) {
        if (typeof item === "string") return { texte: item, cat: null, age: null };
        if (item && typeof item.texte === "string") return { texte: item.texte, cat: item.cat, age: item.age };
        return null;
      }).filter(Boolean);
    } else {
      brut = txt.split(/\r?\n/).map(function (ligne) {
        var l = ligne.trim();
        if (!l) return null;
        var m = l.match(/^(rigolote|petite|grosse)\s*[:\-–]\s*(.+)$/i);
        if (m) return { texte: m[2], cat: m[1].toLowerCase(), age: null };
        return { texte: l, cat: null, age: null };
      }).filter(Boolean);
    }
    if (brut.length === 0) return { erreur: "Aucune bêtise trouvée dans ce fichier." };
    return { items: brut };
  }

  function importer(contenu) {
    var analyse = analyserImport(contenu);
    if (analyse.erreur) {
      els.msgImport.textContent = analyse.erreur;
      toast("Import impossible");
      return;
    }
    var vus = {};
    toutesLesBetises().forEach(function (b) { vus[cleTexte(b.texte)] = true; });
    var ajoutees = 0, ignorees = 0, tropLongues = 0;
    analyse.items.forEach(function (item) {
      var texte = String(item.texte || "").replace(/\s+/g, " ").trim();
      if (!texte) { ignorees++; return; }
      if (texte.length > 180) { tropLongues++; return; }
      var cle = cleTexte(texte);
      if (vus[cle]) { ignorees++; return; }
      var cat = catValide(item.cat) || "petite";
      var age = ageValide(item.age) || "tous";
      persos.push({ texte: texte, cat: cat, age: age });
      vus[cle] = true;
      ajoutees++;
    });
    if (ajoutees > 0) {
      var ok = ecrireJSON(CLE_PERSO, persos);
      renderAll();
      if (!ok) {
        els.msgImport.textContent = "Import impossible : le navigateur n’a pas pu enregistrer.";
        toast("Enregistrement impossible");
        return;
      }
    }
    var morceaux = [];
    morceaux.push(ajoutees + (ajoutees > 1 ? " bêtises importées" : " bêtise importée"));
    if (ignorees > 0) morceaux.push(ignorees + (ignorees > 1 ? " déjà connues" : " déjà connue"));
    if (tropLongues > 0) morceaux.push(tropLongues + " trop longue" + (tropLongues > 1 ? "s" : ""));
    els.msgImport.textContent = morceaux.join(", ") + ".";
    toast(ajoutees > 0 ? "Import terminé ✨" : "Aucune nouvelle bêtise");
  }

  function lireFichier(file) {
    if (!file) return;
    if (file.text) {
      file.text().then(function (txt) { importer(txt); }).catch(function () { els.msgImport.textContent = "Impossible de lire ce fichier."; });
    } else {
      var lecteur = new FileReader();
      lecteur.onload = function () { importer(String(lecteur.result || "")); };
      lecteur.onerror = function () { els.msgImport.textContent = "Impossible de lire ce fichier."; };
      lecteur.readAsText(file);
    }
  }

  /* ------------------------------ Les clics ------------------------------- */

  document.addEventListener("click", function (event) {
    var target = event.target.closest("[data-action]");
    if (!target) return;
    var action = target.dataset.action;
    if (action.indexOf("lu-") !== 0) return;

    if (action === "lu-moment") {
      montrerMoment(target.dataset.moment);
    } else if (action === "lu-tirer") {
      tirer();
    } else if (action === "lu-fait") {
      if (courant) basculerFait(courant.texte);
    } else if (action === "lu-copier") {
      copier();
    } else if (action === "lu-partager") {
      partager();
    } else if (action === "lu-cat") {
      categorie = target.dataset.cat || "toutes";
      try { localStorage.setItem(CLE_CAT, categorie); } catch (e) {}
      renderAll();
      if (!els.coince.hidden) afficherCoince();
      var n = nombreRestantes(categorie, ageCourant);
      var nom = categorie === "toutes" ? "Toutes" : labelCat(categorie);
      toast(n === 0 ? nom + " : toutes tirées ou faites" : nom + " : " + n + (n > 1 ? " restantes" : " restante"));
    } else if (action === "lu-age") {
      ageCourant = target.dataset.age || "tous";
      try { localStorage.setItem(CLE_AGE, ageCourant); } catch (e) {}
      renderAll();
      if (!els.coince.hidden) afficherCoince();
      var n2 = nombreRestantes(categorie, ageCourant);
      var nom2 = ageCourant === "tous" ? "Tous les âges" : labelAge(ageCourant);
      toast(n2 === 0 ? nom2 + " : toutes tirées ou faites" : nom2 + " : " + n2 + (n2 > 1 ? " restantes" : " restante"));
    } else if (action === "lu-coince") {
      if (els.coince.hidden) afficherCoince();
      else fermerCoince();
    } else if (action === "lu-coince-autres") {
      afficherCoince();
    } else if (action === "lu-coince-fermer") {
      fermerCoince();
    } else if (action === "lu-coince-choix") {
      choisirParmiCoinces(Number(target.dataset.index));
    } else if (action === "lu-demain") {
      preparerDemain();
    } else if (action === "lu-reset-faites") {
      reafficherToutes();
    } else if (action === "lu-annuler-fait") {
      annulerFait(Number(target.dataset.index));
    } else if (action === "lu-hist-fait") {
      var h = histo[Number(target.dataset.index)];
      if (h) basculerFait(h.texte);
    } else if (action === "lu-supprimer-perso") {
      supprimerPerso(Number(target.dataset.index));
    } else if (action === "lu-vider-histo") {
      viderHisto();
    } else if (action === "lu-exporter") {
      exporter();
    } else if (action === "lu-importer") {
      els.fichierImport.click();
    }
  });

  if (els.form) {
    els.form.addEventListener("submit", function (event) {
      event.preventDefault();
      ajouterPerso();
    });
  }

  if (els.fichierImport) {
    els.fichierImport.addEventListener("change", function () {
      var file = els.fichierImport.files && els.fichierImport.files[0];
      lireFichier(file);
      els.fichierImport.value = "";
    });
  }

  /* ------------------------------ Démarrage ------------------------------- */

  montrerMoment(momentCourant);
})();
