param(
  [string]$Root = (Split-Path -Parent $PSScriptRoot),
  [string]$Ffmpeg = $env:PORTFOLIO_FFMPEG,
  [switch]$EnableRuntimeVariants,
  [switch]$Force,
  [switch]$SkipWebp,
  [switch]$SkipVideo
)

$ErrorActionPreference = 'Stop'

$Root = [System.IO.Path]::GetFullPath($Root)
$PublicRoot = Join-Path $Root 'public'
$OptimizedRoot = Join-Path $PublicRoot 'optimized'
$ManifestPath = Join-Path $Root 'src\data\asset-variants.generated.js'
$ImageExtensions = @('.jpg', '.jpeg', '.png')
$VideoExtensions = @('.mp4', '.webm')
$ImageWidths = @(480, 960, 1600, 2200)

Add-Type -AssemblyName System.Drawing

if (-not $EnableRuntimeVariants) {
  Write-Output 'Runtime image optimization is disabled by default to preserve original image clarity.'
  Write-Output 'Run scripts/audit-assets.ps1 for a safe report. Use -EnableRuntimeVariants only after visual approval.'
  exit 0
}

if ([string]::IsNullOrWhiteSpace($Ffmpeg)) {
  $UploaderDir = -join ([char[]](0x5927, 0x9EC4, 0x8702, 0x4E0A, 0x4F20, 0x52A9, 0x624B))
  $candidate = Join-Path $env:LOCALAPPDATA (Join-Path $UploaderDir 'FFmpeg.exe')
  if (Test-Path -LiteralPath $candidate) {
    $Ffmpeg = $candidate
  }
}

function Convert-ToUrlPath {
  param([string]$FilePath)
  $relative = Get-RelativePath -BasePath $PublicRoot -TargetPath $FilePath
  '/' + ($relative -replace '\\', '/')
}

