/* Séance N3M du vendredi 11/12/2026 — 14 joueurs. */
(function () {
  "use strict";
  const { B, M, P, W, S, D, PT, A, X, FL, Z } = N3M.a;
  const EX = N3M.exos;

  /* ---------- Match manchette 7 contre 7 : 3 sur le terrain, 2 ballons, celui qui touche sort ---------- */
  const manchette = {
    id: "manchette",
    n: "Échauffement",
    titre: "Déverrouillage / match manchette 7 contre 7",
    dispositif: "7 contre 7 : 3 joueurs sur le terrain et 2 ballons en simultané.",
    texte: [
      "Déverrouillage physique jusqu'aux premières touches de balle.",
      "Match manchette : le joueur qui touche un ballon sort, l'autre doit rentrer tout de suite."
    ],
    valider: "La fiche ne dit pas combien de touches par équipe : j'ai animé une seule touche, le ballon repart directement en face.",
    scene: function (s) {
      const { camp } = N3M.geo;
      const PL = [[-3.4, 4.5], [-6.2, 1.9], [-6.2, 7.1]];
      const FI = [[-10.4, 1.5], [-10.4, 3.5], [-10.4, 5.5], [-10.4, 7.5]];
      const E = ["A", "B"].map((c, k) => {
        const q = camp(c), e = k ? "b" : "a";
        const pt = (p) => q(p[0], p[1]);
        const ids = PL.concat(FI).map((p, i) => { s.j(e + (i + 1), pt(p), i + 1, e); return e + (i + 1); });
        return { pt: pt, t: ids.slice(0, 3), f: ids.slice(3) };
      });
      s.ballon("x0", "a1").ballon("x1", "b1");
      const camps = [0, 1]; // camp où se trouve chaque ballon
      // Un échange : chaque ballon part de la place « de » vers la place « vers » d'en face ; le joueur qui a touché sort.
      const echange = (de, vers) => {
        const mv = [];
        const vols = [0, 1].map((b) => [b, camps[b], E[1 - camps[b]].t[vers]]);
        vols.forEach(([b, c]) => {
          const K = E[c];
          const sort = K.t[de], entre = K.f.shift();
          mv.push(M(sort, K.pt(FI[3]), { d: 1.7 }), M(entre, K.pt(PL[de]), { d: 1.6 }));
          K.f.forEach((id, i) => mv.push(M(id, K.pt(FI[i]), { d: 0.6, delai: 0.3 })));
          K.f.push(sort);
          K.t[de] = entre;
          camps[b] = 1 - c;
        });
        return P.apply(null, mv.concat(vols.map(([b, c, cible]) => B("x" + b, cible, "manchette", { d: 1.7, h: 1.05 }))));
      };
      s.etape("Mise en place", "3 joueurs sur le terrain et 4 derrière la ligne de fond dans chaque équipe. 2 ballons en même temps.", [W(0.6)]);
      s.etape("Je touche, je sors", "Le joueur qui touche un ballon sort, le premier de la file rentre tout de suite à sa place.", [echange(0, 1)]);
      s.etape("Toujours 3 sur le terrain", "Les deux ballons s'enchaînent : il faut rentrer vite et annoncer qui prend quoi.", [echange(1, 2), echange(2, 0)]);
      s.etape("Le rythme monte", "Personne ne reste à l'arrêt : ceux qui sont sortis se remettent au bout de la file.", [echange(0, 1), echange(1, 2)]);
      s.etape("Le point", "Un ballon tombe : point pour l'autre équipe. L'autre ballon continue de vivre.", [
        P(B("x" + camps.indexOf(0), [4.6, 1.6], "manchette", { sol: true }), B("x" + camps.indexOf(1), E[0].t[0], "manchette")), PT([4.6, 1.6], "Point")
      ]);
    }
  };

  /* ---------- Exo 1 : défense / passe de transition, le passeur de transition prend la place de l'attaquant ---------- */
  const transition = {
    id: "exo1",
    n: "Exo 1",
    titre: "Déf / passe de transition",
    dispositif: "chaque groupe sur son terrain. 2 attaquants en bout de filet, 1 défenseur en 5, 1 défenseur en 1, le reste en attente.",
    tableau: {
      tetes: ["Action", "Rotation"],
      lignes: [
        ["Attaque depuis un bout de filet", "Première balle : l'attaquant reste à sa place."],
        ["Défense cœur de terrain", "Le défenseur reste à sa place."],
        ["Passe de transition vers le bout de filet", "Le passeur de transition prend la place de l'attaquant."]
      ]
    },
    cle: "La continuité, avec de l'impact à l'attaque et de la rigueur sur la déf / passe.",
    plus: [
      ["Palier", "si ça se passe bien, alterner attaque et petite bidouille pour forcer le défenseur à lire le bras."],
      ["Compter", "les ballons enchaînés sans qu'il tombe, record à battre par terrain."],
      ["Défenseur", "appuis posés avant la frappe, lecture de l'épaule et du bras de l'attaquant."],
      ["Passe de transition", "haute et décollée du filet, pour que le bout de filet puisse frapper fort."]
    ],
    valider: "Ma lecture : après la première balle, l'attaquant remplacé va en attente et le premier de la file rentre en défense, à la place du passeur de transition. Un seul terrain de 7 est montré, l'autre groupe fait la même chose.",
    scene: function (s) {
      const P4 = [-0.95, 1.2], P2 = [-0.95, 7.8], D5 = [-6.2, 2.0], D1 = [-6.2, 7.0];
      const FI = [[-10.6, 3.0], [-10.6, 4.5], [-10.6, 6.0]];
      const SORTIE = { f4: [[-2.6, -0.7], [-9.6, 0.4]], f2: [[-2.6, 9.7], [-9.6, 8.8]] };
      const COEUR = { d1: [-4.5, 5.1], d5: [-4.5, 3.9] };
      s.cadre("A");
      s.zone("coeur", { x: -4.3, y: 4.5, r: 1.35 }, { label: "cœur de terrain" });
      s.j("j1", P2, 1, "a").j("j2", P4, 2, "a").j("j3", D5, 3, "a").j("j4", D1, 4, "a");
      FI.forEach((p, i) => s.j("j" + (5 + i), p, 5 + i, "a"));
      s.ballon("x", "j1");
      const q = { f2: "j1", f4: "j2", d5: "j3", d1: "j4", w: ["j5", "j6", "j7"] };

      // Le passeur de transition (tr) prend la place de l'attaquant (att) ; le premier de la file est déjà entré en défense.
      const remplace = (tr, att) => {
        const r = { sort: q[att], vient: q[tr], att: att };
        q[att] = q[tr];
        q[tr] = q.w.shift();
        q.w.push(r.sort);
        return r;
      };
      const mouv = (r) => [
        [M(r.sort, SORTIE[r.att][0], { d: 0.6 }), M(r.sort, SORTIE[r.att][1], { d: 1.3 }), M(r.sort, FI[2], { d: 1.1 })],
        M(r.vient, r.att === "f4" ? P4 : P2, { d: 1.2, delai: 0.3 })
      ].concat(q.w.slice(0, 2).map((id, i) => M(id, FI[i], { d: 0.6 })));
      // Défense au cœur, l'autre défenseur vient sous le ballon.
      const defense = (tr) => P(M(q[tr], COEUR[tr], { d: 1.0 }), B("x", q[tr], "defense", { h: 1.1 }));
      // Passe de transition ; le premier de la file rentre à la place du passeur.
      const transi = (att, tr) => P(B("x", q[att], "transi", { h: 1.15 }), M(q.w[0], tr === "d1" ? D1 : D5, { d: 1.3 }));
      // Pendant la rotation, la file a déjà avancé : on attend un instant avant que le suivant parte.
      const boucle = (r, tr, att) => P.apply(null, mouv(r).concat([[defense(tr), transi(att, tr)]]));

      s.etape("Mise en place", "2 attaquants en bout de filet, 1 défenseur en 5, 1 défenseur en 1, les autres en attente.", [W(0.6)]);
      s.chapitre("Première balle");
      s.etape("Attaque du bout de filet", "Attaque avec de l'impact. Sur cette première balle, l'attaquant reste à sa place.", [S(q.f2), B("x", q.d5, "attaque")]);
      s.etape("Défense cœur de terrain", "Appuis posés avant la frappe, défense haute au cœur du terrain. Le défenseur reste à sa place, l'autre vient sous le ballon.", [defense("d1")]);
      s.etape("Passe de transition", "Passe haute et décollée du filet, vers le bout de filet. Le premier de la file rentre en défense.", [transi("f4", "d1")]);
      s.chapitre("La rotation");
      let r = remplace("d1", "f4");
      s.etape("Je prends la place de l'attaquant", "Attaque. Le passeur de transition prend la place de l'attaquant, qui part en attente. Le ballon, lui, ne s'arrête pas.", [
        S(r.sort), B("x", q.d1, "attaque", { de: r.sort }), boucle(r, "d5", "f2")
      ]);
      r = remplace("d5", "f2");
      s.etape("La continuité", "Même chose de l'autre côté : on compte les ballons enchaînés sans qu'il tombe.", [
        S(r.sort), B("x", q.d5, "attaque"), boucle(r, "d1", "f4"), PT(q.f4, "Série : 3")
      ]);
      s.chapitre("Palier · bidouille");
      r = remplace("d1", "f4");
      s.etape("Lire le bras", "On alterne attaque et petite bidouille : le défenseur lit l'épaule et le bras, et va chercher le ballon.", [
        S(r.sort), P(FL(r.sort, [-6.0, 5.6], "attaque"), M(q.d5, [-3.4, 2.4], { d: 0.85 }), B("x", q.d5, "bidouille", { h: 0.7 })),
        P.apply(null, mouv(r).concat([[defense("d1"), B("x", q.f2, "transi", { h: 1.15, tenu: true }), PT(q.f2, "Ça continue")]]))
      ]);
    }
  };

  /* ---------- Exo 4 : opposition à situations, deux phases ---------- */
  const EQUIPES = "7 contre 7. Les deux centraux qui ne sont pas sur le terrain vont derrière leur équipe ou sur le côté pour envoyer les ballons. Chaque équipe a 3 ballons.";

  // Les deux équipes, le central hors du terrain de chacune, et le service-récep commun aux deux phases.
  function plateau(s, horsA) {
    const T = EX.equipe(s, "A", "a", { depart: "base" });
    const six = EX.equipe(s, "B", "b", { pre: "s", depart: "recep" });
    s.j("ax", horsA, "C", "a");
    s.j("sx", N3M.geo.camp("B")(horsA[0], horsA[1]), "C", "b");
    ["x1", "x2", "x3", "x4"].forEach((b) => s.ballon(b, null));
    const serveur = Object.assign({}, EX.PLACES.base, { p: [-10.2, 7.0] });
    return {
      T: T,
      six: six,
      service: (b) => [P(T.vers(serveur, { d: 1.1 }), six.vers("recep", { d: 1.1 })), A(b, "ap"), W(0.4), B(b, "sl", "service"),
        P(M("sp", six.pt(EX.REP.passeur), { d: 0.8 }), B(b, "sp", "recep"), M("ap", [-5.6, 7.4], { d: 1.2 }))]
    };
  }

  const phase1 = {
    id: "exo4-phase1",
    n: "Exo 4 · Phase 1",
    titre: "Opposition à situations · maxi et contre-attaque",
    dispositif: EQUIPES,
    texte: ["2 passages dans chaque rotation pour chaque équipe, puis on tourne."],
    tableau: {
      tetes: ["Ballon", "Situation", "Point travaillé"],
      lignes: [
        ["1", "Service-récep", "—"],
        ["2", "Retour direct pour l'équipe qui sert (elle reçoit le retour direct)", "Apprendre à gérer, d'un côté comme de l'autre, les situations maxi"],
        ["3", "Attaque du central dans son terrain pour jouer la déf", "Améliorer la contre-attaque"]
      ]
    },
    plus: [
      ["Équipes", "composées par le coach (liste sur la fiche papier)."],
      ["Compter", "par équipe, les contre-attaques gagnées et les fautes directes."]
    ],
    valider: "Je montre la série de l'équipe orange, celle qui sert. Ballon 2 : c'est le central blanc hors du terrain qui envoie le retour direct. Ballon 3 : le central orange hors du terrain attaque dans le camp orange depuis le côté. Les attaques montrées sont des exemples.",
    scene: function (s) {
      const { T, six, service } = plateau(s, [-2.4, 10.3]);
      s.etape("Mise en place", "6 contre 6. Dans chaque équipe, le central qui n'est pas sur le terrain se met sur le côté pour envoyer les ballons.", [W(0.6)]);
      s.chapitre("Ballon 1 · Service-récep");
      s.etape("Service, réception", "Les orange servent, les blancs reçoivent.", service("x1"));
      s.etape("On joue le point", "Les blancs construisent leur side-out, les orange sont en bloc-défense.", [
        P(six.passe("x1", "4"), T.vers("def4", { d: 0.9 })), T.bloc("4"), B("x1", [-7.6, 1.0], "attaque", { sol: true }), PT([-7.0, 1.0], "Point")
      ]);
      s.chapitre("Ballon 2 · Retour direct");
      s.etape("Retour direct pour l'équipe qui sert", "Le ballon revient directement chez les orange : ballon facile, situation maxi.", [
        X("x1"), P(T.vers("elan", { d: 1.0 }), six.vers("base", { d: 1.0 }), [A("x2", "sx"), W(0.8), B("x2", "ar2", "relance")]), B("x2", "ap", "recep")
      ]);
      s.etape("Situation maxi", "Toutes les options sont ouvertes pour les orange ; en face, il faut apprendre à les gérer.", [
        P(FL("ap", [-1.4, 1.6], ""), FL("ap", [-1.1, 8.1], ""), D("sc", "3 attaquants !")),
        P(T.passe("x2", "fixe", { elan: 0.8 }), six.vers("defC", { d: 0.9 })), six.bloc("fixe"), B("x2", [7.0, 6.4], "attaque", { sol: true }), PT([7.0, 6.4], "+1")
      ]);
      s.chapitre("Ballon 3 · Contre-attaque");
      s.etape("Le central attaque dans son terrain", "Le central orange hors du terrain attaque sur sa propre équipe, pour jouer la défense.", [
        X("x2"), P(T.vers("base", { d: 1.0 }), six.vers("base", { d: 1.0 })), A("x3", "ax"), W(0.4), S("ax"), B("x3", "al", "attaque"),
        P(M("ap", EX.REP.passeur, { d: 1.1 }), M("ac", [-2.6, 4.3], { d: 0.8 }), M("apo", [-3.0, 8.2], { d: 0.8 }), B("x3", "ap", "defense", { h: 1.2 }))
      ]);
      s.etape("Contre-attaquer", "Défense propre, puis contre-attaque : on compte celles qui sont gagnées.", [
        P(T.passe("x3", "2"), six.vers("def2", { d: 0.9 })), six.bloc("2"), B("x3", [7.8, 1.6], "attaque", { sol: true }), PT([7.0, 1.6], "Contre-attaque !")
      ]);
      s.chapitre("Puis on tourne");
      s.etape("2 passages par rotation", "Chaque équipe joue ses 3 ballons, 2 fois dans chaque rotation, puis on tourne.", [
        X("x3"), P(T.vers("base"), six.vers("base")), W(0.4)
      ]);
    }
  };

  const phase2 = {
    id: "exo4-phase2",
    n: "Exo 4 · Phase 2",
    titre: "Opposition à situations · mini et 3e contact",
    dispositif: EQUIPES,
    texte: ["Une fois toutes les rotations faites : 1 passage dans chaque rotation pour chaque équipe, puis on tourne."],
    tableau: {
      tetes: ["Ballon", "Situation", "Point travaillé"],
      lignes: [
        ["1", "Service-récep", "—"],
        ["2", "L'équipe joue un 2e contact après un 1er contact envoyé de derrière par le central hors du terrain", "Passes de transition, adaptation en situation mini"],
        ["3", "3e contact simulé après un ballon lancé par l'entraîneur", "Limiter les fautes directes tout en restant agressif ; le libéro annonce si on met un bloc ou pas"]
      ]
    },
    plus: [
      ["Compter", "par équipe, les contre-attaques gagnées et les fautes directes."],
      ["3e contact", "zone cible annoncée (fond, zone 1 ou 5)."]
    ],
    valider: "Je montre la série de l'équipe orange. Ballon 2 : le 1er contact arrive loin du filet, et c'est le libéro qui fait la passe de transition (situation mini). Ballon 3 : l'entraîneur lance à un attaquant orange, et c'est le libéro d'en face qui annonce bloc ou pas. À corriger si tu l'attendais de l'autre côté.",
    scene: function (s) {
      const { T, six, service } = plateau(s, [-10.4, 3.2]);
      s.coach("co", [-2.6, 10.3]);
      s.caddie(-4.1, 10.35);
      s.zone("z1", { x0: 6.2, y0: 0.3, x1: 8.8, y1: 2.9 }, { label: "zone 1", on: false });
      const SANS_BLOC = { c: [-3.0, 4.5], r1: [-3.4, 1.6], po: [-3.4, 7.4], p: [-6.4, 7.4], r2: [-7.8, 4.5], l: [-6.4, 1.6] };
      s.etape("Mise en place", "Mêmes équipes. Le central hors du terrain passe derrière son équipe, l'entraîneur est sur le côté.", [W(0.6)]);
      s.chapitre("Ballon 1 · Service-récep");
      s.etape("Service, réception", "On ouvre toujours par un service-récep.", service("x1"));
      s.etape("On joue le point", "Les blancs attaquent en 2, les orange sont en bloc-défense.", [
        P(six.passe("x1", "2"), T.vers("def2", { d: 0.9 })), T.bloc("2"), B("x1", "al", "attaque"), PT("al", "Défendu !")
      ]);
      s.chapitre("Ballon 2 · Deuxième contact");
      s.etape("1er contact envoyé de derrière", "Le central hors du terrain envoie un premier contact de derrière, loin du filet : le passeur ne peut pas le jouer.", [
        X("x1"), P(T.vers("base", { d: 1.0 }), six.vers("base", { d: 1.0 })), A("x2", "ax"), W(0.4),
        P(M("al", [-4.2, 3.6], { d: 0.9 }), B("x2", "al", "relance"), D("al", "J'ai la 2e !"))
      ]);
      s.etape("Passe de transition, situation mini", "Il ne reste qu'une balle haute à l'aile : passe jouable, et en face bloc à 2 bien placé.", [
        P(M("ar1", EX.REP.att4, { d: 1.1 }), B("x2", "ar1", "transi", { h: 1.2 }), six.vers("def4", { d: 1.0 })), S("ar1"), six.bloc("4"),
        B("x2", [7.4, 7.9], "attaque", { sol: true }), PT([7.0, 7.9], "+1")
      ]);
      s.chapitre("Ballon 3 · Troisième contact");
      s.etape("L'entraîneur lance", "Zone cible annoncée. L'entraîneur lance un ballon loin du filet : il faut jouer le 3e contact.", [
        X("x2"), P(T.vers("base", { d: 1.0 }), six.vers("base", { d: 1.0 })), Z("z1"), A("x3", "co"), W(0.5),
        P(M("ar1", [-3.6, 2.4], { d: 0.9 }), D("ar1", "Zone 1 !"), B("x3", "ar1", "lancer", { h: 1.0 }), D("sl", "Pas de bloc !"), six.vers(SANS_BLOC, { d: 0.9 }))
      ]);
      s.etape("Agressif, sans faute directe", "Le libéro d'en face a annoncé « pas de bloc » : tout le monde défend. L'attaquant vise sa zone, sans faute directe.", [
        S("ar1"), B("x3", [8.2, 2.5], "attaque", { sol: true }), PT([8.2, 2.5], "Zone !")
      ]);
      s.etape("Ou avec un bloc", "Ballon plus près du filet : cette fois le libéro annonce le bloc.", [
        X("x3"), Z("z1", false), P(T.vers("base", { d: 1.0 }), six.vers("base", { d: 1.0 })), A("x4", "co"), W(0.5),
        P(M("ar1", [-1.2, 1.5], { d: 0.9 }), B("x4", "ar1", "lancer", { h: 1.1 }), D("sl", "Bloc !"), six.vers("def4", { d: 1.0 })),
        S("ar1"), six.bloc("4"), B("x4", "sr2", "attaque"), PT("sr2", "Défendu !")
      ]);
      s.chapitre("Puis on tourne");
      s.etape("1 passage par rotation", "Chaque équipe joue ses 3 ballons une fois dans chaque rotation, puis on tourne.", [
        X("x4"), P(T.vers("base"), six.vers("base")), W(0.4)
      ]);
    }
  };

  N3M.seance({
    id: "2026-12-11",
    jour: "Vendredi",
    date: "11/12/2026",
    joueurs: 14,
    axes: ["Déf / passe de transition", "Contre-attaque", "Situations maxi / mini", "Fautes directes"],
    blocs: [
      manchette,
      transition,
      EX.chauffeMatch({
        varier: true,
        bloc: {
          id: "exo2",
          n: "Exo 2",
          texte: ["Étape 1 · attaque en 4 / centre pendant 4 minutes.", "Étape 2 · attaque en 2 / centre après relance du libéro."],
          plus: [["Libéro", "varier la relance (haute, basse, décalée) pour que passeur et attaquants s'ajustent comme en match."]],
          valider: "Ma lecture : à l'étape 1, chaque attaquant donne lui-même son ballon au passeur ; à l'étape 2, c'est le libéro qui relance et les attaquants de 4 passent en 2."
        }
      }),
      EX.servicesLibres({
        bloc: {
          id: "exo3",
          n: "Exo 3",
          titre: "Services libres",
          texte: ["2 minutes de services libres."],
          plus: [["Zone et fautes", "comme le 09/12 : annoncer sa zone avant chaque service et se fixer un seuil de fautes (ex. 2 sur 10)."]]
        }
      }),
      phase1,
      phase2
    ]
  });
})();
