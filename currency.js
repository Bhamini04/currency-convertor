// Get DOM elements
const fromSel = document.getElementById("from");
const toSel = document.getElementById("to");
const fromFlag = document.getElementById("from-flag");
const toFlag = document.getElementById("to-flag");
const resultBox = document.getElementById("result");
const rateInfo = document.getElementById("rate-info");
const copyBtn = document.querySelector(".copy-btn");
const swapBtn = document.getElementById("swap");
const darkToggle = document.querySelector(".dark-toggle");

// Currency codes with flag mapping
const currencies = {
  "USD": "us",
  "EUR": "eu",
  "INR": "in",
  "GBP": "gb",
  "JPY": "jp",
  "AUD": "au",
  "CAD": "ca"
};

// Populate dropdowns
for (let code in currencies) {
  fromSel.innerHTML += `<option value="${code}">${code}</option>`;
  toSel.innerHTML += `<option value="${code}">${code}</option>`;
}
fromSel.value = "USD";
toSel.value = "INR";

// Update flags
function updateFlags() {
  fromFlag.src = `https://flagcdn.com/${currencies[fromSel.value]}.svg`;
  toFlag.src = `https://flagcdn.com/${currencies[toSel.value]}.svg`;
}
fromSel.onchange = updateFlags;
toSel.onchange = updateFlags;

// Swap currencies
swapBtn.onclick = () => {
  [fromSel.value, toSel.value] = [toSel.value, fromSel.value];
  updateFlags();
  convert();
};

// Convert currency using Frankfurter API
async function convert() {
  let amount = document.getElementById("amount").value;
  let from = fromSel.value;
  let to = toSel.value;

  if (!amount || amount <= 0) {
    resultBox.innerText = "Please enter a valid amount.";
    return;
  }

  let url = `https://api.frankfurter.app/latest?amount=${amount}&from=${from}&to=${to}`;
  let res = await fetch(url);
  let data = await res.json();

  let rate = data.rates[to];
  resultBox.innerText = `${amount} ${from} = ${rate} ${to}`;
  rateInfo.innerText = `1 ${from} = ${(rate / amount).toFixed(4)} ${to}`;

  loadChart(from, to);
}

// Load historical exchange rate chart (last 7 days)
async function loadChart(from, to) {
  let end = new Date().toISOString().split("T")[0];
  let start = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];

  let url = `https://api.frankfurter.app/${start}..${end}?from=${from}&to=${to}`;
  let res = await fetch(url);
  let data = await res.json();

  let labels = Object.keys(data.rates);
  let values = labels.map(d => data.rates[d][to]);

  if (window.myChart) window.myChart.destroy();

  window.myChart = new Chart(document.getElementById("chart"), {
    type: "line",
    data: {
      labels: labels,
      datasets: [{
        label: `${from} → ${to} (last 7 days)`,
        data: values,
        borderColor: "#007bff",
        fill: false
      }]
    }
  });
}

// Copy result to clipboard
copyBtn.onclick = () => {
  if (resultBox.innerText.trim() !== "" && resultBox.innerText !== "Result will appear here") {
    navigator.clipboard.writeText(resultBox.innerText);
    copyBtn.innerText = "✅ Copied!";
    setTimeout(() => (copyBtn.innerText = "📋 Copy Result"), 1500);
  }
};

// Dark mode toggle
darkToggle.onclick = () => {
  document.body.classList.toggle("dark");

  if (document.body.classList.contains("dark")) {
    darkToggle.innerText = "☀️ Light Mode";
  } else {
    darkToggle.innerText = "🌙 Dark Mode";
  }
};


// Initialize
updateFlags();
convert();
