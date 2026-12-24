# Bundles src (HTML, CSS, JS) into one standalone HTML file in the project root.
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$src = Join-Path $root 'src'
$enc = New-Object Text.UTF8Encoding $false
$html = [IO.File]::ReadAllText((Join-Path $src 'index.html'), $enc)
$css = [IO.File]::ReadAllText((Join-Path $src 'style.css'), $enc)
$html = $html.Replace('<link rel="stylesheet" href="style.css">', "<style>`n$css`n</style>")
foreach ($m in [regex]::Matches($html, '<script src="([^"]+)"></script>')) {
  $js = [IO.File]::ReadAllText((Join-Path $src $m.Groups[1].Value), $enc)
  if ($js.Contains('</script')) { throw "$($m.Groups[1].Value) contains a closing script tag" }
  $html = $html.Replace($m.Value, "<script>`n$js`n</script>")
}
$name = -join ([char[]](0xC0BC, 0xAD6D, 0xC7C1, 0xD328)) + '.html'
$out = Join-Path $root $name
[IO.File]::WriteAllText($out, $html, $enc)
"{0} ({1:N0} KB)" -f $out, ((Get-Item -LiteralPath $out).Length / 1KB)
