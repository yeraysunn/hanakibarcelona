@echo off
title Hanaki impresora
rem Abre el programa que imprime los pedidos de la web en la impresora de tickets.
if not exist "%~dp0hanaki-impresora.ps1" (
  echo.
  echo  Falta el archivo hanaki-impresora.ps1 al lado de este.
  echo  Descomprime el zip entero en una carpeta, por ejemplo C:\Hanaki-impresora,
  echo  y abre Hanaki-impresora desde esa carpeta.
  echo.
  pause
  exit /b 1
)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0hanaki-impresora.ps1" %*
rem Si el programa acaba con error, la ventana se queda abierta para poder leerlo
if not "%errorlevel%"=="0" pause
