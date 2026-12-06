
const form = document.getElementById("transactionForm");
const transactionList = document.getElementById("transactionList");

let transactions = JSON.parse(
    localStorage.getItem("fintrackTransactions") || "[]"
);

document.getElementById("today").textContent =
    new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });

function saveData() {
    localStorage.setItem(
        "fintrackTransactions",
        JSON.stringify(transactions)
    );
}

function formatMoney(amount) {
    return "₹" + amount.toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function updateDashboard() {
    const income = transactions
        .filter(t => t.type === "income")
        .reduce((sum, t) => sum + t.amount, 0);

    const expense = transactions
        .filter(t => t.type === "expense")
        .reduce((sum, t) => sum + t.amount, 0);

    document.getElementById("balance").textContent =
        formatMoney(income - expense);

    document.getElementById("income").textContent =
        formatMoney(income);

    document.getElementById("expense").textContent =
        formatMoney(expense);

    renderTransactions();
}

function renderTransactions() {
    transactionList.innerHTML = "";

    if (transactions.length === 0) {
        transactionList.innerHTML = `
            <div class="empty">
                <div>💳</div>
                <h3>No transactions yet</h3>
                <p>Add your first transaction to get started.</p>
            </div>`;
        return;
    }

    transactions.forEach(transaction => {
        const item = document.createElement("div");
        item.className = "transaction-item";

        const info = document.createElement("div");
        info.className = "transaction-info";

        const title = document.createElement("h4");
        title.textContent = transaction.title;

        const details = document.createElement("p");
        details.textContent =
            `${transaction.category} • ${transaction.date}`;

        info.append(title, details);

        const right = document.createElement("div");
        right.className = "transaction-right";

        const amount = document.createElement("div");
        amount.className = "transaction-amount";
        amount.style.color =
            transaction.type === "income" ? "#16a36a" : "#ed6262";

        amount.textContent =
            (transaction.type === "income" ? "+ " : "- ") +
            formatMoney(transaction.amount);

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            deleteTransaction(transaction.id);
        });

        right.append(amount, deleteButton);
        item.append(info, right);

        transactionList.appendChild(item);
    });
}

form.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = document.getElementById("title").value.trim();
    const amount = Number(document.getElementById("amount").value);
    const type = document.getElementById("type").value;
    const category = document.getElementById("category").value;

    if (!title || !Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid title and amount.");
        return;
    }

    const transaction = {
        id: Date.now(),
        title,
        amount,
        type,
        category,
        date: new Date().toLocaleDateString("en-IN")
    };

    transactions.unshift(transaction);

    saveData();
    updateDashboard();
    form.reset();
});

function deleteTransaction(id) {
    transactions = transactions.filter(t => t.id !== id);

    saveData();
    updateDashboard();
}

updateDashboard();
