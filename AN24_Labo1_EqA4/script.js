function convert() {
    const decimalNumber = parseFloat(document.getElementById('decimalInput').value);
    
    if (isNaN(decimalNumber)) {
        document.getElementById('result').innerText = 'Please enter a valid decimal number.';
        return;
    }
    
    let signBit = decimalNumber < 0 ? 1 : 0;
    let decimal = Math.abs(decimalNumber);
    let exponent = 0;

    //Normalize the decimal number
    while (decimal >= 2) {
        decimal /= 2;
        exponent++;
    }
    while (decimal < 1) {
        decimal *= 2;
        exponent--;
    }

    //Bias exponent by 127 and convert to binary
    let exponentBits = (exponent + 127).toString(2).padStart(8, '0');

    //Convert mantissa to binary (fractional part)
    let mantissa = decimal - 1;
    let mantissaBits = [];
    for (let i = 0; i < 23; i++) {
        mantissa *= 2;
        if (mantissa >= 1) {
            mantissaBits.push(1);
            mantissa -= 1;
        } else {
            mantissaBits.push(0);
        }
    }

    //Display the result
    const binaryRepresentation = {
        sign: signBit,
        exponent: exponentBits.split('').map(bit => parseInt(bit)),
        mantissa: mantissaBits
    };
    document.getElementById('result').innerText = 'Sign: ' + binaryRepresentation.sign + ', Exponent: [' + binaryRepresentation.exponent.join(', ') + '], Mantissa: [' + binaryRepresentation.mantissa.join(', ') + ']';
}