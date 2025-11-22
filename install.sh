#!/bin/bash

# Check if running as root
if [ "$EUID" -ne 0 ]; then
  echo "Por favor, execute como root (sudo)."
  exit 1
fi

# Get the user who invoked sudo
USER_NAME=${SUDO_USER:-$USER}
USER_HOME=$(getent passwd "$USER_NAME" | cut -d: -f6)
INSTALL_DIR="/opt/veloster"
SERVICE_FILE="/etc/systemd/system/veloster.service"

echo "=== Iniciando instalação do Veloster ==="
echo "Usuário alvo: $USER_NAME"
echo "Diretório de instalação: $INSTALL_DIR"

# Install dependencies as the user (not root) to avoid permission issues in local node_modules
echo "Instalando dependências do projeto..."
sudo -u $USER_NAME npm install

# Build the application
echo "Compilando aplicação (Build)..."
sudo -u $USER_NAME npm run build -- --linux dir

# Create installation directory
echo "Criando diretório $INSTALL_DIR..."
rm -rf $INSTALL_DIR
mkdir -p $INSTALL_DIR

# Copy files
echo "Copiando arquivos..."
if [ -d "dist/linux-unpacked" ]; then
    cp -r dist/linux-unpacked/* $INSTALL_DIR/
else
    echo "Erro: Diretório de build 'dist/linux-unpacked' não encontrado."
    exit 1
fi

# Fix permissions
echo "Ajustando permissões..."
chown -R $USER_NAME:$USER_NAME $INSTALL_DIR

# Create systemd service
echo "Criando serviço systemd em $SERVICE_FILE..."
cat > $SERVICE_FILE <<EOF
[Unit]
Description=Veloster System Monitor
After=network.target display-manager.service
Wants=display-manager.service

[Service]
Type=simple
User=$USER_NAME
Environment=DISPLAY=:0
Environment=XAUTHORITY=$USER_HOME/.Xauthority
ExecStart=$INSTALL_DIR/velocimetro-system-monitor
Restart=on-failure
RestartSec=5

[Install]
WantedBy=graphical.target
EOF

# Reload and enable service
echo "Habilitando serviço..."
systemctl daemon-reload
systemctl enable veloster.service

echo "=== Instalação concluída com sucesso! ==="
echo "Para iniciar agora, execute: sudo systemctl start veloster.service"
echo "Ou reinicie o sistema."
