/**
 * simuladores.js — NEXUS 2026 · Grupo 7
 * 3 simuladores interactivos completamente funcionales:
 *  1. Comparador de rendimiento (con Chart.js)
 *  2. Visualizador cuántico (SVG nativo, sin D3 requerido)
 *  3. Simulador de latencia Edge vs Cloud
 */

/* ══════════════════════════════════════════
   SIMULADOR 1: Comparador de Rendimiento
   Homogénea vs Heterogénea
══════════════════════════════════════════ */

let homChart = null;
let hetChart = null;

// Eficiencia por tarea en cada arquitectura (0–1)
const EFF_HOM = { ai: 0.25, gr: 0.35, gen: 0.90, io: 0.60 };
const EFF_HET = { ai: 0.97, gr: 0.95, gen: 0.92, io: 0.96 };

function initCharts() {
  const canvas1 = document.getElementById('hom-chart');
  const canvas2 = document.getElementById('het-chart');
  if (!canvas1 || !canvas2 || typeof Chart === 'undefined') return;

  const commonOptions = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        position: 'bottom',
        labels: { color: '#94a3b8', font: { size: 11 }, padding: 12 }
      }
    },
    animation: { duration: 400 }
  };

  const labels = ['IA', 'Gráficos', 'General', 'I/O'];
  const colors = ['#6366f1', '#d97706', '#059669', '#3b82f6'];
  const initData = [40, 30, 20, 10];

  if (homChart) homChart.destroy();
  if (hetChart) hetChart.destroy();

  homChart = new Chart(canvas1, {
    type: 'doughnut',
    data: { labels, datasets: [{ data: initData, backgroundColor: colors, borderWidth: 2, borderColor: '#fff' }] },
    options: commonOptions
  });

  hetChart = new Chart(canvas2, {
    type: 'doughnut',
    data: { labels, datasets: [{ data: initData, backgroundColor: colors, borderWidth: 2, borderColor: '#fff' }] },
    options: commonOptions
  });
}

function updatePerfSim() {
  const ai  = parseInt(document.getElementById('ai-load')?.value  ?? 40);
  const gr  = parseInt(document.getElementById('gpu-load')?.value ?? 30);
  const gen = parseInt(document.getElementById('cpu-load')?.value ?? 20);
  const io  = parseInt(document.getElementById('io-load')?.value  ?? 10);

  // Actualizar labels
  setInner('ai-val',  ai  + '%');
  setInner('gpu-val', gr  + '%');
  setInner('cpu-val', gen + '%');
  setInner('io-val',  io  + '%');

  const total = ai + gr + gen + io || 1;
  const w = { ai: ai/total, gr: gr/total, gen: gen/total, io: io/total };

  let homScore = 0, hetScore = 0;
  Object.keys(w).forEach(k => {
    homScore += (EFF_HOM[k] ?? 0.5) * w[k] * 100;
    hetScore += (EFF_HET[k] ?? 0.9) * w[k] * 100;
  });
  homScore = Math.round(homScore);
  hetScore = Math.round(hetScore);

  setInner('hom-score', homScore);
  setInner('het-score', hetScore);

  const winnerBadge = document.getElementById('winner-badge');
  if (winnerBadge) {
    if (hetScore > homScore) {
      winnerBadge.textContent = '🏆 ARQUITECTURA GANADORA';
      winnerBadge.style.display = 'block';
    } else {
      winnerBadge.style.display = 'none';
    }
  }

  if (homChart) { homChart.data.datasets[0].data = [ai, gr, gen, io]; homChart.update(); }
  if (hetChart) { hetChart.data.datasets[0].data = [ai, gr, gen, io]; hetChart.update(); }
}

/* ══════════════════════════════════════════
   SIMULADOR 2: Visualizador Cuántico
   SVG nativo (no requiere D3.js)
══════════════════════════════════════════ */

function drawQuantumSVG(qubits, operation) {
  const container = document.getElementById('quantum-viz');
  if (!container) return;

  container.innerHTML = '';
  const W = container.offsetWidth || 600;
  const H = 160;
  const qSize = Math.min(44, Math.floor((W - 40) / qubits) - 4);

  const svg = createSVGEl('svg');
  svg.setAttribute('width', W);
  svg.setAttribute('height', H);
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.style.cssText = 'display:block;max-width:100%;border-radius:12px;background:rgba(0,0,0,0.03)';

  const startX = (W - qubits * (qSize + 4)) / 2 + qSize / 2;

  for (let i = 0; i < qubits; i++) {
    const cx = startX + i * (qSize + 4);
    const cy = H / 2;
    const r  = qSize / 2 - 3;

    let state = '|0⟩', fill = '#6366f1', stroke = '#818cf8';

    switch (operation) {
      case 'superposition':
        state = '|±⟩'; fill = '#7c3aed'; stroke = '#c084fc'; break;
      case 'entanglement':
        state = i % 2 === 0 ? '|Φ⁺⟩' : '|Φ⁻⟩';
        fill = '#d97706'; stroke = '#fbbf24'; break;
      case 'measurement':
        state = Math.random() < 0.5 ? '|0⟩' : '|1⟩';
        fill  = state === '|0⟩' ? '#2563eb' : '#059669';
        stroke = state === '|0⟩' ? '#60a5fa' : '#34d399'; break;
      case 'grover':
        if (i === Math.floor(qubits / 2)) {
          state = '★'; fill = '#dc2626'; stroke = '#f87171';
        } else {
          state = '|±⟩'; fill = '#7c3aed'; stroke = '#c084fc';
        }
        break;
    }

    // Círculo fondo
    const bg = createSVGEl('circle');
    bg.setAttribute('cx', cx); bg.setAttribute('cy', cy); bg.setAttribute('r', r);
    bg.setAttribute('fill', fill); bg.setAttribute('opacity', '0.18');
    svg.appendChild(bg);

    // Borde
    const circle = createSVGEl('circle');
    circle.setAttribute('cx', cx); circle.setAttribute('cy', cy); circle.setAttribute('r', r);
    circle.setAttribute('fill', 'none'); circle.setAttribute('stroke', stroke);
    circle.setAttribute('stroke-width', '1.5');
    svg.appendChild(circle);

    // Estado
    const stateText = createSVGEl('text');
    stateText.setAttribute('x', cx); stateText.setAttribute('y', cy);
    stateText.setAttribute('text-anchor', 'middle');
    stateText.setAttribute('dominant-baseline', 'central');
    stateText.setAttribute('fill', stroke);
    stateText.setAttribute('font-family', 'monospace');
    stateText.setAttribute('font-size', Math.max(8, qSize * 0.27));
    stateText.setAttribute('font-weight', 'bold');
    stateText.textContent = state;
    svg.appendChild(stateText);

    // Label qubit
    const label = createSVGEl('text');
    label.setAttribute('x', cx); label.setAttribute('y', cy + r + 12);
    label.setAttribute('text-anchor', 'middle');
    label.setAttribute('fill', '#94a3b8');
    label.setAttribute('font-size', '9');
    label.textContent = `q[${i}]`;
    svg.appendChild(label);
  }

  container.appendChild(svg);
}

