const tierCount = document.getElementById("tierCount");
const tierInputs = document.getElementById("tierInputs");
const generateBtn = document.getElementById("generateBtn");
const calculateBtn = document.getElementById("calculateBtn");
const resetBtn = document.getElementById("resetBtn");
const finalResult = document.getElementById("finalResult");
const breakdown = document.getElementById("breakdown");
const error = document.getElementById("error");
const status = document.getElementById("availabilityStatus");

function generateTiers() {
  const count = Number(tierCount.value);

  if (!Number.isInteger(count) || count < 1 || count > 20) {
    error.textContent = "Enter a whole number from 1 to 20.";
    return;
  }

  error.textContent = "";
  tierInputs.innerHTML = "";

  for (let i = 1; i <= count; i++) {
    const div = document.createElement("div");
    div.className = "tier-row";

    div.innerHTML = `
      <label for="tier${i}">Service Tier ${i} SLA (%)</label>
      <input type="number" id="tier${i}"
        min="0" max="100" step="any"
        value="99.9" placeholder="Enter SLA percentage">
    `;

    tierInputs.appendChild(div);
  }

  finalResult.textContent = "--";
  breakdown.textContent = "Enter SLA values and calculate.";
  status.textContent = "Ready for calculation";
  drawChart([]);
}

function calculateSLA() {
  const inputs = tierInputs.querySelectorAll("input");

  if (inputs.length === 0) {
    error.textContent = "Generate service tiers first.";
    return;
  }

  let composite = 1;
  const values = [];

  for (const input of inputs) {
    const value = Number(input.value);

    if (
      input.value.trim() === "" ||
      !Number.isFinite(value) ||
      value < 0 ||
      value > 100
    ) {
      error.textContent =
        "Every SLA value must be between 0 and 100.";
      input.focus();
      return;
    }

    values.push(value);
    composite *= value / 100;
  }

  error.textContent = "";
  const result = composite * 100;

  finalResult.textContent = result.toFixed(6) + "%";
  status.textContent = "Composite SLA calculated successfully";

  breakdown.innerHTML = values.map((value, index) =>
    `<p>Service Tier ${index + 1}: <strong>${value}%</strong></p>`
  ).join("");

  breakdown.innerHTML +=
    `<p><strong>Overall Composite SLA: ${result.toFixed(6)}%</strong></p>`;

  drawChart(values);
}

function drawChart(values) {
  const canvas = document.getElementById("slaChart");
  const ctx = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;

  ctx.clearRect(0, 0, width, height);

  if (values.length === 0) {
    ctx.font = "14px Arial";
    ctx.fillStyle = "#64748b";
    ctx.fillText("Generate tiers to view chart", 10, 30);
    return;
  }

  const barWidth = Math.max(12, (width - 30) / values.length - 10);
  const maxHeight = height - 45;

  values.forEach((value, index) => {
    const barHeight = (value / 100) * maxHeight;
    const x = 15 + index * (barWidth + 10);
    const y = height - 30 - barHeight;

    ctx.fillStyle = "#1769aa";
    ctx.fillRect(x, y, barWidth, barHeight);

    ctx.fillStyle = "#1e293b";
    ctx.font = "11px Arial";
    ctx.textAlign = "center";
    ctx.fillText(value + "%", x + barWidth / 2, y - 5);
    ctx.fillText("T" + (index + 1), x + barWidth / 2, height - 10);
  });
}

function resetCalculator() {
  tierCount.value = 3;
  generateTiers();
}

generateBtn.addEventListener("click", generateTiers);
calculateBtn.addEventListener("click", calculateSLA);
resetBtn.addEventListener("click", resetCalculator);

generateTiers();
