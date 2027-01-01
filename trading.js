(function () {
  const NOMS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

  function cle(d) {
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const j = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + j;
  }

  function lire() {
    try {
      return JSON.parse(localStorage.getItem('tria_trading')) || {};
    } catch (e) {
      return {};
    }
  }

  function lundiDe(d) {
    const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
    return x;
  }

  let debut = lundiDe(new Date());
  let choisi = cle(new Date());

  function afficherCarte() {
    const fait = !!(lire()[cle(new Date())] || {}).travaille;
    document.getElementById('carte-trading').classList.toggle('terminee', fait);
    document.getElementById('statut-trading').textContent = fait ? 'Terminé' : 'À faire';
    mettreAJourProgression();
  }

    function afficher() {
    const donnees = lire();
    const auj = cle(new Date());
    const conteneur = document.getElementById('trading-jours');
    conteneur.innerHTML = '';
    let total = 0;
    let minutes = 0;

    for (let i = 0; i < 7; i++) {
      const d = new Date(debut);
      d.setDate(debut.getDate() + i);
      const c = cle(d);
      const fait = !!(donnees[c] || {}).travaille;
      if (fait) total++;
      minutes += Number((donnees[c] || {}).minutes) || 0;

      const b = document.createElement('button');
      b.className = 'jour-semaine' + (fait ? ' coche' : '') + (c === auj ? ' aujourdhui' : '') + (c === choisi ? ' choisi' : '');
      b.innerHTML = '<span>' + NOMS[i] + '</span><strong>' + d.getDate() + '</strong>';
      b.disabled = c > auj;
      b.addEventListener('click', function () {
        choisi = c;
        afficher();
      });
      conteneur.appendChild(b);
    }

    const courante = cle(debut) === cle(lundiDe(new Date()));
    const fin = new Date(debut);
    fin.setDate(debut.getDate() + 6);
    const f = { day: 'numeric', month: 'short' };
    document.getElementById('trading-semaine').textContent = courante
      ? 'Cette semaine'
      : debut.toLocaleDateString('fr-FR', f) + ' – ' + fin.toLocaleDateString('fr-FR', f);
    document.getElementById('trading-aujourdhui').classList.toggle('cachee', courante);

    const duree = minutes >= 60
      ? Math.floor(minutes / 60) + ' h ' + String(minutes % 60).padStart(2, '0')
      : minutes + ' min';
    document.getElementById('trading-resume').textContent =
      total + '/7 jours travaillés · ' + duree;

    afficherDetail();
    }

  function changer(n) {
    debut.setDate(debut.getDate() + 7 * n);
      const finSemaine = new Date(debut);
  finSemaine.setDate(debut.getDate() + 6);
  const aujourdhui = cle(new Date());
  choisi = (aujourdhui >= cle(debut) && aujourdhui <= cle(finSemaine)) ? aujourdhui : cle(debut);
    afficher();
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
        }, 150);
      }, 400);
    });
    bouton.addEventListener('pointerup', arreter);
    bouton.addEventListener('pointercancel', arreter);
    bouton.addEventListener('pointerleave', arreter);
    bouton.addEventListener('contextmenu', function (e) {
      e.preventDefault();
    });
  }

  document.getElementById('trading-aujourdhui').addEventListener('click', function () {
    debut = lundiDe(new Date());
        choisi = cle(new Date());
    afficher();
  });

  lier('trading-precedent', -1);
  lier('trading-suivant', 1);

  const page = document.getElementById('page-trading');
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

    function afficherDetail() {
    const auj = cle(new Date());
    const panneau = document.getElementById('trading-detail');
    panneau.classList.toggle('cachee', choisi > auj);
    if (choisi > auj) return;

    const j = lire()[choisi] || {};
    const p = choisi.split('-');
    const date = new Date(p[0], p[1] - 1, p[2]);

    document.getElementById('trading-detail-titre').textContent = choisi === auj
      ? "Aujourd'hui"
      : date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

    const bouton = document.getElementById('trading-travaille');
    bouton.textContent = j.travaille ? 'Jour travaillé ✓ (appuyer pour annuler)' : 'Marquer comme travaillé';
    bouton.classList.toggle('fait', !!j.travaille);

    document.getElementById('trading-minutes').value = j.minutes || '';
    document.getElementById('trading-lecon').value = j.lecon || '';
    document.getElementById('trading-notions').value = j.notions || '';
    document.getElementById('trading-notes').value = j.notes || '';
  }

  function sauverChamps(tout) {
    tout[choisi] = tout[choisi] || {};
    tout[choisi].minutes = Number(document.getElementById('trading-minutes').value) || 0;
    tout[choisi].lecon = document.getElementById('trading-lecon').value;
    tout[choisi].notions = document.getElementById('trading-notions').value;
    tout[choisi].notes = document.getElementById('trading-notes').value;
  }

  document.getElementById('trading-travaille').addEventListener('click', function () {
    const tout = lire();
    sauverChamps(tout);
    tout[choisi].travaille = !tout[choisi].travaille;
    localStorage.setItem('tria_trading', JSON.stringify(tout));
    afficher();
    afficherCarte();
  });

  document.getElementById('trading-enregistrer').addEventListener('click', function () {
    const tout = lire();
    sauverChamps(tout);
    localStorage.setItem('tria_trading', JSON.stringify(tout));
    afficher();
    const bouton = document.getElementById('trading-enregistrer');
    bouton.textContent = 'Enregistré ✓';
    setTimeout(function () {
      bouton.textContent = 'Enregistrer';
    }, 1500);
  });
  
  afficher();
  afficherCarte();
})();