/* Séance N3M du vendredi 04/12/2026 — 12 joueurs. */
(function () {
  "use strict";
  const { B, M, P, W, S, D, PT, A, X } = N3M.a;
  const EX = N3M.exos;

  /* ---------- Exo 1 : contrôle d'attaque + continuité, passeur et libéro fixes, quatre joueurs qui tournent ---------- */
  const controle = {
    id: "exo1",
    n: "Exo 1",
    titre: "Contrôle d'attaque + continuité",
    dispositif: "de chaque côté, 1 passeur + 1 libéro fixes ; les autres tournent : 2 défenseurs, 1 attaquant, 1 en attente.",
    texte: [
      "1 · 2 ballons joués ensemble, à base de relances / ballons à dix doigts. Premier contact sur le passeur, qui envoie toujours en 4.",
      "2 · Après son « attaque », l'attaquant va en attente, celui en attente rentre en 1 et les 4 joueurs tournent entre eux."
    ],
    cle: "Rigueur sur le 1er contact et sur l'attaque : jouable, continuité avec intensité.",
    plus: [
      ["Palier", "une fois bien échauffé, un seul ballon + balle frappée en 4, toujours sur les coéquipiers."],
      ["Amélioration", "même chose avec passe en 2."],
      ["Compter", "les ballons joués d'affilée, record à battre par côté ; balle frappée quand la série tient."]
    ],
    valider: "La fiche ne donne pas le sens de rotation. J'ai pris : attente → défense en 1 → défense en 5 → attaque → attente. Le libéro fixe est en 6.",
    scene: function (s) {
      const { camp } = N3M.geo;
      const ATT = { 4: [-3.4, 1.1], 2: [-3.4, 8.2] };
      const NET = { 4: EX.REP.att4, 2: EX.REP.att2 };
      const SORTIE = { 4: [[-2.6, -0.8], [-9.4, -0.3]], 2: [[-2.4, 9.8], [-9.4, 9.6]] };
      const W0 = [-10.3, 4.5], D1 = [-6.0, 7.3], D5 = [-5.8, 1.9];
      const cotes = ["A", "B"].map((c, k) => {
        const q = camp(c), pre = k ? "b" : "a";
        const pt = (p) => q(p[0], p[1]);
        s.j(pre + "p", pt(EX.REP.passeur), "P", pre);
        s.j(pre + "l", pt([-7.5, 4.5]), "L", pre, { lib: true });
        // ordre : attaquant, attente, défenseur en 1, défenseur en 5
        const ordre = [[ATT[4], 1], [W0, 2], [D1, 3], [D5, 4]].map((x) => { s.j(pre + x[1], pt(x[0]), x[1], pre); return pre + x[1]; });
        return { pt: pt, p: pre + "p", l: pre + "l", o: ordre, en: 4 };
      });
      s.ballon("x0", "al").ballon("x1", "bl").ballon("y", null).ballon("z", null);
      const [Ca, Cb] = cotes;
      const face = (E) => (E === Ca ? Cb : Ca);
      const cible = (E, r) => (r === "l" ? E.l : E.o[r === "d1" ? 2 : 3]);

      // Les quatre joueurs tournent : mouvement long (attaquant → attente) à part, pour ne pas arrêter le ballon.
      const tourne = (E) => {
        const [att, w, d1, d5] = E.o;
        const so = SORTIE[E.en];
        E.o = [d5, att, w, d1];
        return {
          long: [M(att, E.pt(so[0]), { d: 0.6 }), M(att, E.pt(so[1]), { d: 1.5 }), M(att, E.pt(W0), { d: 1.1 })],
          court: [M(d5, E.pt(ATT[E.en]), { d: E.en === 4 ? 0.8 : 1.4, delai: 0.2 }), M(d1, E.pt(D5), { d: 1.3, delai: 0.2 }), M(w, E.pt(D1), { d: 1.3, delai: 0.2 })]
        };
      };
      // Passe, élan, saut, puis ballon envoyé sur un joueur d'en face. jeux : [[côté, ballon, rôle visé en face]].
      const attaque = (jeux, type) => [
        P.apply(null, jeux.map(([E, b]) => P(M(E.o[0], E.pt(NET[E.en]), { d: 0.95 }), B(b, E.o[0], "passe")))),
        P.apply(null, jeux.map(([E]) => S(E.o[0]))),
        P.apply(null, jeux.map(([E, b, r]) => B(b, cible(face(E), r), type)))
      ];
      // Un échange : « tournent » les côtés qui viennent d'attaquer, pendant que « jeux » défend et relance.
      const echange = (tournent, jeux, type) => {
        const m = tournent.map(tourne);
        return P.apply(null, m.map((x) => x.long).concat([[
          P.apply(null, [].concat.apply([], m.map((x) => x.court)).concat(jeux.map(([E, b]) => B(b, E.p, "recep")))),
          attaque(jeux, type)
        ]]));
      };

      s.etape("Mise en place", "De chaque côté : passeur et libéro fixes. Les quatre autres tournent : un attaquant, un en attente, deux défenseurs (en 1 et en 5).", [W(0.6)]);
      s.chapitre("2 ballons ensemble");
      s.etape("Premier contact sur le passeur", "Deux ballons en même temps, un par côté. Tout part en relance et en dix doigts.", [
        P(B("x0", "ap", "relance"), B("x1", "bp", "relance"))
      ]);
      s.etape("Toujours en 4", "Le passeur envoie toujours en 4. L'« attaque » se fait en dix doigts, jouable, sur les joueurs d'en face.", attaque([[Ca, "x0", "l"], [Cb, "x1", "l"]], "poussee"));
      s.etape("Les 4 joueurs tournent", "Après son « attaque », l'attaquant va en attente, celui en attente rentre en 1, et tout le monde avance d'une place. Le jeu continue.", [
        echange([Ca, Cb], [[Ca, "x1", "d1"], [Cb, "x0", "d1"]], "poussee")
      ]);
      s.etape("Continuité avec intensité", "On compte les ballons joués d'affilée : record à battre par côté.", [
        echange([Ca, Cb], [[Ca, "x0", "d5"], [Cb, "x1", "d5"]], "poussee"), PT("ap", "Série : 6"), PT("bp", "Série : 6")
      ]);
      s.chapitre("Palier · balle frappée");
      s.etape("Un seul ballon", "Une fois bien échauffé : un seul ballon, et balle frappée en 4, toujours sur les joueurs d'en face.", (() => {
        const m = [Ca, Cb].map(tourne);
        return [X("x0"), X("x1"), P.apply(null, m.map((x) => x.long).concat(m[0].court, m[1].court, [[A("y", "al"), W(1.2), B("y", "ap", "relance")]])),
          attaque([[Ca, "y", "d1"]], "attaque")];
      })());
      s.etape("Le ballon revient", "Défense sur le passeur, passe en 4, balle frappée. Pendant ce temps, l'autre côté tourne.", [
        echange([Ca], [[Cb, "y", "l"]], "attaque"),
        echange([Cb], [[Ca, "y", "d5"]], "attaque")
      ]);
      s.chapitre("Amélioration · passe en 2");
      s.etape("On change d'aile", "Même chose avec une passe en 2 : l'attaquant part de l'autre aile.", (() => {
        const ma = tourne(Ca);
        Ca.en = 2; Cb.en = 2;
        return [X("y"), P.apply(null, [ma.long].concat(ma.court.slice(1), [M(Ca.o[0], Ca.pt(ATT[2]), { d: 1.6, delai: 0.2 }), M(Cb.o[0], Cb.pt(ATT[2]), { d: 1.6 })])), A("z", "al")];
      })());
      s.etape("Passe en 2", "Premier contact sur le passeur, passe en 2, balle frappée, et on tourne toujours.", [
        B("z", "ap", "relance"), attaque([[Ca, "z", "l"]], "attaque"),
        echange([Ca], [[Cb, "z", "d1"]], "attaque"), B("z", "ap", "recep", { tenu: true }), PT("ap", "Série : 3")
      ]);
    }
  };

  /* ---------- Exo 2 : service / récep / enchaînement ---------- */
  const service = {
    id: "exo2",
    n: "Exo 2",
    titre: "Service / récep / enchaînement",
    dispositif: "de chaque côté, 1 passeur, 1 serveur, 2 récep, 2 serveurs (central + pointu).",
    texte: [
      "1 · Gamme de service-récep. À voir : faire partir les récep en 1 et en 5, et couvrir l'intervalle si besoin.",
      "2 · Enchaînement à l'attaque sur les joueurs en face."
    ],
    enjeu: "limiter les fautes de service +++ tout en restant agressif.",
    plus: [
      ["Palier", "rajouter un pointu + donner un ballon dans les mains des passeurs. Après la récep, relance du passeur derrière lui, soit pour le pointu, soit pour le libéro : le pointu doit enchaîner à l'attaque."],
      ["Zone et fautes", "zone annoncée et seuil de fautes avant la série (ex. 2 sur 10)."],
      ["Intervalle 5-6", "le récep le plus loin du ballon coupe la trajectoire."]
    ],
    valider: "La fiche mentionne « 2 récep » et « 3 récep » : je n'ai animé que la version à 2. Ma lecture : les 2 récep sont le R4 (en 5) et le libéro (en 1). Pour le palier, le passeur a déjà un ballon dans les mains : la récep arrive à côté de lui, et c'est son ballon à lui qui part derrière. Si la relance va au libéro, c'est le libéro qui fait la passe au pointu.",
    scene: function (s) {
      const { camp } = N3M.geo;
      const C = {};
      ["A", "B"].forEach((c, k) => {
        const q = camp(c), pre = k ? "b" : "a";
        C[pre] = q;
        s.j(pre + "p", q(-0.9, 6.0), "P", pre);
        s.j(pre + "r", q(-6.0, 1.9), "R4", pre);
        s.j(pre + "l", q(-6.0, 7.1), "L", pre, { lib: true });
        s.j(pre + "s", q(-10.3, 7.6), "S", pre);
        s.j(pre + "c", q(-10.3, 4.6), "C", pre);
        s.j(pre + "o", q(-10.3, 1.6), "Po", pre);
      });
      const b = C.b;
      s.ballon("x1", "bs").ballon("x2", "as").ballon("x3", "bc").ballon("x4", "bo").ballon("x5", null).ballon("x6", null).ballon("ya", null).ballon("yb", null);

      s.etape("Mise en place", "De chaque côté : un passeur, deux récep (en 1 et en 5) et trois serveurs.", [W(0.6)]);
      s.chapitre("1 · Gamme service-récep");
      s.etape("Service, réception", "Zone annoncée, service agressif mais sans faute. La réception monte sur le passeur.", [
        D("bs", "Zone 5 !"), W(0.6), B("x1", "ar", "service"), B("x1", "ap", "recep", { tenu: true })
      ]);
      s.etape("Dans l'autre sens", "Les deux côtés servent à tour de rôle.", [
        B("x2", "bl", "service"), B("x2", "bp", "recep", { tenu: true })
      ]);
      s.etape("Couvrir l'intervalle", "Service dans l'intervalle 5-6 : le récep le plus loin du ballon coupe la trajectoire.", [
        X("x1"), X("x2"), W(0.3),
        P(M("al", [-4.9, 4.2], { d: 0.85, delai: 0.15 }), B("x3", "al", "service"), D("al", "J'ai !")),
        B("x3", "ap", "recep", { tenu: true })
      ]);
      s.chapitre("2 · Enchaînement");
      s.etape("Réception", "Même départ : service, réception sur le passeur.", [
        X("x3"), M("al", [-6.0, 7.1], { d: 0.8 }), B("x4", "ar", "service"), B("x4", "ap", "recep")
      ]);
      s.etape("Attaque sur les joueurs en face", "Celui qui a réceptionné enchaîne à l'attaque, sur les joueurs d'en face.", [
        P(M("ar", [-0.9, 1.35], { d: 1.35 }), B("x4", "ar", "passe")), S("ar"), B("x4", "bl", "attaque"), B("x4", "bp", "defense", { h: 1.1, tenu: true })
      ]);
      s.chapitre("Palier · pointu + 2e ballon");
      s.etape("Un pointu et un ballon en plus", "Un pointu entre de chaque côté, et chaque passeur a un ballon dans les mains.", [
        X("x4"),
        P(M("ar", [-6.0, 1.9], { d: 1.2 }), [M("ao", [-9.6, 0.2], { d: 0.4 }), M("ao", [-9.2, 9.6], { d: 1.8 }), M("ao", [-3.4, 8.4], { d: 1.2 })],
          [M("bo", b(-9.6, 0.2), { d: 0.4 }), M("bo", b(-9.2, 9.6), { d: 1.8 }), M("bo", b(-3.4, 8.4), { d: 1.2 })]),
        A("ya", "ap"), A("yb", "bp"), A("x5", "bs")
      ]);
      s.etape("Relance pour le pointu", "Après la récep, le passeur relance son ballon derrière lui pour le pointu, qui enchaîne à l'attaque.", [
        B("x5", "ar", "service"), B("x5", [-1.3, 4.4], "recep", { sol: true }),
        P(M("ao", [-0.9, 7.85], { d: 0.9 }), B("ya", "ao", "passe")), S("ao"), B("ya", [7.2, 2.4], "attaque", { sol: true }), PT([7.2, 2.4], "+1")
      ]);
      s.etape("Relance pour le libéro", "Ou bien la relance part sur le libéro, qui fait la passe au pointu : le pointu doit enchaîner à l'attaque.", [
        X("x5"), X("ya"), P(M("ao", [-3.4, 8.4], { d: 0.8 }), [A("x6", "bc"), A("ya", "ap"), W(0.9)]),
        B("x6", "ar", "service"), B("x6", [-1.3, 4.4], "recep", { sol: true }),
        P(M("al", [-4.6, 6.6], { d: 0.7 }), B("ya", "al", "relance")),
        P(M("ao", [-0.9, 7.85], { d: 0.95 }), B("ya", "ao", "transi")), S("ao"), B("ya", [7.4, 6.4], "attaque", { sol: true }), PT([7.4, 6.4], "+1")
      ]);
    }
  };

  /* ---------- Exo 4 : opposition dirigée, le six qui bosse ---------- */
  const opposition = {
    id: "exo4",
    n: "Exo 4",
    titre: "Opposition dirigée",
    dispositif: "6 contre 6, travail sur situation de match. Le six qui bosse reçoit les ballons.",
    tableau: {
      tetes: ["Ballon", "Mise en jeu", "Point travaillé"],
      lignes: [
        ["1 · Service du 6", "Le 6 sert tant qu'il arrive à faire une série", "Agressivité au service pour être propre au bloc derrière"],
        ["2 · Service du 6 bis", "Au 1er ballon perdu du 6 : service du 6 bis", "Être capable de side-out grâce aux ailiers"],
        ["3 · Retour direct", "Sur le 6 bis, qui joue forcément au centre", "Mettre en place un bloc-défense sur une attaque au centre"],
        ["4 · Défense", "Sur le 6 bis, pour une passe en 2", "Mettre en place un bloc-défense sur une attaque à la pointe en situation mini"]
      ]
    },
    cle: "Agressivité au service pour être propre au bloc derrière.",
    plus: [
      ["Six qui bosse", "composé par le coach (liste sur la fiche papier)."],
      ["Compter", "la plus longue série du 6 au service, record à battre en fin de séance."],
      ["Annonces", "avant chaque ballon adverse (passeur avant / arrière, nombre d'attaquants), lancées par le libéro et le passeur."],
      ["Attaque au centre", "le central bloque en face, et sur un trou dans le bloc le R6 monte dans l'intervalle."],
      ["Noter", "un joueur hors du terrain note les side-outs réussis par les ailiers et les fautes de service du 6."]
    ],
    valider: "Le six qui bosse est en orange, le 6 bis en blanc. Ballon 3 : le coach lance chez les orange, qui font le retour direct sur le 6 bis. Ballon 4 : le coach attaque chez le 6 bis, qui défend et passe en 2. Les attaques montrées sont des exemples. À 12 en 6 contre 6, personne n'est hors du terrain pour noter : à organiser.",
    scene: function (s) {
      EX.ballons(s, {
        intro: "6 contre 6 en situation de match. Le six qui bosse est en orange, le 6 bis en blanc.",
        phases: [
          { chapitre: "Ballon 1 · Service du 6", type: "service", pour: "B", en: "4", fin: "defendu", annonce: "En 4 !", pop: "Propre !", etapes: [
            ["Service agressif", "Le 6 sert, et il garde le service tant qu'il fait la série."],
            ["Propre au bloc derrière", "Le service a gêné le 6 bis : bloc à 2 en place, défense derrière."]] },
          { chapitre: "Ballon 2 · Service du 6 bis", type: "service", pour: "A", en: "4", pop: "Side-out !", etapes: [
            ["Service du 6 bis", "Au premier ballon perdu du 6, c'est le 6 bis qui sert."],
            ["Side-out par les ailiers", "Le 6 doit faire le side-out grâce à ses ailiers."]] },
          { chapitre: "Ballon 3 · Retour direct", type: "direct", pour: "B", en: "fixe", fin: "defendu", annonce: "Au centre !", etapes: [
            ["Retour direct", "Retour direct sur le 6 bis, qui joue forcément au centre."],
            ["Bloc-défense au centre", "Le central bloque en face ; sur un trou dans le bloc, le R6 monte dans l'intervalle."]] },
          { chapitre: "Ballon 4 · Défense", type: "attaque", pour: "B", en: "2", fin: "defendu", annonce: "En 2 !", etapes: [
            ["Défense du 6 bis", "Le coach attaque sur le 6 bis, qui défend."],
            ["Situation mini : passe en 2", "Passe en 2 : le 6 met en place son bloc-défense sur l'attaque à la pointe."]] }
        ],
        fin: ["Compter", "La plus longue série du 6 au service est le record à battre en fin de séance.", "Le score"]
      });
    }
  };

  N3M.seance({
    id: "2026-12-04",
    jour: "Vendredi",
    date: "04/12/2026",
    joueurs: 12,
    axes: ["Contrôle d'attaque", "Service sans faute", "Side-out des ailiers", "Bloc-défense centre / pointe"],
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
      EX.chauffeBloc({
        bloc: {
          id: "exo3",
          n: "Exo 3",
          texte: [
            "1 · Le coach envoie des ballons sur le libéro, qui envoie des relances en continu sur le passeur. Le passeur commence par une passe en 4 : en face, pointu + central bloquent.",
            "2 · Le pointu passe en attente en face. Le coach envoie un ballon sur le libéro juste après l'attaque du R4 pour que le passeur fasse une passe en 2 : bloc R4 + central.",
            "3 · Le R4 passe en attente en face après son attaque, etc. Les attaquants vont côté bloc après leur attaque, les bloqueurs vont à l'attaque après leur bloc. Tant qu'il y a des ballons dans le caddie, on continue (ramasseurs si plusieurs passeurs)."
          ],
          plus: [["Compter", "attaques gagnées et contres par caddie : battre le score du 02/12."]],
          valider: "Même animation que le 02/12. Ma lecture : « le pointu passe en attente en face » = le pointu qui vient de bloquer passe côté attaque, et le central reste au bloc tout le temps. Les prénoms de la fiche ne sont pas repris : la page est publique."
        }
      }),
      opposition
    ]
  });
})();
