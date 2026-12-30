@echo off
chcp 65001 >nul
echo ==========================================
echo   啟動 Rong Studio V1（不露臉 AI 自媒體工作台）
echo ==========================================
python "%~dp0server.py"
pause
