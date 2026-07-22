$port = 5500
$prefix = "http://+:$port/"
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add($prefix)
$listener.Start()
$localIps = @()
try {
    $localIps = Get-NetIPAddress -AddressFamily IPv4 -PrefixOrigin Dhcp,Manual | Where-Object { $_.IPAddress -notlike '127.*' } | Select-Object -ExpandProperty IPAddress
} catch {
    $localIps = [System.Net.Dns]::GetHostEntry([System.Net.Dns]::GetHostName()).AddressList | Where-Object { $_.AddressFamily -eq 'InterNetwork' } | ForEach-Object { $_.ToString() }
}
$localIps = $localIps | Sort-Object -Unique
Write-Output "Servidor iniciado em http://localhost:$port/ e também em qualquer interface de rede."
if ($localIps.Count -gt 0) {
    Write-Output "Use um destes endereços para outros jogadores conectarem:"
    foreach ($ip in $localIps) {
        Write-Output "  http://$ip:$port/"
    }
} else {
    Write-Output "Nenhum endereço de rede disponível foi detectado. Use http://localhost:$port/ no seu browser." 
}
Write-Output "Feche esta janela para parar o servidor."
while ($listener.IsListening) {
    try {
        $context = $listener.GetContext()
        $request = $context.Request
        $response = $context.Response
        $urlPath = $request.Url.AbsolutePath.TrimStart('/')
        if ([string]::IsNullOrEmpty($urlPath)) { $urlPath = 'index.html' }
        if ($urlPath -match '\.\.' ) {
            $response.StatusCode = 400
            $response.StatusDescription = 'Bad Request'
            $response.Close()
            continue
        }
        $localPath = Join-Path -Path (Get-Location) -ChildPath $urlPath
        if (-not (Test-Path $localPath)) {
            $response.StatusCode = 404
            $response.StatusDescription = 'Not Found'
            $buffer = [System.Text.Encoding]::UTF8.GetBytes('404 Not Found')
            $response.ContentType = 'text/plain; charset=utf-8'
            $response.OutputStream.Write($buffer, 0, $buffer.Length)
            $response.Close()
            continue
        }
        $extension = [IO.Path]::GetExtension($localPath).ToLower()
        $contentType = switch ($extension) {
            '.html' { 'text/html; charset=utf-8' }
            '.css' { 'text/css; charset=utf-8' }
            '.js' { 'application/javascript; charset=utf-8' }
            '.png' { 'image/png' }
            '.jpg' { 'image/jpeg' }
            '.jpeg' { 'image/jpeg' }
            '.svg' { 'image/svg+xml' }
            '.json' { 'application/json; charset=utf-8' }
            '.txt' { 'text/plain; charset=utf-8' }
            default { 'application/octet-stream' }
        }
        $response.ContentType = $contentType
        $bytes = [System.IO.File]::ReadAllBytes($localPath)
        $response.ContentLength64 = $bytes.Length
        $response.OutputStream.Write($bytes, 0, $bytes.Length)
        $response.Close()
    } catch {
        Write-Error $_.Exception.Message
    }
}
$listener.Stop()
$listener.Close()
