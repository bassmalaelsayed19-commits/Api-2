const API_BASE_URL = "https://api.frankfurter.app";
const form = document.querySelector("#converter-form");
const amountInput = document.querySelector("#amount");
const fromCurrency = document.querySelector("#from-currency");
const toCurrency = document.querySelector("#to-currency");
const convertButton = document.querySelector("#convert-button");
const statusMessage = document.querySelector("#status");
const result = document.querySelector("#result");

function addCurrencyOptions(currencies) {
  const options = [...new Set(currencies)]
    .sort((a, b) => a.localeCompare(b))
    .map((currency) => `<option value="${currency}">${currency}</option>`)
    .join("");

  fromCurrency.innerHTML = options;
  toCurrency.innerHTML = options;
  fromCurrency.value = "AED";
  toCurrency.value = "AED";
}

async function loadCurrencies() {
  try {
    const response = await fetch(`${API_BASE_URL}/currencies`);
    if (!response.ok) {
      throw new Error("Could not load currencies.");
    }

    const currencies = await response.json();
    addCurrencyOptions(["EUR", ...Object.keys(currencies), "AED"]);
  } catch (error) {
    statusMessage.textContent = "Unable to load currencies. Please refresh and try again.";
  }
}

async function convertCurrency(event) {
  event.preventDefault();
  const amount = Number(amountInput.value);
  const from = fromCurrency.value;
  const to = toCurrency.value;

  if (!Number.isFinite(amount) || amount < 0) {
    statusMessage.textContent = "Please enter a valid amount.";
    result.textContent = "";
    return;
  }

  statusMessage.textContent = "";
  result.textContent = "";
  convertButton.disabled = true;
  convertButton.textContent = "Converting...";

  try {
    if (from === to) {
      result.textContent = `${amount} ${from} = ${amount.toFixed(2)} ${to}`;
      return;
    }

    const params = new URLSearchParams({
      amount: String(amount),
      from,
      to,
    });
    const response = await fetch(`${API_BASE_URL}/latest?${params}`);
    if (!response.ok) {
      throw new Error("Conversion failed.");
    }

    const data = await response.json();
    const convertedAmount = from === to ? amount : data.rates[to];
    if (typeof convertedAmount !== "number") {
      throw new Error("Conversion result is unavailable.");
    }

    result.textContent = `${amount} ${from} = ${convertedAmount.toFixed(2)} ${to}`;
  } catch (error) {
    statusMessage.textContent = "Conversion failed. Please check your connection and try again.";
  } finally {
    convertButton.disabled = false;
    convertButton.textContent = "Convert";
  }
}

form.addEventListener("submit", convertCurrency);
loadCurrencies();
