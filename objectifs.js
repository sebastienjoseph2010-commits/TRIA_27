(function () {
  function lire() {
    try {
      return JSON.parse(localStorage.getItem('tria_objectifs')) || {};
    } catch (e) {
      return {};
    }
  }

  function sauver(donnees) {
    localStorage.setItem('tria_objectifs', JSON.stringify(donnees));
  }

  function cleMois(d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
  }

  function debutDuMois() {
    const n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), 1);
  }

  let mois = debutDuMois();
  const UNITES = {
    'guitare-jours': 'jours complets',
    'guitare-minutes': 'min',
    'sport-seances': 'séances',
    'trading-jours': 'jours'
  };

  function lireAutre(nom) {
    try {
      return JSON.parse(localStorage.getItem(nom)) || {};
    } catch (e) {
      return {};
    }
  }

  function mesurer(type, cle) {
    const prefixe = cle + '-';
    let total = 0;
    if (type === 'guitare-jours') {
      const g = lireAutre('tria_guitare');
      Object.keys(g).forEach(function (j) {
        if (j.indexOf(prefixe) === 0 && g[j].length === 3) total++;
      });
    } else if (type === 'guitare-minutes') {
      const d = lireAutre('tria_guitare_duree');
      Object.keys(d).forEach(function (j) {
        if (j.indexOf(prefixe) === 0) total += d[j];
      });
      total = Math.floor(total / 60);
    } else if (type === 'sport-seances') {
      const s = lireAutre('tria_sport');
      Object.keys(s).forEach(function (j) {
        if (j.indexOf(prefixe) === 0 && s[j].length > 0) total++;
      });
    } else if (type === 'trading-jours') {
      const t = lireAutre('tria_trading');
      Object.keys(t).forEach(function (j) {
        if (j.indexOf(prefixe) === 0 && t[j].travaille) total++;
      });
    }
    return total;
  }

  document.getElementById('obj-type').addEventListener('change', function () {
    document.getElementById('obj-cible-zone').classList.toggle('cachee', this.value === 'manuel');
  });
  
  function afficher() {
    const cle = cleMois(mois);
    const liste = lire()[cle] || [];
        liste.forEach(function (o) {
      if (o.type && o.type !== 'manuel') {
        o.valeur = mesurer(o.type, cle);
        o.progression = Math.min(100, Math.round((o.valeur / o.cible) * 100));
      }
    });
    const conteneur = document.getElementById('obj-liste');
    conteneur.innerHTML = '';

    document.getElementById('obj-mois').textContent =
      mois.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
    document.getElementById('obj-aujourdhui').classList.toggle('cachee', cle === cleMois(new Date()));

    const resume = document.getElementById('obj-resume');
    if (liste.length === 0) {
      resume.textContent = 'Aucun objectif pour ce mois.';
      return;
    }
    const moyenne = Math.round(liste.reduce(function (s, o) {
      return s + o.progression;
    }, 0) / liste.length);
    const atteints = liste.filter(function (o) {
      return o.progression >= 100;
    }).length;
    resume.textContent = atteints + '/' + liste.length + ' atteint(s) · avancement moyen ' + moyenne + ' %';

    liste.forEach(function (o) {
      const carte = document.createElement('div');
      carte.className = 'objectif' + (o.progression >= 100 ? ' atteint' : '');

      const titre = document.createElement('p');
      titre.className = 'objectif-titre';
      titre.textContent = o.texte;

      const barre = document.createElement('div');
      barre.className = 'barre';
      const rempli = document.createElement('div');
      rempli.className = 'barre-remplie';
      rempli.style.width = o.progression + '%';
      barre.appendChild(rempli);

      const ligne = document.createElement('div');
      ligne.className = 'objectif-ligne';

      const curseur = document.createElement('input');
      curseur.type = 'range';
      curseur.min = 0;
      curseur.max = 100;
      curseur.step = 5;
      curseur.value = o.progression;

      const valeur = document.createElement('span');
      valeur.className = 'objectif-valeur';
      valeur.textContent = o.progression + ' %';

      curseur.addEventListener('input', function () {
        valeur.textContent = curseur.value + ' %';
        rempli.style.width = curseur.value + '%';
      });

      curseur.addEventListener('change', function () {
        const tout = lire();
        (tout[cle] || []).forEach(function (x) {
          if (x.id === o.id) x.progression = Number(curseur.value);
        });
        sauver(tout);
        afficher();
      });

      const supprimer = document.createElement('button');
      supprimer.textContent = 'Supprimer';
      supprimer.addEventListener('click', function () {
        if (!confirm('Supprimer cet objectif ?')) return;
        const tout = lire();
        tout[cle] = (tout[cle] || []).filter(function (x) {
          return x.id !== o.id;
        });
        sauver(tout);
        afficher();
      });

            if (o.type && o.type !== 'manuel') {
        valeur.classList.add('auto');
        valeur.textContent = o.valeur + '/' + o.cible + ' ' + UNITES[o.type] + ' · ' + o.progression + ' %';
        ligne.appendChild(valeur);
      } else {
        ligne.appendChild(curseur);
        ligne.appendChild(valeur);
            }
      carte.appendChild(titre);
      carte.appendChild(barre);
      carte.appendChild(ligne);
      carte.appendChild(supprimer);
      conteneur.appendChild(carte);
    });
  }

  function changer(n) {
    mois = new Date(mois.getFullYear(), mois.getMonth() + n, 1);
    afficher();
  }

  document.getElementById('obj-precedent').addEventListener('click', function () {
    changer(-1);
  });
  document.getElementById('obj-suivant').addEventListener('click', function () {
    changer(1);
  });
  document.getElementById('obj-aujourdhui').addEventListener('click', function () {
    mois = debutDuMois();
    afficher();
  });

  document.getElementById('obj-ajouter').addEventListener('click', function () {
    const champ = document.getElementById('obj-texte');
    const texte = champ.value.trim();
    if (texte === '') return;
    const cle = cleMois(mois);
    const tout = lire();
    tout[cle] = tout[cle] || [];
        const type = document.getElementById('obj-type').value;
    const cible = Number(document.getElementById('obj-cible').value);
    if (type !== 'manuel' && !(cible > 0)) {
      alert('Entre un nombre à atteindre (par exemple 12).');
      return;
    }
    tout[cle].push({ id: Date.now(), texte: texte, type: type, cible: cible, progression: 0 });
    document.getElementById('obj-cible').value = '';
    sauver(tout);
    champ.value = '';
    afficher();
  });

  document.getElementById('bouton-objectifs').addEventListener('click', function () {
    mois = debutDuMois();
    afficher();
    afficherPage('page-objectifs');
  });

  document.getElementById('retour-objectifs').addEventListener('click', function () {
    afficherPage('page-accueil');
  });
})();