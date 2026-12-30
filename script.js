
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";

import {
    getFirestore,
    collection,
    onSnapshot,
    addDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

// FIREBASE CONFIGURATION

const firebaseConfig = {
    apiKey: "AIzaSyCJ3M2kjJU2K0LHEqCQosK3Gl3lxtw0gRA",
    authDomain: "funmike-utenslsmart.firebaseapp.com",
    projectId: "funmike-utenslsmart",
    storageBucket: "funmike-utenslsmart.firebasestorage.app",
    messagingSenderId: "1098793034267",
    appId: "1:1098793034267:web:c7f1fd07686a459c238ebe",
    measurementId: "G-VFMSKHVR0R"
};

// INITIALIZE FIREBASE

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

console.log("Connected to Firebase:", app.options.projectId);

// ELEMENTS

const productGrid = document.getElementById("productGrid");
const cartModal = document.getElementById("cartModal");
const checkoutModal = document.getElementById("checkoutModal");

const cartItems = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");

const openCart = document.getElementById("openCart");
const closeCart = document.getElementById("closeCart");
const checkoutButton = document.getElementById("checkoutButton");

const closeCheckout = document.getElementById("closeCheckout");
const checkoutForm = document.getElementById("checkoutForm");
const placeOrderButton = document.getElementById("placeOrderButton");
const checkoutMessage = document.getElementById("checkoutMessage");

let shoppingCart = [];

// WHATSAPP ORDERING

const whatsappNumber = "2349071257721";

window.orderProduct = function(productName) {

    const message =
        `Hello FUNMIKE UTENSlSMART, I am interested in buying ${productName}. Please send me the price and availability.`;

    window.open(
        `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`,
        "_blank"
    );
};

// MOBILE MENU

window.toggleMenu = function() {
    document.getElementById("navigation").classList.toggle("active");
};

// COPYRIGHT YEAR

document.getElementById("year").textContent =
    new Date().getFullYear();

// FORMAT MONEY

function formatMoney(amount) {

    return Number(amount).toLocaleString("en-NG");

}

// ADD PRODUCT TO CART

function addToCart(product) {

    const existingItem = shoppingCart.find(
        item => item.id === product.id
    );

    if (existingItem) {

        existingItem.quantity++;

    } else {

        shoppingCart.push({
            id: product.id,
            name: product.name,
            price: Number(product.price),
            quantity: 1
        });

    }

    updateCart();

    alert(product.name + " added to your cart!");

}

// UPDATE CART

function updateCart() {

    cartItems.innerHTML = "";

    let total = 0;
    let quantityCount = 0;

    if (shoppingCart.length === 0) {

        cartItems.textContent = "Your cart is empty.";

        checkoutButton.disabled = true;

    } else {

        checkoutButton.disabled = false;

        shoppingCart.forEach(item => {

            const lineTotal = item.price * item.quantity;

            total += lineTotal;
            quantityCount += item.quantity;

            const itemBox = document.createElement("div");

            itemBox.className = "cart-line";

            const name = document.createElement("h3");
            name.textContent = item.name;

            const price = document.createElement("p");

            price.textContent =
                "₦" + formatMoney(item.price) +
                " each";

            const quantity = document.createElement("div");

            quantity.className = "cart-quantity";

            const decrease = document.createElement("button");

            decrease.type = "button";
            decrease.textContent = "−";

            decrease.onclick = () => {

                item.quantity--;

                if (item.quantity <= 0) {

                    shoppingCart = shoppingCart.filter(
                        product => product.id !== item.id
                    );

                }

                updateCart();

            };

            const amount = document.createElement("span");

            amount.textContent = item.quantity;

            const increase = document.createElement("button");

            increase.type = "button";
            increase.textContent = "+";

            increase.onclick = () => {

                item.quantity++;

                updateCart();

            };

            quantity.append(decrease, amount, increase);

            const subtotal = document.createElement("p");

            subtotal.textContent =
                "Subtotal: ₦" + formatMoney(lineTotal);

            const remove = document.createElement("button");

            remove.type = "button";
            remove.textContent = "Remove";
            remove.className = "delete-btn";

            remove.onclick = () => {

                shoppingCart = shoppingCart.filter(
                    product => product.id !== item.id
                );

                updateCart();

            };

            itemBox.append(
                name,
                price,
                quantity,
                subtotal,
                remove
            );

            cartItems.appendChild(itemBox);

        });

    }

    cartCount.textContent = quantityCount;

    cartTotal.textContent = formatMoney(total);

}

// OPEN AND CLOSE CART

openCart.onclick = () => {

    updateCart();

    cartModal.style.display = "block";

};

closeCart.onclick = () => {

    cartModal.style.display = "none";

};

// PROCEED TO CHECKOUT

checkoutButton.onclick = () => {

    if (shoppingCart.length === 0) {

        alert("Your shopping cart is empty.");

        return;

    }

    cartModal.style.display = "none";

    checkoutModal.style.display = "block";

    checkoutMessage.textContent = "";

};

// CLOSE CHECKOUT

closeCheckout.onclick = () => {

    checkoutModal.style.display = "none";

    cartModal.style.display = "block";

};

// DISPLAY PRODUCTS FROM FIREBASE

function displayProducts(products) {

    productGrid.innerHTML = "";

    if (products.length === 0) {

        productGrid.textContent = "No products available yet.";

        return;

    }

    products.forEach(product => {

        const card = document.createElement("div");

        card.className = "product-card";

        const picture = document.createElement("div");

        picture.className = "product-picture";

        if (product.imageUrl) {

            const image = document.createElement("img");

            image.src = product.imageUrl;

            image.alt = product.name || "Product";

            picture.appendChild(image);

        } else {

            picture.textContent = "🍳";

        }

        const info = document.createElement("div");

        info.className = "product-info";

        const category = document.createElement("span");

        category.textContent = product.category || "General";

        const name = document.createElement("h3");

        name.textContent = product.name || "Unnamed product";

        const price = document.createElement("p");

        const productPrice = Number(product.price);

        price.textContent =
            productPrice > 0
                ? "₦" + formatMoney(productPrice)
                : "Contact us for current price.";

        const button = document.createElement("button");

        if (product.available === false) {

            button.textContent = "Out of Stock";

            button.disabled = true;

        } else if (productPrice > 0) {

            button.textContent = "Add to Cart";

            button.addEventListener("click", () => {

                addToCart(product);

            });

        } else {

            button.textContent = "Ask on WhatsApp";

            button.addEventListener("click", () => {

                window.orderProduct(product.name);

            });

        }

        info.append(category, name, price, button);

        card.append(picture, info);

        productGrid.appendChild(card);

    });

}

// LISTEN FOR FIREBASE PRODUCT UPDATES

onSnapshot(
    collection(db, "products"),

    snapshot => {

        const products = snapshot.docs.map(item => ({
            id: item.id,
            ...item.data()
        }));

        console.log("Products loaded:", products.length);

        displayProducts(products);

    },

    error => {

        console.error("Product loading error:", error);

        productGrid.textContent =
            "Unable to load products. Please refresh the page.";

    }
);


// SUBMIT CUSTOMER ORDER TO FIREBASE AND OPEN WHATSAPP

checkoutForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    if (shoppingCart.length === 0) {
        alert("Your cart is empty.");
        return;
    }

    const customerName =
        document.getElementById("customerName").value.trim();

    const phone =
        document.getElementById("customerPhone").value.trim();

    const deliveryAddress =
        document.getElementById("deliveryAddress").value.trim();

    if (!customerName || !phone || !deliveryAddress) {
        alert("Please complete all your details.");
        return;
    }

    const total = shoppingCart.reduce(
        (sum, item) => sum + (item.price * item.quantity),
        0
    );

    const orderItems = shoppingCart.map(item => ({
        productId: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        subtotal: item.price * item.quantity
    }));

    // OPEN A NEW TAB IMMEDIATELY TO AVOID POPUP BLOCKING
    const whatsappWindow = window.open("about:blank", "_blank");

    try {

        placeOrderButton.disabled = true;
        placeOrderButton.textContent = "Submitting Order...";

        checkoutMessage.style.color = "#a87c27";
        checkoutMessage.textContent =
            "Please wait. Saving your order...";

        // SAVE ORDER TO FIREBASE FIRST
        const orderRef = await addDoc(
            collection(db, "orders"),
            {
                customerName: customerName,
                phone: phone,
                deliveryAddress: deliveryAddress,
                items: orderItems,
                total: total,
                status: "pending",
                createdAt: serverTimestamp()
            }
        );

        // PREPARE WHATSAPP MESSAGE
        let message = `NEW ORDER - FUNMIKE UTENSlSMART

Order Reference: ${orderRef.id}

CUSTOMER DETAILS

Name: ${customerName}
Phone: ${phone}
Delivery Address: ${deliveryAddress}

ORDER DETAILS

`;

        orderItems.forEach((item, index) => {

            message += `${index + 1}. ${item.name}
Quantity: ${item.quantity}
Price: ₦${formatMoney(item.price)}
Subtotal: ₦${formatMoney(item.subtotal)}

`;

        });

        message += `TOTAL: ₦${formatMoney(total)}

Thank you for shopping with FUNMIKE UTENSlSMART.`;

        // CREATE WHATSAPP LINK
        const whatsappLink =
            `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

        // OPEN WHATSAPP AFTER FIREBASE CONFIRMS SAVING
        if (whatsappWindow && !whatsappWindow.closed) {

            whatsappWindow.location.href = whatsappLink;

        } else {

            // FALLBACK IF THE BROWSER BLOCKS THE NEW TAB
            window.location.href = whatsappLink;

        }

        // CLEAR CART AFTER SUCCESSFUL FIREBASE SAVE
        shoppingCart = [];

        updateCart();

        checkoutForm.reset();

        checkoutMessage.style.color = "green";

        checkoutMessage.textContent =
            "Order saved successfully! Opening WhatsApp...";

        checkoutModal.style.display = "none";

    } catch (error) {

        console.error("Order submission error:", error);

        // CLOSE EMPTY TAB IF ORDER SAVING FAILS
        if (whatsappWindow && !whatsappWindow.closed) {
            whatsappWindow.close();
        }

        checkoutMessage.style.color = "red";

        checkoutMessage.textContent =
            "Unable to submit your order. Please try again.";

        alert("Order submission failed: " + error.message);

    } finally {

        placeOrderButton.disabled = false;

        placeOrderButton.textContent = "Submit Order";

    }

});
