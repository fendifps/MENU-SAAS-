@echo off
title Albert Mofongo — Frontend
cd /d "%~dp0frontend"
echo.
echo  ================================================
echo    Albert Mofongo  ^|  Sistema de Menu Digital
echo  ================================================
echo.
echo    Menu (tablet)    http://localhost:5173
echo.
echo    Admin Login      http://localhost:5173/admin/login
echo    Usuario      --^>  admin
echo    Contrasena   --^>  admin
echo.
echo    Cocina (KDS)     http://localhost:5173/kitchen
echo.
echo  ================================================
echo.
npm run dev
pause
