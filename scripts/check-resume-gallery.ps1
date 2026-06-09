$Main = Get-Content -Raw -Encoding UTF8 (Join-Path $PSScriptRoot "..\src\main.js")
$Styles = Get-Content -Raw -Encoding UTF8 (Join-Path $PSScriptRoot "..\src\styles.css")
$GalleryMatch = [regex]::Match($Main, 'const galleryWorkIds = \[([\s\S]*?)\];')
$GalleryIds = @()
if ($GalleryMatch.Success) {
  $GalleryIds = [regex]::Matches($GalleryMatch.Groups[1].Value, '"([^"]+)"') | ForEach-Object { $_.Groups[1].Value }
}
$RoboticCleanerIds = $GalleryIds | Where-Object { $_ -match '^w01(3[2-9]|4\d|5\d|6\d|7\d)$' }
$SingleProductMotionIds = $GalleryIds | Where-Object { $_ -match '^w00(3[2-9]|4\d|5[0-7])$' }

$Checks = @(
  @{
    Name = "resume gallery renders a 3D cylinder work wall"
    Pass = $Main.Contains("wallColumnCount = 20") -and
      $Main.Contains("wallRows = [0, 1, 2]") -and
      $Main.Contains("resume-cylinder-wall-scene")
  },
  @{
    Name = "resume gallery exposes cylinder hooks for motion"
    Pass = $Main.Contains("data-resume-cylinder-column") -and
      $Main.Contains("data-cylinder-index") -and
      $Main.Contains("data-cylinder-row")
  },
  @{
    Name = "resume gallery removes visible helper copy"
    Pass = -not $Main.Contains("SLOW DRIFT") -and -not $Main.Contains("resume-works-helper")
  },
  @{
    Name = "resume gallery styles a dark masked perspective wall"
    Pass = $Styles.Contains(".resume-cylinder-wall-scene") -and
      $Styles.Contains(".resume-cylinder-stage") -and
      $Styles.Contains(".resume-cylinder-wall-scene::before") -and
      $Styles.Contains("perspective:")
  },
  @{
    Name = "resume gallery unifies thumbnails with edge-dark treatment"
    Pass = $Styles.Contains("saturate(0.") -and $Styles.Contains("brightness(0.")
  },
  @{
    Name = "resume gallery uses an expanded mixed asset pool"
    Pass = $GalleryIds.Count -ge 60 -and (@($GalleryIds | Select-Object -Unique).Count -eq $GalleryIds.Count)
  },
  @{
    Name = "resume gallery keeps robotic cleaner imagery sparse instead of removing it"
    Pass = $RoboticCleanerIds.Count -ge 3 -and $RoboticCleanerIds.Count -le 6
  },
  @{
    Name = "resume gallery avoids overusing one drone-style product group"
    Pass = $SingleProductMotionIds.Count -ge 4 -and $SingleProductMotionIds.Count -le 8
  },
  @{
    Name = "resume gallery scales slightly larger without changing the cylinder structure"
    Pass = $Styles.Contains("--cylinder-card-w: clamp(246px, 16.7vw, 324px);") -and
      $Styles.Contains("--cylinder-card-h: clamp(156px, 10.8vw, 210px);")
  },
  @{
    Name = "resume gallery tones image color down for a unified wall"
    Pass = $Styles.Contains("filter: saturate(0.44) contrast(1.02) brightness(0.78);") -and
      $Styles.Contains("filter: saturate(0.56) contrast(1.04) brightness(0.9);")
  },
  @{
    Name = "resume gallery opens spacing after the larger wall scale"
    Pass = $Styles.Contains("--cylinder-gap: clamp(24px, 2.1vw, 40px);") -and
      $Main.Contains("radius = clamp(width * 0.56, 780, 1160);")
  },
  @{
    Name = "resume gallery uses smoothed delta-time animation for drift"
    Pass = $Main.Contains("let smoothedFrameDelta = 1;") -and
      $Main.Contains("const rawFrameDelta = clamp((now - previousFrameTime) / 16.6667, 0.45, 1.65);") -and
      $Main.Contains("smoothedFrameDelta += (rawFrameDelta - smoothedFrameDelta) * 0.16;") -and
      $Main.Contains("rotation = wrapAngle(rotation + (0.00115 + rotationVelocity) * frameDelta);")
  },
  @{
    Name = "resume gallery keeps original styling while reducing runtime churn"
    Pass = $Styles.Contains("transition: none;") -and
      $Styles.Contains("transition: transform 720ms cubic-bezier(0.22, 1, 0.36, 1);") -and
      $Styles.Contains("mask-image: linear-gradient(90deg, transparent 0%, #000 17%, #000 83%, transparent 100%);") -and
      $Styles.Contains("box-shadow:`n    inset 0 0 0 1px rgba(255, 255, 255, 0.035),") -and
      $Styles.Contains("mix-blend-mode: overlay;") -and
      $Main.Contains("const columnRenderState = columns.map(() => ({") -and
      $Main.Contains("if (state.zone !== zone) {") -and
      $Main.Contains("const warmupImages = () => {")
  },
  @{
    Name = "resume career information remains visible"
    Pass = -not $Styles.Contains(".resume-act-career .resume-act-frame {`n  display: none;")
  },
  @{
    Name = "portfolio copy does not regress to generic English identity"
    Pass = -not $Main.Contains("AI Visual Engineer")
  }
)

$Failed = $Checks | Where-Object { -not $_.Pass }

if ($Failed.Count -gt 0) {
  Write-Error "Resume gallery checks failed:"
  foreach ($Check in $Failed) {
    Write-Error "- $($Check.Name)"
  }
  exit 1
}

Write-Output "Resume gallery checks passed ($($Checks.Count)/$($Checks.Count))."