function Get-RelativePath {
  param(
    [string]$BasePath,
    [string]$TargetPath
  )

  $baseFull = [System.IO.Path]::GetFullPath($BasePath).TrimEnd('\') + '\'
  $targetFull = [System.IO.Path]::GetFullPath($TargetPath)
  $baseUri = New-Object System.Uri($baseFull)
  $targetUri = New-Object System.Uri($targetFull)
  [System.Uri]::UnescapeDataString($baseUri.MakeRelativeUri($targetUri).ToString()).Replace('/', '\')
}

function Get-OptimizedPath {
  param(
    [string]$SourceFile,
    [int]$Width,
    [string]$Extension
  )

  $relative = Get-RelativePath -BasePath $PublicRoot -TargetPath $SourceFile
  $directory = Split-Path -Parent $relative
  $baseName = [System.IO.Path]::GetFileNameWithoutExtension($relative)
  $targetDirectory = Join-Path $OptimizedRoot $directory
  Join-Path $targetDirectory ('{0}-{1}{2}' -f $baseName, $Width, $Extension)
}

function Get-OptimizedVideoPath {
  param([string]$SourceFile)
  $relative = Get-RelativePath -BasePath $PublicRoot -TargetPath $SourceFile
  Join-Path $OptimizedRoot $relative
}

function Save-JpegVariant {
  param(
    [string]$SourceFile,
    [string]$TargetFile,
    [int]$MaxEdge,
    [long]$Quality = 82
  )

  $sourceInfo = Get-Item -LiteralPath $SourceFile
  if (-not $Force -and (Test-Path -LiteralPath $TargetFile) -and ((Get-Item -LiteralPath $TargetFile).LastWriteTimeUtc -ge $sourceInfo.LastWriteTimeUtc)) {
    return
  }

  New-Item -ItemType Directory -Force -Path (Split-Path -Parent $TargetFile) | Out-Null
  $image = [System.Drawing.Image]::FromFile($SourceFile)
  try {
    $scale = [Math]::Min($MaxEdge / [double]([Math]::Max($image.Width, $image.Height)), 1)
    $width = [Math]::Max(1, [int][Math]::Round($image.Width * $scale))
    $height = [Math]::Max(1, [int][Math]::Round($image.Height * $scale))

    $bitmap = New-Object System.Drawing.Bitmap $width, $height
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    try {
      $graphics.Clear([System.Drawing.Color]::FromArgb(5, 5, 5))
      $graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
      $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
      $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
      $graphics.DrawImage($image, 0, 0, $width, $height)

      $codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
      $encoderParams = New-Object System.Drawing.Imaging.EncoderParameters 1
      $encoderParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), $Quality
      $bitmap.Save($TargetFile, $codec, $encoderParams)
    }
    finally {
      $graphics.Dispose()
      $bitmap.Dispose()
    }
  }
  finally {
    $image.Dispose()
  }
}

function Save-WebpVariant {
  param(
    [string]$SourceFile,
    [string]$TargetFile,
    [int]$MaxEdge
  )

  if ($SkipWebp -or -not (Test-Path -LiteralPath $Ffmpeg)) {
    return $false
  }

  $sourceInfo = Get-Item -LiteralPath $SourceFile
  if (-not $Force -and (Test-Path -LiteralPath $TargetFile) -and ((Get-Item -LiteralPath $TargetFile).LastWriteTimeUtc -ge $sourceInfo.LastWriteTimeUtc)) {
    return $true
  }

  New-Item -ItemType Directory -Force -Path (Split-Path -Parent $TargetFile) | Out-Null
  $image = [System.Drawing.Image]::FromFile($SourceFile)
  try {
    $scaleFilter = if ($image.Width -ge $image.Height) { "scale=${MaxEdge}:-2" } else { "scale=-2:${MaxEdge}" }
  }
  finally {
    $image.Dispose()
  }
  & $Ffmpeg -y -hide_banner -loglevel error -i $SourceFile -vf $scaleFilter -compression_level 6 -q:v 74 $TargetFile
  return (Test-Path -LiteralPath $TargetFile)
}

function Save-VideoVariant {
  param(
    [string]$SourceFile,
    [string]$TargetFile
  )

  if ($SkipVideo -or -not (Test-Path -LiteralPath $Ffmpeg)) {
    return $false
  }

  $sourceInfo = Get-Item -LiteralPath $SourceFile
  if (-not $Force -and (Test-Path -LiteralPath $TargetFile) -and ((Get-Item -LiteralPath $TargetFile).LastWriteTimeUtc -ge $sourceInfo.LastWriteTimeUtc) -and ((Get-Item -LiteralPath $TargetFile).Length -le 25MB)) {
    return $true
  }

  New-Item -ItemType Directory -Force -Path (Split-Path -Parent $TargetFile) | Out-Null
  $attempts = @(
    @{ Width = 1280; Crf = 30 },
    @{ Width = 960; Crf = 34 },
    @{ Width = 854; Crf = 36 }
  )

  foreach ($attempt in $attempts) {
    & $Ffmpeg -y -hide_banner -loglevel error -i $SourceFile -vf ('scale={0}:-2' -f $attempt.Width) -an -c:v libx264 -preset veryfast -crf $attempt.Crf -movflags +faststart $TargetFile
    if ((Test-Path -LiteralPath $TargetFile) -and ((Get-Item -LiteralPath $TargetFile).Length -le 25MB)) {
      return $true
    }
  }

  return (Test-Path -LiteralPath $TargetFile)
}

function Convert-ToJsObjectLiteral {
  param([object]$Value)
  $Value | ConvertTo-Json -Depth 10
}

New-Item -ItemType Directory -Force -Path $OptimizedRoot | Out-Null

$assetVariants = [ordered]@{}
$videoVariants = [ordered]@{}
$imageFiles = Get-ChildItem -LiteralPath $PublicRoot -Recurse -File -ErrorAction SilentlyContinue |
  Where-Object {
    $relative = Get-RelativePath -BasePath $PublicRoot -TargetPath $_.FullName
    $ImageExtensions -contains $_.Extension.ToLowerInvariant() -and -not $relative.StartsWith('optimized\')
  }

foreach ($file in $imageFiles) {
  $image = [System.Drawing.Image]::FromFile($file.FullName)
  try {
    $maxEdge = [Math]::Max($image.Width, $image.Height)
  }
  finally {
    $image.Dispose()
  }

  $widths = $ImageWidths | Where-Object { $_ -lt $maxEdge }
  if (-not $widths -or $widths.Count -eq 0) {
    $widths = @([Math]::Min(1600, $maxEdge))
  }
  elseif ($widths[-1] -lt $maxEdge -and $maxEdge -lt 2600) {
    $widths += $maxEdge
  }

  $variants = @()
  foreach ($width in ($widths | Select-Object -Unique)) {
    $jpgPath = Get-OptimizedPath -SourceFile $file.FullName -Width $width -Extension '.jpg'
    Save-JpegVariant -SourceFile $file.FullName -TargetFile $jpgPath -MaxEdge $width

    $webpPath = Get-OptimizedPath -SourceFile $file.FullName -Width $width -Extension '.webp'
    $hasWebp = Save-WebpVariant -SourceFile $file.FullName -TargetFile $webpPath -MaxEdge $width

    $entry = [ordered]@{
      width = [int]$width
      jpg = Convert-ToUrlPath -FilePath $jpgPath
    }
    if ($hasWebp) {
      $entry.webp = Convert-ToUrlPath -FilePath $webpPath
    }
    $variants += [pscustomobject]$entry
  }

  $largest = $variants | Sort-Object width | Select-Object -Last 1
  $assetVariants[(Convert-ToUrlPath -FilePath $file.FullName)] = [ordered]@{
    fallback = $largest.jpg
    jpgSrcset = (($variants | Sort-Object width | ForEach-Object { '{0} {1}w' -f $_.jpg, $_.width }) -join ', ')
    webpSrcset = (($variants | Where-Object { $_.webp } | Sort-Object width | ForEach-Object { '{0} {1}w' -f $_.webp, $_.width }) -join ', ')
    variants = $variants
  }
}

$videoFiles = Get-ChildItem -LiteralPath $PublicRoot -Recurse -File -ErrorAction SilentlyContinue |
  Where-Object {
    $relative = Get-RelativePath -BasePath $PublicRoot -TargetPath $_.FullName
    $VideoExtensions -contains $_.Extension.ToLowerInvariant() -and -not $relative.StartsWith('optimized\')
  }

foreach ($file in $videoFiles) {
  $target = Get-OptimizedVideoPath -SourceFile $file.FullName
  $created = Save-VideoVariant -SourceFile $file.FullName -TargetFile $target
  if ($created) {
    $videoVariants[(Convert-ToUrlPath -FilePath $file.FullName)] = Convert-ToUrlPath -FilePath $target
  }
}

$module = @"
export const generatedAt = '$((Get-Date).ToString('s'))';
export const assetVariants = $(Convert-ToJsObjectLiteral $assetVariants);
export const videoVariants = $(Convert-ToJsObjectLiteral $videoVariants);
"@

Set-Content -LiteralPath $ManifestPath -Encoding UTF8 -Value $module

$optimizedFiles = Get-ChildItem -LiteralPath $OptimizedRoot -Recurse -File -ErrorAction SilentlyContinue
$imageMb = [Math]::Round((($optimizedFiles | Where-Object { @('.jpg', '.jpeg', '.png', '.webp') -contains $_.Extension.ToLowerInvariant() } | Measure-Object Length -Sum).Sum / 1MB), 2)
$videoMb = [Math]::Round((($optimizedFiles | Where-Object { @('.mp4', '.webm') -contains $_.Extension.ToLowerInvariant() } | Measure-Object Length -Sum).Sum / 1MB), 2)
Write-Output ('Generated {0} image variant records and {1} video variant records.' -f $assetVariants.Count, $videoVariants.Count)
Write-Output ('Optimized image variants: {0} MB; optimized video variants: {1} MB.' -f $imageMb, $videoMb)
