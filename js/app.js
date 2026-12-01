
let qrs = JSON.parse(localStorage.getItem("qrs") || "[]");

function save() {
    localStorage.setItem("qrs", JSON.stringify(qrs));
    render();
}

function render() {
    document.getElementById("total").textContent = qrs.length;

    document.getElementById("active").textContent =
        qrs.filter(q => q.active).length;

    document.getElementById("scans").textContent =
        qrs.reduce((sum, q) => sum + q.scans, 0);

    document.getElementById("qrList").innerHTML = qrs.map(q => `
        <div class="qr-item">
            <div>
                <b>${escapeHTML(q.name)}</b><br>
                <small>${escapeHTML(q.id)}</small>
            </div>
            <div>
                <button onclick="editQR('${q.id}')">Edit</button>
                <button onclick="toggleQR('${q.id}')">
                    ${q.active ? "Disable" : "Enable"}
                </button>
                <button onclick="deleteQR('${q.id}')">Delete</button>
            </div>
        </div>
    `).join("");
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, c => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[c]);
}

function addQR() {
    const name = document.getElementById("qrName").value.trim();
    const url = document.getElementById("qrUrl").value.trim();

    if (!name) return alert("Enter QR name");

    try {
        const parsed = new URL(url);
        if (!["http:", "https:"].includes(parsed.protocol)) throw Error();
    } catch {
        return alert("Enter a valid URL");
    }

    const id = "QR" + Date.now();

    qrs.push({
        id,
        name,
        url,
        active: true,
        scans: 0
    });

    save();

    document.getElementById("qrName").value = "";
    document.getElementById("qrUrl").value = "";

    const preview = document.getElementById("qrPreview");
    preview.innerHTML = "";

    new QRCode(preview, {
        text: location.origin + location.pathname.replace("dashboard.html", "") + "go/?id=" + id,
        width: 200,
        height: 200
    });
}

function editQR(id) {
    const q = qrs.find(x => x.id === id);
    if (!q) return;

    const url = prompt("Enter new destination URL", q.url);
    if (!url) return;

    try {
        const parsed = new URL(url);
        if (!["http:", "https:"].includes(parsed.protocol)) throw Error();
    } catch {
        return alert("Invalid URL");
    }

    q.url = url;
    save();
}

function toggleQR(id) {
    const q = qrs.find(x => x.id === id);
    if (!q) return;

    q.active = !q.active;
    save();
}

function deleteQR(id) {
    if (!confirm("Delete this QR record?")) return;

    qrs = qrs.filter(q => q.id !== id);
    save();
}

function createQR() {
    document.getElementById("qrName").focus();
}

render();

