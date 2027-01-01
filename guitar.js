function cleDuJour() {
  const d = new Date();
  const mois = String(d.getMonth() + 1).padStart(2, '0');
  const jour = String(d.getDate()).padStart(2, '0');
  return d.getFullYear() + '-' + mois + '-' + jour;
}
let jourAffiche = cleDuJour();

function lireGuitare() {
  try {
    return JSON.parse(localStorage.getItem('tria_guitare')) || {};
  } catch (e) {
    return {};
  }
}

function afficherBlocs() {
  const donnees = lireGuitare();
  const duJour = donnees[cleDuJour()] || [];
  const affiche = donnees[jourAffiche] || [];
  const blocs = document.querySelectorAll('.bloc');

  blocs.forEach(function (b) {
    b.classList.toggle('coche', affiche.includes(b.dataset.id));
  });

  const carte = document.getElementById('carte-guitare');
  const statut = document.getElementById('statut-guitare');
  const fini = duJour.length === blocs.length;

  carte.classList.toggle('terminee', fini);
  if (fini) {
    statut.textContent = 'Terminé';
  } else if (duJour.length === 0) {
    statut.textContent = 'À faire';
  } else {
    statut.textContent = duJour.length + '/' + blocs.length + ' blocs';
  }
  mettreAJourProgression();
  afficherHistorique();
}

function basculerBloc(id) {
    if (jourAffiche !== cleDuJour()) return;
  const donnees = lireGuitare();
  const jour = cleDuJour();
  const liste = donnees[jour] || [];
  const position = liste.indexOf(id);

  if (position === -1) {
    liste.push(id);
  } else {
    liste.splice(position, 1);
  }
  donnees[jour] = liste;
  localStorage.setItem('tria_guitare', JSON.stringify(donnees));
  afficherBlocs();
}

document.querySelectorAll('.bloc').forEach(function (b) {
  b.addEventListener('click', function () {
    basculerBloc(b.dataset.id);
  });
});

afficherBlocs();
// Chronomètre : 3 phases (5 + 5 + 20 minutes)
const PHASES = [
  { id: 'echauffement', nom: 'Échauffement', secondes: 300 },
  { id: 'technique', nom: 'Exercice technique', secondes: 300 },
  { id: 'travail', nom: 'Travail', secondes: 1200 }
];

let tempsRestant = 1800;
let intervalle = null;
let enCours = false;

function bip(long) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    osc.connect(ctx.destination);
    osc.frequency.value = 880;
    osc.start();
    osc.stop(ctx.currentTime + (long ? 1.5 : 0.3));
  } catch (e) {}
}

function formater(s) {
  const m = String(Math.floor(s / 60)).padStart(2, '0');
  const sec = String(s % 60).padStart(2, '0');
  return m + ':' + sec;
}

function phaseActuelle() {
  const ecoule = 1800 - tempsRestant;
  let cumul = 0;
  for (let i = 0; i < PHASES.length; i++) {
    cumul += PHASES[i].secondes;
    if (ecoule < cumul) return i;
  }
  return PHASES.length - 1;
}

function cocherBloc(id) {
  const donnees = lireGuitare();
  const jour = cleDuJour();
  const liste = donnees[jour] || [];
  if (!liste.includes(id)) {
    liste.push(id);
    donnees[jour] = liste;
    localStorage.setItem('tria_guitare', JSON.stringify(donnees));
    afficherBlocs();
  }
}

function afficherChrono() {
  document.getElementById('chrono-temps').textContent = formater(tempsRestant);
  const phase = document.getElementById('chrono-phase');
  if (tempsRestant === 1800 && !enCours) {
    phase.textContent = 'Prêt à commencer';
  } else if (tempsRestant === 0) {
    phase.textContent = 'Séance terminée !';
  } else {
    phase.textContent = PHASES[phaseActuelle()].nom;
  }
  document.getElementById('chrono-demarrer').textContent =
    enCours ? 'Pause' : (tempsRestant < 1800 && tempsRestant > 0 ? 'Reprendre' : 'Démarrer');
}

function tic() {
  tempsRestant--;
    ajouterSeconde();
  const ecoule = 1800 - tempsRestant;
  let cumul = 0;
  for (let i = 0; i < PHASES.length; i++) {
    cumul += PHASES[i].secondes;
    if (ecoule === cumul) {
      cocherBloc(PHASES[i].id);
      bip(i === PHASES.length - 1);
    }
  }
  if (tempsRestant <= 0) {
    clearInterval(intervalle);
    enCours = false;
  }
  afficherChrono();
}

