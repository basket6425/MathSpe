function calculateNbBitsForExponentAndMantissa(totalBits) {
  const bitsForSign = 1;
  let bitsForExponent, bitsForMantissa;

  if (totalBits <= 16) {
      bitsForExponent = 5;
  } else if (totalBits <= 35) {
      bitsForExponent = 8;
  } else {
      bitsForExponent = Math.round(4 * Math.log2(totalBits)) - 13; //https://en.wikipedia.org/wiki/IEEE_754#Binary
  }

  bitsForMantissa = totalBits - bitsForExponent - bitsForSign;

  return { bitsForExponent, bitsForMantissa };
}

function encode(floatNum, mantissaDigits, exponentDigits) {
  const sign = floatNum < 0 ? 1 : 0;
  floatNum = Math.abs(floatNum);
  const exponent = Math.floor(Math.log2(floatNum));
  let mantissa = floatNum / Math.pow(2, exponent) - 1;

  let exponentBinary = (exponent + 127).toString(2).padStart(exponentDigits, '0');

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

  return { sign, mantissaBinary, exponentBinary, binaryNumber };
}

function decode(binaryString) {
  const components = binaryString.split(' ');

  const sign = parseInt(components[0], 2);
  const exponentBinary = components[1];
  const mantissaBinary = components[2];

  const exponent = parseInt(exponentBinary, 2) - 127;
  console.log(mantissaBinary);

  let mantissa = 1;
  for (let i = 0; i < mantissaBinary.length; i++) {
      mantissa += parseInt(mantissaBinary[i], 2) * Math.pow(2, -(i + 1));
  }

  const floatNum = sign === 0 ? mantissa * Math.pow(2, exponent) : -mantissa * Math.pow(2, exponent);

  return floatNum;
}


function convertToBinary(inputValue, totalBits) {
  const { bitsForExponent, bitsForMantissa } = calculateNbBitsForExponentAndMantissa(totalBits);
  const { sign, mantissaBinary, exponentBinary, binaryNumber } = encode(inputValue, bitsForMantissa, bitsForExponent);

  return {
      sign,
      exponent: exponentBinary,
      mantissa: mantissaBinary,
      binary: binaryNumber
  };
}

function displayBinaryResult(result) {
  let outputTable = "<table border='1'><tr><th>Signe</th><th>Exposant</th><th>Mantisse</th><th>Nombre binaire</th></tr>";
  outputTable += "<tr><td>" + result.sign + "</td><td>" + result.exponent + "</td><td>" + result.mantissa + "</td><td>" + result.binary + "</td></tr>";
  outputTable += "</table>";
  document.getElementById("outputTable").innerHTML = outputTable;
}

function displayFloatResult(floatResult) {
  document.getElementById("outputFloat").innerText = "Nombre flottant décodé : " + floatResult;
}

function convertInputToBinary() {
  const inputValue = parseFloat(document.getElementById("numberInput").value);
  const totalBits = parseInt(document.getElementById("bitsInput").value);
  if (totalBits <= 0) {
      alert("Le nombre de bits doit être supérieur à zéro.");
      return;
  }
  const binaryResult = convertToBinary(inputValue, totalBits);
  const floatResult = decode(binaryResult.binary.toString());
  displayFloatResult(floatResult);
  displayBinaryResult(binaryResult);
}