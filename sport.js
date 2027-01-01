(function () {
  function cle(d) {
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const j = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + j;
  }

  function versDate(c) {
    const p = c.split('-');
    return new Date(p[0], p[1] - 1, p[2]);
  }

  function lireSport() {
    try {
      return JSON.parse(localStorage.getItem('tria_sport')) || {};
    } catch (e) {
      return {};
    }
  }

  let jour = cle(new Date());
  let selection = [];

  const boutons = document.querySelectorAll('.partie');
  const boutonValider = document.getElementById('sport-valider');

  function estAujourdhui() {
    return jour === cle(new Date());
  }

  function afficherCarte() {
    const fait = (lireSport()[cle(new Date())] || []).length > 0;
    document.getElementById('carte-sport').classList.toggle('terminee', fait);
    document.getElementById('statut-sport').textContent = fait ? 'Terminé' : 'À faire';
    mettreAJourProgression();
  }

  function afficherSelection() {
    boutons.forEach(function (b) {
      b.classList.toggle('choisie', selection.includes(b.dataset.id));
    });
    const enregistre = (lireSport()[jour] || []).length > 0;
    boutonValider.textContent = enregistre ? 'Mettre à jour la séance' : 'Valider la séance';
  }

  function afficherHistorique() {
    const donnees = lireSport();
    const jours = Object.keys(donnees).filter(function (j) {
      return donnees[j].length > 0;
    }).sort().reverse();

    const conteneur = document.getElementById('historique-sport');
    conteneur.innerHTML = '';

    if (jours.length === 0) {
      conteneur.textContent = 'Aucune séance enregistrée.';
      return;
    }

    jours.slice(0, 7).forEach(function (j) {
      const date = versDate(j).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
      const ligne = document.createElement('div');
      ligne.className = 'ligne-histo';
      ligne.textContent = date + ' : ' + donnees[j].join(', ');
      conteneur.appendChild(ligne);
    });
  }

  function afficherJour() {
    const auj = estAujourdhui();
    selection = (lireSport()[jour] || []).slice();

    document.getElementById('sport-jour-affiche').textContent = auj
      ? "Aujourd'hui"
      : versDate(jour).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

    document.getElementById('sport-aujourdhui').classList.toggle('cachee', auj);
    boutonValider.classList.toggle('cachee', !auj);
    afficherSelection();
  }

  function changer(n) {
    const d = versDate(jour);
    d.setDate(d.getDate() + n);
    jour = cle(d);
    afficherJour();
  }

  function lier(id, sens) {
    const bouton = document.getElementById(id);
    let attente = null;
    let repetition = null;

    function arreter() {
      clearTimeout(attente);
      clearInterval(repetition);
    }

    bouton.addEventListener('pointerdown', function () {
      changer(sens);
      attente = setTimeout(function () {
        repetition = setInterval(function () {
          changer(sens);
        }, 120);
      }, 400);
    });
    bouton.addEventListener('pointerup', arreter);
    bouton.addEventListener('pointercancel', arreter);
    bouton.addEventListener('pointerleave', arreter);
    bouton.addEventListener('contextmenu', function (e) {
      e.preventDefault();
    });
  }

  boutons.forEach(function (b) {
    b.addEventListener('click', function () {
      if (!estAujourdhui()) return;
      const id = b.dataset.id;
      const position = selection.indexOf(id);
      if (position === -1) {
        selection.push(id);
      } else {
        selection.splice(position, 1);
      }
      afficherSelection();
    });
  });

  boutonValider.addEventListener('click', function () {
    if (!estAujourdhui()) return;
    const donnees = lireSport();
    if (selection.length === 0) {
      delete donnees[jour];
    } else {
      donnees[jour] = selection.slice();
    }
    localStorage.setItem('tria_sport', JSON.stringify(donnees));
    afficherSelection();
    afficherHistorique();
    afficherCarte();
  });

  document.getElementById('sport-aujourdhui').addEventListener('click', function () {
    jour = cle(new Date());
    afficherJour();
  });

  lier('sport-precedent', -1);
  lier('sport-suivant', 1);

  const page = document.getElementById('page-sport');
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

  afficherJour();
  afficherHistorique();
  afficherCarte();
})();