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
function twosComplement(binaryString) {
    let inverted = '';
    for (let i = 0; i < binaryString.length; i++) {
        inverted += binaryString[i] === '0' ? '1' : '0';
    }
    let result = '';
    let carry = 1;
    for (let i = binaryString.length - 1; i >= 0; i--) {
        let bit = inverted[i] === '1' ? 0 : 1;
        bit += carry;
        result = (bit % 2) + result;
        carry = bit > 1 ? 1 : 0;
    }
    return carry === 1 ? '1' + result : result;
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

    // Extract components of floating point numbers
    const sign1 = nb1.sign;
    const sign2 = nb2.sign;
    const exponent1 = nb1.exponent;
    const exponent2 = nb2.exponent;
    let mantissa1 = nb1.mantissa;
    let mantissa2 = nb2.mantissa;

    // Check if numbers are zero  [MARCHE PAS]
    if (exponent1 === "0".repeat(length.bitsForExponent) && mantissa1 === "0".repeat(length.bitsForMantissa)) {
        return nb2;
    }
    if (exponent2 === "0".repeat(length.bitsForExponent) && mantissa2 === "0".repeat(length.bitsForMantissa)) {
        return nb1;
    }

    // Determine the larger exponent among the two numbers
    let largerExponent = parseInt(exponent1, 2) >= parseInt(exponent2, 2) ? exponent1 : exponent2;
    let smallerExponent = largerExponent === exponent1 ? exponent2 : exponent1;

    //[MARCHE PAS] Adjust the mantissa of the number with the smaller exponent
    let adjustedMantissa1 = mantissa1;
    let adjustedMantissa2 = mantissa2;
    while (largerExponent !== smallerExponent) {
        if (largerExponent === exponent1) {
            adjustedMantissa2 = "0" + adjustedMantissa2;
            smallerExponent = (parseInt(smallerExponent, 2) + 1).toString(2).padStart(length.bitsForExponent, "0");
        } else {
            adjustedMantissa1 = "0" + adjustedMantissa1;
            largerExponent = (parseInt(largerExponent, 2) + 1).toString(2).padStart(length.bitsForExponent, "0");
        }
    }

    // Handle negative mantissas with two's complement
    if (sign1 === '1') {
        adjustedMantissa1 = twosComplement(adjustedMantissa1);
    }
    if (sign2 === '1') {
        adjustedMantissa2 = twosComplement(adjustedMantissa2);
    }

    // Add the adjusted mantissas
    let carry = 0;
    let sum = "";
    for (let i = adjustedMantissa1.length - 1; i >= 0; i--) {
        const bit1 = parseInt(adjustedMantissa1[i]);
        const bit2 = parseInt(adjustedMantissa2[i]);
        const bitSum = bit1 + bit2 + carry;
        sum = (bitSum % 2) + sum;
        carry = bitSum >= 2 ? 1 : 0;
    }

    // Normalize the result if necessary
    if (carry === 1) {
        sum = "1" + sum;
        largerExponent = (parseInt(largerExponent, 2) + 1).toString(2).padStart(length.bitsForExponent, "0");
    }

    // Construct the result
    const resultSign = sum[0] === '1' ? '1' : '0'; //FAUX
    const resultExponent = largerExponent;
    const resultMantissa = sum;

    // Construct the final result
    const result = resultSign + resultExponent + resultMantissa;

    // Update HTML output
    let outputA = "<table border='1'><tr><th>Signe</th><th>Exposant</th><th>Mantisse</th><th>Nombre binaire</th></tr>";
    outputA += "<tr><td>" + resultSign + "</td><td>" + resultExponent + "</td><td>" + resultMantissa + "</td><td>" + result + "</td></tr>";
    outputA += "</table>";
    document.getElementById("outputAdd").innerHTML = outputA;

    return result;
}