param(
  [string]$Source = $env:PORTFOLIO_MEDIA_DIR
)

if ([string]::IsNullOrWhiteSpace($Source)) {
  $PortfolioFolder = -join ([char[]](0x4F5C, 0x54C1, 0x5899))
  $Source = Join-Path 'F:\' $PortfolioFolder
}

$ErrorActionPreference = 'Stop'
$ProjectRoot = Split-Path -Parent $PSScriptRoot
$ResolvedSource = (Resolve-Path -LiteralPath $Source).Path
$ThumbDir = Join-Path $ProjectRoot 'public\thumbs'
$DataDir = Join-Path $ProjectRoot 'src\data'
$DataFile = Join-Path $DataDir 'works.generated.js'

New-Item -ItemType Directory -Force -Path $ThumbDir | Out-Null
New-Item -ItemType Directory -Force -Path $DataDir | Out-Null

Add-Type -AssemblyName System.Drawing

$RobotPrefix = -join ([char[]](0x626B, 0x5730, 0x673A, 0x5668, 0x4EBA))
$CategoryWallName = (-join ([char[]](0x5206, 0x7C7B, 0x4E00))) + '.jpg'

function Get-NaturalSortKey {
  param([System.IO.FileInfo]$File)

  if ($File.Name -match ('^{0}(\d+)' -f [regex]::Escape($RobotPrefix))) {
    return ('3000-{0:D4}' -f [int]$Matches[1])
  }

  if ($File.Name -match '^(\d+)\.jpg$') {
    return ('2500-{0:D4}' -f [int]$Matches[1])
  }

  if ($File.Name -eq $CategoryWallName) {
    return '2400-0000'
  }

  return ('1000-{0}-{1}' -f $File.LastWriteTimeUtc.Ticks, $File.Name)
}

function Get-WorkCategory {
  param(
    [System.IO.FileInfo]$File,
    [double]$Ratio
  )

  if ($File.Name.StartsWith($RobotPrefix) -or $File.Name -match '^(\d+)\.jpg$' -or $File.Name -eq $CategoryWallName) {
    return 'work-projects'
  }

  if ($File.LastWriteTime -ge [datetime]'2026-03-03' -and $File.LastWriteTime -lt [datetime]'2026-03-05') {
    return 'ai-dynamic'
  }

  if ($File.Name -match '^\d+ \(\d+\)\.jpg$' -and $Ratio -lt 0.9) {
    return 'creative-visuals'
  }

  if ($File.Name -match '^0\d \(2\)\.jpg$' -or $File.Name -match '^0\d \(3\)\.jpg$') {
    return 'ai-dynamic'
  }

  return 'creative-visuals'
}

function Get-ProjectName {
  param(
    [System.IO.FileInfo]$File,
    [string]$Category
  )

  if ($File.Name.StartsWith($RobotPrefix)) {
    return 'Autonomous Home Campaign'
  }

  if ($File.Name -match '^(\d+)\.jpg$' -or $File.Name -eq $CategoryWallName) {
    return 'Smart Laundry Campaign'
  }

  if ($Category -eq 'ai-dynamic') {
    return 'Latent Motion Lab'
  }

  return 'Material Micro Lab'
}

function Get-WorkTitle {
  param(
    [System.IO.FileInfo]$File,
    [string]$Project,
    [int]$Index
  )

  if ($File.Name -match ('^{0}(\d+)' -f [regex]::Escape($RobotPrefix))) {
    return ('ROBOTIC CLEANER / FRAME {0:D2}' -f [int]$Matches[1])
  }

  if ($File.Name -match '^(\d+)\.jpg$') {
    return ('SMART LAUNDRY / FRAME {0:D2}' -f [int]$Matches[1])
  }

  if ($File.Name -eq $CategoryWallName) {
    return 'CATEGORY WALL / PANORAMIC INDEX'
  }

  return ('{0} / ASSET {1:D3}' -f $Project.ToUpperInvariant(), $Index)
}

