param(
  [string]$Root = (Split-Path -Parent $PSScriptRoot)
)

$ErrorActionPreference = 'Stop'

function Assert-True {
  param(
    [bool]$Condition,
    [string]$Message
  )

  if (-not $Condition) {
    throw $Message
  }
}

function Read-Text {
  param([string]$Path)
  Get-Content -LiteralPath $Path -Raw -Encoding UTF8
}

$packagePath = Join-Path $Root 'package.json'
$mainPath = Join-Path $Root 'src\main.js'
$manifestPath = Join-Path $Root 'src\data\asset-variants.generated.js'
$optimizedRoot = Join-Path $Root 'public\optimized'
$pruneScriptPath = Join-Path $Root 'scripts\prune-dist-assets.ps1'

Assert-True (Test-Path -LiteralPath $packagePath) 'package.json is missing.'
Assert-True (Test-Path -LiteralPath $mainPath) 'src/main.js is missing.'
Assert-True (Test-Path -LiteralPath $manifestPath) 'asset variant manifest is missing.'

$package = Read-Text $packagePath | ConvertFrom-Json
$scripts = $package.scripts
foreach ($scriptName in @('assets:audit', 'assets:optimize', 'clean:local', 'verify:assets', 'verify:mobile')) {
  Assert-True ($scripts.PSObject.Properties.Name -contains $scriptName) "package.json missing script: $scriptName"
}

$main = Read-Text $mainPath
$manifest = Read-Text $manifestPath

Assert-True ($main.Contains('const useOptimizedMediaRuntime = false;')) 'runtime optimized media must stay disabled to preserve original image clarity.'
Assert-True ($main.Contains('function imageMarkup')) 'image helper missing.'
Assert-True ($main.Contains('return `<img ${responsiveImageAttrs(src, { ...options, alt })}>`;')) 'image helper must render plain img markup without picture wrappers.'
Assert-True (-not $main.Contains('<picture class="asset-picture">')) 'runtime must not wrap images in picture elements while preserving current layout.'
Assert-True (-not (Test-Path -LiteralPath $optimizedRoot)) 'public/optimized should not exist while runtime optimization is disabled.'
Assert-True (-not (Test-Path -LiteralPath $pruneScriptPath)) 'dist media pruning script should stay removed to avoid accidental media deletion.'

foreach ($snippet in @(
  'export const assetVariants = {};',
  'export const videoVariants = {};'
)) {
  Assert-True ($manifest.Contains($snippet)) "asset manifest should be empty while optimization is disabled: $snippet"
}

foreach ($asset in @(
  '/works/robot-vacuum-creative-hero.jpg',
  '/works/fragrance-motion-video-card.jpeg',
  '/works/robot-vacuum-motion-video-card.png',
  '/resume/third-screen-bg.jpg',
  '/contact/washing-machine-bg.jpg'
)) {
  Assert-True ($main.Contains($asset)) "expected original asset path missing from runtime code: $asset"
}

foreach ($snippet in @(
  'FRAGRANCE_DIFFUSER_IMAGES',
  '/works/fragrance-diffuser-detail/fragrance-diffuser-${frame}.${extension}',
  'ROBOT_SWEEPER_IMAGES',
  '/works/robot-sweeper-detail/robot-sweeper-${frame}.${extension}',
  'WASHING_MACHINE_IMAGES',
  '/works/washing-machine-detail/washing-${frame}.jpg'
)) {
  Assert-True ($main.Contains($snippet)) "expected original generated asset rule missing from runtime code: $snippet"
}

Write-Output 'Asset clarity preservation contract verified.'
