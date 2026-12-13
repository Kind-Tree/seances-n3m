/* Séance N3M du mercredi 09/12/2026 — 14 joueurs. */
(function () {
  "use strict";
  const { B, M, P, W, S, D, PT, A, X } = N3M.a;
  const EX = N3M.exos;

  /* ---------- Chauffe de match par 2 : sept binômes, échange sur la largeur du terrain ---------- */
  const chauffePar2 = {
    id: "echauffement",
    n: "Échauffement",
    titre: "Déverrouillage + chauffe de match par 2",
    texte: ["Déverrouillage physique jusqu'aux premières touches de balle, puis chauffe de match par 2."],
    valider: "La fiche ne détaille pas la chauffe par 2 : j'ai animé un déroulé courant (dix doigts, manchette, puis attaque / défense sur son partenaire).",
    scene: function (s) {
      const xs = [-8.0, -5.6, -3.2, 1.4, 3.6, 5.8, 8.0];
      xs.forEach((x, i) => {
        s.j("h" + i, [x, 1.4], i * 2 + 1, "a");
        s.j("b" + i, [x, 7.6], i * 2 + 2, "b");
        s.ballon("x" + i, "h" + i);
      });
      const tous = (f) => P.apply(null, xs.map((x, i) => f(i)));
      s.etape("Mise en place", "Par 2, un ballon par binôme, face à face.", [W(0.6)]);
      s.etape("Dix doigts", "Échanges en dix doigts pour se régler.", [tous((i) => B("x" + i, "b" + i, "passe")), tous((i) => B("x" + i, "h" + i, "passe"))]);
      s.etape("Manchette", "Puis en manchette.", [tous((i) => B("x" + i, "b" + i, "manchette")), tous((i) => B("x" + i, "h" + i, "manchette"))]);
      s.etape("Attaque, défense", "L'un passe, l'autre attaque, le premier défend : on monte l'intensité comme avant un match.", [
        tous((i) => B("x" + i, "b" + i, "passe")), tous((i) => S("b" + i)), tous((i) => B("x" + i, "h" + i, "attaque")),
        tous((i) => B("x" + i, "b" + i, "defense", { h: 1.1 })), tous((i) => B("x" + i, "h" + i, "passe")),
        tous((i) => S("h" + i)), tous((i) => B("x" + i, "b" + i, "attaque"))
      ]);
    }
  };

  /* ---------- Exo 1 : passe et suit, service / récep (deux circuits de 7, un dans chaque sens) ---------- */
  const passeSuit = {
    id: "exo1",
    n: "Exo 1",
    titre: "Passe et suit, service / récep",
    texte: [
      "1 · Service en ligne sur le récep.",
      "2 · Récep sur target, qui fait la passe haute en 4.",
      "3 · Enchaînement : attaque contrôlée.",
      "4 · Défense du serveur sur soi.",
      "Un joueur attend en réception après la défense pour gagner du rythme."
    ],
    plus: [["Compter", "les séries sans faute de service-récep, record à battre."]],
    valider: "La fiche ne dit pas qui va où. Ma lecture : le serveur défend sur lui-même puis va attendre en réception ; le récep attaque puis devient target ; la target part au service. À 14, j'ai mis deux circuits de 7, un dans chaque sens.",
    scene: function (s) {
      const { camp } = N3M.geo;
      const SV = [-9.8, 7.2], F1 = [-10.6, 8.4], F2 = [-10.6, 9.6], F3 = [-9.3, 10.2];
      const R = [6.2, 7.0], RW = [8.2, 8.5], TG = [0.9, 5.4], AT = [0.9, 7.65], DF = [-5.8, 6.8];
      const G = [0, 1].map((k) => {
        const q = camp(k ? "B" : "A"), e = k ? "b" : "a";
        const pt = (p) => q(p[0], p[1]);
        const j = (n, p) => { s.j(e + n, pt(p), n, e); return e + n; };
        const g = { pt: pt, e: e, s: j(1, SV), f: [j(2, F1), j(3, F2), j(4, F3)], r: j(5, R), rw: j(6, RW), t: j(7, TG) };
        s.ballon(e + "x1", g.s).ballon(e + "x2", null);
        return g;
      });
      const deux = (f) => P.apply(null, G.map(f));
      const tour = (b, serie) => {
        s.etape("Service en ligne", "Service en ligne sur le récep.", [deux((g) => B(g.e + b, g.r, "service"))]);
        s.etape("Récep sur target, passe en 4", "Réception sur la target, qui fait une passe haute en 4. Pendant ce temps, le serveur entre pour défendre.", [
          deux((g) => P(B(g.e + b, g.t, "recep"), M(g.s, g.pt(DF), { d: 1.2 }))),
          deux((g) => P(M(g.r, g.pt(AT), { d: 1.3 }), B(g.e + b, g.r, "passe", { h: 1.25 })))
        ]);
        s.etape("Attaque contrôlée, défense sur soi", "Le récep enchaîne : attaque contrôlée sur le serveur, qui défend sur lui-même.", [
          deux((g) => S(g.r)), deux((g) => B(g.e + b, g.s, "attaque")),
          deux((g) => P(M(g.s, g.pt([-4.9, 6.2]), { d: 0.8 }), B(g.e + b, g.s, "defense", { h: 1.2, tenu: true }))),
          deux((g) => PT(g.s, serie))
        ]);
      };
      const tourne = (b, suivant) => {
        s.etape("On suit et on tourne", "Le serveur va attendre en réception, celui qui attendait prend la place du récep, le récep devient target, la target part au service.", [
          deux((g) => X(g.e + b)),
          deux((g) => P(
            [M(g.s, g.pt([-0.3, 9.7]), { d: 1.2 }), M(g.s, g.pt([7.0, 9.8]), { d: 1.4 }), M(g.s, g.pt(RW), { d: 0.5 })],
            M(g.rw, g.pt(R), { d: 0.7 }),
            M(g.r, g.pt(TG), { d: 0.7, delai: 0.5 }),
            [M(g.t, g.pt([-2.6, 5.0]), { d: 0.9 }), M(g.t, g.pt([-8.2, 8.9]), { d: 1.4 }), M(g.t, g.pt(F3), { d: 0.6 })],
            M(g.f[0], g.pt(SV), { d: 0.6 }), M(g.f[1], g.pt(F1), { d: 0.6, delai: 0.2 }), M(g.f[2], g.pt(F2), { d: 0.6, delai: 0.4 })
          )),
          deux((g) => A(g.e + suivant, g.f[0]))
        ]);
        G.forEach((g) => Object.assign(g, { s: g.f[0], f: [g.f[1], g.f[2], g.t], rw: g.s, r: g.rw, t: g.r }));
      };
      s.etape("Mise en place", "Deux circuits de 7, un dans chaque sens : les serveurs en file, un récep et un joueur qui attend derrière lui, une target au filet.", [W(0.6)]);
      s.chapitre("Le circuit");
      tour("x1", "Série : 1");
      s.chapitre("Rotation");
      tourne("x1", "x2");
      s.chapitre("2e tour");
      tour("x2", "Série : 2");
    }
  };

  /* ---------- Exo 4 : opposition 7 contre 7 avec règles de scoring ---------- */
  const opposition = {
    id: "exo4",
    n: "Exo 4",
    titre: "Opposition avec règles de scoring",
    dispositif: "7 contre 7 : 6 sur le terrain, le 7e joueur de chaque équipe tient le score et l'annonce après chaque ballon.",
    tableau: {
      tetes: ["Action", "Points"],
      lignes: [
        ["Ace", "+2"],
        ["Attaque au centre", "+2"],
        ["Faute de service flottant", "–1"],
        ["Ballon laissé tombé au soutien (hors équerre)", "–1"]
      ]
    },
    plus: [["Équipes", "composées par le coach (liste sur la fiche papier)."]],
    valider: "Ma lecture : « hors équerre » = on ne pénalise pas le contre qui retombe à pic, impossible à soutenir. Le score affiché est un exemple : sur une faute à –1, je n'ajoute pas de point à l'équipe d'en face.",
    scene: function (s) {
      const T = EX.equipe(s, "A", "a", { depart: "base" });
      const six = EX.equipe(s, "B", "b", { pre: "s", depart: "recep" });
      s.j("a7", [-5.0, 10.3], 7, "a");
      s.j("s7", [6.0, 10.3], 7, "b");
      ["x1", "x2", "x3", "x4", "x5"].forEach((b) => s.ballon(b, null));
      const score = (a, b) => P(D("a7", a + " – " + b), D("s7", a + " – " + b));
      const serveur = Object.assign({}, EX.PLACES.base, { p: [-10.2, 7.0] });
      // L'équipe E va servir, l'équipe R se met en réception.
      const service = (E, R, b, prec) => [
        prec ? X(prec) : null,
        P(E.vers(serveur, { d: 1.1 }), R.vers("recep", { d: 1.1 })),
        A(b, E.id("p")), W(0.4)
      ];
      const rentre = (E) => M(E.id("p"), E.pt(-5.6, 7.4), { d: 1.1 });

      s.etape("Mise en place", "6 contre 6, et le 7e joueur de chaque équipe tient le score sur le côté.", [W(0.6)]);
      s.chapitre("Ace : +2");
      s.etape("Ace", "Le service tombe directement : 2 points.", [
        service(T, six, "x1"), B("x1", [5.9, 5.8], "service", { sol: true }), PT([5.9, 5.8], "Ace : +2"), score(2, 0)
      ]);
      s.chapitre("Attaque au centre : +2");
      s.etape("Service, réception", "Bonne réception sur le passeur : le centre est jouable.", [
        service(T, six, "x2", "x1"), B("x2", "sl", "service"), P(M("sp", six.pt(EX.REP.passeur), { d: 0.8 }), B("x2", "sp", "recep"), rentre(T))
      ]);
      s.etape("Point au centre", "Le central marque : 2 points. De quoi donner envie de jouer au centre.", [
        P(six.passe("x2", "fixe", { elan: 0.85 }), T.vers("defC", { d: 0.9 })), T.bloc("fixe"),
        B("x2", [-7.4, 6.2], "attaque", { sol: true }), PT([-7.4, 6.2], "Centre : +2"), score(2, 2)
      ]);
      s.chapitre("Faute de service flottant : –1");
      s.etape("Service dans le filet", "Un service flottant raté coûte un point à l'équipe qui sert.", [
        service(six, T, "x3", "x2"), B("x3", [0.35, 4.2], "service", { sol: true }), PT([0.9, 4.2], "Faute : –1"), score(2, 1)
      ]);
      s.chapitre("Soutien : –1");
      s.etape("On attaque en 4", "Réception, puis passe en 4. Toute l'équipe doit venir au soutien de son attaquant.", [
        service(six, T, "x4", "x3"), B("x4", "al", "service"), P(M("ap", EX.REP.passeur, { d: 0.8 }), B("x4", "ap", "recep"), rentre(six))
      ]);
      s.etape("Contré, et personne au soutien", "Le contre retombe jouable dans notre camp et personne ne l'a : 1 point de moins.", [
        P(T.passe("x4", "4"), six.vers("def4", { d: 0.9 })), six.bloc("4"),
        B("x4", [0.2, 1.5], "attaque", { d: 0.2 }), B("x4", [-3.0, 3.2], "bidouille", { sol: true }), PT([-3.0, 3.2], "Soutien : –1"), score(1, 1)
      ]);
      s.etape("Le bon soutien", "Même ballon, avec le soutien en place autour de l'attaquant : le contre est relevé et on rejoue.", [
        X("x4"),
        P(T.vers("elan", { d: 1.0 }), six.vers("base", { d: 1.0 })), A("x5", "ap"), W(0.3),
        P(T.passe("x5", "4"), six.vers("def4", { d: 0.9 }),
          M("ac", [-1.9, 2.9], { d: 1.1 }), M("al", [-3.4, 1.9], { d: 1.1 }), M("ar2", [-4.3, 4.3], { d: 1.1 }), M("apo", [-3.2, 6.9], { d: 1.1 })),
        six.bloc("4"),
        B("x5", [0.2, 1.5], "attaque", { d: 0.2 }), B("x5", "al", "bidouille"), B("x5", "ap", "defense", { h: 1.1, tenu: true }), PT("al", "Soutenu !")
      ]);
    }
  };

  N3M.seance({
    id: "2026-12-09",
    jour: "Mercredi",
    date: "09/12/2026",
    joueurs: 14,
    axes: ["Service / réception", "Attaque au centre", "Enchaînement à l'attaque", "Soutien-défense"],
    blocs: [
      chauffePar2,
      passeSuit,
      EX.chauffeMatch({
        bloc: {
          id: "exo2",
          n: "Exo 2",
          texte: ["Étape 1 · attaque en 4 / centre pendant 4 minutes.", "Étape 2 · attaque en 2 / centre après relance du libéro."],
          plus: [["Alterner", "passes en 4 et au centre, pour que le passeur et l'attaquant s'ajustent avant l'opposition."]],
          valider: "Ma lecture : à l'étape 1, chaque attaquant donne lui-même son ballon au passeur ; à l'étape 2, c'est le libéro qui relance et les attaquants de 4 passent en 2."
        }
      }),
      EX.servicesLibres({
        bloc: {
          id: "exo3",
          n: "Exo 3",
          plus: [["Zone et fautes", "annoncer la zone et un seuil de fautes avant la série (ex. 2 sur 10)."]]
        }
      }),
      opposition
    ]
  });
})();