function Get-Metadata {
  param(
    [string]$Category,
    [string]$Project,
    [int]$Index,
    [string]$Orientation
  )

  $lighting = @('RIM_LIGHT', 'CAUSTIC_TRACE', 'VOLUMETRIC_SLIT', 'SOFTBOX_ARRAY', 'HIGH_CONTRAST_ENV')[$Index % 5]
  $material = @('ANODIZED_METAL', 'SUBSURFACE_SHELL', 'BRUSHED_ALUMINUM', 'SMOKED_GLASS', 'MICRO_TEXTURE')[$Index % 5]
  $camera = @('MACRO_80MM', 'ORTHO_PRODUCT', 'LOW_ANGLE', 'CLOSE_UP', 'CINEMATIC_WIDE')[$Index % 5]

  if ($Category -eq 'ai-dynamic') {
    return [PSCustomObject]@{
      lighting = $lighting
      material = $material
      renderer = 'SDXL / CONTROLNET_DEPTH'
      prompt = ('industrial product, latent motion, cyber editorial, {0}, {1}' -f $Project, $lighting)
      sampler = 'DPM++ 2M Karras'
      seed = (($Index * 7919) % 999983)
      camera = $camera
      orientation = $Orientation
    }
  }

  if ($Category -eq 'work-projects') {
    return [PSCustomObject]@{
      lighting = $lighting
      material = $material
      renderer = 'C4D / OCTANE / COMMERCIAL_RETOUCH'
      prompt = ('campaign storyboard, commercial product narrative, {0}' -f $Project)
      sampler = 'DIRECTOR_BOARD'
      seed = (($Index * 6151) % 999983)
      camera = $camera
      orientation = $Orientation
    }
  }

  return [PSCustomObject]@{
    lighting = $lighting
    material = $material
    renderer = 'OCTANE / AI_UPSCALE'
    prompt = ('premium 3C product material study, precision light, {0}' -f $Project)
    sampler = 'PHYSICAL_RENDER'
    seed = (($Index * 4567) % 999983)
    camera = $camera
    orientation = $Orientation
  }
}

function Save-Thumbnail {
  param(
    [string]$SourceFile,
    [string]$TargetFile,
    [int]$MaxEdge = 1200
  )

  $sourceInfo = Get-Item -LiteralPath $SourceFile
  if ((Test-Path -LiteralPath $TargetFile) -and ((Get-Item -LiteralPath $TargetFile).LastWriteTimeUtc -ge $sourceInfo.LastWriteTimeUtc)) {
    return
  }

  $image = [System.Drawing.Image]::FromFile($SourceFile)
  try {
    $scale = [Math]::Min($MaxEdge / [double]([Math]::Max($image.Width, $image.Height)), 1)
    $width = [Math]::Max(1, [int]($image.Width * $scale))
    $height = [Math]::Max(1, [int]($image.Height * $scale))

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
      $encoderParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), 82L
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

$extensions = @('.jpg', '.jpeg', '.png')
$files = Get-ChildItem -LiteralPath $ResolvedSource -File |
  Where-Object { $extensions -contains $_.Extension.ToLowerInvariant() } |
  Sort-Object @{ Expression = { Get-NaturalSortKey $_ } }

$items = New-Object System.Collections.Generic.List[object]
$index = 0

foreach ($file in $files) {
  $index += 1
  $id = 'w{0:D4}' -f $index
  $thumbName = '{0}.jpg' -f $id
  $thumbPath = Join-Path $ThumbDir $thumbName

  $image = [System.Drawing.Image]::FromFile($file.FullName)
  try {
    $width = $image.Width
    $height = $image.Height
  }
  finally {
    $image.Dispose()
  }

  $ratio = [Math]::Round($width / [double]$height, 3)
  $orientation = if ($ratio -gt 2.35) { 'panoramic' } elseif ($ratio -gt 1.1) { 'landscape' } else { 'portrait' }
  $category = Get-WorkCategory -File $file -Ratio $ratio
  $project = Get-ProjectName -File $file -Category $category

  Save-Thumbnail -SourceFile $file.FullName -TargetFile $thumbPath

  $items.Add([PSCustomObject]@{
    id = $id
    title = Get-WorkTitle -File $file -Project $project -Index $index
    file = $file.Name
    src = ('/media/{0}' -f [System.Uri]::EscapeDataString($file.Name))
    thumb = ('/thumbs/{0}' -f $thumbName)
    width = $width
    height = $height
    ratio = $ratio
    orientation = $orientation
    category = $category
    project = $project
    sequence = $index
    mb = [Math]::Round($file.Length / 1MB, 2)
    meta = Get-Metadata -Category $category -Project $project -Index $index -Orientation $orientation
  }) | Out-Null
}

$categoryCounts = $items | Group-Object category | ForEach-Object {
  [PSCustomObject]@{ key = $_.Name; count = $_.Count }
}

$projectCounts = $items | Group-Object project | ForEach-Object {
  [PSCustomObject]@{ key = $_.Name; count = $_.Count }
}

$payload = [PSCustomObject]@{
  generatedAt = (Get-Date).ToString('s')
  source = $ResolvedSource
  total = $items.Count
  categoryCounts = $categoryCounts
  projectCounts = $projectCounts
  works = $items
}

$worksJson = $items | ConvertTo-Json -Depth 8
$module = @"
export const mediaSource = '$($ResolvedSource.Replace('\', '\\').Replace("'", "\'"))';
export const generatedAt = '$($payload.generatedAt)';
export const summary = $($payload | Select-Object generatedAt, source, total, categoryCounts, projectCounts | ConvertTo-Json -Depth 5);
export const works = $worksJson;
"@

Set-Content -LiteralPath $DataFile -Encoding UTF8 -Value $module
Write-Output ('Generated {0} work records and thumbnails from {1}' -f $items.Count, $ResolvedSource)
