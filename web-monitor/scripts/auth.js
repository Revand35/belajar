import { auth } from "./firebase.js";
import {
	signInWithEmailAndPassword,
	createUserWithEmailAndPassword,
	sendPasswordResetEmail,
	onAuthStateChanged,
	GoogleAuthProvider,
	signInWithPopup
} from "https://www.gstatic.com/firebasejs/10.13.2/firebase-auth.js";

const emailEl = document.getElementById("email");
const passwordEl = document.getElementById("password");
const msgEl = document.getElementById("authMsg");
const form = document.getElementById("loginForm");
const registerBtn = document.getElementById("registerBtn");
const resetBtn = document.getElementById("resetBtn");
const googleBtn = document.getElementById("googleBtn");

function showMsg(text, ok = false) {
	msgEl.textContent = text;
	msgEl.className = "msg " + (ok ? "ok" : "err");
}

onAuthStateChanged(auth, (user) => {
	if (user) {
		window.location.href = "./index.html";
	}
});

form.addEventListener("submit", async (e) => {
	e.preventDefault();
	const email = emailEl.value.trim();
	const password = passwordEl.value;
	try {
		await signInWithEmailAndPassword(auth, email, password);
		showMsg("Berhasil masuk.", true);
		window.location.href = "./index.html";
	} catch (err) {
		showMsg(err.message);
	}
});

registerBtn.addEventListener("click", async () => {
	const email = emailEl.value.trim();
	const password = passwordEl.value;
	if (!email || !password) {
		showMsg("Isi email dan password untuk mendaftar.");
		return;
	}
	try {
		await createUserWithEmailAndPassword(auth, email, password);
		showMsg("Akun dibuat. Anda sudah login.", true);
		window.location.href = "./index.html";
	} catch (err) {
		showMsg(err.message);
	}
});

resetBtn.addEventListener("click", async () => {
	const email = emailEl.value.trim();
	if (!email) {
		showMsg("Masukkan email untuk reset password.");
		return;
	}
	try {
		await sendPasswordResetEmail(auth, email);
		showMsg("Email reset dikirim.", true);
	} catch (err) {
		showMsg(err.message);
	}
});

googleBtn.addEventListener("click", async () => {
	try {
		const provider = new GoogleAuthProvider();
		await signInWithPopup(auth, provider);
		window.location.href = "./index.html";
	} catch (err) {
		showMsg(err.message);
	}
});


