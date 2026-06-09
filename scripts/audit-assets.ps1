param(
  [string]$Root = (Split-Path -Parent $PSScriptRoot)
)

$ErrorActionPreference = 'Stop'
$Root = [System.IO.Path]::GetFullPath($Root)
$PublicRoot = Join-Path $Root 'public'
$ManifestPath = Join-Path $Root 'src\data\asset-variants.generated.js'
$MediaExtensions = @('.jpg', '.jpeg', '.png', '.webp', '.gif', '.mp4', '.webm')

function Get-FilesMb {
  param([object[]]$Files)
  if (-not $Files -or $Files.Count -eq 0) { return 0 }
  [Math]::Round((($Files | Measure-Object Length -Sum).Sum / 1MB), 2)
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

$publicFiles = Get-ChildItem -LiteralPath $PublicRoot -Recurse -File -ErrorAction SilentlyContinue |
  Where-Object { $MediaExtensions -contains $_.Extension.ToLowerInvariant() }

$optimizedFiles = $publicFiles | Where-Object {
  (Get-RelativePath -BasePath $PublicRoot -TargetPath $_.FullName).StartsWith('optimized\')
}
$sourceFiles = $publicFiles | Where-Object {
  -not (Get-RelativePath -BasePath $PublicRoot -TargetPath $_.FullName).StartsWith('optimized\')
}

Write-Output 'Asset audit'
Write-Output ('Source public media: {0} files / {1} MB' -f $sourceFiles.Count, (Get-FilesMb $sourceFiles))
Write-Output ('Optimized variants: {0} files / {1} MB' -f $optimizedFiles.Count, (Get-FilesMb $optimizedFiles))

Write-Output ''
Write-Output 'Largest source files:'
$sourceFiles |
  Sort-Object Length -Descending |
  Select-Object -First 25 @{n='MB';e={[Math]::Round($_.Length / 1MB, 2)}}, @{n='Path';e={$_.FullName.Substring($Root.Length + 1)}} |
  Format-Table -AutoSize

if (Test-Path -LiteralPath $ManifestPath) {
  $manifest = Get-Content -LiteralPath $ManifestPath -Raw -Encoding UTF8
  $imageRecords = ([regex]::Matches($manifest, 'fallback')).Count
  $videoRecords = ([regex]::Matches($manifest, '"/optimized/.+?\.mp4"')).Count
  Write-Output ''
  Write-Output ('Manifest records: {0} image records / {1} video records' -f $imageRecords, $videoRecords)
}
else {
  Write-Output ''
  Write-Output 'Manifest missing. Run assets:optimize before building for deployment.'
}
