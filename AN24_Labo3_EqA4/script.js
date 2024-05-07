const augmentedMatrix = [];
const M = [];
let det = 1;

function run() 
{
  //Get the file name
  const fileSelect = document.getElementById('file-select');
  const fileName = fileSelect.value;

  //Open the file and read its content in json 
  fetch(fileName)
  .then(response => response.json())
  .then(data => 
    {
      clearTable();
      
      //Save the begining time
      const start = Date.now();

      det = 1;
      let swapCount = 0;

      augmentedMatrix.length = 0;
      M.length = 0;

      //Extract data from JSON
      const n = data.n[0];
      const A = data.A;
      const B = data.B;

      //Create an augmented matrix
      for (let i = 0; i < n; i++) 
      {
        const row = [];
        
        for (let j = 0; j < n; j++) 
        {
          row.push(A[i*n + j]);
        }
        
        row.push(B[i]);
        M.push(row.slice());
        augmentedMatrix.push(row);
      }

      //Apply the Gaussian method
      for (let i = 0; i < n; i++) 
      {
        //Find the maximum pivot in the current column
        let maxRow = i;
        for (let j = i+1; j < n; j++) 
        {
          if (Math.abs(augmentedMatrix[j][i]) > Math.abs(augmentedMatrix[maxRow][i])) 
          {
            maxRow = j;
          }
        }

        //Swap the lines to have the maximum pivot at the top
        if (maxRow !== i) 
        {
          for (let j = 0; j < n; j++) 
          {
            const temp = augmentedMatrix[i];
            augmentedMatrix[i] = augmentedMatrix[maxRow];
            augmentedMatrix[maxRow] = temp;
          }
          swapCount++;
        }

        //Eliminate the elements below the pivot
        for (let j = i+1; j < n; j++) 
        {
          let ratio = 0;

          if(augmentedMatrix[i][i] != 0)
          {
            ratio = augmentedMatrix[j][i] / augmentedMatrix[i][i];
          }

          for (let k = i+1; k <= n; k++)
          {
            augmentedMatrix[j][k] -= ratio * augmentedMatrix[i][k];
          }
        }
      }

      //Solve the system by going back from the last line
      const solution = [];
      for (let i = n-1; i >= 0; i--) 
      {
        let sum = 0;
        for (let j = i+1; j < n; j++) 
        {
          sum += augmentedMatrix[i][j] * solution[n-j-1];
        }
        solution.push((augmentedMatrix[i][n] - sum) / augmentedMatrix[i][i]);
      }

      solution.reverse();

      //Calculate the determinant
      for (let i = 0; i < n; i++) {
        det *= augmentedMatrix[i][i];
      }

      //Reverse the sign of the determinant if line exchanges have been made
      if (swapCount % 2 !== 0) {
        det = -det;
      }

      //Save the ending time and calculate the differencies to get the real time
      const end = Date.now();
      console.log(`Le temps d'exécution est de ${end - start} ms`);
      console.log(`Le déterminant est de ${det}`);

      document.getElementById("time").innerHTML = `Le temps d'exécution est de ${end - start} ms`;
      document.getElementById("det").innerHTML = `Le déterminant est de ${det}`;

      //If there is only one solution
      if(det != 0)
      {
        //Display the solution
        let resultDiv = document.getElementById("result");
        resultDiv.innerHTML = "";
        
        const tol = 0.0001
        
        //Check if the values found are correct 
        if(checkResult(M, n, B, solution, tol))
        {
          console.log("valeurs correctes");
          resultDiv.innerHTML = "<p>Les valeurs suivantes ont été testées et sont correctes (à la tolérence " + tol + " près)</p>";
        }
        else
        {
          console.log("valeurs incorrectes");
          resultDiv.innerHTML = "<p>Les valeurs suivantes ont été testées et sont incorrectes</p>";
        }
        
        //Display the values from x1 to xn
        for (let i = 0; i < n; i++) 
        {
          resultDiv.innerHTML += `<p>x${i+1} = ${solution[i]}</p>`;
        }
      }
      else
      {
        document.getElementById("result").innerHTML = "Le déterminant ayant une valeur de 0, le système admet soit aucune solution, soit une infinité de solutions";
      }

    })
    .catch(error => 
    {
      console.error(error);
      alert("Une erreur est survenu lors de la lecture du fichier");
    });
}

//Display the matrix passed in parameter in the given section 
function display(matrix, div) 
{
  if (matrix.length == 0) 
  {
    console.log("Matrice vide");
    document.getElementById(div).innerHTML = "<p>Matrice vide</p>";
    return;
  }

  const n = matrix.length;
  const m = matrix[0].length;

  let table = '<table>';
  for (let i = 0; i < n; i++) 
  {
    table += '<tr>';
    for (let j = 0; j < m; j++) 
    {
      table += '<td>' + matrix[i][j].toFixed(2) + '</td>';
    }
    table += '</tr>';
  }
  table += '</table>';
  document.getElementById(div).innerHTML = table;
}

//Check if the values found are correct 
function checkResult(A, n, B, solX, tol) 
{
  for (let i = 0; i < n; i++) {
    let somme = 0;
    
    for (let j = 0; j < n; j++) 
    {
      somme += A[i][j] * solX[j];
    }

    if (Math.abs(somme - B[i]) > tol) {
      return false;
    }
  }
  return true;
}

function displayMatrix() 
{
  display(M, 'matrix');
}

function displayAugmentedMatrix() 
{
  display(augmentedMatrix, 'matrix');
}

//Empty the matrix display divs
function clearTable() 
{
  document.getElementById('matrix').innerHTML = "";
  document.getElementById('matrix-augmented').innerHTML = "";
}