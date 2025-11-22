const { ipcRenderer } = require('electron');

function drawGauge() {
    const canvas = document.getElementById('gauge');
    const ctx = canvas.getContext('2d');
    const centerX = 180;
    const centerY = 180;
    const radius = 150;

    ctx.clearRect(0, 0, 360, 360);

    const startAngle = Math.PI * 0.75;
    const endAngle = Math.PI * 2.25;
    const totalRange = 100;

    // Marcações principais (0, 20, 40, 60, 80, 100)
    for (let i = 0; i <= 5; i++) {
        const value = i * 20;
        const angle = startAngle + (value / totalRange) * (endAngle - startAngle);

        // Marcação
        const x1 = centerX + Math.cos(angle) * (radius - 20);
        const y1 = centerY + Math.sin(angle) * (radius - 20);
        const x2 = centerX + Math.cos(angle) * (radius - 5);
        const y2 = centerY + Math.sin(angle) * (radius - 5);

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = 'rgba(200, 220, 240, 0.9)';
        ctx.lineWidth = 3;
        ctx.stroke();

        // Números
        const textX = centerX + Math.cos(angle) * (radius - 40);
        const textY = centerY + Math.sin(angle) * (radius - 40);
        ctx.fillStyle = 'rgba(180, 200, 230, 0.9)';
        ctx.font = 'bold 18px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(value, textX, textY);
    }

    // Marcações menores
    for (let i = 0; i <= 100; i += 5) {
        if (i % 20 !== 0) {
            const angle = startAngle + (i / totalRange) * (endAngle - startAngle);
            const x1 = centerX + Math.cos(angle) * (radius - 12);
            const y1 = centerY + Math.sin(angle) * (radius - 12);
            const x2 = centerX + Math.cos(angle) * (radius - 5);
            const y2 = centerY + Math.sin(angle) * (radius - 5);

            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.strokeStyle = 'rgba(150, 170, 200, 0.5)';
            ctx.lineWidth = 1.5;
            ctx.stroke();
        }
    }
}

function updateNeedle(needleId, percent) {
    const needle = document.getElementById(needleId);
    const angle = -120 + (percent / 100) * 240;
    needle.style.transform = `translateX(-50%) rotate(${angle}deg)`;
}

function updateDisplay(cpuPercent, ramPercent) {
    // Atualizar valor central (maior entre CPU e RAM)
    const maxValue = Math.max(cpuPercent, ramPercent);
    document.getElementById('main-value').textContent = maxValue;

    // Atualizar agulhas
    updateNeedle('needle-cpu', cpuPercent);
    updateNeedle('needle-ram', ramPercent);

    // Atualizar indicadores
    document.getElementById('cpu-value').textContent = cpuPercent + '%';
    document.getElementById('ram-value').textContent = ramPercent + '%';

    // Controlar efeitos visuais
    const redOverlay = document.getElementById('red-overlay');
    const healthLines = document.getElementById('health-lines');

    if (cpuPercent > 70 || ramPercent > 70) {
        // Alerta: mostrar vermelho, esconder linhas azuis
        redOverlay.classList.add('active');
        healthLines.classList.add('hidden');
    } else {
        // OK: esconder vermelho, mostrar linhas azuis
        redOverlay.classList.remove('active');
        healthLines.classList.remove('hidden');
    }
}

// Inicializar
drawGauge();

// Receber dados do processo principal
// Receber dados do processo principal
ipcRenderer.on('system-data', (event, data) => {
    updateDisplay(data.cpu, data.ram);
});

// Close Button Logic
const closeBtn = document.getElementById('close-btn');
if (closeBtn) {
    closeBtn.addEventListener('click', () => {
        ipcRenderer.send('close-app');
    });
}
