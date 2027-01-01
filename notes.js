(function () {
  const CATEGORIES = { idee: 'Idée', difficulte: 'Difficulté', objectif: 'Objectif personnel' };

  function lire() {
    try {
      const n = JSON.parse(localStorage.getItem('tria_notes'));
      return Array.isArray(n) ? n : [];
    } catch (e) {
      return [];
    }
  }

  function sauver(notes) {
    localStorage.setItem('tria_notes', JSON.stringify(notes));
  }

  let enEdition = null;

  const champTexte = document.getElementById('note-texte');
  const champCat = document.getElementById('note-categorie');
  const boutonAjouter = document.getElementById('note-ajouter');
  const boutonAnnuler = document.getElementById('note-annuler');
  const filtre = document.getElementById('note-filtre');

  function remettreFormulaire() {
    enEdition = null;
    champTexte.value = '';
    champCat.value = 'idee';
    boutonAjouter.textContent = 'Ajouter la note';
    boutonAnnuler.classList.add('cachee');
  }

  function afficher() {
    const liste = document.getElementById('notes-liste');
    liste.innerHTML = '';
    const f = filtre.value;
    const notes = lire().filter(function (n) {
      return f === 'toutes' || n.categorie === f;
    }).sort(function (a, b) {
      return b.date.localeCompare(a.date);
    });

    if (notes.length === 0) {
      liste.textContent = 'Aucune note.';
      return;
    }

    notes.forEach(function (n) {
      const carte = document.createElement('div');
      carte.className = 'note';

      const entete = document.createElement('div');
      entete.className = 'note-entete';
      entete.textContent = new Date(n.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) +
        ' · ' + (CATEGORIES[n.categorie] || n.categorie);

      const texte = document.createElement('p');
      texte.className = 'note-texte';
      texte.textContent = n.texte;

      const actions = document.createElement('div');
      actions.className = 'note-actions';

      const modifier = document.createElement('button');
      modifier.textContent = 'Modifier';
      modifier.addEventListener('click', function () {
        enEdition = n.id;
        champTexte.value = n.texte;
        champCat.value = n.categorie;
        boutonAjouter.textContent = 'Enregistrer la modification';
        boutonAnnuler.classList.remove('cachee');
        champTexte.focus();
      });

      const supprimer = document.createElement('button');
      supprimer.textContent = 'Supprimer';
      supprimer.addEventListener('click', function () {
        if (!confirm('Supprimer cette note ?')) return;
        sauver(lire().filter(function (x) {
          return x.id !== n.id;
        }));
        if (enEdition === n.id) remettreFormulaire();
        afficher();
      });

      actions.appendChild(modifier);
      actions.appendChild(supprimer);
      carte.appendChild(entete);
      carte.appendChild(texte);
      carte.appendChild(actions);
      liste.appendChild(carte);
    });
  }

  boutonAjouter.addEventListener('click', function () {
    const texte = champTexte.value.trim();
    if (texte === '') return;
    const notes = lire();

    if (enEdition !== null) {
      notes.forEach(function (n) {
        if (n.id === enEdition) {
          n.texte = texte;
          n.categorie = champCat.value;
        }
      });
    } else {
      notes.push({
        id: Date.now(),
        date: new Date().toISOString(),
        categorie: champCat.value,
        texte: texte
      });
    }
    sauver(notes);
    remettreFormulaire();
    afficher();
  });

  boutonAnnuler.addEventListener('click', remettreFormulaire);
  filtre.addEventListener('change', afficher);

  document.getElementById('bouton-notes').addEventListener('click', function () {
    afficher();
    afficherPage('page-notes');
  });

  document.getElementById('retour-notes').addEventListener('click', function () {
    afficherPage('page-accueil');
  });
})();