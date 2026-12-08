# Convertit un dossier d'enregistrements (m4a, wav, mp3, aac, ogg) en MP3 mono pour le jeu, et signale les fichiers manquants.
# Nécessite ffmpeg (https://ffmpeg.org). Les enregistrements doivent porter le nom de la 1re colonne de sons-a-enregistrer.csv,
# sans le dossier : par exemple  mot-velo.m4a  pour  son/mot-velo.mp3
#
# Usage (PowerShell, depuis le dossier du site) :
#   .\outils\convertir-sons.ps1 -Source "C:\chemin\vers\enregistrements"
param(
  [Parameter(Mandatory = $true)][string]$Source,
  [string]$Csv = "sons-a-enregistrer.csv",
  [string]$Sortie = "son"
)

if (-not (Get-Command ffmpeg -ErrorAction SilentlyContinue)) {
  Write-Host "ffmpeg est introuvable. Installe-le (winget install Gyan.FFmpeg), puis relance ce script." -ForegroundColor Red
  exit 1
}
if (-not (Test-Path $Source)) { Write-Host "Dossier introuvable : $Source" -ForegroundColor Red; exit 1 }
if (-not (Test-Path $Csv)) { Write-Host "Fichier introuvable : $Csv (lance d'abord python outils/generer_csv_sons.py)" -ForegroundColor Red; exit 1 }
New-Item -ItemType Directory -Force -Path $Sortie | Out-Null

$extensions = @(".m4a", ".wav", ".mp3", ".aac", ".ogg", ".wma")
$lignes = Import-Csv -Path $Csv -Delimiter ";" -Encoding UTF8
$manquants = @(); $faits = 0; $erreurs = 0

foreach ($l in $lignes) {
  $nomSortie = Split-Path $l.fichier -Leaf                 # ex. mot-velo.mp3
  $base = [System.IO.Path]::GetFileNameWithoutExtension($nomSortie)
  $src = Get-ChildItem -Path $Source -File | Where-Object { $_.BaseName -eq $base -and ($extensions -contains $_.Extension.ToLower()) } | Select-Object -First 1
  if (-not $src) { $manquants += $l.fichier; continue }
  $dest = Join-Path $Sortie $nomSortie
  & ffmpeg -y -loglevel error -i $src.FullName -ac 1 -ar 44100 -b:a 64k $dest
  if ($LASTEXITCODE -eq 0) { $faits++ } else { $erreurs++; Write-Host "Échec : $($src.Name)" -ForegroundColor Yellow }
}

Write-Host ""
Write-Host "$faits fichier(s) converti(s) dans $Sortie\" -ForegroundColor Green
if ($erreurs) { Write-Host "$erreurs conversion(s) en échec." -ForegroundColor Yellow }
if ($manquants.Count) {
  Write-Host "$($manquants.Count) enregistrement(s) manquant(s) (le jeu fonctionne sans, mais sans voix) :" -ForegroundColor Yellow
  $manquants | ForEach-Object { Write-Host "  - $_" }
} else {
  Write-Host "Tous les enregistrements sont présents." -ForegroundColor Green
}
Write-Host ""
Write-Host "RAPPEL : si le site est public, les enregistrements de voix le sont aussi. Réfléchis avant de les publier." -ForegroundColor Cyan
