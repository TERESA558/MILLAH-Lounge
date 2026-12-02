// ========================================
// MILLAH LOUNGE - WEBSITE FUNCTIONALITY
// ========================================

let cart = [];

const cartCount = document.getElementById("cart-count");
const cartItems = document.getElementById("cart-items");
const cartTotal = document.getElementById("cart-total");
const clearCartButton = document.getElementById("clear-cart");
const checkoutForm = document.getElementById("checkout-form");
const checkoutMessage = document.getElementById("checkout-message");
const submitButton = document.getElementById("submit-order");

// ADD MEALS TO CART
document.querySelectorAll(".add-button").forEach(button => {
  button.addEventListener("click", () => {
    const name = button.dataset.name;
    const price = Number(button.dataset.price);

    if (!name || !Number.isFinite(price) || price <= 0) return;

    const existingItem = cart.find(item => item.name === name);

    if (existingItem) {
      existingItem.quantity++;
    } else {
      cart.push({ name, price, quantity: 1 });
    }

    displayCart();
  });
});

// DISPLAY SHOPPING CART
function displayCart() {
  cartItems.innerHTML = "";

  let total = 0;
  let count = 0;

  if (cart.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-cart";
    empty.textContent = "Your cart is currently empty. Add a meal from the menu to begin.";
    cartItems.appendChild(empty);
  }

  cart.forEach((item, index) => {
    total += item.price * item.quantity;
    count += item.quantity;

    const row = document.createElement("div");
    row.className = "cart-item";

    const details = document.createElement("span");
    details.textContent =
      `${item.name} × ${item.quantity} — KSh ${(item.price * item.quantity).toLocaleString()}`;

    const decrease = document.createElement("button");
    decrease.type = "button";
    decrease.textContent = "−";
    decrease.setAttribute("aria-label", `Remove one ${item.name}`);
    decrease.addEventListener("click", () => {
      item.quantity--;
      if (item.quantity <= 0) cart.splice(index, 1);
      displayCart();
    });

    const increase = document.createElement("button");
    increase.type = "button";
    increase.textContent = "+";
    increase.setAttribute("aria-label", `Add one ${item.name}`);
    increase.addEventListener("click", () => {
      if (item.quantity < 100) item.quantity++;
      displayCart();
    });

    row.append(details, decrease, increase);
    cartItems.appendChild(row);
  });

  cartCount.textContent = count;
  cartTotal.textContent = total.toLocaleString();
}

// CLEAR CART
clearCartButton.addEventListener("click", () => {
  cart = [];
  displayCart();
});

// FILTER MENU CATEGORIES
document.querySelectorAll(".category-button").forEach(button => {
  button.addEventListener("click", () => {
    const category = button.dataset.category;

    document.querySelectorAll(".category-button").forEach(item => {
      item.classList.remove("active");
    });

    button.classList.add("active");

    document.querySelectorAll(".food-card").forEach(card => {
      card.hidden =
        category !== "all" && card.dataset.category !== category;
    });
  });
});

// SUBMIT CUSTOMER ORDER
checkoutForm.addEventListener("submit", async event => {
  event.preventDefault();

  if (cart.length === 0) {
    checkoutMessage.textContent = "Please add a meal to your cart first.";
    return;
  }

  const formData = new FormData(checkoutForm);

  const order = {
    customerName: formData.get("customerName").trim(),
    phone: formData.get("phone").trim(),
    address: formData.get("address").trim(),
    notes: formData.get("notes").trim(),
    items: cart.map(item => ({
      name: item.name,
      quantity: item.quantity
    }))
  };

  checkoutMessage.textContent = "Submitting your order...";
  submitButton.disabled = true;

  try {
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(order)
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Order submission failed.");
    }

    checkoutMessage.textContent =
      `Thank you! Your order ${result.orderNumber || ""} has been received.`;

    cart = [];
    displayCart();
    checkoutForm.reset();

  } catch (error) {
    checkoutMessage.textContent = error.message;
  } finally {
    submitButton.disabled = false;
  }
});

// AUTOMATIC COPYRIGHT YEAR
document.getElementById("current-year").textContent =
  new Date().getFullYear();

// DISPLAY INITIAL CART
displayCart();

console.log("MILLAH Lounge shopping cart is ready.");
