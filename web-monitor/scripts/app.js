import { auth, db } from "./firebase.js";
import {
	doc,
	onSnapshot,
	serverTimestamp,
	updateDoc,
	Timestamp
} from "https://www.gstatic.com/firebasejs/10.13.2/firebase-firestore.js";
import {
	onAuthStateChanged,
	signOut
} from "https://www.gstatic.com/firebasejs/10.13.2/firebase-auth.js";
import { sensorDocPath } from "./config.js";

// Simple micro chart using canvas (no external deps)
class LineChart {
	constructor(canvas, options = {}) {
		this.ctx = canvas.getContext("2d");
		this.canvas = canvas;
		this.maxPoints = options.maxPoints ?? 50;
		this.colorA = options.colorA ?? "#5cc8ff";
		this.colorB = options.colorB ?? "#64f4ac";
		this.pointsA = [];
		this.pointsB = [];
	}
	push(a, b) {
		this.pointsA.push(a);
		this.pointsB.push(b);
		if (this.pointsA.length > this.maxPoints) this.pointsA.shift();
		if (this.pointsB.length > this.maxPoints) this.pointsB.shift();
		this.draw();
	}
	draw() {
		const w = this.canvas.width = this.canvas.clientWidth * devicePixelRatio;
		const h = this.canvas.height = this.canvas.clientHeight * devicePixelRatio;
		const ctx = this.ctx;
		ctx.clearRect(0, 0, w, h);
		ctx.lineWidth = 2 * devicePixelRatio;
		const minVal = Math.min(...this.pointsA, ...this.pointsB, 0);
		const maxVal = Math.max(...this.pointsA, ...this.pointsB, 100);
		const pad = 10 * devicePixelRatio;
		const mapX = (i, n) => pad + (w - pad * 2) * (i / Math.max(n - 1, 1));
		const mapY = (v) => h - pad - (h - pad * 2) * ((v - minVal) / Math.max(maxVal - minVal || 1, 1));
		function drawLine(points, color) {
			if (points.length < 2) return;
			ctx.strokeStyle = color;
			ctx.beginPath();
			points.forEach((v, i) => {
				const x = mapX(i, points.length);
				const y = mapY(v);
				if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
			});
			ctx.stroke();
		}
		drawLine(this.pointsA, this.colorA);
		drawLine(this.pointsB, this.colorB);
	}
}

const logoutBtn = document.getElementById("logoutBtn");
const tempValue = document.getElementById("tempValue");
const humValue = document.getElementById("humValue");
const tempTime = document.getElementById("tempTime");
const humTime = document.getElementById("humTime");
const userEmail = document.getElementById("userEmail");
const statusBadge = document.getElementById("statusBadge");
const docPathEl = document.getElementById("docPath");
docPathEl.textContent = sensorDocPath;

let unsub = null;
let chart = null;

function setStatus(text, ok = false) {
	statusBadge.textContent = text;
	statusBadge.style.background = ok ? "rgba(100,244,172,0.18)" : "rgba(255,255,255,0.06)";
	statusBadge.style.borderColor = ok ? "rgba(100,244,172,0.5)" : "rgba(255,255,255,0.08)";
}

onAuthStateChanged(auth, (user) => {
	if (!user) {
		window.location.href = "./login.html";
		return;
	}
	userEmail.textContent = user.email ?? user.uid;
	setupRealtime();
});

logoutBtn.addEventListener("click", async () => {
	await signOut(auth);
});

function fmtTime(ts) {
	if (!ts) return "--";
	let d;
	if (ts instanceof Timestamp) d = ts.toDate();
	else if (typeof ts === "number") d = new Date(ts);
	else d = ts;
	return d.toLocaleString();
}

function setupRealtime() {
	const canvas = document.getElementById("chart");
	chart = new LineChart(canvas, { maxPoints: 60 });

	const ref = doc(db, sensorDocPath);
	if (unsub) unsub();
	setStatus("Menyambungkan...");
	unsub = onSnapshot(ref, (snap) => {
		setStatus("Tersambung", true);
		if (!snap.exists()) return;
		const data = snap.data();
		const t = Number(data.temperature ?? 0);
		const h = Number(data.humidity ?? 0);
		tempValue.textContent = isFinite(t) ? t.toFixed(1) : "--";
		humValue.textContent = isFinite(h) ? h.toFixed(1) : "--";
		tempTime.textContent = fmtTime(data.timestamp);
		humTime.textContent = fmtTime(data.timestamp);
		chart.push(t, h);
	}, (err) => {
		setStatus("Gagal: " + err.message);
	});
}

// Optional: helper to manually push a dummy value (for testing without device)
async function pushDummy() {
	const ref = doc(db, sensorDocPath);
	const t = 20 + Math.random() * 10;
	const h = 40 + Math.random() * 20;
	await updateDoc(ref, {
		temperature: Number(t.toFixed(2)),
		humidity: Number(h.toFixed(2)),
		timestamp: serverTimestamp()
	}).catch(() => {});
}
window.pushDummy = pushDummy;


