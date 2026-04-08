@echo off
title Albert Mofongo — Backend (Opcional)
cd /d "%~dp0backend"
echo.
echo  =============================================
echo   Albert Mofongo — Backend (Ya NO requerido)
echo   La app ahora usa localStorage como BD.
echo   Solo inicia esto si necesitas el servidor.
echo  =============================================
echo.
npm run dev
pause
