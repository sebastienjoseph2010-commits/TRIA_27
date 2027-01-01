(function () {
  const BLOCS = { echauffement: 'Échauffement', technique: 'Exercice technique', travail: 'Travail' };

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

  function debutDuMois() {
    const n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), 1);
  }

  let mois = debutDuMois();
  let choisi = cle(new Date());

  function donnees() {
    return {
      guitare: lire('tria_guitare'),
      durees: lire('tria_guitare_duree'),
      sport: lire('tria_sport'),
      trading: lire('tria_trading')
    };
  }

  function activites(c, d) {
    return {
      g: (d.guitare[c] || []).length > 0 || (d.durees[c] || 0) > 0,
      s: (d.sport[c] || []).length > 0,
      t: !!(d.trading[c] || {}).travaille
    };
  }

  function premiereDate(d) {
    const toutes = Object.keys(d.guitare).concat(Object.keys(d.durees), Object.keys(d.sport), Object.keys(d.trading));
    return toutes.length > 0 ? toutes.sort()[0] : null;
  }

  function afficher() {
    const d = donnees();
    const auj = cle(new Date());
    const debut = premiereDate(d);
    const grille = document.getElementById('cal-grille');
    grille.innerHTML = '';

    const decalage = (mois.getDay() + 6) % 7;
    const nbJours = new Date(mois.getFullYear(), mois.getMonth() + 1, 0).getDate();

    for (let i = 0; i < decalage; i++) {
      grille.appendChild(document.createElement('div'));
    }

    for (let j = 1; j <= nbJours; j++) {
      const date = new Date(mois.getFullYear(), mois.getMonth(), j);
      const c = cle(date);
      const a = activites(c, d);
      const rien = !a.g && !a.s && !a.t;

      const b = document.createElement('button');
      b.className = 'cal-jour' +
        (c === auj ? ' aujourdhui' : '') +
        (c === choisi ? ' choisi' : '') +
        (rien && debut && c >= debut && c < auj ? ' sans' : '');
      b.innerHTML = '<strong>' + j + '</strong><span class="pastilles">' +
        (a.g ? '<i class="p-g"></i>' : '') +
        (a.s ? '<i class="p-s"></i>' : '') +
        (a.t ? '<i class="p-t"></i>' : '') + '</span>';
      b.addEventListener('click', function () {
        choisi = c;
        afficher();
      });
      grille.appendChild(b);
    }

    document.getElementById('cal-mois').textContent =
      mois.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
    const courant = cle(mois) === cle(debutDuMois());
    document.getElementById('cal-aujourdhui').classList.toggle('cachee', courant);

    afficherDetail(d);
  }

  function ligne(conteneur, titre, valeur) {
    const div = document.createElement('div');
    div.className = 'ligne-bilan';
    const a = document.createElement('span');
    a.textContent = titre;
    const b = document.createElement('strong');
    b.textContent = valeur;
    div.appendChild(a);
    div.appendChild(b);
    conteneur.appendChild(div);
  }

  function afficherDetail(d) {
    const conteneur = document.getElementById('cal-detail');
    conteneur.innerHTML = '';

    const p = choisi.split('-');
    const date = new Date(p[0], p[1] - 1, p[2]);
    const titre = document.createElement('h3');
    titre.className = 'sous-titre';
    titre.textContent = date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    conteneur.appendChild(titre);

    const blocs = d.guitare[choisi] || [];
    const min = Math.floor((d.durees[choisi] || 0) / 60);
    ligne(conteneur, 'Guitare',
      blocs.length === 0 && min === 0
        ? '—'
        : blocs.map(function (b) { return BLOCS[b] || b; }).join(', ') + ' · ' + min + ' min');

    const parties = d.sport[choisi] || [];
    ligne(conteneur, 'Sport', parties.length > 0 ? parties.join(', ') : '—');

    const t = d.trading[choisi] || {};
    ligne(conteneur, 'Trading',
      t.travaille
        ? 'Travaillé' + (t.minutes ? ' · ' + t.minutes + ' min' : '') + (t.lecon ? ' · ' + t.lecon : '')
        : '—');
  }

  function changer(n) {
    mois = new Date(mois.getFullYear(), mois.getMonth() + n, 1);
    const aujourdhui = new Date();
    choisi = (mois.getFullYear() === aujourdhui.getFullYear() && mois.getMonth() === aujourdhui.getMonth())
      ? cle(aujourdhui)
      : cle(mois);
    afficher();
  }

  document.getElementById('cal-precedent').addEventListener('click', function () {
    changer(-1);
  });
  document.getElementById('cal-suivant').addEventListener('click', function () {
    changer(1);
  });
  document.getElementById('cal-aujourdhui').addEventListener('click', function () {
    mois = debutDuMois();
    choisi = cle(new Date());
    afficher();
  });

  const page = document.getElementById('page-calendrier');
  let departX = 0;
  let departY = 0;

  page.addEventListener('touchstart', function (e) {
    departX = e.touches[0].clientX;
    departY = e.touches[0].clientY;
  }, { passive: true });

  page.addEventListener('touchend', function (e) {
    const dx = e.changedTouches[0].clientX - departX;
    const dy = e.changedTouches[0].clientY - departY;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    changer(dx > 0 ? -1 : 1);
  }, { passive: true });

  document.getElementById('bouton-calendrier').addEventListener('click', function () {
    mois = debutDuMois();
    choisi = cle(new Date());
    afficher();
    afficherPage('page-calendrier');
  });

  document.getElementById('retour-calendrier').addEventListener('click', function () {
    afficherPage('page-accueil');
  });
})();