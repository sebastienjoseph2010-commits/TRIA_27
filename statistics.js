(function () {
  function cle(d) {
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const j = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + j;
  }

  function lire(nom) {
    try {
      return JSON.parse(localStorage.getItem(nom)) || {};
    } catch (e) {
      return {};
    }
  }

  function lundiDe(d) {
    const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
    return x;
  }

  function duree(min) {
    return min >= 60
      ? Math.floor(min / 60) + ' h ' + String(min % 60).padStart(2, '0')
      : min + ' min';
  }

  let debut = lundiDe(new Date());

  function calculer(debutSemaine) {
    const guitare = lire('tria_guitare');
    const durees = lire('tria_guitare_duree');
    const sport = lire('tria_sport');
    const trading = lire('tria_trading');
    const auj = cle(new Date());

    const r = {
      jours: 0, joursTravailles: 0, terminees: 0, prevues: 0, manquees: 0,
      secGuitare: 0, minTrading: 0, seancesGuitare: 0, seancesSport: 0,
      joursTrading: 0, guitareFaites: 0, parties: {}
    };

    for (let i = 0; i < 7; i++) {
      const d = new Date(debutSemaine);
      d.setDate(debutSemaine.getDate() + i);
      const c = cle(d);
      if (c > auj) break;

      const blocs = (guitare[c] || []).length;
      const guitareFaite = blocs === 3;
      const guitareAny = blocs > 0 || (durees[c] || 0) > 0;
      const partiesJour = sport[c] || [];
      const sportFait = partiesJour.length > 0;
      const tradingFait = !!(trading[c] || {}).travaille;
      const faites = (guitareFaite ? 1 : 0) + (sportFait ? 1 : 0) + (tradingFait ? 1 : 0);

      r.jours++;
      r.prevues += 3;
      r.terminees += faites;
      if (c < auj) r.manquees += 3 - faites;
      if (guitareAny || sportFait || tradingFait) r.joursTravailles++;

      r.secGuitare += durees[c] || 0;
      r.minTrading += Number((trading[c] || {}).minutes) || 0;
      if (guitareFaite) r.guitareFaites++;
      if (sportFait) r.seancesSport++;
      if (tradingFait) r.joursTrading++;
      partiesJour.forEach(function (p) {
        r.parties[p] = (r.parties[p] || 0) + 1;
      });
    }
    return r;
  }

  function ligne(titre, valeur) {
    const div = document.createElement('div');
    div.className = 'ligne-bilan';
    const a = document.createElement('span');
    a.textContent = titre;
    const b = document.createElement('strong');
    b.textContent = valeur;
    div.appendChild(a);
    div.appendChild(b);
    return div;
  }

    const TOUTES_PARTIES = ['Dos', 'Pectoraux', 'Abdominaux', 'Épaules', 'Bras', 'Cuisses', 'Jambes'];

  function commentaire(r) {
    const positifs = [];
    const irregulier = [];
    const ameliorer = [];
    const reco = [];
    const j = r.jours;
    const taux = r.prevues > 0 ? r.terminees / r.prevues : 0;

    const acts = [
      { nom: 'Guitare', faits: r.guitareFaites },
      { nom: 'Sport', faits: r.seancesSport },
      { nom: 'Trading', faits: r.joursTrading }
    ];
    const partielles = r.seancesGuitare - r.guitareFaites;
    const sansActivite = j - r.joursTravailles;
    const manquantes = TOUTES_PARTIES.filter(function (p) {
      return !r.parties[p];
    });

    if (taux >= 0.8) positifs.push('Très bonne régularité : ' + Math.round(taux * 100) + ' % des activités terminées.');
    if (j >= 3 && r.guitareFaites === j) {
      positifs.push('Guitare complète (3 blocs) tous les jours.');
    } else if (r.guitareFaites >= 3) {
      positifs.push('Guitare complète ' + r.guitareFaites + ' jours sur ' + j + '.');
    }
    if (r.seancesSport >= 3) positifs.push(r.seancesSport + ' séances de sport.');
    if (r.joursTrading >= 3) positifs.push('Trading travaillé ' + r.joursTrading + ' jours sur ' + j + '.');
    if (j >= 3 && r.joursTravailles === j) positifs.push('Aucun jour sans activité.');
    if (positifs.length === 0 && r.terminees > 0) {
      positifs.push(r.terminees + ' activité(s) terminée(s) cette semaine.');
    }

    acts.forEach(function (a) {
      if (j >= 3 && a.faits / j < 0.6) {
        irregulier.push(a.nom + ' : ' + a.faits + ' jour(s) sur ' + j + '.');
      }
    });
    if (sansActivite > 0) irregulier.push(sansActivite + ' jour(s) sans aucune activité.');

    if (partielles > 0) {
      ameliorer.push('Guitare : ' + partielles + ' séance(s) commencée(s) sans les 3 blocs terminés.');
    }
    if (r.seancesSport > 0 && manquantes.length > 0) {
      ameliorer.push('Parties pas encore travaillées : ' + manquantes.join(', ') + '.');
    }
    if (r.manquees > 0) {
      ameliorer.push(r.manquees + ' activité(s) manquée(s) sur les jours écoulés.');
    }

    const plusFaible = acts.slice().sort(function (a, b) {
      return a.faits - b.faits;
    })[0];
    if (j >= 3 && plusFaible.faits < j) {
      reco.push('Priorité de la semaine suivante : ' + plusFaible.nom + ' (' + plusFaible.faits + ' jour(s) sur ' + j + ' cette semaine).');
    }
    if (partielles > 0) {
      reco.push("Guitare : commence par l'échauffement tôt dans la journée pour aller jusqu'aux 30 minutes.");
    }
    if (sansActivite > 0) {
      reco.push("Prévois au moins une petite activité les jours où rien n'est fait.");
    }
    if (r.seancesSport > 0 && manquantes.length > 0) {
      reco.push('Sport : ajoute une séance sur ' + manquantes.slice(0, 3).join(', ') + '.');
    }
    if (reco.length === 0) reco.push('Garde le même rythme la semaine suivante.');

    return { positifs: positifs, irregulier: irregulier, ameliorer: ameliorer, reco: reco };
  }

  function section(conteneur, titre, lignes, vide) {
    const h = document.createElement('h3');
    h.className = 'sous-titre';
    h.textContent = titre;
    conteneur.appendChild(h);
    const liste = lignes.length > 0 ? lignes : [vide];
    liste.forEach(function (t) {
      const p = document.createElement('div');
      p.className = 'ligne-histo';
      p.textContent = t;
      conteneur.appendChild(p);
    });
  }

  function afficherCommentaire(conteneur, r) {
    const c = commentaire(r);
    section(conteneur, 'Points positifs', c.positifs, 'Rien de marquant pour le moment.');
    section(conteneur, 'Manque de régularité', c.irregulier, 'Aucun manque de régularité détecté.');
    section(conteneur, 'À améliorer', c.ameliorer, 'Rien à signaler.');
    section(conteneur, 'Recommandations pour la semaine suivante', c.reco, '');
    if (cle(debut) === cle(lundiDe(new Date())) && r.jours < 7) {
      const note = document.createElement('p');
      note.className = 'statut';
      note.textContent = 'Semaine en cours : le bilan complet sera prêt dimanche.';
      conteneur.appendChild(note);
    }
  }
  function afficher() {
    const r = calculer(debut);
    const conteneur = document.getElementById('bilan-chiffres');
    conteneur.innerHTML = '';

    const taux = r.prevues > 0 ? Math.round((r.terminees / r.prevues) * 100) + ' %' : '—';
    const parties = Object.keys(r.parties).map(function (p) {
      return p + ' ×' + r.parties[p];
    }).join(', ') || 'Aucune';

    conteneur.appendChild(ligne('Jours travaillés', r.joursTravailles + '/' + r.jours));
    conteneur.appendChild(ligne('Activités terminées', r.terminees + '/' + r.prevues));
    conteneur.appendChild(ligne('Taux de régularité', taux));
    conteneur.appendChild(ligne('Activités manquées', String(r.manquees)));
    conteneur.appendChild(ligne('Temps de guitare', duree(Math.floor(r.secGuitare / 60))));
    conteneur.appendChild(ligne('Séances de guitare', String(r.seancesGuitare)));
    conteneur.appendChild(ligne('Séances de sport', String(r.seancesSport)));
    conteneur.appendChild(ligne('Parties travaillées', parties));
    conteneur.appendChild(ligne('Jours de trading', String(r.joursTrading)));
    conteneur.appendChild(ligne('Temps de trading', duree(r.minTrading)));
    afficherCommentaire(conteneur, r);
        const finSemaine = new Date(debut);
    finSemaine.setDate(debut.getDate() + 6);
    if (cle(finSemaine) <= cle(new Date())) enregistrerBilan(debut, r);

    const courante = cle(debut) === cle(lundiDe(new Date()));
    const fin = new Date(debut);
    fin.setDate(debut.getDate() + 6);
    const f = { day: 'numeric', month: 'short' };
    document.getElementById('bilan-semaine').textContent = courante
      ? 'Cette semaine'
      : debut.toLocaleDateString('fr-FR', f) + ' – ' + fin.toLocaleDateString('fr-FR', f);
    document.getElementById('bilan-aujourdhui').classList.toggle('cachee', courante);
  }

  function changer(n) {
    const prochain = new Date(debut);
    prochain.setDate(debut.getDate() + 7 * n);
    if (cle(prochain) > cle(lundiDe(new Date()))) return;
    debut = prochain;
    afficher();
  }

  document.getElementById('bilan-precedent').addEventListener('click', function () {
    changer(-1);
  });
  document.getElementById('bilan-suivant').addEventListener('click', function () {
    changer(1);
  });
  document.getElementById('bilan-aujourdhui').addEventListener('click', function () {
    debut = lundiDe(new Date());
    afficher();
  });

  document.getElementById('bouton-bilan').addEventListener('click', function () {
    debut = lundiDe(new Date());
    afficher();
    afficherPage('page-bilan');
  });

  document.getElementById('retour-bilan').addEventListener('click', function () {
    afficherPage('page-accueil');
  });
    function enregistrerBilan(debutSemaine, r) {
    const bilans = lire('tria_bilans');
    bilans[cle(debutSemaine)] = {
      enregistre: new Date().toISOString(),
      chiffres: r,
      commentaire: commentaire(r)
    };
    localStorage.setItem('tria_bilans', JSON.stringify(bilans));
  }

  function verifierBilan() {
    const aujourdhui = new Date();
    const lundi = lundiDe(aujourdhui);
    const precedent = new Date(lundi);
    precedent.setDate(lundi.getDate() - 7);

    const bilans = lire('tria_bilans');
    if (!bilans[cle(precedent)]) {
      const r = calculer(precedent);
      if (r.joursTravailles > 0) enregistrerBilan(precedent, r);
    }

    const dimanche = aujourdhui.getDay() === 0;
    document.getElementById('bilan-pret').classList.toggle('cachee', !dimanche);
    if (dimanche) enregistrerBilan(lundi, calculer(lundi));
  }

  document.getElementById('bilan-pret').addEventListener('click', function () {
    document.getElementById('bouton-bilan').click();
  });

  verifierBilan();
})();