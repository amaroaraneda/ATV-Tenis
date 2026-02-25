$ErrorActionPreference = 'Stop'

function Get-NormalizedPath {
    param([string]$Value)
    if (-not $Value) { return $null }

    $normalized = $Value.Trim().Trim('"', "'")
    $normalized = $normalized -replace '^[\./]+', ''
    $normalized = $normalized -replace '[#?].*$', ''
    return $normalized
}

$projectRoot = Get-Location
$filesToScan = Get-ChildItem -Recurse -File | Where-Object { $_.Extension -in '.html', '.css', '.js' }

$refs = New-Object System.Collections.Generic.HashSet[string]
$assetPattern = '(?i)(href|src)=["\'']([^"\'']+)["\'']|url\(([^)]+)\)'
$importPattern = '(?i)\bimport\s+(?:[^;]+?\s+from\s+)?["\'']([^"\'']+)["\'']'
$stringAssetPattern = '(?i)(Fotos|Iconos|Fuentes|css|js)/[^"''\s)]+'

foreach ($file in $filesToScan) {
    $content = Get-Content $file.FullName -Raw
    $matches = [regex]::Matches($content, $assetPattern)

    foreach ($match in $matches) {
        $pathValue = $match.Groups[2].Value
        if (-not $pathValue) {
            $pathValue = $match.Groups[3].Value
        }

        $normalized = Get-NormalizedPath $pathValue
        if (-not $normalized) { continue }

        if ($normalized -match '^(https?:|data:|//)') { continue }

        $refs.Add($normalized) | Out-Null
    }

    $imports = [regex]::Matches($content, $importPattern)
    foreach ($match in $imports) {
        $normalized = Get-NormalizedPath $match.Groups[1].Value
        if (-not $normalized) { continue }
        if ($normalized -match '^(https?:|data:|//)') { continue }
        $refs.Add($normalized) | Out-Null
    }

    $stringAssets = [regex]::Matches($content, $stringAssetPattern)
    foreach ($match in $stringAssets) {
        $normalized = Get-NormalizedPath $match.Value
        if (-not $normalized) { continue }
        $refs.Add($normalized) | Out-Null
    }
}

$assetDirs = @('Fotos', 'Iconos', 'Fuentes', 'css', 'js')
$assets = foreach ($dir in $assetDirs) {
    $fullDir = Join-Path $projectRoot $dir
    if (Test-Path $fullDir) {
        Get-ChildItem -Recurse -File -Path $fullDir | ForEach-Object {
            $_.FullName.Substring($projectRoot.Path.Length + 1) -replace '\\', '/'
        }
    }
}

if (Test-Path (Join-Path $projectRoot 'styles.css')) {
    $assets += 'styles.css'
}

$unused = $assets | Where-Object { -not $refs.Contains($_) } | Sort-Object

Write-Output 'UNUSED_ASSETS:'
$unused
