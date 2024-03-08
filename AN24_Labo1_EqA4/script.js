
//CHANGER LES VAR EN LET/CONST

function decimalToBinaryNormalized(inputValue) {
  var sign = inputValue < 0 ? 1 : 0;

  //Extraction de la partie entière et fractionnaire
  var integerPart = Math.abs(Math.floor(inputValue));
  var fractionPart = Math.abs(inputValue) - Math.abs(integerPart);

  //Conversion de la partie entière en binaire
  var integerBinary = integerPart.toString(2);

  //Conversion de la partie fractionnaire en binaire
  var fractionBinary = '';
  if (fractionPart !== 0) {
      fractionBinary += '.';
      while (fractionPart !== 0 && fractionBinary.length <= 24) {
          fractionPart *= 2;
          fractionBinary += Math.floor(fractionPart);
          fractionPart -= Math.floor(fractionPart);
      }
  }

  //PAS SUR QU'IL FASSE LE FAIRE : Si la partie entière est zéro, ajoute un '0' explicite 
  if (integerBinary === '') {
      integerBinary = '0';
  }

  //Concaténation de la partie entière et fractionnaire
  var binaryValue = integerBinary + fractionBinary;

  //Normalisation
  var exponent = 0;
  while (binaryValue[0] !== '1' && binaryValue !== '0') {
      binaryValue = binaryValue.slice(1);
      exponent--;
  }
  if (binaryValue !== '0') {
      binaryValue = binaryValue.slice(1); //Supprime le bit caché '1'
  }

  //Ajustement de l'exposant pour garder la mantisse entre [0.5, 1[
  if (binaryValue !== '0') {
      exponent += 127;
  }

  //Formatage de l'exposant sur 8 bits
  var exponentBinary = (exponent).toString(2).padStart(8, '0');

  //Formatage de la mantisse sur 23 bits
  var mantissaBinary = binaryValue.slice(0, 23).padEnd(23, '0');

  //Met le résultat sous forme d'objet
  return {
      sign: sign,
      exponent: exponentBinary,
      mantissa: mantissaBinary
  };
}

function convertToBinaryNormalized() {
  var inputValue = parseFloat(document.getElementById("numberInput").value);
  var result = decimalToBinaryNormalized(inputValue);

  //Affichage dans un tableau HTML
  var outputTable = "<table border='1'><tr><th>Signe</th><th>Exposant</th><th>Mantisse</th></tr>";
  outputTable += "<tr><td>" + result.sign + "</td><td>" + result.exponent + "</td><td>" + result.mantissa + "</td></tr>";
  outputTable += "</table>";

  document.getElementById("outputTable").innerHTML = outputTable;
}