param(
  [string]$Root = (Split-Path -Parent $PSScriptRoot)
)

$ErrorActionPreference = 'Stop'

function Assert-File {
  param([string]$RelativePath)
  $path = Join-Path $Root $RelativePath
  if (-not (Test-Path -LiteralPath $path)) {
    throw "Missing detail asset: $RelativePath"
  }
}

function Assert-Sequence {
  param(
    [string]$Folder,
    [string]$Prefix,
    [string]$Extension,
    [int]$Count
  )

  for ($index = 1; $index -le $Count; $index += 1) {
    $frame = '{0:D2}' -f $index
    Assert-File ("public\works\{0}\{1}-{2}.{3}" -f $Folder, $Prefix, $frame, $Extension)
  }
}

Assert-Sequence -Folder 'robot-vacuum-detail' -Prefix 'robot' -Extension 'jpg' -Count 24
Assert-Sequence -Folder 'washing-machine-detail' -Prefix 'washing' -Extension 'jpg' -Count 58
Assert-Sequence -Folder 'power-bank-detail' -Prefix 'power-bank' -Extension 'jpg' -Count 8
Assert-Sequence -Folder 'bluetooth-speaker-detail' -Prefix 'speaker' -Extension 'jpg' -Count 6
Assert-Sequence -Folder 'outdoor-speaker-detail' -Prefix 'outdoor-speaker' -Extension 'jpg' -Count 6
Assert-Sequence -Folder 'dji-gopro-detail' -Prefix 'dji-gopro' -Extension 'jpg' -Count 7
Assert-Sequence -Folder 'drone-detail' -Prefix 'drone' -Extension 'jpg' -Count 19
Assert-Sequence -Folder 'earbuds-detail' -Prefix 'earbuds' -Extension 'jpg' -Count 4
Assert-Sequence -Folder 'heater-detail' -Prefix 'heater' -Extension 'jpg' -Count 17
Assert-Sequence -Folder 'projector-detail' -Prefix 'projector' -Extension 'jpg' -Count 5

$fragranceExtensions = @(
  'jpeg','png','jpeg','jpeg','jpeg','jpg','png','jpeg','jpeg','jpeg','png','jpg',
  'jpg','jpg','jpg','jpg','jpeg','jpeg','jpg','jpeg','png','jpg','png','png'
)
for ($index = 1; $index -le $fragranceExtensions.Count; $index += 1) {
  $frame = '{0:D2}' -f $index
  Assert-File ("public\works\fragrance-diffuser-detail\fragrance-diffuser-{0}.{1}" -f $frame, $fragranceExtensions[$index - 1])
}

$maoshanExtensions = @('png','jpg','jpg','jpg','jpg','jpg','jpg','png','png','png','png','png','png','png')
for ($index = 1; $index -le $maoshanExtensions.Count; $index += 1) {
  $frame = '{0:D2}' -f $index
  Assert-File ("public\works\maoshan-speaker-detail\maoshan-speaker-{0}.{1}" -f $frame, $maoshanExtensions[$index - 1])
}

$robotSweeperExtensions = @(
  'jpg','jpg','jpg','png','jpg','jpg','jpg','jpg','jpg','jpg','jpg','jpg',
  'jpg','jpg','jpg','jpg','jpg','jpg','jpg','jpg','jpg'
)
for ($index = 1; $index -le $robotSweeperExtensions.Count; $index += 1) {
  $frame = '{0:D2}' -f $index
  Assert-File ("public\works\robot-sweeper-detail\robot-sweeper-{0}.{1}" -f $frame, $robotSweeperExtensions[$index - 1])
}

foreach ($folder in @('fragrance-diffuser-detail', 'robot-sweeper-detail', 'render-misc-detail', 'past-works-detail')) {
  $thumbFolder = Join-Path $Root ("public\works\{0}\thumbs" -f $folder)
  if (-not (Test-Path -LiteralPath $thumbFolder)) {
    throw "Missing detail thumbnail folder: public\works\$folder\thumbs"
  }
}

Write-Output 'Detail asset contract verified.'
