import { auth, rtdb } from "./firebase.js";
import {
	ref,
	onValue,
	update,
	serverTimestamp as rtdbServerTimestamp
} from "https://www.gstatic.com/firebasejs/10.13.2/firebase-database.js";
import {
	onAuthStateChanged,
	signOut
} from "https://www.gstatic.com/firebasejs/10.13.2/firebase-auth.js";
import { sensorDocPath } from "./config.js";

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
docPathEl.textContent = sensorDocPath; // reuse label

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

function fmtTime(v) {
	if (!v) return "--";
	// RTDB commonly stores epoch millis
	const d = typeof v === "number" ? new Date(v) : new Date(v);
	return d.toLocaleString();
}

function setupRealtime() {
	const canvas = document.getElementById("chart");
	chart = new LineChart(canvas, { maxPoints: 60 });

	const sensorRef = ref(rtdb, sensorDocPath); // e.g. sensors/room1
	setStatus("Menyambungkan...");
	unsub = onValue(sensorRef, (snap) => {
		setStatus("Tersambung", true);
		const data = snap.val() || {};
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

// Optional: push dummy values for testing
async function pushDummy() {
	const t = 20 + Math.random() * 10;
	const h = 40 + Math.random() * 20;
	const sensorRef = ref(rtdb, sensorDocPath);
	await update(sensorRef, {
		temperature: Number(t.toFixed(2)),
		humidity: Number(h.toFixed(2)),
		timestamp: Date.now()
	}).catch(() => {});
}
window.pushDummy = pushDummy;


