/*
Développé par Di Benedetto Lorenzo, Devanthéry Noa, Berthoud Simon et Annen Julien
Equipe AN24_Labo1_EqA4
Dans le cadre du laboratoire 1 du cours 2234.2 Mathématiques spécifiques II
Version finale rendue le 17.03.2024
*/

// Function to calculate the number of bits needed for exponent and mantissa based on total bits
function calculateNbBitsForExponentAndMantissa(totalBits) {
    const bitsForSign = 1;
    let bitsForExponent, bitsForMantissa;
  
    bitsForExponent = Math.round(Math.pow((Math.log2(totalBits) - 1), 3/2)); //https://stackoverflow.com/questions/62631242/is-there-a-formula-to-find-the-numbers-of-bits-for-either-exponent-or-significan/69251896#69251896
    
    bitsForMantissa = totalBits - bitsForExponent - bitsForSign;
  
    return { bitsForExponent, bitsForMantissa };
  }

// Function to encode a float number into binary format
function encode(floatNum, mantissaDigits, exponentDigits) {
    // Determine sign bit
    const sign = floatNum < 0 ? 1 : 0;
    floatNum = Math.abs(floatNum);

    const exponent = Math.floor(Math.log2(floatNum));
    const bias = Math.pow(2, exponentDigits - 1) - 1;
    let mantissa = floatNum / Math.pow(2, exponent) - 1;

    // Convert exponent to binary format
    let exponentBinary = (exponent + bias).toString(2).padStart(exponentDigits, '0');

    // Convert mantissa to binary format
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

    // Pad mantissa to specified number of digits
    mantissaBinary = mantissaBinary.padEnd(mantissaDigits, '0');

    // Combine sign, exponent, and mantissa into binary number
    let binaryNumber = sign.toString() + " " + exponentBinary + " " + mantissaBinary;

    return { sign, mantissaBinary, exponentBinary, binaryNumber, bias };
}

