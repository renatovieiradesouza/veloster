  # Resumo do Projeto: Monitor de Sistema com Velocímetro Neon

## Objetivo
Criar uma aplicação Electron que monitore CPU e RAM do sistema Linux em tempo real, exibindo os dados em um velocímetro estilo neon futurista.

## Especificações Técnicas

### 1. Interface Visual (Frontend)
- **Design**: Velocímetro circular neon com anéis concêntricos brilhantes
- **Tamanho**: 450x450px
- **Cores do tema**:
  - Fundo: Gradiente azul escuro (#0a0e1a → #000000)
  - Anéis neon: 
    - Externo: Ciano (#00e6ff)
    - Médio: Vermelho (#ff283c)
    - Interno: Azul (#00b4ff)

### 2. Elementos do Velocímetro

#### Medidor Principal
- Escala: 0-100%
- Marcações principais a cada 20 unidades
- Marcações intermediárias a cada 10 unidades
- Marcações pequenas a cada 5 unidades
- Display central grande mostrando o maior valor entre CPU e RAM

#### Agulhas (Ponteiros)
- **Agulha CPU**: 
  - Cor: Vermelho (#ff283c)
  - Formato: Triangular/pontuda
  - Comprimento: 150px
  - Z-index: 16 (frente)
  
- **Agulha RAM**: 
  - Cor: Azul ciano (#00dcff)
  - Formato: Triangular/pontuda  
  - Comprimento: 130px
  - Z-index: 15 (atrás)

#### Informações Inferiores
- Dois indicadores lado a lado:
  - CPU: Percentual com LED vermelho
  - RAM: Percentual com LED azul

### 3. Efeitos Visuais Dinâmicos

#### Estado Normal (< 70%)
- **Linhas azuis animadas**:
  - 5 linhas verticais azuis ciano
  - Passam da esquerda para direita continuamente
  - Altura variada: 140-160px
  - Duração: 3 segundos por linha
  - Delays escalonados: 0s, 0.6s, 1.2s, 1.8s, 2.4s
  - Efeito de "scanner médico"

#### Estado de Alerta (≥ 70%)
- **Overlay vermelho**:
  - Gradiente radial vermelho escuro sobre o fundo interno
  - Opacidade: 0 → 1
  - Transição: 4 segundos (ease-in-out)
  - Box-shadow avermelhado interno
  - Linhas azuis desaparecem

### 4. Backend (Node.js)

#### Coleta de Dados
Usar biblioteca: **systeminformation** (npm install systeminformation)

```javascript
const si = require('systeminformation');

// Obter dados de CPU
async function getCPU() {
  const cpu = await si.currentLoad();
  return Math.round(cpu.currentLoad); // Retorna percentual 0-100
}

// Obter dados de RAM
async function getRAM() {
  const mem = await si.mem();
  return Math.round((mem.used / mem.total) * 100); // Retorna percentual 0-100
}
```

#### Comunicação Frontend-Backend
Usar IPC do Electron:

**Main Process (main.js)**:
```javascript
// Enviar dados a cada 1 segundo
setInterval(async () => {
  const cpuPercent = await getCPU();
  const ramPercent = await getRAM();
  
  mainWindow.webContents.send('system-data', {
    cpu: cpuPercent,
    ram: ramPercent
  });
}, 1000);
```

**Renderer Process (renderer.js)**:
```javascript
const { ipcRenderer } = require('electron');

ipcRenderer.on('system-data', (event, data) => {
  updateDisplay(data.cpu, data.ram);
});
```

### 5. Configurações da Janela Electron

```javascript
const mainWindow = new BrowserWindow({
  width: 500,
  height: 500,
  transparent: false,
  frame: true,
  resizable: false,
  backgroundColor: '#0a0e1a',
  webPreferences: {
    nodeIntegration: true,
    contextIsolation: false
  }
});
```

### 6. Estrutura de Arquivos

```
velocimetro-system-monitor/
├── package.json
├── main.js              # Processo principal Electron
├── preload.js           # Script de preload (opcional)
├── index.html           # Interface do velocímetro
├── renderer.js          # Lógica do frontend
├── styles.css           # Estilos CSS
└── assets/
    └── icon.png         # Ícone da aplicação
```

### 7. Dependências (package.json)

```json
{
  "name": "velocimetro-system-monitor",
  "version": "1.0.0",
  "main": "main.js",
  "scripts": {
    "start": "electron .",
    "build": "electron-builder"
  },
  "dependencies": {
    "electron": "^28.0.0",
    "systeminformation": "^5.21.0"
  },
  "devDependencies": {
    "electron-builder": "^24.9.0"
  }
}
```

### 8. Funcionalidades Principais

#### JavaScript (renderer.js)
```javascript
function updateNeedle(needleId, percent) {
  const needle = document.getElementById(needleId);
  // Mapear 0-100% para -120deg a 120deg (240 graus total)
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
```

### 9. Animações CSS Importantes

```css
/* Transição suave do overlay vermelho */
.red-overlay {
  transition: opacity 4s ease-in-out;
}

/* Animação das linhas azuis */
@keyframes linePass {
  0% { left: -10%; opacity: 0; }
  10% { opacity: 1; }
  90% { opacity: 1; }
  100% { left: 110%; opacity: 0; }
}

/* Transição das agulhas */
.needle {
  transition: transform 0.8s cubic-bezier(0.4, 0.0, 0.2, 1);
}
```

### 10. Compatibilidade
- **Sistema Operacional**: Linux (qualquer distribuição)
- **Node.js**: v16 ou superior
- **Electron**: v28 ou superior

### 11. Recursos Adicionais Opcionais
- Auto-iniciar com o sistema
- Ficar sempre no topo (always on top)
- Opção de minimizar para system tray
- Configuração de limites personalizados (threshold)

## Arquivo Base
O arquivo HTML completo está em: `velocimetro-neon.html`
Este arquivo contém toda a interface e pode ser usado como base para o `index.html` do Electron.

## Instruções para o Cursor
1. Criar estrutura básica de projeto Electron
2. Implementar coleta de dados do sistema usando `systeminformation`
3. Configurar comunicação IPC entre main e renderer
4. Integrar o HTML/CSS/JS existente no renderer
5. Substituir dados simulados por dados reais do sistema
6. Testar em ambiente Linux
7. Configurar build para distribuição (opcional)
