param(
    [int]$IntervalSeconds = 15,
    [string]$RepoPath = (Resolve-Path .).Path
)

$logFile = Join-Path $RepoPath 'auto-pull.log'

function Write-Log {
    param([string]$Message)
    $timestamp = (Get-Date).ToString('yyyy-MM-dd HH:mm:ss')
    $line = "[$timestamp] $Message"
    $line | Out-File -FilePath $logFile -Append -Encoding UTF8
}

try {
    Set-Location -Path $RepoPath
} catch {
    Write-Log "ERROR: No se pudo cambiar a ruta '$RepoPath': $($_.Exception.Message)"
    exit 1
}

# Verifica repo git
$inside = & git rev-parse --is-inside-work-tree 2>$null
if (-not $inside -or $inside.Trim().ToLower() -ne 'true') {
    Write-Log 'ERROR: La ruta no es un repositorio git.'
    exit 1
}

Write-Log "Auto-pull iniciado. Intervalo: $IntervalSeconds s. Ruta: $RepoPath"

while ($true) {
    try {
        # Trae actualizaciones del remoto sin modificar el working tree
        & git fetch --all --prune | Out-Null

        # Determina upstream configurado
        $upstream = (& git rev-parse --abbrev-ref --symbolic-full-name '@{u}' 2>$null)
        if ([string]::IsNullOrWhiteSpace($upstream)) {
            Write-Log 'WARN: No hay rama de seguimiento configurada (@{u}).'
        } else {
            $upstream = $upstream.Trim()

            # Intenta un fast-forward únicamente (no hace merge automático)
            $mergeOutput = & git merge --ff-only $upstream 2>&1
            if ($LASTEXITCODE -eq 0) {
                if ($mergeOutput -match 'Already up to date') {
                    Write-Log "OK: Sin cambios desde $upstream"
                } else {
                    Write-Log ("OK: Fast-forward aplicado desde {0}: {1}" -f $upstream, ($mergeOutput -join ' '))
                }
            } else {
                Write-Log ("INFO: No se pudo fast-forward desde {0} (posible divergencia o cambios locales). Salida: {1}" -f $upstream, ($mergeOutput -join ' '))
            }
        }
    } catch {
        Write-Log "ERROR: $($_.Exception.Message)"
    }

    Start-Sleep -Seconds $IntervalSeconds
}
