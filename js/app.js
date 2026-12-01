
import { db, auth } from "./firebase.js";

import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  increment
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

const qrList = document.getElementById("qrList");
let qrs = [];

const adminUID = "0yNjwNp8FxOLRZRzphoZcTscYCD2";

async function loadQRs() {
  const snapshot = await getDocs(collection(db, "qrs"));
  qrs = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
  render();
}

function render() {
  document.getElementById("total").textContent = qrs.length;
  document.getElementById("active").textContent =
    qrs.filter(q => q.active).length;
  document.getElementById("scans").textContent =
    qrs.reduce((sum, q) => sum + (q.scans || 0), 0);

  qrList.innerHTML = qrs.map(q => `
    <div class="qr-item">
      <div>
        <b>${escapeHTML(q.name || q.id)}</b><br>
        <small>${escapeHTML(q.id)}</small>
        <small>${q.registered ? "Registered" : "Not registered"}</small>
      </div>
      <div>
        <button onclick="editQR('${q.id}')">Edit link</button>
        <button onclick="resetQR('${q.id}')">Reset</button>
        <button onclick="downloadQR('${q.id}')">Download QR</button>
      </div>
    </div>
  `).join("");
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;",
    '"': "&quot;", "'": "&#39;"
  })[c]);
}

async function editQR(id) {
  if (auth.currentUser?.uid !== adminUID) return alert("Admin only");

  const q = qrs.find(x => x.id === id);
  if (!q) return;

  const url = prompt("Enter destination URL", q.url || "");
  if (!url) return;

  try {
    const parsed = new URL(url);
    if (!["http:", "https:"].includes(parsed.protocol)) throw Error();

    await updateDoc(doc(db, "qrs", id), {
      url: parsed.href,
      registered: true,
      active: true
    });

    await loadQRs();
  } catch {
    alert("Invalid URL or save failed");
  }
}

async function resetQR(id) {
  if (auth.currentUser?.uid !== adminUID) return alert("Admin only");
  if (!confirm("Reset this QR?")) return;

  await updateDoc(doc(db, "qrs", id), {
    url: "",
    registered: false,
    active: true
  });

  await loadQRs();
}

async function createAllQRs() {
  if (auth.currentUser?.uid !== adminUID) return;

  for (let i = 1; i <= 50; i++) {
    const id = "QR" + String(i).padStart(3, "0");
    const ref = doc(db, "qrs", id);
    const existing = await getDoc(ref);

    if (!existing.exists()) {
      await setDoc(ref, {
        id,
        name: id,
        url: "",
        active: true,
        scans: 0,
        registered: false
      });
    }
  }

  await loadQRs();
  alert("50 QR records checked successfully!");
}

function createQR() {
  createAllQRs().catch(() => alert("Admin login required"));
}

async function adminLogin() {
  const email = prompt("Admin email:");
  if (!email) return;

  const password = prompt("Admin password:");
  if (!password) return;

  try {
    const result = await signInWithEmailAndPassword(auth, email, password);

    if (result.user.uid !== adminUID) {
      await signOut(auth);
      return alert("Not an authorized admin");
    }

    await loadQRs();
    alert("Admin login successful!");
  } catch {
    alert("Login failed. Check email and password.");
  }
}

window.editQR = editQR;
window.resetQR = resetQR;
window.createQR = createQR;
window.adminLogin = adminLogin;

onAuthStateChanged(auth, async user => {
  if (user?.uid === adminUID) {
    await loadQRs();
  } else {
    qrList.innerHTML = "<p>Please login as admin.</p>";
  }
});
window.downloadQR = function(id) {
    const qrURL =
        "https://nitin0web.github.io/Dynamic-QR/go/?id=" + id;

    const container = document.createElement("div");

    new QRCode(container, {
        text: qrURL,
        width: 1000,
        height: 1000,
        colorDark: "#000000",
        colorLight: "#ffffff",
        correctLevel: QRCode.CorrectLevel.H
    });

    setTimeout(() => {
        const canvas = container.querySelector("canvas");

        if (!canvas) {
            alert("QR generation failed");
            return;
        }

        const link = document.createElement("a");
        link.download = id + "-QR.png";
        link.href = canvas.toDataURL("image/png");
        link.click();
    }, 300);
};
