Ajouter le flux Voi de Nantes (ligne ~1358)

Remplacer :

js
  grenoble:  "https://api.voiapp.io/gbfs/fr/6bb6b5dc-1cda-4da7-9216-d3023a0bc54a/v2/358/gbfs.json",
};

par :

js
  grenoble:  "https://api.voiapp.io/gbfs/fr/6bb6b5dc-1cda-4da7-9216-d3023a0bc54a/v2/358/gbfs.json",
  nantes:    "https://api.voiapp.io/gbfs/fr/6bb6b5dc-1cda-4da7-9216-d3023a0bc54a/v2/421/gbfs.json",
};

2. Ajouter le vélo Voi avec son tarif (ligne 60, juste après la ligne voi:)

Ajouter cette ligne après la ligne qui commence par voi: { name: "Voi", :

js
  voi_bk:    { name: "Voi",    short: "Vo", color: "#ff3366", tc: "#fff", unlock: 0,   pMin: 0.21, type: "bike",    label: "Vélo libre",   bat: null, appUrl: "https://apps.apple.com/fr/app/voi-scooters/id1445268803" },

3. Retirer Nantes de la liste « sans vélos libres » (ligne ~3539)

Remplacer :

js
var NO_FREE_BIKES = ["nantes", "rennes", "reims", "nancy", "clermont", "lyon"];

par :

js
var NO_FREE_BIKES = ["rennes", "reims", "nancy", "clermont", "lyon"];

4. Supprimer l'ancien flux Naolib (lignes 1550-1551)

Supprimer ces deux lignes :

js
  nantes:     { name: "Nantes",     color: "#007a4d", service: "Naolib",  pMin: 0.10, freeMins: 30,
    url: "https://api.cyclocity.fr/contracts/nantes/gbfs/gbfs.json" },
