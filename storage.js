(function () {
  function toutesLesDonnees() {
    const donnees = {};
    for (let i = 0; i < localStorage.length; i++) {
      const cle = localStorage.key(i);
      if (cle.indexOf('tria_') === 0 && cle !== 'tria_derniere_sauvegarde') {
        donnees[cle] = localStorage.getItem(cle);
      }
    }
    return donnees;
  }

  function dateLocale() {
    const d = new Date();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const j = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + j;
  }

  function afficherDerniere() {
    const d = localStorage.getItem('tria_derniere_sauvegarde');
    document.getElementById('sauvegarde-date').textContent = d
      ? 'Dernière sauvegarde : ' + new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
      : "Aucune sauvegarde pour l'instant.";
  }

  document.getElementById('bouton-sauvegarde').addEventListener('click', function () {
    afficherDerniere();
    afficherPage('page-sauvegarde');
  });

  document.getElementById('retour-sauvegarde').addEventListener('click', function () {
    afficherPage('page-accueil');
  });

  document.getElementById('sauvegarde-exporter').addEventListener('click', function () {
    const contenu = JSON.stringify({
      application: 'TRIA',
      version: 1,
      date: new Date().toISOString(),
      donnees: toutesLesDonnees()
    });
    const blob = new Blob([contenu], { type: 'application/json' });
    const lien = document.createElement('a');
    lien.href = URL.createObjectURL(blob);
    lien.download = 'tria-sauvegarde-' + dateLocale() + '.json';
    document.body.appendChild(lien);
    lien.click();
    document.body.removeChild(lien);

    localStorage.setItem('tria_derniere_sauvegarde', new Date().toISOString());
    afficherDerniere();
  });
    function texteSauvegarde() {
    return JSON.stringify({
      application: 'TRIA',
      version: 1,
      date: new Date().toISOString(),
      donnees: toutesLesDonnees()
    });
  }

  function importer(texte) {
    let sauvegarde;
    try {
      sauvegarde = JSON.parse(texte);
    } catch (e) {
      alert("Ce texte n'est pas une sauvegarde TRIA valide.");
      return;
    }
    if (!sauvegarde || sauvegarde.application !== 'TRIA' || typeof sauvegarde.donnees !== 'object') {
      alert("Ce texte n'est pas une sauvegarde TRIA valide.");
      return;
    }
    const nouvelles = Object.keys(sauvegarde.donnees).filter(function (k) {
      return k.indexOf('tria_') === 0;
    });
    if (nouvelles.length === 0) {
      alert('Cette sauvegarde est vide.');
      return;
    }
    if (!confirm('Importer cette sauvegarde va remplacer toutes les données actuelles de TRIA. Continuer ?')) {
      return;
    }
    const anciennes = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k.indexOf('tria_') === 0 && k !== 'tria_derniere_sauvegarde') anciennes.push(k);
    }
    anciennes.forEach(function (k) {
      localStorage.removeItem(k);
    });
    nouvelles.forEach(function (k) {
      localStorage.setItem(k, sauvegarde.donnees[k]);
    });
    alert('Sauvegarde importée.');
    location.reload();
  }

  document.getElementById('sauvegarde-copier').addEventListener('click', function () {
    const texte = texteSauvegarde();
    const bouton = document.getElementById('sauvegarde-copier');
    function confirmer() {
      localStorage.setItem('tria_derniere_sauvegarde', new Date().toISOString());
      afficherDerniere();
      bouton.textContent = 'Copié ✓';
      setTimeout(function () {
        bouton.textContent = 'Copier ma sauvegarde';
      }, 1500);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(texte).then(confirmer).catch(function () {
        document.getElementById('sauvegarde-texte').value = texte;
        alert('Copie automatique impossible. Le texte est dans la zone du bas : sélectionne-le et copie-le toi-même.');
      });
    } else {
      document.getElementById('sauvegarde-texte').value = texte;
      alert('Copie automatique impossible. Le texte est dans la zone du bas : sélectionne-le et copie-le toi-même.');
    }
  });

  document.getElementById('sauvegarde-fichier').addEventListener('change', function (e) {
    const fichier = e.target.files[0];
    if (!fichier) return;
    const lecteur = new FileReader();
    lecteur.onload = function () {
      importer(lecteur.result);
    };
    lecteur.readAsText(fichier);
    e.target.value = '';
  });

  document.getElementById('sauvegarde-importer').addEventListener('click', function () {
    importer(document.getElementById('sauvegarde-texte').value);
  });

  if (navigator.storage && navigator.storage.persist) {
    navigator.storage.persist();
  }
})();