document.getElementById('chrono-demarrer').addEventListener('click', function () {
  if (tempsRestant <= 0) return;
  if (enCours) {
    clearInterval(intervalle);
    enCours = false;
  } else {
    intervalle = setInterval(tic, 1000);
    enCours = true;
  }
  afficherChrono();
});

document.getElementById('chrono-reset').addEventListener('click', function () {
  clearInterval(intervalle);
  enCours = false;
  tempsRestant = 1800;
  afficherChrono();
});

afficherChrono();
// Durée réellement pratiquée et historique
function lireDurees() {
  try {
    return JSON.parse(localStorage.getItem('tria_guitare_duree')) || {};
  } catch (e) {
    return {};
  }
}

function ajouterSeconde() {
  const durees = lireDurees();
  const jour = cleDuJour();
  durees[jour] = (durees[jour] || 0) + 1;
  localStorage.setItem('tria_guitare_duree', JSON.stringify(durees));
  afficherDuree();
  afficherHistorique();
}

function afficherDuree() {
  const s = lireDurees()[jourAffiche] || 0;
  const label = jourAffiche === cleDuJour() ? "Pratiqué aujourd'hui : " : 'Pratiqué ce jour : ';
  document.getElementById('chrono-pratique').textContent = label + Math.floor(s / 60) + ' min';
}

function afficherHistorique() {
  const durees = lireDurees();
  const blocs = lireGuitare();
  const tous = Object.keys(durees).concat(Object.keys(blocs));
  const jours = tous.filter(function (j, i) {
    return tous.indexOf(j) === i && ((durees[j] || 0) > 0 || (blocs[j] || []).length > 0);
  });
  jours.sort().reverse();

  const conteneur = document.getElementById('historique-guitare');
  conteneur.innerHTML = '';

  if (jours.length === 0) {
    conteneur.textContent = 'Aucune séance enregistrée.';
    return;
  }

  jours.slice(0, 7).forEach(function (j) {
    const p = j.split('-');
    const date = new Date(p[0], p[1] - 1, p[2]).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
    const minutes = Math.floor((durees[j] || 0) / 60);
    const fini = (blocs[j] || []).length === 3;

    const ligne = document.createElement('div');
    ligne.className = 'ligne-histo' + (fini ? ' fini' : '');
    ligne.textContent = date + ' : ' + minutes + ' min' + (fini ? ' ✓' : '');
    conteneur.appendChild(ligne);
  });
}

afficherDuree();
afficherHistorique();
// Navigation entre les jours
function afficherJour() {
  const aujourdhui = cleDuJour();
  const estAujourdhui = jourAffiche === aujourdhui;
  const p = jourAffiche.split('-');
  const date = new Date(p[0], p[1] - 1, p[2]);

  document.getElementById('jour-affiche').textContent = estAujourdhui
    ? "Aujourd'hui"
    : date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

  document.getElementById('jour-aujourdhui').classList.toggle('cachee', estAujourdhui);
  document.getElementById('chrono-phase').classList.toggle('cachee', !estAujourdhui);
  document.getElementById('chrono-temps').classList.toggle('cachee', !estAujourdhui);
  document.querySelector('.chrono-boutons').classList.toggle('cachee', !estAujourdhui);

  afficherBlocs();
  afficherDuree();
}

function changerJour(n) {
  const p = jourAffiche.split('-');
  const d = new Date(p[0], p[1] - 1, p[2]);
  d.setDate(d.getDate() + n);
  const mois = String(d.getMonth() + 1).padStart(2, '0');
  const jour = String(d.getDate()).padStart(2, '0');
  jourAffiche = d.getFullYear() + '-' + mois + '-' + jour;
  afficherJour();
}

function lierFleche(id, sens) {
  const bouton = document.getElementById(id);
  let attente = null;
  let repetition = null;

  function arreter() {
    clearTimeout(attente);
    clearInterval(repetition);
  }

  bouton.addEventListener('pointerdown', function () {
    changerJour(sens);
    attente = setTimeout(function () {
      repetition = setInterval(function () {
        changerJour(sens);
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

document.getElementById('jour-aujourdhui').addEventListener('click', function () {
  jourAffiche = cleDuJour();
  afficherJour();
});

lierFleche('jour-precedent', -1);
lierFleche('jour-suivant', 1);
afficherJour();

// Balayage de l'écran : droite = jour précédent, gauche = jour suivant
(function () {
  const page = document.getElementById('page-guitare');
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
    changerJour(dx > 0 ? -1 : 1);
  }, { passive: true });
})();