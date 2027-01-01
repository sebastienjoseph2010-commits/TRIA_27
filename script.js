// Date du jour en français
function afficherDate() {
  const options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
  const date = new Date().toLocaleDateString('fr-FR', options);
  document.getElementById('date-jour').textContent = date;
}

// Progression quotidienne : compte les cartes terminées
function mettreAJourProgression() {
  const total = document.querySelectorAll('.carte').length;
  const finies = document.querySelectorAll('.carte.terminee').length;
  const pourcentage = (finies / total) * 100;

  document.getElementById('texte-progression').textContent =
    finies + '/' + total + ' terminées';
  document.getElementById('barre-remplie').style.width = pourcentage + '%';
    const restantes = [];
  document.querySelectorAll('.carte:not(.terminee) h2').forEach(function (h) {
    const nom = h.textContent.toLowerCase();
    restantes.push(nom.charAt(0).toUpperCase() + nom.slice(1));
  });

  const rappel = document.getElementById('rappel');
  if (restantes.length === 0) {
    rappel.textContent = 'Journée complète ✓';
    rappel.classList.add('complet');
  } else {
    rappel.textContent = "Aujourd'hui, il te reste : " + restantes.join(', ');
    rappel.classList.remove('complet');
  }
}

afficherDate();
mettreAJourProgression();

// Navigation entre les pages
function afficherPage(id) 
{
  document.getElementById('page-accueil').classList.add('cachee');
  document.getElementById('page-guitare').classList.add('cachee');
  document.getElementById('page-sport').classList.add('cachee');
  document.getElementById('page-trading').classList.add('cachee');
  document.getElementById('page-sauvegarde').classList.add('cachee');
    document.getElementById('page-bilan').classList.add('cachee');
    document.getElementById('page-calendrier').classList.add('cachee');
  document.getElementById('page-notes').classList.add('cachee');
    document.getElementById('page-objectifs').classList.add('cachee');
  document.getElementById(id).classList.remove('cachee');
}

document.getElementById('carte-guitare').addEventListener('click', function () {
  afficherPage('page-guitare');
});

document.getElementById('retour-guitare').addEventListener('click', function () {
  afficherPage('page-accueil');
});
document.getElementById('carte-sport').addEventListener('click', function () {
  afficherPage('page-sport');
});

document.getElementById('retour-sport').addEventListener('click', function () {
  afficherPage('page-accueil');
});
document.getElementById('carte-trading').addEventListener('click', function () {
  afficherPage('page-trading');
});

document.getElementById('retour-trading').addEventListener('click', function () {
  afficherPage('page-accueil');
});
document.getElementById('bouton-alarme').addEventListener('click', function () {
  window.location.href = 'intent:#Intent;action=android.intent.action.SHOW_ALARMS;end';
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('service-worker.js').catch(function () {});
  });
}
