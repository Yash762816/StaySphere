const rangeInput = document.getElementById('rating');
const rangeOutput = document.getElementById('rangeValue');

if (rangeInput && rangeOutput) {
    // initial value
    rangeOutput.textContent = rangeInput.value;

    rangeInput.addEventListener('input', function () {
        rangeOutput.textContent = this.value;
    });
}