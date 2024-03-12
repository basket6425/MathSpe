function calculateNbBitsForExponentAndMantissa(totalBits) {
  const bitsForSign = 1;
  let bitsForExponent, bitsForMantissa;

  //bitsForExponent = (totalBits >= 32) ? round(4 * Math.log2(totalBits)) - 13 : 3*Math.log2(totalBits)-7;

  bitsForExponent = Math.round(Math.pow((Math.log2(totalBits) - 1), 3/2)); //https://stackoverflow.com/questions/62631242/is-there-a-formula-to-find-the-numbers-of-bits-for-either-exponent-or-significan/69251896#69251896

  console.log(bitsForExponent);
  // if(totalBits > 32) {
  //   bitsForExponent = Math.round(4 * Math.log2(totalBits)) - 13;
  // } else {
  //   bitsForExponent = Math.round(3 * Math.log2(totalBits)) - 7; //https://stackoverflow.com/questions/50594009/relationships-between-128-64-and-32-bit-ieee-754-floating-point-numbers
  // }

  // if (totalBits <= 16) {
  //     bitsForExponent = 5;
  // } else if (totalBits <= 35) {
  //     bitsForExponent = 8;
  // } else {
  //     bitsForExponent = Math.round(4 * Math.log2(totalBits)) - 13; //https://en.wikipedia.org/wiki/IEEE_754#Binary
  // }

  bitsForMantissa = totalBits - bitsForExponent - bitsForSign;

  return { bitsForExponent, bitsForMantissa };
}

function encode(floatNum, mantissaDigits, exponentDigits) {
  const sign = floatNum < 0 ? 1 : 0;
  floatNum = Math.abs(floatNum);
  const exponent = Math.floor(Math.log2(floatNum));
  const bias = Math.pow(2, exponentDigits-1)-1;
  let mantissa = floatNum / Math.pow(2, exponent) - 1;
  console.log(exponentDigits);
  let exponentBinary = (exponent + bias).toString(2).padStart(exponentDigits, '0');

  let mantissaBinary = "";
  for (let i = 0; i < mantissaDigits; i++) {
      mantissa *= 2;
      if (mantissa >= 1) {
          mantissaBinary += "1";
          mantissa -= 1;
      } else {
          mantissaBinary += "0";
      }
  }

  mantissaBinary = mantissaBinary.padEnd(mantissaDigits, '0');

  let binaryNumber = sign.toString() + " " + exponentBinary + " " + mantissaBinary;

  return { sign, mantissaBinary, exponentBinary, binaryNumber, bias };
}

function decode(binaryString, bias) {
  const components = binaryString.split(' ');

  const sign = parseInt(components[0], 2);
  const exponentBinary = components[1];
  const mantissaBinary = components[2];

  const exponent = parseInt(exponentBinary, 2) - bias;

  let mantissa = 1;
  for (let i = 0; i < mantissaBinary.length; i++) {
      mantissa += parseInt(mantissaBinary[i], 2) * Math.pow(2, -(i + 1));
  }

  const floatNum = sign === 0 ? mantissa * Math.pow(2, exponent) : -mantissa * Math.pow(2, exponent);

  return floatNum;
}


function convertToBinary(inputValue, totalBits) {
  const { bitsForExponent, bitsForMantissa } = calculateNbBitsForExponentAndMantissa(totalBits);
  const { sign, mantissaBinary, exponentBinary, binaryNumber, bias } = encode(inputValue, bitsForMantissa, bitsForExponent);

  return {
      sign,
      exponent: exponentBinary,
      mantissa: mantissaBinary,
      binary: binaryNumber,
      bias
  };
}

function displayBinaryResult(result1, result2) {
  let outputTable = "<table border='1'><tr><th>Signe</th><th>Exposant</th><th>Mantisse</th><th>Nombre binaire</th></tr>";
  outputTable += "<tr><td>" + result1.sign + "</td><td>" + result1.exponent + "</td><td>" + result1.mantissa + "</td><td>" + result1.binary + "</td></tr>";
  outputTable += "<tr><td>" + result2.sign + "</td><td>" + result2.exponent + "</td><td>" + result2.mantissa + "</td><td>" + result2.binary + "</td></tr>";
  outputTable += "</table>";
  document.getElementById("outputTable").innerHTML = outputTable;
}

function displayFloatResult(floatResult1, floatResult2) {
  document.getElementById("outputFloat").innerText = "X flottant décodé : " + floatResult1 + "\nY flottant décodé : " + floatResult2;
}

function convertInputToBinary() {
  const inputValue1 = parseFloat(document.getElementById("number1Input").value);
  const inputValue2 = parseFloat(document.getElementById("number2Input").value);
  const totalBits = parseInt(document.getElementById("bitsInput").value);

  if (totalBits <= 0) {
      alert("Le nombre de bits doit être supérieur à zéro.");
      return;
  }

  const binaryResult1 = convertToBinary(inputValue1, totalBits);
  const floatResult1 = decode(binaryResult1.binary.toString(), binaryResult1.bias);
  const binaryResult2 = convertToBinary(inputValue2, totalBits);
  const floatResult2 = decode(binaryResult2.binary.toString(), binaryResult2.bias);

  displayFloatResult(floatResult1, floatResult2);
  displayBinaryResult(binaryResult1, binaryResult2);
}

function binaryMax(a, b) 
{
    // Vérification de la longueur des chaînes de caractères
    if (a.length != b.length) {
        return a.length > b.length ? a : b;
    }
    
    // Comparaison bit à bit
    for (let i = 0; i < a.length; i++) {
        if (a[i] == b[i]) {
        continue;
        }
        
        return a[i] > b[i] ? a : b;
    }
    
    // Si les deux nombres sont égaux, retourner l'un des deux
    return a;
}