// Function to convert a float number to binary with specified total bits
function floatToBinary(inputValue, totalBits) {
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

function binaryToFloat(binaryString, bias) {
    // Split the binary string into its components: sign, exponent, and mantissa
    const components = binaryString.split(' ');

    const sign = parseInt(components[0], 2);
    const exponentBinary = components[1];
    const mantissaBinary = components[2];

    const exponent = parseInt(exponentBinary, 2) - bias;

    // Initialize the mantissa to 1 (implicit bit)
    let mantissa = 1;

    // Iterate over each bit in the mantissa and calculate its contribution to the float number
    for (let i = 0; i < mantissaBinary.length; i++) {
        mantissa += parseInt(mantissaBinary[i], 2) * Math.pow(2, -(i + 1));
    }

    // Calculate the float number by multiplying the mantissa by 2 raised to the exponent
    const floatNum = sign === 0 ? mantissa * Math.pow(2, exponent) : -mantissa * Math.pow(2, exponent);

    return floatNum;
}

function displayBinaryResult(result, output) {
    console.log(result);
    let outputTable = "<table border='1'><tr><th>Signe</th><th>Exposant</th><th>Mantisse</th><th>Nombre binaire</th></tr>";
    outputTable += "<tr><td>" + result.sign + "</td><td>" + result.exponent + "</td><td>" + result.mantissa + "</td><td>" + result.binary + "</td></tr>";
    outputTable += "</table>";
    document.getElementById(output).innerHTML = "<br>"+outputTable;
}

function displayFloatResult(floatResult, output, name) {
    document.getElementById(output).innerHTML = "<br>" + name + " flottant décodé : " + floatResult
}

// Function to create binary (checkboxes) inputs dynamically based on total bits
function createBinaryInputs() {
    const totalBits = parseInt(document.getElementById("bitsInput").value);
    const binaryInputSection = document.getElementById("binaryInputSection");
    binaryInputSection.innerHTML = "";

    let binaryInputDisplay = "";

    // Loop to create checkboxes for each bit
    for (let i = 0; i < totalBits; i++) {
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.id = "bit" + i;
        checkbox.addEventListener("change", updateBinaryDisplay);
        binaryInputSection.appendChild(checkbox);

        binaryInputDisplay += "0";
    }

    const binaryDisplayElement = document.createElement("div");
    binaryDisplayElement.id = "binaryDisplay";
    binaryDisplayElement.innerHTML = "Nombre binaire : " + binaryInputDisplay;
    binaryInputSection.appendChild(binaryDisplayElement);
}

// Function to update the binary display dynamically
function updateBinaryDisplay() {
    let binaryInputDisplay = "";

    const totalBits = parseInt(document.getElementById("bitsInput").value);
    const { bitsForExponent, bitsForMantissa } = calculateNbBitsForExponentAndMantissa(totalBits);

    for (let i = 0; i < totalBits; i++) {
        const checkbox = document.getElementById("bit" + i);
        if (i == 1 || i == 1 + bitsForExponent)
            binaryInputDisplay += " ";
        binaryInputDisplay += checkbox.checked ? "1" : "0";
    }

    document.getElementById("binaryDisplay").innerHTML = "Nombre binaire : " + binaryInputDisplay;
}

// function called by the first conversion button
function conversionFloatToBinary() {
    const inputValue = parseFloat(document.getElementById("numberXInput").value);
    const totalBits = parseInt(document.getElementById("bitsInput").value);

    if (totalBits <= 0) {
        alert("Le nombre de bits doit être supérieur à zéro.");
        return;
    }
        let binaryResult = 0;
        let floatResult = 0;

    if (inputValue) {
        binaryResult = floatToBinary(inputValue, totalBits);
        floatResult = binaryToFloat(binaryResult.binary.toString(), binaryResult.bias);
    }

    displayFloatResult(floatResult, "outputFloatX", "X");
    displayBinaryResult(binaryResult, "outputBinaryX");
}

// function called by the second conversion button
function conversionBinaryToFloat() {
    const totalBits = parseInt(document.getElementById("bitsInput").value);

    const binaryInput = document.getElementById("binaryDisplay").textContent.slice(-(totalBits+2));
    console.log(binaryInput);

    const { bitsForExponent, bitsForMantissa } = calculateNbBitsForExponentAndMantissa(totalBits);

    const bias = Math.pow(2, bitsForExponent - 1) - 1;
    const floatResult = binaryToFloat(binaryInput, bias);

    document.getElementById("outputFloatFromBinary").innerHTML = "<br>Nombre flottant décodé : " + floatResult;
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

// Retrieve the numbers and convert them for the operations
function getNumbers(mode){
    const inputValue1 = parseFloat(document.getElementById("numberXInput").value);
    const inputValue2 = parseFloat(document.getElementById("numberYInput").value);
    const totalBits = parseInt(document.getElementById("bitsInput").value);

    // Calculate the length for exponent and mantissa
    const length = calculateNbBitsForExponentAndMantissa(totalBits);

    // Convert input values to binary representation
    const nb1 = floatToBinary(inputValue1, totalBits);
    const nb2 = floatToBinary(inputValue2, totalBits);

    // Check if nb1 or nb2 is equal to 0
    if (inputValue1 === 0){
        console.log("nb1 is equal to 0");
        return nb2;
    }
    else if (inputValue2 === 0){
        console.log("nb2 is equal to 0");
        return nb1;
    }

    if (mode == "add"){
        add(nb1,nb2);
    } else if (mode == "sub") {
        sub(nb1, nb2);
    }
}

function add(nb1, nb2) {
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
    // We iterate through the digits from right to left and add the digits along with the carry
    for (let i = nb1.mantissa.length - 1; i >= 0; i--) {
        const sum = parseInt(nb1.mantissa[i]) + parseInt(nb2.mantissa[i]) + carry;
        res = (sum % 2).toString() + res;
        carry = Math.floor(sum / 2);
    }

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
    const decodeResult = binaryToFloat(result, nb1.bias);
    
    const binaryResult = {
        sign: resultSign,
        exponent: resultExponent,
        mantissa: resultMantissa,
        binary: result
    };
    
    console.log("result : " + decodeResult);

    displayBinaryResult(binaryResult, "outputBinaryAdd");
    displayFloatResult(decodeResult, "outputFloatAdd", "Résultat")

}

function sub(nb1, nb2) {
    // Just change the sign and call add for substraction
    nb2.sign = nb2.sign == "1" ? "0" : "1";
    add(nb1, nb2)
}
