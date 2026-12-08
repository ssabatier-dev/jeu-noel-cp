# Fabrique les sons avec une voix française de Windows (en attendant les enregistrements du parent).
# Ne remplace jamais un MP3 déjà présent : le jeu essaie d'abord .mp3, puis .wav.
# Usage (depuis le dossier du site) :  .\outils\synthese-voix.ps1
param([string]$Voix = "Microsoft Hortense")
Add-Type -AssemblyName System.Speech
$s = New-Object System.Speech.Synthesis.SpeechSynthesizer
try { $s.SelectVoice($Voix) } catch { Write-Host "Voix $Voix absente, voix par défaut."; }
$s.Rate = -2
$fmt = New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo(16000, [System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen, [System.Speech.AudioFormat.AudioChannel]::Mono)
$racine = Split-Path -Parent $PSScriptRoot
$n = 0
Import-Csv -Delimiter ';' -Encoding UTF8 -Path (Join-Path $PSScriptRoot "voix-synthese.csv") | ForEach-Object {
  $mp3 = Join-Path $racine $_.fichier
  if (Test-Path $mp3) { return }
  $wav = [System.IO.Path]::ChangeExtension($mp3, ".wav")
  New-Item -ItemType Directory -Force -Path (Split-Path $wav) | Out-Null
  $s.SetOutputToWaveFile($wav, $fmt)
  $s.Speak($_.'texte parle')
  $s.SetOutputToNull()
  $n++
}
Write-Host "$n sons fabriqués dans son\"