function binaryAddition(a, b) 
{
    let result = '';
    let carry = 0;
    
    // On complète les deux chaînes avec des zéros pour qu'elles aient la même longueur
    const maxLength = Math.max(a.length, b.length);
    a = a.padStart(maxLength, '0');
    b = b.padStart(maxLength, '0');
  
    // On parcourt les chiffres de droite à gauche et on ajoute les chiffres avec la retenue
    for (let i = maxLength - 1; i >= 0; i--) {
      const sum = parseInt(a[i]) + parseInt(b[i]) + carry;
      result = (sum % 2).toString() + result;
      carry = Math.floor(sum / 2);
    }
  
    // Si on a une retenue à la fin, on l'ajoute au résultat
    if (carry > 0) 
    {
        result = carry.toString() + result;
    }
    
    return result;
}

function complement2(binary) 
{
    // On commence par inverser tous les bits
    let inverted = "";
    for (let i = 0; i < binary.length; i++) 
    {
        if (binary[i] == "0") 
        {
        inverted += "1";
        } 
        else if (binary[i] == "1") 
        {
        inverted += "0";
        }
    }

    // ajout un pour finir le complement a 2
    return binaryAddition(inverted, '1');
}

function add()
{
  const inputValue1 = parseFloat(document.getElementById("number1Input").value);
  const inputValue2 = parseFloat(document.getElementById("number2Input").value);
  const totalBits = parseInt(document.getElementById("bitsInput").value);

  const length = calculateNbBitsForExponentAndMantissa(totalBits)

  //Coversion des 2 nombres
  const nb1 = convertToBinary(inputValue1, totalBits);
  const nb2 = convertToBinary(inputValue2, totalBits);

  // Extraction des exposants
  let exA = nb1.exponent;
  let exB = nb2.exponent
  
  // Extraction des mantisses
  let mantisseA = nb1.mantissa;
  let mantisseB = nb2.mantissa;

  // Extraction des signes
  let signA = nb1.sign;
  let signB = nb2.sign;
  
  // Recuperation du plus grand exposants
  let maxEx = binaryMax(exA, exB);
  let maxMant = "";
  let maxSign = "";
  
  let minEx = "";
  let minMant = "";
  let minSign = "";
  
  // Attribution du min et du max
  if(maxEx == exA)
  {
      maxMant = mantisseA;
      maxSign = signA;
      
      minEx = exB;
      minMant = mantisseB;
      minSign = signB;
  }
  else
  {        
      maxMant = mantisseB;
      maxSign = signB;

      minEx = exA;
      minMant = mantisseA;
      minSign = signA;
  }
  
  // Égalisation des exposants
  while(maxEx != minEx)
  {
      minEx = binaryAddition(minEx, '1');
      
      minMant = "0" + minMant;
  }
  
  // Resize de la mantisse
  let newMinMant = minMant.substring(0, length.bitsForMantissa + 1);

  // arrondit la mantisse si nécessaire
  if (minMant[length.bitsForMantissa + 1] == "1") 
  {
      let next = length.bitsForMantissa;
      while (newMinMant[next] == "1") 
      {
          next--;
      }
      
      newMinMant = (newMinMant.substring(0, next) + "1").padEnd(length.bitsForMantissa, '0');
  }

  let finMantisse = "";

  // Si même signe, addition simple
  if(signA == signB)
  {
      finMantisse = binaryAddition(maxMant, newMinMant);
      
      finMantisse = finMantisse.substring(1);
      
      if(finMantisse.length != length.bitsForMantissa)
      {
          let dif = finMantisse.length - length.bitsForMantissa;           

          for (let i = 0; i < dif; i++) 
          {
              maxEx = binaryAddition(maxEx, '1');    
          }
          
          finMantisse = finMantisse.substring(0, length.bitsForMantissa);
      }
  }
  else // Sinon, complement à 2 du plus petit des deux chiffres
  {
      let comp2 = complement2(newMinMant);

      finMantisse = binaryAddition(maxMant, comp2);

      if(finMantisse.length > maxMant.length)
      {
          finMantisse = finMantisse.substring(1);
      }

      let ex = parseInt(maxEx, 2);

      while(finMantisse[0] != 1 && finMantisse.length > 0)
      {
          ex--;

          finMantisse = finMantisse.substring(1);
      }

      // Permet de definir si c'est 0
      if(finMantisse.length == 0 && maxEx == minEx)
      {
          maxEx = "0".padEnd(length.bitsForExponent, '0');
          finMantisse = "0".padEnd(length.bitsForMantissa, '0');
      }
      else
      {
          maxEx = ex.toString(2).padStart(length.bitsForExponent, '0');
          finMantisse = finMantisse.substring(1).padEnd(length.bitsForMantissa, '0');
      }    
  }

  let finalFloatArray = new Array(totalBits).fill(0);

  finalFloatArray[0] = maxSign;

  // ajoute la mantisse au tableau binaire
  for (let i = 0; i < length.bitsForMantissa; i++) 
  {
      finalFloatArray[1 + length.bitsForExponent + i] = finMantisse[i];
  }
  
  // ajoute l'exposant au tableau binaire
  for (let i = 0; i < length.bitsForExponent; i++) 
  {
      finalFloatArray[1 + i] = maxEx[i];
  }

  bias = Math.pow(2, length.bitsForExponent-1)-1;
  let strFinal = finalFloatArray.join(' ')
  let finalFloat = decode(strFinal, bias)

  document.getElementById("outputAdd").innerText = "Résultat : " + finalFloat;
}