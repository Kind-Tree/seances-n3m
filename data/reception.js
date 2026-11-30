/* Système de réception : les six rotations (P1 à P6), d'après le tableau du coach.
   Fiche permanente, sans date : elle s'affiche en bas du choix de séance. */
(function () {
  "use strict";
  const { B, M, P, W, A, FL } = N3M.a;

  // Demi-terrain filet en haut, avec un peu du camp adverse pour voir arriver le service.
  const VUE = { x0: -10.9, x1: 2.6, y0: -1.5, y1: 10.5 };

  // Points d'arrivée, camp A : filet en x = 0, poste 4 en y petit, poste 2 en y grand.
  const PASSE = [-0.9, 6.0];
  const ATT4 = [-0.9, 1.35];
  const ATT2 = [-0.9, 7.7];
  const FIXE = [-1.0, 4.6];
  const PIPE = [-3.8, 4.6];
  const ARR1 = [-3.6, 8.0];
  const PAR_GAUCHE = [-3.9, -0.3];   // élan par l'extérieur du terrain, côté poste 4
  const DEVANT_3M = [-2.8, 4.0];     // le central contourne par l'avant de la ligne des 3 m

  const ETIQUETTES = { p: "P", po: "Po", ra1: "RA1", ra2: "RA2", l: "L" };
  // Les six postes, comme au service, et l'ordre de rotation à partir du passeur.
  const POSTES = { 1: [-7.0, 7.3], 2: [-1.7, 7.3], 3: [-1.7, 4.5], 4: [-1.7, 1.7], 5: [-7.0, 1.7], 6: [-7.3, 4.5] };
  const ORDRE = ["p", "ra1", "c1", "po", "ra2", "c2"];
  // Poste de chaque pion quand le passeur est au poste n ; le libéro tient le poste du central arrière.
  function postes(n, central) {
    const r = {};
    ORDRE.forEach((role, k) => {
      const pt = POSTES[((n - 1 + k) % 6) + 1];
      if (role === "c1" || role === "c2") r[role.toUpperCase() === central ? "c" : "l"] = pt;
      else r[role] = pt;
    });
    return r;
  }
  const chemin = (id, pts) => pts.map((pt) => M(id, pt));

  /* o.poste : poste du passeur ; o.central : "C1" ou "C2" (celui qui est à l'avant) ;
     les pions partent de leur poste (comme au service), puis vont à o.dep : placement de réception par rôle ; o.passeur : trajet du passeur ;
     o.courses : trajets des attaquants ; o.options : [rôle, étiquette de la passe]. */
  function rotation(o) {
    return {
      id: "p" + o.poste,
      n: "P" + o.poste,
      titre: "Réception, passeur en " + o.poste,
      dispositif: "un six en réception de service, passeur au poste " + o.poste + ". P passeur, Po pointu, C central, RA réceptionneur-attaquant, L libéro.",
      texte: o.texte,
      cle: o.cle,
      plus: o.plus,
      valider: o.valider,
      scene: function (s) {
        s.cadre(VUE);
        // Noms tapés dans la page (gardés sur l'appareil) : sous le pion, ou au-dessus pour le central
        // et RA1, qui se retrouvent collés à un autre joueur (au départ en P1, au filet à l'arrivée).
        const noms = (N3M.noms && N3M.noms.reception) || {};
        const ROLES = ["p", "po", "c", "ra1", "ra2", "l"];
        const base = postes(o.poste, o.central);
        ROLES.forEach((r) => {
          const nom = noms[r === "c" ? o.central.toLowerCase() : r];
          s.j(r, base[r], r === "c" ? o.central : ETIQUETTES[r], "a", Object.assign(r === "l" ? { lib: true } : {}, nom ? { nom: nom, nomHaut: r === "c" || r === "ra1" } : {}));
        });
        s.ballon("b");
        s.rythme(0.7);   // pauses de lecture raccourcies : les quatre étapes s'enchaînent sans traîner
        s.etape("Les postes, comme au service", "Chacun à son poste, passeur en " + o.poste + ".", [W(0.4)]);
        s.etape("Placement de réception", o.placement, [
          P.apply(null, ROLES.map((r) => M(r, o.dep[r]))),
          W(0.3)
        ]);
        s.etape("Service adverse", o.service, [
          A("b", [2.2, 4.5]),
          P(B("b", "l", "service"), chemin("p", o.passeur))
        ]);
        s.etape("Réception et sorties d'attaque", o.sorties, [
          P.apply(null, [B("b", "p", "recep", { tenu: true })].concat(Object.keys(o.courses).map((r) => chemin(r, o.courses[r])))),
          P.apply(null, o.options.map((x) => FL("p", x[0], x[1])).concat([W(1.6)]))
        ]);
      }
    };
  }

  const ARRIERE = "Passeur à l'avant : deux attaquants au filet seulement, le pointu attaque de l'arrière.";
  const AVANT = "Passeur à l'arrière : trois attaquants au filet, plus la pipe.";

  N3M.seance({
    id: "reception",
    nom: "Système de réception (P1 à P6)",
    permanent: true,
    // Rôles dont le nom peut être tapé dans la page ; aucun nom n'est écrit ici.
    roles: [["p", "Passeur (P)"], ["po", "Pointu (Po)"], ["c1", "Central 1 (C1)"], ["c2", "Central 2 (C2)"], ["ra1", "Récep-attaque 1 (RA1)"], ["ra2", "Récep-attaque 2 (RA2)"], ["l", "Libéro (L)"]],
    axes: ["Placement au service adverse", "Sorties d'attaque dans chaque rotation"],
    note: "réception à trois (RA1, RA2, libéro) ; le libéro remplace le central arrière.",
    blocs: [
      rotation({
        poste: 1,
        central: "C1",
        dep: { po: [-3.3, 0.8], c: [-3.2, 2.0], ra1: [-4.9, 7.2], p: [-5.9, 8.3], ra2: [-6.0, 2.1], l: [-6.2, 5.1] },
        passeur: [[-3.4, 8.8], PASSE],
        courses: { po: [ATT4], c: [FIXE], ra1: [ATT2], ra2: [PIPE] },
        options: [["po", "4"], ["c", "fixe"], ["ra1", "2"], ["ra2", "pipe"]],
        texte: ["Passeur en 1. Le pointu et le central se serrent à gauche, devant la ligne des 3 m. RA1 recule pour réceptionner, le passeur reste derrière lui, à droite."],
        cle: "Le passeur part au contact du service, par l'extérieur de RA1.",
        plus: [
          ["Avants", "Po (poste 4), C1 (poste 3), RA1 (poste 2)."],
          ["Arrières", "RA2 (poste 5), libéro (poste 6), passeur (poste 1)."],
          ["Position", "RA1 reste devant le passeur ; Po reste à gauche de C1 jusqu'à la frappe du service."],
          ["Sorties", "Po attaque en 4, C1 la fixe, RA1 en 2, RA2 en pipe. " + AVANT]
        ],
        placement: "Passeur en 1, derrière RA1. Po et C1 serrés à gauche. Réception à trois : RA2, libéro, RA1.",
        service: "Dès la frappe du service, le passeur monte au filet par la droite, entre les postes 2 et 3.",
        sorties: "Po attaque en 4, C1 vient sur la fixe, RA1 attaque en 2, RA2 se propose en pipe.",
        valider: "Lecture de la photo du tableau (P1), la moins nette des six. J'ai retenu : Po monte tout droit attaquer en 4, C1 part en diagonale vers la fixe, le passeur monte par la droite, RA1 attaque en 2 et RA2 vient en pipe. À corriger si les flèches du centre (près de RA2 et du libéro) veulent dire autre chose."
      }),
      rotation({
        poste: 6,
        central: "C1",
        dep: { p: [-1.4, 5.7], po: [-0.7, 7.2], c: [-3.5, 8.3], ra2: [-6.4, 1.5], l: [-6.8, 4.1], ra1: [-6.6, 6.9] },
        passeur: [PASSE],
        courses: { po: [[-3.0, 8.9], ATT2], c: [[-3.4, 5.0], FIXE], ra2: [PAR_GAUCHE, ATT4], ra1: [[-3.7, 4.1]] },
        options: [["ra2", "4"], ["c", "fixe"], ["po", "2"], ["ra1", "pipe"]],
        texte: ["Passeur en 6 : il est déjà au filet, juste derrière le pointu. C1 se place à droite, vers la ligne des 3 m. RA2 recule du poste 4 pour réceptionner."],
        cle: "Le passeur reste derrière le pointu tant que le service n'est pas frappé.",
        plus: [
          ["Avants", "RA2 (poste 4), Po (poste 3), C1 (poste 2)."],
          ["Arrières", "libéro (poste 5), passeur (poste 6), RA1 (poste 1)."],
          ["Position", "Po devant le passeur et à gauche de C1 ; RA2 devant le libéro ; RA1 derrière C1."],
          ["Sorties", "RA2 attaque en 4 par l'extérieur, C1 la fixe, Po recule puis attaque en 2, RA1 en pipe. " + AVANT]
        ],
        placement: "Passeur en 6, au filet derrière le pointu. C1 à droite. Réception à trois : RA2, libéro, RA1.",
        service: "Le passeur n'a qu'un pas à faire pour prendre sa place au filet.",
        sorties: "RA2 sort par la gauche et attaque en 4, C1 passe par les 3 m et vient sur la fixe, Po recule pour prendre son élan en 2, RA1 se propose en pipe.",
        valider: "Lecture de la photo du tableau (P6). J'ai lu le « B » écrit près du filet, à droite du passeur, comme le pointu : c'est la seule place possible pour lui dans cette rotation. À corriger si c'est autre chose."
      }),
      rotation({
        poste: 5,
        central: "C2",
        dep: { c: [-1.7, 0.7], p: [-2.6, 3.3], po: [-2.4, 8.2], ra2: [-6.5, 1.8], ra1: [-6.9, 4.4], l: [-6.7, 6.9] },
        passeur: [PASSE],
        courses: { c: [DEVANT_3M, FIXE], ra2: [PAR_GAUCHE, ATT4], ra1: [PIPE], po: [[-3.3, 8.9], ATT2] },
        options: [["ra2", "4"], ["c", "fixe"], ["po", "2"], ["ra1", "pipe"]],
        texte: ["Passeur en 5 : il reste derrière C2, décalé vers le centre, entre RA2 et RA1. Le pointu est à l'avant droit. RA2 recule du poste 3 pour réceptionner."],
        cle: "Le passeur traverse en diagonale dès la frappe du service.",
        plus: [
          ["Avants", "C2 (poste 4), RA2 (poste 3), Po (poste 2)."],
          ["Arrières", "passeur (poste 5), RA1 (poste 6), libéro (poste 1)."],
          ["Position", "le passeur reste derrière C2 et à gauche de RA1 ; RA2 reste devant RA1 et à droite de C2."],
          ["Sorties", "RA2 attaque en 4 par l'extérieur, C2 la fixe, Po en 2, RA1 en pipe. " + AVANT]
        ],
        placement: "Passeur en 5, derrière C2, entre RA2 et RA1. Po à l'avant droit. Réception à trois : RA2, RA1, libéro.",
        service: "Dès la frappe du service, le passeur traverse en diagonale vers sa place au filet.",
        sorties: "RA2 sort par la gauche et attaque en 4, C2 contourne et vient sur la fixe, Po prend son élan en 2, RA1 se propose en pipe.",
        valider: "Lecture de la photo du tableau (P5). À corriger si la course de C2 ou celle du pointu ne correspond pas."
      }),
      rotation({
        poste: 4,
        central: "C2",
        dep: { p: [-0.8, 0.7], c: [-2.7, 1.3], ra2: [-6.6, 1.9], ra1: [-6.8, 4.2], l: [-6.6, 6.4], po: [-8.2, 7.9] },
        passeur: [PASSE],
        courses: { c: [DEVANT_3M, FIXE], ra2: [PAR_GAUCHE, ATT4], ra1: [PIPE], po: [ARR1] },
        options: [["ra2", "4"], ["c", "fixe"], ["ra1", "pipe"], ["po", "arrière"]],
        texte: ["Passeur en 4 : il est au filet, tout à gauche. C2 est derrière lui, à gauche. RA2, pourtant avant droit, recule côté gauche pour réceptionner. Le pointu est au fond à droite."],
        cle: "Le passeur longe le filet dès la frappe du service.",
        plus: [
          ["Avants", "passeur (poste 4), C2 (poste 3), RA2 (poste 2)."],
          ["Arrières", "RA1 (poste 5), libéro (poste 6), Po (poste 1)."],
          ["Position", "RA2 reste à droite de C2 et devant le pointu ; RA1 reste à gauche du libéro."],
          ["Sorties", "RA2 attaque en 4 par l'extérieur, C2 la fixe, RA1 en pipe, Po de l'arrière en 1. " + ARRIERE]
        ],
        placement: "Passeur en 4, au filet à gauche, C2 derrière lui. Po au fond à droite. Réception à trois : RA2, RA1, libéro.",
        service: "Dès la frappe du service, le passeur longe le filet jusqu'à sa place.",
        sorties: "RA2 sort par la gauche et attaque en 4, C2 contourne et vient sur la fixe, RA1 se propose en pipe, Po monte attaquer de l'arrière, côté droit.",
        valider: "Lecture de la photo du tableau (P4). À corriger si le pointu doit partir d'ailleurs ou attaquer plus près du centre."
      }),
      rotation({
        poste: 3,
        central: "C2",
        dep: { p: [-0.8, 5.6], c: [-3.1, 8.1], ra1: [-6.5, 1.5], l: [-6.9, 3.8], po: [-8.0, 5.4], ra2: [-6.7, 7.4] },
        passeur: [PASSE],
        courses: { c: [[-2.8, 5.4], FIXE], ra1: [PAR_GAUCHE, ATT4], ra2: [[-3.8, 3.9]], po: [[-9.0, 7.6], [-7.6, 9.2], ARR1] },
        options: [["ra1", "4"], ["c", "fixe"], ["ra2", "pipe"], ["po", "arrière"]],
        texte: ["Passeur en 3 : il est déjà à sa place au filet. C2 est à droite, vers la ligne des 3 m. RA1 recule du poste 4 pour réceptionner. Le pointu se place au fond, entre le libéro et RA2."],
        cle: "Le pointu sort par le coin arrière droit sans gêner RA2.",
        plus: [
          ["Avants", "RA1 (poste 4), passeur (poste 3), C2 (poste 2)."],
          ["Arrières", "libéro (poste 5), Po (poste 6), RA2 (poste 1)."],
          ["Position", "Po reste entre le libéro et RA2 ; RA1 reste devant le libéro ; RA2 reste derrière C2."],
          ["Sorties", "RA1 attaque en 4 par l'extérieur, C2 la fixe, RA2 en pipe, Po de l'arrière en 1. " + ARRIERE]
        ],
        placement: "Passeur en 3, déjà au filet. C2 à droite. Po au fond, entre le libéro et RA2. Réception à trois : RA1, libéro, RA2.",
        service: "Le passeur est déjà à sa place : il se tourne vers ses attaquants.",
        sorties: "RA1 sort par la gauche et attaque en 4, C2 vient sur la fixe, RA2 se propose en pipe, Po contourne par le coin arrière droit et attaque de l'arrière.",
        valider: "Lecture de la photo du tableau (P3). La pipe de RA2 est dessinée un peu à gauche du centre : je l'ai placée ainsi. À corriger si besoin."
      }),
      rotation({
        poste: 2,
        central: "C1",
        dep: { p: [-0.8, 6.4], c: [-2.8, 0.7], ra1: [-6.6, 1.7], po: [-8.2, 3.1], ra2: [-6.9, 4.9], l: [-6.7, 7.3] },
        passeur: [PASSE],
        courses: { c: [DEVANT_3M, FIXE], ra1: [PAR_GAUCHE, ATT4], ra2: [[-3.8, 4.7]], po: [[-9.5, 5.6], [-8.4, 9.0], ARR1] },
        options: [["ra1", "4"], ["c", "fixe"], ["ra2", "pipe"], ["po", "arrière"]],
        texte: ["Passeur en 2 : il est déjà à sa place au filet. C1 est collé à gauche, devant la ligne des 3 m. RA1 recule du poste 3 pour réceptionner. Le pointu se place au fond à gauche, derrière les réceptionneurs."],
        cle: "Le pointu traverse tout le fond du terrain : il part dès la frappe du service.",
        plus: [
          ["Avants", "C1 (poste 4), RA1 (poste 3), passeur (poste 2)."],
          ["Arrières", "Po (poste 5), RA2 (poste 6), libéro (poste 1)."],
          ["Position", "Po reste à gauche de RA2 et derrière C1 ; RA1 reste devant RA2 et à droite de C1."],
          ["Sorties", "RA1 attaque en 4 par l'extérieur, C1 la fixe, RA2 en pipe, Po de l'arrière en 1. " + ARRIERE]
        ],
        placement: "Passeur en 2, déjà au filet. C1 collé à gauche. Po au fond à gauche. Réception à trois : RA1, RA2, libéro.",
        service: "Le passeur est déjà à sa place : il se tourne vers ses attaquants.",
        sorties: "RA1 sort par la gauche et attaque en 4, C1 contourne et vient sur la fixe, RA2 se propose en pipe, Po traverse le fond du terrain et attaque de l'arrière, côté droit.",
        valider: "Lecture de la photo du tableau (P2). À corriger si le pointu doit passer devant les réceptionneurs plutôt que derrière."
      })
    ]
  });
})();
