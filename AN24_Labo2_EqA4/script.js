// Auteurs : Annen Julien, Berthoud Simon, Devanthéry Noa, Di Benedetto Lorenzo

function f(x) 
{
}

function g(x) 
{
}

// Fonction qui génère des coordonnées pour dessiner une courbe
function getDrawFunc(func, min, max, delta)
{
  let coords = [];
  for (let x = min; x <= max; x += delta) 
  {
    let y = func(x); // Calcule la valeur de y pour chaque x en utilisant func

    coords.push({x : x, y : y}); // Ajoute le point à la liste des coordonnées
  }

  return coords; // Retourne l'ensemble des coordonnées
}

// Variante de getDrawFunc qui prend en compte un paramètre lambda
function getDrawFuncLambda(func, min, max, delta, lambda)
{
  let coords = [];
  for (let x = min; x <= max; x += delta) 
  {
    let y = func(x, lambda); // Utilise func en considérant lambda

    coords.push({x : x, y : y}); // Ajoute le point à la liste des coordonnées
  }

  return coords; // Retourne l'ensemble des coordonnées
}

// Fonction qui implémente la méthode du point fixe pour trouver des racines
function pointFixe(x0, lambda, epsilon, maxIter) 
{
  let x = x0; // Point de départ x0
  let iter = 0; // Compteur d'itérations
  let rootCoords = []; // Stocke les coordonnées des points de racine trouvés
  
  // Boucle jusqu'à ce que la condition d'arrêt soit satisfaite
  while (iter < maxIter && Math.abs(f(x)) > epsilon) 
  {
    let xRoot = x; // Conserve la valeur courante de x
    rootCoords.push([xRoot, xRoot]); // Ajoute la coordonnée (x, x)
    x = g(x, lambda); // Calcule le nouveau x avec la fonction g
    rootCoords.push([xRoot, x]); // Ajoute la nouvelle coordonnée (xRoot, x)
    iter++; // Incrémente le compteur d'itérations
  }
  
  return {root: x, iterations: iter, rootData: rootCoords}; // Retourne les résultats
}

// Fonction principale pour dessiner les graphiques
function draw() 
{
  // Récupération des paramètres utilisateur
  const x0 = parseFloat(document.getElementById("x0").value);
  const lambda = parseFloat(document.getElementById("lambda").value);
  const epsilon = parseFloat(document.getElementById("epsilon").value);
  const maxIter = parseInt(document.getElementById("maxIter").value);

  // Conversion de la fonction saisie en une fonction JavaScript
  const func = document.getElementById("func").value;
  f = new Function('x', 'return ' + func);

  // Définition des limites et du pas de calcul
  const max = 100;
  const min = -max;
  const delta = 0.01;
  
  // Définition des fonctions pour les courbes
  g = new Function('x', 'lambda', 'return x + lambda * f(x)'); // g(x) modifiée pour utiliser f(x)
  const XYCoords = getDrawFunc(x => x, min, max, delta); // Coordonnées pour y = x
  const FXCoords = getDrawFunc(f, min, max, delta); // Coordonnées pour f(x)
  const GXCoords = getDrawFuncLambda(g, min, max, delta, lambda); // Coordonnées pour g(x)

  // Exécution de la méthode du point fixe et enregistrement du résultat
  const result = pointFixe(x0, lambda, epsilon, maxIter);
  console.log(`Root: ${result.root}`);
  console.log(`Iterations: ${result.iterations}`);
  
  // Préparation des données pour Plotly
  const dataRootX = result.rootData.map(d => d[0]);
  const dataRootY = result.rootData.map(d => d[1]);
  
  // Configuration des tracés pour Plotly
  const XY = {x: XYCoords.map(coord => coord.x), y: XYCoords.map(coord => coord.y), mode: 'lines', name: 'y=x'};
  const FX = {x: FXCoords.map(coord => coord.x), y: FXCoords.map(coord => coord.y), mode: 'lines', connectgaps: false, name: 'f(x)'};
  const GX = {x: GXCoords.map(coord => coord.x), y: GXCoords.map(coord => coord.y), mode: 'lines', name: 'g(x)'};
  const res = {x: dataRootX, y: dataRootY, mode: 'lines', name: 'racine'};
  
  // Configuration de l'affichage graphique
  const layout = {title: 'Méthode du point fixe', width: 1600, height: 1000, xaxis: {title: 'x', range: [min, max]}, yaxis: {title: 'y', range: [min, max]}, scrollZoom: true};
  
  // Affichage du graphique avec Plotly
  Plotly.newPlot('plot', [XY, FX, GX, res], layout);
}
