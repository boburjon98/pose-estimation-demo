const video = document.getElementById("video");
const canvas = document.getElementById("overlay");
const ctx = canvas.getContext("2d");
const statusEl = document.getElementById("status");
const fpsEl = document.getElementById("fps");
const scoreEl = document.getElementById("score");
const startBtn = document.getElementById("start");
const stopBtn = document.getElementById("stop");

const CONNECTIONS = [
  [0, 1], [0, 2], [1, 3], [2, 4],
  [5, 6], [5, 7], [7, 9], [6, 8], [8, 10],
  [5, 11], [6, 12], [11, 12],
  [11, 13], [13, 15], [12, 14], [14, 16],
];

let detector = null;
let stream = null;
let running = false;
let raf = 0;
let lastTs = performance.now();
let frames = 0;
let fps = 0;

function setStatus(t) {
  statusEl.textContent = t;
}

async function loadModel() {
  setStatus("Loading MoveNet…");
  await tf.setBackend("webgl");
  await tf.ready();
  detector = await poseDetection.createDetector(
    poseDetection.SupportedModels.MoveNet,
    { modelType: poseDetection.movenet.modelType.SINGLEPOSE_LIGHTNING }
  );
}

async function startCamera() {
  stream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
    audio: false,
  });
  video.srcObject = stream;
  await video.play();
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
}

function drawPose(pose) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!pose) return;

  const kps = pose.keypoints;
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#3dd6c6";
  for (const [a, b] of CONNECTIONS) {
    const p1 = kps[a];
    const p2 = kps[b];
    if (!p1 || !p2 || p1.score < 0.35 || p2.score < 0.35) continue;
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();
  }

  for (const p of kps) {
    if (p.score < 0.35) continue;
    ctx.beginPath();
    ctx.fillStyle = "#f4f7fb";
    ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.fillStyle = "#3dd6c6";
    ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  const avg =
    kps.reduce((s, p) => s + (p.score || 0), 0) / Math.max(1, kps.length);
  scoreEl.textContent = `confidence ${(avg * 100).toFixed(0)}%`;
}

async function loop() {
  if (!running) return;
  const poses = await detector.estimatePoses(video, { flipHorizontal: false });
  drawPose(poses[0]);

  frames += 1;
  const now = performance.now();
  if (now - lastTs >= 1000) {
    fps = frames;
    frames = 0;
    lastTs = now;
    fpsEl.textContent = `${fps} fps`;
  }
  raf = requestAnimationFrame(loop);
}

async function start() {
  startBtn.disabled = true;
  try {
    if (!detector) await loadModel();
    await startCamera();
    running = true;
    stopBtn.disabled = false;
    setStatus("Tracking pose");
    loop();
  } catch (err) {
    console.error(err);
    setStatus("Camera / model failed — use localhost or HTTPS");
    startBtn.disabled = false;
  }
}

function stop() {
  running = false;
  cancelAnimationFrame(raf);
  if (stream) stream.getTracks().forEach((t) => t.stop());
  stream = null;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  stopBtn.disabled = true;
  startBtn.disabled = false;
  setStatus("Stopped");
  scoreEl.textContent = "confidence —";
}

startBtn.addEventListener("click", start);
stopBtn.addEventListener("click", stop);