function createSVGEl(tag) {
  return document.createElementNS('http://www.w3.org/2000/svg', tag);
}

function runQuantumSim() {
  const n  = Math.min(16, Math.max(1, parseInt(document.getElementById('qubit-count')?.value || 6)));
  const op = document.getElementById('quantum-op')?.value || 'superposition';

  setInner('qubit-val', n);

  const states = n <= 25 ? Math.pow(2, n) : null;
  let speedup;
  if (op === 'grover') {
    speedup = states ? Math.ceil(Math.sqrt(states)) : '√2^' + n;
  } else {
    speedup = states ?? '2^' + n;
  }

  setInner('states-count', states ? states.toLocaleString() : '2^' + n);
  setInner('speedup-factor', (typeof speedup === 'number' ? speedup.toLocaleString() : speedup) + '×');

  drawQuantumSVG(n, op);
}

/* ══════════════════════════════════════════
   SIMULADOR 3: Edge vs Cloud Latency
══════════════════════════════════════════ */

function measureLatency() {
  const dist = parseInt(document.getElementById('distance')?.value || 100);
  const conn = document.getElementById('connection-type')?.value || '5g';

  setInner('distance-val', dist + ' km');

  // Latencia base por tipo de conexión (ms)
  const baseMap = { '5g': 1, 'fiber': 0.5, '4g': 20 };
  const base = baseMap[conn] ?? 1;

  // Propagación: velocidad de la luz en fibra ~200,000 km/s = 5μs/km
  const propagation = dist * 0.005;

  const edgeMs  = Math.max(1, Math.round(base + 0.5 + Math.random() * 1.5));
  const cloudMs = Math.max(edgeMs + 5, Math.round(base + propagation + 8 + Math.random() * 15));

  setInner('edge-latency', edgeMs);
  setInner('cloud-latency', cloudMs);

  // Progress bars: invertir escala (menos ms = más llena la barra verde)
  const maxRef = 250;
  const edgePct  = Math.max(10, Math.round((1 - edgeMs / maxRef)  * 100));
  const cloudPct = Math.max(5,  Math.round((1 - cloudMs / maxRef) * 100));

  const edgeFill  = document.getElementById('edge-progress');
  const cloudFill = document.getElementById('cloud-progress');
  if (edgeFill)  edgeFill.style.width  = edgePct + '%';
  if (cloudFill) cloudFill.style.width = cloudPct + '%';

  const improvement = Math.round((cloudMs - edgeMs) / cloudMs * 100);
  const note = document.getElementById('latency-note');
  if (note) {
    note.innerHTML = `📊 Edge computing es <strong>${improvement}% más rápido</strong> que Cloud para esta configuración.` +
      (improvement > 80 ? ' ¡Diferencia crítica para aplicaciones en tiempo real!' : '');
  }
}

/* ══════════════════════════════════════════
   UTILIDADES
══════════════════════════════════════════ */

function setInner(id, val) {
  const el = document.getElementById(id);
  if (el) el.innerHTML = val;
}

/* ══════════════════════════════════════════
   INICIALIZACIÓN
══════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', function () {
  console.log('🧪 Iniciando simuladores NEXUS 2026...');

  // Sim 1
  if (typeof Chart !== 'undefined') {
    initCharts();
  } else {
    console.warn('Chart.js no disponible, cargando gráficos de respaldo...');
  }
  ['ai-load','gpu-load','cpu-load','io-load'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', updatePerfSim);
  });
  updatePerfSim();

  // Sim 2
  document.getElementById('run-quantum')?.addEventListener('click', runQuantumSim);
  document.getElementById('qubit-count')?.addEventListener('input', () => {
    setInner('qubit-val', document.getElementById('qubit-count').value);
    runQuantumSim();
  });
  document.getElementById('quantum-op')?.addEventListener('change', runQuantumSim);
  runQuantumSim();

  // Sim 3
  document.getElementById('measure-latency')?.addEventListener('click', measureLatency);
  document.getElementById('distance')?.addEventListener('input', () => {
    setInner('distance-val', document.getElementById('distance').value + ' km');
  });
  document.getElementById('connection-type')?.addEventListener('change', measureLatency);
  measureLatency();

  console.log('✅ Simuladores listos');
});
