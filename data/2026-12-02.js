/* Séance N3M du mercredi 02/12/2026 — 12 joueurs. */
(function () {
  "use strict";
  const { B, M, P, W, S, BL, D, PT, A, X, FL } = N3M.a;
  const EX = N3M.exos;

  /* ---------- Exo 1 : contrôle d'attaque, deux groupes de 6 sur deux moitiés de terrain en longueur ---------- */
  const controle = {
    id: "exo1",
    n: "Exo 1",
    titre: "Travail de contrôle d'attaque",
    dispositif: "terrain séparé en 2 dans la longueur, 2 groupes de 6. 1 attaquant en 1 et le reste en file indienne derrière, 1 passeur, 1 défenseur en 5 en face.",
    texte: ["Attaque sous le filet → le défenseur doit la réceptionner bas sur les appuis → passe en 4 → attaque par-dessus le filet → défense sur soi → attaque sous le filet, etc."],
    plus: [
      ["Rotation", "attaque → attente de passe → passe – déf → retour au point de départ."],
      ["Amélioration", "pas de passeur fixe, 2 personnes en déf, et on fait des passes de transition jouables."],
      ["Défi", "l'attaquant vise le défenseur (ballon défendable) ; record de tours sans que le ballon tombe."]
    ],
    valider: "Ma lecture : « attaque sous le filet » = frappe contrôlée sans sauter, sous la bande ; c'est le défenseur qui attaque la passe en 4 par-dessus le filet, et l'attaquant de départ défend sur lui-même avant de réattaquer. Rotation : l'attaquant passe en attente de passe, celui qui attendait devient passeur, le passeur devient défenseur, le défenseur revient au bout de la file. Le 2e groupe joue en miroir sur l'autre moitié (sa passe part donc en 2). À corriger si le circuit tourne autrement.",
    scene: function (s) {
      s.trait(-9, 4.5, 9, 4.5);
      const groupes = [0, 1].map((k) => {
        const Y = (x, y) => [x, k === 0 ? y : 9 - y];
        const g = {
          k: k, Y: Y, x: "x" + k,
          att: "att" + k, f1: "f1" + k, f2: "f2" + k, w: "w" + k, p: "p" + k, d: "d" + k,
          eq: k === 0 ? "a" : "b"
        };
        s.j(g.att, Y(-6.2, 7.0), "A", g.eq);
        s.j(g.f1, Y(-7.6, 7.0), "", g.eq);
        s.j(g.f2, Y(-8.8, 7.0), "", g.eq);
        s.j(g.w, Y(1.6, 9.9), "", g.eq, { nom: k === 0 ? "attente de passe" : "" });
        s.j(g.p, Y(0.9, 6.2), "P", g.eq);
        s.j(g.d, Y(6.2, 7.1), "D", g.eq);
        s.ballon(g.x, g.att);
        return g;
      });
      const deux = (f) => P.apply(null, groupes.map(f));

      s.etape("Mise en place", "Terrain séparé en 2 dans la longueur, un groupe de 6 par moitié. D'un côté l'attaquant en 1 et sa file ; en face, un passeur et un défenseur en 5.", [W(0.6)]);
      s.chapitre("Le circuit");
      s.etape("Attaque sous le filet", "L'attaquant frappe sous le filet, sans sauter, sur le défenseur d'en face : il vise le défenseur, le ballon doit être défendable.", [
        deux((g) => B(g.x, g.d, "attaque"))
      ]);
      s.etape("Défense bas sur les appuis", "Le défenseur réceptionne bas sur les appuis, haut vers son passeur.", [
        deux((g) => B(g.x, g.p, "defense", { h: 1.1 }))
      ]);
      s.etape("Passe en 4, attaque par-dessus", "Passe en 4 : le défenseur enchaîne et attaque par-dessus le filet, sur l'attaquant de départ.", [
        deux((g) => [P(M(g.d, g.Y(0.9, 8.0), { d: 1.1 }), B(g.x, g.d, "passe")), S(g.d), B(g.x, g.att, "attaque")])
      ]);
      s.etape("Défense sur soi", "L'attaquant défend sur lui-même, puis réattaque sous le filet sur le défenseur revenu en 5. Et ça tourne.", [
        deux((g) => [
          P(M(g.att, g.Y(-4.6, 6.3), { d: 0.8 }), B(g.x, g.att, "defense", { h: 1.2 }), M(g.d, g.Y(6.2, 7.1), { d: 1.2 })),
          B(g.x, g.d, "attaque"),
          B(g.x, g.p, "defense", { h: 1.1, tenu: true }),
          PT(g.p, "2 tours")
        ])
      ]);
      s.etape("Rotation", "Attaque → attente de passe → passe – déf → retour au point de départ. Le suivant de la file devient attaquant.", [
        deux((g) => [
          X(g.x),
          P(
            [M(g.att, g.Y(-0.4, 8.6), { d: 1.0 }), M(g.att, g.Y(1.6, 9.9), { d: 0.6 })],
            M(g.w, g.Y(0.9, 6.2), { d: 1.0, delai: 0.9 }),
            M(g.p, g.Y(6.2, 7.1), { d: 1.1 }),
            [W(0.3), M(g.d, g.Y(0.6, 9.8), { d: 1.0 }), M(g.d, g.Y(-8.8, 9.6), { d: 1.3 }), M(g.d, g.Y(-8.8, 7.0), { d: 0.5 })],
            M(g.f1, g.Y(-6.2, 7.0), { d: 0.6 }),
            M(g.f2, g.Y(-7.6, 7.0), { d: 0.6, delai: 0.3 })
          ),
          A(g.x, g.f1)
        ])
      ]);
      s.chapitre("Amélioration");
      s.etape("Pas de passeur fixe, 2 en défense", "Plus de passeur fixe : deux joueurs en défense en face.", [
        deux((g) => P(M(g.w, g.Y(5.8, 5.4), { d: 1.0 }), M(g.p, g.Y(6.2, 7.6), { d: 0.5 })))
      ]);
      s.etape("Passe de transition jouable", "Celui qui défend remonte le ballon sur l'autre, qui fait une passe de transition jouable. Le défenseur attaque.", [
        deux((g) => [
          B(g.x, g.p, "attaque"),
          P(M(g.w, g.Y(3.4, 6.2), { d: 0.7 }), B(g.x, g.w, "defense", { h: 1.1 })),
          P(M(g.p, g.Y(0.9, 8.0), { d: 1.1 }), B(g.x, g.p, "transi")),
          S(g.p), B(g.x, g.f1, "attaque"), PT(g.f1, "Transi jouable")
        ])
      ]);
    }
  };

  /* ---------- Exo 2 : service au curseur ---------- */
  const service = {
    id: "exo2",
    n: "Exo 2",
    titre: "Service au curseur",
    dispositif: "circuit de service / récep basique. Un serveur en poste 1 sert le poste 5 en face, qui doit réceptionner sur une target. La target part au service, la récep prend la target et le serveur court prendre la récep.",
    enjeu: "aucune faute de service n'est tolérée.",
    plus: [
      ["Variante", "idem avec service du poste 5 vers le poste 1."],
      ["Target", "matérialisée (plot)."],
      ["Curseur", "monter le curseur (vitesse, zone) tant que la série tient ; 1re faute = compteur à zéro."]
    ],
    valider: "La fiche ne dit pas où sont les autres joueurs : je les ai mis en file derrière le serveur, et la target qui part au service se range au bout de cette file. À 12, on peut aussi faire tourner deux circuits en même temps, un dans chaque sens.",
    scene: function (s) {
      s.plot(1.5, 3.0);
      s.j("s", [-9.8, 7.2], "S", "a");
      s.j("w1", [-10.6, 8.4], "", "a", { nom: "file" });
      s.j("w2", [-10.6, 9.6], "", "a");
      s.j("r", [6.2, 7.1], "R", "b");
      s.j("t", [0.9, 3.0], "T", "b");
      s.ballon("x1", "s").ballon("x2", null).ballon("x3", null).ballon("x4", null);

      s.etape("Mise en place", "Un serveur en poste 1, un réceptionneur en poste 5 en face, une target à la place du passeur, matérialisée par un plot.", [W(0.6)]);
      s.chapitre("Le circuit");
      s.etape("Service, sans faute", "Le serveur sert le poste 5 d'en face. Aucune faute de service n'est tolérée.", [B("x1", "r", "service")]);
      s.etape("Réception sur la target", "Le poste 5 réceptionne sur la target.", [B("x1", "t", "recep", { tenu: true }), PT("t", "Série : 1")]);
      s.etape("On tourne", "La target part au service, la récep prend la target et le serveur court prendre la récep.", [
        X("x1"),
        P(
          [M("t", [0.4, 9.8], { d: 1.2 }), M("t", [-9.4, 10.2], { d: 1.4 }), M("t", [-10.6, 9.6], { d: 0.4 })],
          M("r", [0.9, 3.0], { d: 1.4, delai: 0.6 }),
          [M("s", [-0.3, 8.4], { d: 1.1 }), M("s", [6.2, 7.1], { d: 0.9 })],
          M("w1", [-9.8, 7.2], { d: 0.6, delai: 0.2 }),
          M("w2", [-10.6, 8.4], { d: 0.6, delai: 0.4 })
        ),
        A("x2", "w1")
      ]);
      s.etape("Le curseur monte", "Tant que la série tient, on monte le curseur : service plus rapide, zone plus précise.", [
        FL("w1", [6.6, 8.2], "plus vite, plus loin"),
        B("x2", "s", "service", { d: 0.8 }),
        B("x2", "r", "recep", { tenu: true }), PT("r", "Série : 2")
      ]);
      s.etape("1re faute : compteur à zéro", "Un service dans le filet ou dehors, et la série repart de zéro.", [
        X("x2"), A("x3", "w1"), W(0.3),
        B("x3", [-0.3, 6.6], "service", { sol: true }), PT([-0.3, 6.6], "Faute : 0"), X("x3")
      ]);
      s.chapitre("Variante");
      s.etape("Du poste 5 vers le poste 1", "Même circuit, avec un service du poste 5 vers le poste 1 d'en face.", [
        P(M("w1", [-9.8, 1.8], { d: 1.2 }), M("s", [6.2, 1.9], { d: 1.2 })),
        A("x4", "w1"), W(0.3),
        B("x4", "s", "service"),
        B("x4", "r", "recep", { tenu: true }), PT("r", "Série : 1")
      ]);
    }
  };

  /* ---------- Exo 3 : chauffe d'attaque face au bloc ---------- */
  const chauffe = {
    id: "exo3",
    n: "Exo 3",
    titre: "Chauffe d'attaque bloc",
    dispositif: "d'un côté 1 passeur, 1 libéro, 2 R4 dont 1 en attente, 1 pointu. Le reste en formation de bloc en face, un coach à l'extérieur du terrain.",
    texte: [
      "1 · Le coach envoie des ballons sur le libéro, qui envoie des relances en continu sur le passeur. Le passeur commence par une passe en 4 : en face, pointu + central bloquent.",
      "2 · Le pointu passe en attente en face. Le coach envoie un ballon sur le libéro juste après l'attaque du R4 pour que le passeur fasse une passe en 2 : bloc R4 + central.",
      "3 · Le R4 passe en attente en face après son attaque, etc. Les attaquants vont côté bloc après leur attaque, les bloqueurs vont à l'attaque après leur bloc. Tant qu'il y a des ballons dans le caddie, on continue (ramasseurs si plusieurs passeurs, par exemple)."
    ],
    plus: [
      ["Bloc", "bloc à 2 fermé, le central vient coller l'aile."],
      ["Compter", "attaques gagnées et contres par caddie, record à battre."]
    ],
    valider: "Les prénoms de la fiche (qui joue où) ne sont pas repris : la page est publique. Ma lecture : « le pointu passe en attente en face » = le pointu qui vient de bloquer passe côté attaque. Le central reste au bloc tout le temps ; les autres tournent entre attaque et bloc. À corriger si le central tourne aussi.",
    scene: function (s) {
      s.coach("co", [-10.3, 4.5]);
      s.caddie(-10.3, 6.0);
      s.j("p", EX.REP.passeur, "P", "a");
      s.j("l", [-5.8, 4.5], "L", "a", { lib: true });
      s.j("r4", [-3.6, 1.0], "R4", "a");
      s.j("r4w", [-4.2, -0.9], "R4", "a");
      s.j("po", [-3.4, 8.2], "Po", "a");
      s.j("bpo", [0.8, 1.7], "Po", "b");
      s.j("bc", [0.8, 4.5], "C", "b");
      s.j("br", [0.8, 7.3], "R4", "b");
      [2.4, 3.8, 5.2, 6.6].forEach((y, i) => s.j("bw" + i, [5.8, y], "", "c", { nom: i === 1 ? "attente" : "" }));
      s.ballon("x1", "co").ballon("x2", null).ballon("x3", null);

      s.etape("Mise en place", "D'un côté : passeur, libéro, 2 R4 dont 1 en attente, 1 pointu. En face, le reste en formation de bloc. Le coach est à l'extérieur, avec le caddie.", [W(0.6)]);
      s.chapitre("1 · Passe en 4");
      s.etape("Relances en continu", "Le coach envoie le ballon sur le libéro, qui relance sur le passeur.", [
        B("x1", "l", "relance"), B("x1", "p", "recep")
      ]);
      s.etape("Pointu + central bloquent", "Le passeur commence par une passe en 4. En face, le pointu et le central bloquent : bloc à 2 fermé, le central vient coller l'aile.", [
        P(M("r4", [-0.9, 1.35], { d: 0.95 }), B("x1", "r4", "passe"), M("bc", [0.8, 2.6], { d: 0.8, delai: 0.25 }), M("bpo", [0.8, 1.3], { d: 0.4, delai: 0.3 })),
        S("r4"), BL(["bpo", "bc"]),
        B("x1", [6.8, 1.4], "attaque", { sol: true }), PT([6.8, 1.4], "Gagnée !")
      ]);
      s.chapitre("2 · Passe en 2");
      s.etape("Le pointu passe en face", "Le pointu qui a bloqué passe en attente côté attaque. Juste après l'attaque du R4, le coach envoie le ballon suivant sur le libéro.", [
        X("x1"),
        P(
          [M("bpo", [1.6, 2.0], { d: 0.5 }), M("bpo", [1.6, 9.6], { d: 1.4 }), M("bpo", [-0.3, 9.7], { d: 0.5 }), M("bpo", [-4.2, 9.9], { d: 0.9 })],
          [A("x2", "co"), W(0.3), B("x2", "l", "relance"), B("x2", "p", "recep")]
        )
      ]);
      s.etape("R4 + central bloquent", "Passe en 2 : en face, le R4 et le central bloquent.", [
        P(M("po", [-0.9, 7.65], { d: 0.95 }), B("x2", "po", "passe"), M("bc", [0.8, 6.4], { d: 0.8, delai: 0.25 }), M("br", [0.8, 7.75], { d: 0.4, delai: 0.3 })),
        S("po"), BL(["bc", "br"]),
        B("x2", [0.2, 7.7], "attaque", { d: 0.2 }), B("x2", [-2.6, 7.0], "bidouille", { sol: true }), PT([-2.6, 7.0], "Contre !")
      ]);
      s.chapitre("3 · Ça tourne");
      s.etape("Attaquants au bloc, bloqueurs à l'attaque", "Après leur attaque, le R4 et le pointu passent côté bloc ; le R4 qui a bloqué passe côté attaque. Les joueurs en attente prennent les places libres.", [
        X("x2"),
        P(
          [M("r4", [0.4, 0.0], { d: 0.6 }), M("r4", [5.8, 1.0], { d: 1.0 })],
          [M("po", [0.4, 8.8], { d: 0.6, delai: 0.2 }), M("po", [5.8, 8.0], { d: 1.0 })],
          [W(0.8), M("br", [1.6, 7.75], { d: 0.3 }), M("br", [1.6, -0.7], { d: 1.4 }), M("br", [-0.3, -0.8], { d: 0.4 }), M("br", [-4.2, -0.9], { d: 0.8 })],
          M("r4w", [-3.6, 1.0], { d: 0.6 }),
          M("bpo", [-3.4, 8.2], { d: 0.7, delai: 0.6 }),
          M("bc", [0.8, 4.5], { d: 0.6 }),
          M("bw0", [0.8, 1.7], { d: 1.0, delai: 0.9 }),
          M("bw3", [0.8, 7.3], { d: 1.0, delai: 1.2 })
        )
      ]);
      s.etape("Et ça repart", "Nouveau R4 face à de nouveaux bloqueurs. Tant qu'il y a des ballons dans le caddie, on continue. On compte attaques gagnées et contres.", [
        A("x3", "co"), W(0.3), B("x3", "l", "relance"), B("x3", "p", "recep"),
        P(M("r4w", [-0.9, 1.35], { d: 0.95 }), B("x3", "r4w", "passe"), M("bc", [0.8, 2.6], { d: 0.8, delai: 0.25 }), M("bw0", [0.8, 1.3], { d: 0.4, delai: 0.3 })),
        S("r4w"), BL(["bw0", "bc"]),
        B("x3", [0.2, 1.4], "attaque", { d: 0.2 }), B("x3", [-2.4, 2.2], "bidouille", { sol: true }), PT([-2.4, 2.2], "Contre !")
      ]);
    }
  };

  /* ---------- Exo 4 : opposition dirigée à 2 ballons ---------- */
  const opposition = {
    id: "exo4",
    n: "Exo 4",
    titre: "Opposition dirigée",
    dispositif: "6 contre 6, 2 ballons. Chaque équipe envoie une relance en face ; on joue en 3 contacts normaux.",
    cle: "Dernier contact en 10 doigts, agressif et bien placé.",
    enjeu: "le ballon doit passer au moins 2 fois le filet, sinon on recommence. Quand il ne reste qu'un ballon, l'équipe qui a gardé le sien gagne une relance haute pour jouer obligatoirement au centre.",
    plus: [
      ["Bonus", "ballon défendu : ça joue, et l'équipe qui défend a droit à une relance."],
      ["Bonus", "point du central : son équipe a droit à une relance pour jouer où elle veut."],
      ["Annonces", "avant chaque ballon adverse (passeur avant / arrière, nombre d'attaquants), lancées par le libéro et le passeur."],
      ["Compter", "un joueur hors du terrain compte les relances gagnées sur défense et sur point du central."],
      ["Suite", "en fonction du temps et de la réussite : on reste en opposition dirigée, ou on passe à l'opposition plus classique en plusieurs ballons (fiche suivante)."]
    ],
    valider: "Ma lecture : « l'équipe qui a gardé le sien » = celle dont le ballon envoyé est encore en jeu (ici les blancs). Les relances bonus sont envoyées par le coach depuis le bord du terrain. À 12 en 6 contre 6, personne n'est hors du terrain pour compter : à organiser.",
    scene: function (s) {
      const T = EX.equipe(s, "A", "a", { depart: "elan" });
      const six = EX.equipe(s, "B", "b", { pre: "s", depart: "elan" });
      s.coach("co", [2.6, 10.3]);
      s.caddie(4.1, 10.35);
      s.ballon("xa", "ar2").ballon("xb", "sr2").ballon("x3", null).ballon("x4", null);
      const solA = [-7.2, 7.4];

      s.etape("Mise en place", "6 contre 6, 2 ballons : chaque équipe a le sien.", [W(0.6)]);
      s.chapitre("Deux ballons");
      s.etape("Une relance chacun", "Chaque équipe envoie une relance en face, en même temps.", [
        P(B("xa", "sl", "relance"), B("xb", "al", "relance"))
      ]);
      s.etape("3 contacts, dernier en 10 doigts", "On joue en 3 contacts normaux. Le dernier contact est en 10 doigts, agressif et bien placé : le ballon passe le filet une 2e fois.", [
        P(
          [B("xa", "sp", "recep")].concat(six.passe("xa", "4"), [B("xa", solA, "poussee", { sol: true })]),
          [B("xb", "ap", "recep")].concat(T.passe("xb", "2"), [B("xb", "sl", "poussee")])
        )
      ]);
      s.etape("Ballon défendu : relance bonus", "Un ballon tombe chez les orange. L'autre est défendu chez les blancs : ça joue, et l'équipe qui défend gagne une relance.", [
        P([PT(solA, "Point"), X("xa")], [B("xb", "sp", "defense", { h: 1.1 }), PT("sl", "+1 relance")])
      ]);
      s.etape("Ça joue", "Le ballon défendu continue : passe en 2, dernier contact en 10 doigts. En face, bloc-défense en place.", [
        P(six.passe("xb", "2"), T.vers("def2", { d: 0.9 })), T.bloc("2"),
        B("xb", [-7.4, 2.6], "poussee", { sol: true }), PT([-7.4, 2.6], "Point")
      ]);
      s.chapitre("Un seul ballon");
      s.etape("Relance haute, au centre", "Il ne reste qu'un ballon : l'équipe qui a gardé le sien gagne une relance haute, et doit jouer au centre.", [
        X("xb"),
        P(T.vers("elan", { d: 1.0 }), six.vers("elan", { d: 1.0 }), [A("x3", "co"), W(0.6), B("x3", "sl", "relance", { h: 1.3 })]),
        B("x3", "sp", "recep"),
        P([P(M("sc", [0.85, 4.7], { d: 0.75 }), B("x3", "sc", "passe", { d: 0.85 })), S("sc")], T.vers("defC", { d: 0.9 })), T.bloc("fixe"),
        B("x3", [-6.8, 6.4], "poussee", { sol: true }), PT([-6.8, 6.4], "Point du central !")
      ]);
      s.etape("Relance libre", "Le point du central donne une relance à son équipe, pour jouer où elle veut.", [
        X("x3"),
        P(T.vers("elan", { d: 1.0 }), [A("x4", "co"), W(0.6), B("x4", "sl", "relance")]),
        B("x4", "sp", "recep"),
        P(six.passe("x4", "4"), T.vers("def4", { d: 0.9 })), T.bloc("4"),
        B("x4", [-7.6, 6.0], "poussee", { sol: true }), PT([-7.6, 6.0], "+1"), X("x4")
      ]);
    }
  };

  /* ---------- Exo 4, suite : opposition plus classique en plusieurs ballons ---------- */
  const ballons = {
    id: "exo4-ballons",
    n: "Exo 4 · suite",
    titre: "Opposition en plusieurs ballons",
    dispositif: "en fonction du temps et de la réussite de l'opposition dirigée : opposition plus classique, en plusieurs ballons. Le six qui bosse reçoit les ballons.",
    tableau: {
      tetes: ["Ballon", "Point travaillé"],
      lignes: [
        ["1 · Réception", "Side-out"],
        ["2 · Retour direct", "Gérer le bloc-défense en situation max en face"],
        ["3 · Défense", "Gérer le bloc-défense en situation mini en face"]
      ]
    },
    plus: [
      ["Six qui bosse", "composé par le coach (liste sur la fiche papier)."],
      ["Annonces", "avant chaque ballon adverse (passeur avant / arrière, nombre d'attaquants), lancées par le libéro et le passeur."]
    ],
    valider: "Le six qui bosse est en orange. Ballon 2 : il envoie un retour direct et l'équipe d'en face attaque avec toutes ses options (situation max). Ballon 3 : le coach attaque chez l'équipe d'en face, qui défend et n'a plus qu'une balle haute à l'aile (situation mini). Les attaques montrées sont des exemples.",
    scene: function (s) {
      EX.ballons(s, {
        intro: "6 contre 6. Le six qui bosse, en orange, reçoit les ballons et travaille 3 situations.",
        phases: [
          { chapitre: "Ballon 1 · Réception", type: "service", pour: "A", pop: "Side-out !", etapes: [
            ["Service, réception", "L'équipe d'en face sert, le six qui bosse reçoit."],
            ["Side-out", "Bonne réception : on fait le side-out."]] },
          { chapitre: "Ballon 2 · Retour direct", type: "direct", pour: "B", en: "2", fin: "defendu", annonce: "En 2 !", etapes: [
            ["Retour direct", "Le six qui bosse envoie un retour direct : en face, toutes les options sont ouvertes."],
            ["Situation max", "Annonces du libéro et du passeur, bloc à 2 sur l'option la plus probable, défense en place."]] },
          { chapitre: "Ballon 3 · Défense", type: "passeur", pour: "B", fin: "defendu", pop: "Défendu !", etapes: [
            ["Défense en face", "Le coach attaque chez l'équipe d'en face : elle défend, son passeur ne peut pas jouer."],
            ["Situation mini", "Plus qu'une balle haute à l'aile : bloc à 2 fermé, défense en place."]] }
        ],
        fin: ["Compter", "On compte les points du six qui bosse, puis on enchaîne une nouvelle série de 3 ballons.", "Le score"]
      });
    }
  };

  N3M.seance({
    id: "2026-12-02",
    jour: "Mercredi",
    date: "02/12/2026",
    joueurs: 12,
    axes: ["Contrôle d'attaque / défense", "Service sans faute", "Attaque face au bloc", "Bloc-défense"],
    blocs: [
      EX.jeuManchette({
        variante: "simple",
        attente: 4,
        bloc: {
          titre: "Déverrouillage + match manchette",
          texte: ["Déverrouillage physique jusqu'aux premières touches de balle, puis match manchette simple en opposition (12 pts)."],
          valider: "Animé comme d'habitude : 2 contre 2 sur deux petits terrains, 4 en attente. À corriger si le match manchette se joue autrement."
        }
      }),
      controle,
      service,
      chauffe,
      opposition,
      ballons
    ]
  });
})();
