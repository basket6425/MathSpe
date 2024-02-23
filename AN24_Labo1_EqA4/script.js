document.addEventListener('DOMContentLoaded', function() {
    const textInput = document.getElementById('textInput');
    const outputDiv = document.getElementById('outputDiv');
  
    textInput.addEventListener('input', function() {
      outputDiv.textContent = textInput.value;
    });
  });
  