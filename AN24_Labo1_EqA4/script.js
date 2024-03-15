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

// Function to perform two's complement for binary string
function twosComplement(mantissa) {
    //invert
    let invertedMantissa = "";
    for (let i = 0; i < mantissa.length; i++) {
        invertedMantissa += (mantissa[i] === "0") ? "1" : "0";
    }

    // Add 1 to the inverted bits
    let result = "";
    let carry = 1;
    for (let i = invertedMantissa.length - 1; i >= 0; i--) {
        let sum = parseInt(invertedMantissa[i]) + carry;
        result = (sum % 2) + result;
        carry = Math.floor(sum / 2);
    }
    return result;
}

function add() {
    const inputValue1 = parseFloat(document.getElementById("number1Input").value);
    const inputValue2 = parseFloat(document.getElementById("number2Input").value);
    const totalBits = parseInt(document.getElementById("bitsInput").value);

    // Calculate the length for exponent and mantissa
    const length = calculateNbBitsForExponentAndMantissa(totalBits);

    // Convert input values to binary representation
    const nb1 = convertToBinary(inputValue1, totalBits);
    const nb2 = convertToBinary(inputValue2, totalBits);

    // Check if nb1 or nb2 is equal to 0
    if (inputValue1 === 0){
        console.log("nb1 is equal to 0");
        return nb2;
    }
    else if (inputValue2 === 0){
        console.log("nb2 is equal to 0");
        return nb1;
    }

    // Determine the larger exponent among the two numbers
    let largerExponent = parseInt(nb1.exponent, 2) >= parseInt(nb2.exponent, 2) ? nb1.exponent : nb2.exponent;
    let smallerExponent = largerExponent === nb1.exponent ? nb2.exponent : nb1.exponent;

    console.log("START\nNB1 : " + nb1.sign + " " + nb1.exponent + " " + nb1.mantissa + "\nNB2 : " + nb2.sign + " " + nb2.exponent + " " + nb2.mantissa + "\n---------");

    //shift
    if (largerExponent === nb1.exponent){
        while (largerExponent !== smallerExponent){
            nb2.mantissa = "0" + nb2.mantissa;
            smallerExponent = (parseInt(smallerExponent, 2) + 1).toString(2).padStart(nb1.exponent.length, "0");
            nb2.mantissa = nb2.mantissa.slice(0, -1);
        }
        nb2.exponent = smallerExponent;
    } else {
        while (largerExponent !== smallerExponent){
            nb1.mantissa = "0" + nb1.mantissa;
            smallerExponent = (parseInt(smallerExponent, 2) + 1).toString(2).padStart(nb1.exponent.length, "0");
            nb1.mantissa = nb1.mantissa.slice(0, -1);
        }
        nb1.exponent = smallerExponent;
    }

    console.log("AFTER 2 SHIFT\nNB1 : " + nb1.sign + " " + nb1.exponent + " " + nb1.mantissa + "\nNB2 : " + nb2.sign + " " + nb2.exponent + " " + nb2.mantissa + "\n---------");

    // Handle negative mantissas with two's complement
    if (nb1.sign == 1){
        nb1.sign = "0";
        nb1.mantissa = twosComplement(nb1.mantissa);
    }
    if (nb2.sign == 1){
        nb2.sign = "0";
        nb2.mantissa = twosComplement(nb2.mantissa);
    }

    console.log("AFTER 2 COMPLEMENT\nNB1 : " + nb1.sign + " " + nb1.exponent + " " + nb1.mantissa + "\nNB2 : " + nb2.sign + " " + nb2.exponent + " " + nb2.mantissa + "\n---------");

    let res = "";
    let carry = 0;
    // On parcourt les chiffres de droite à gauche et on ajoute les chiffres avec la retenue
    for (let i = nb1.mantissa.length - 1; i >= 0; i--) {
        const sum = parseInt(nb1.mantissa[i]) + parseInt(nb2.mantissa[i]) + carry;
        res = (sum % 2).toString() + res;
        carry = Math.floor(sum / 2);
    }
    // Si on a une retenue à la fin, on l'ajoute au résultat
    /*if (carry > 0) {
        res = carry.toString() + res;
        res.slice(0, -1);
    }*/
    console.log("AFTER ADD (result) : " + res);

    // Normalize the result if necessary
    if (carry == 1) {
        res = "1" + res;
        console.log("CARRY");
        largerExponent = (parseInt(largerExponent, 2) + 1).toString(2).padStart(length.bitsForExponent, "0");
    }

    // Construct the result
    const resultSign = nb1.sign;
    const resultExponent = largerExponent;
    const resultMantissa = res;

    const result = resultSign + " " + resultExponent + " " + resultMantissa;
    const decodeResult = decode(result, nb1.bias);

    // Update HTML output
    let outputA = "<table border='1'><tr><th>Signe</th><th>Exposant</th><th>Mantisse</th><th>Float</th></tr>";
    outputA += "<tr><td>" + resultSign + "</td><td>" + resultExponent + "</td><td>" + resultMantissa + "</td><td>" + decodeResult + "</td></tr>";
    outputA += "</table>";
    document.getElementById("outputAdd").innerHTML = outputA;

    return result;
}