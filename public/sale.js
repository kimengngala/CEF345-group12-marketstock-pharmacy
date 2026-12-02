const API = "/api";
const TOKEN_KEY = "marketstock_token";

const loginSection = document.getElementById("login-section");
const salesSection = document.getElementById("sales-section");
const loginForm = document.getElementById("login-form");
const loginButton = loginForm.querySelector('button[type="submit"]');
const productList = document.getElementById("product-list");
const message = document.getElementById("message");
const confirmButton = document.getElementById("confirm-sale");
const paymentMethod = document.getElementById("payment-method");
const customerField = document.getElementById("customer-field");

let products = [];

function showMessage(text, isError = false) {
  message.textContent = text;
  message.style.color = isError ? "red" : "green";
}

function authHeaders() {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem(TOKEN_KEY)}`,
  };
}

async function request(url, options = {}) {
  const response = await fetch(API + url, options);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
}

async function loadProducts() {
  products = await request("/products", {
    headers: authHeaders(),
  });

  productList.innerHTML = "";

  products.forEach((product) => {
    const lowStock = product.quantity <= product.minQuantity;

    const item = document.createElement("div");
    item.className = "product-item";

    item.innerHTML = `
      <label>
        <input type="checkbox" class="product-check" value="${product.id}">
        <strong>${product.name}</strong>
        ${lowStock ? '<span style="color:red">LOW STOCK</span>' : ""}
        <br>
        Price: ${product.sellPrice} FCFA |
        Stock: ${product.quantity} ${product.unit}
        <br>
        Quantity:
        <input type="number" class="product-quantity"
          data-id="${product.id}" min="1" value="1">
      </label>
    `;

    productList.appendChild(item);
  });
}

function showSales() {
  loginSection.hidden = true;
  salesSection.hidden = false;
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  loginButton.disabled = true;
  loginButton.textContent = "Logging in...";
  showMessage("Logging in...");

  try {
    const data = await request("/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        phone: document.getElementById("phone").value,
        password: document.getElementById("password").value,
      }),
    });

    localStorage.setItem(TOKEN_KEY, data.token);
    await loadProducts();
    showSales();
    showMessage("Login successful.");
  } catch (error) {
    showMessage(error.message, true);
  } finally {
    loginButton.disabled = false;
    loginButton.textContent = "Login";
  }
});

paymentMethod.addEventListener("change", () => {
  customerField.hidden = paymentMethod.value !== "credit";
});

confirmButton.addEventListener("click", async () => {
  const selected = [];

  document.querySelectorAll(".product-check:checked").forEach((checkbox) => {
    const productId = Number(checkbox.value);
    const quantityInput = document.querySelector(
      `.product-quantity[data-id="${productId}"]`,
    );

    selected.push({
      productId,
      quantity: Number(quantityInput.value),
    });
  });

  if (selected.length === 0) {
    showMessage("Select at least one product.", true);
    return;
  }

  const saleData = {
    items: selected,
    paymentMethod: paymentMethod.value,
  };

  if (saleData.paymentMethod === "credit") {
    const customerId = Number(document.getElementById("customer-id").value);

    if (!Number.isInteger(customerId) || customerId <= 0) {
      showMessage("Enter a valid customer ID.", true);
      return;
    }

    saleData.customerId = customerId;
  }

  confirmButton.disabled = true;
  confirmButton.textContent = "Recording sale...";

  try {
    const data = await request("/sales", {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(saleData),
    });

    const sale = data.sale;

    document.getElementById("receipt").innerHTML = `
      <p>Receipt number: ${sale.id}</p>
      <p>Total: ${sale.totalAmount} FCFA</p>
      <p>Payment: ${sale.paymentMethod}</p>
      <h4>Items</h4>
      ${sale.items
        .map(
          (item) => `
        <p>Product ID: ${item.productId} |
        Quantity: ${item.quantity} |
        Subtotal: ${item.subtotal} FCFA</p>
      `,
        )
        .join("")}
    `;

    document.getElementById("receipt-section").hidden = false;
    showMessage(data.message);
    await loadProducts();
  } catch (error) {
    showMessage(error.message, true);
  } finally {
    confirmButton.disabled = false;
    confirmButton.textContent = "Confirm Sale";
  }
});

document.getElementById("logout").addEventListener("click", () => {
  localStorage.removeItem(TOKEN_KEY);
  salesSection.hidden = true;
  loginSection.hidden = false;
  document.getElementById("receipt-section").hidden = true;
  showMessage("Logged out.");
});

async function start() {
  if (!localStorage.getItem(TOKEN_KEY)) return;

  try {
    await loadProducts();
    showSales();
    showMessage("Welcome back.");
  } catch (error) {
    localStorage.removeItem(TOKEN_KEY);
    showMessage(error.message, true);
  }
}

start();
