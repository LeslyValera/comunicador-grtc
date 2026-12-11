param(
    [string]$Origen = '',
    [string]$Destino = (Join-Path $PSScriptRoot '.'),
    [string]$ColorFondo = '#FFFFFF'
)

Add-Type -AssemblyName System.Drawing

if (-not $Origen) {
    $Origen = @('logo-original.png', 'logo-original.jpg', 'logo-original.jpeg') |
        ForEach-Object { Join-Path $PSScriptRoot $_ } |
        Where-Object { Test-Path $_ } |
        Select-Object -First 1
}
if (-not $Origen -or -not (Test-Path $Origen)) {
    Write-Error 'No se encontro el logo. Copialo en assets\ con el nombre logo-original.png'
    exit 1
}

$TAMANO = 1024

function Guardar-Icono([string]$ruta, [double]$proporcionLogo, $fondo) {
    $logo = [System.Drawing.Image]::FromFile((Resolve-Path $Origen))
    $lienzo = New-Object System.Drawing.Bitmap $TAMANO, $TAMANO
    $g = [System.Drawing.Graphics]::FromImage($lienzo)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.Clear($fondo)

    $espacio = $TAMANO * $proporcionLogo
    $escala = [Math]::Min($espacio / $logo.Width, $espacio / $logo.Height)
    $ancho = [int]($logo.Width * $escala)
    $alto = [int]($logo.Height * $escala)
    $x = [int](($TAMANO - $ancho) / 2)
    $y = [int](($TAMANO - $alto) / 2)
    $g.DrawImage($logo, $x, $y, $ancho, $alto)

    $lienzo.Save($ruta, [System.Drawing.Imaging.ImageFormat]::Png)
    $g.Dispose(); $lienzo.Dispose(); $logo.Dispose()
    Write-Host "Creado: $ruta"
}

$fondoIcono = [System.Drawing.ColorTranslator]::FromHtml($ColorFondo)
Guardar-Icono (Join-Path $Destino 'icon.png') 0.80 $fondoIcono
Guardar-Icono (Join-Path $Destino 'adaptive-icon.png') 0.60 ([System.Drawing.Color]::Transparent)
