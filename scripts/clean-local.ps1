param(
  [string]$Root = (Split-Path -Parent $PSScriptRoot),
  [switch]$DryRun
)

$ErrorActionPreference = 'Stop'
$Root = [System.IO.Path]::GetFullPath($Root)

function Assert-InRoot {
  param([string]$Path)
  $fullPath = [System.IO.Path]::GetFullPath($Path)
  if (-not $fullPath.StartsWith($Root, [System.StringComparison]::OrdinalIgnoreCase)) {
    throw "Refusing to touch path outside project root: $fullPath"
  }
  $fullPath
}

function Remove-LocalTarget {
  param([string]$Path)
  $safePath = Assert-InRoot $Path
  if (-not (Test-Path -LiteralPath $safePath)) { return }

  if ($DryRun) {
    Write-Output "Would remove: $safePath"
    return
  }

  Remove-Item -LiteralPath $safePath -Recurse -Force
  Write-Output "Removed: $safePath"
}

$directoryNames = @('artifacts', 'dist', 'dist-check')
$directoryPatterns = @('.tmp-*', 'chrome-*profile', 'qa-*')

foreach ($name in $directoryNames) {
  Remove-LocalTarget (Join-Path $Root $name)
}

foreach ($pattern in $directoryPatterns) {
  Get-ChildItem -LiteralPath $Root -Directory -Filter $pattern -ErrorAction SilentlyContinue |
    ForEach-Object {
      Remove-LocalTarget $_.FullName
    }
}

$filePatterns = @(
  '*.out.log',
  '*.err.log',
  'codex-vite.log',
  '*.baiduyun.uploading.cfg',
  'chrome-render-check.png',
  'chrome-open-check*.png',
  'lu78-*.png',
  'lu78-index.*',
  'qa-*.png',
  'qa-*.jpg',
  'qa-*.webp'
)

foreach ($pattern in $filePatterns) {
  Get-ChildItem -LiteralPath $Root -File -Filter $pattern -ErrorAction SilentlyContinue |
    ForEach-Object {
      if ($_.Name -in @('package-lock.json', 'package.json')) { return }
      Remove-LocalTarget $_.FullName
    }
}
