# Ollama 학년별 모델 자동 설정 스크립트
# 실행: .\setup-ollama-models.ps1

Write-Host @"

╔════════════════════════════════════════════════════════════╗
║     🎓 StudyMate AI - Ollama 학년별 모델 설정 도구 🎓     ║
╚════════════════════════════════════════════════════════════╝

"@ -ForegroundColor Cyan

# 관리자 권한 확인
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $isAdmin) {
    Write-Host "⚠️  관리자 권한이 필요할 수 있습니다." -ForegroundColor Yellow
}

# Ollama 설치 확인 함수
function Test-OllamaInstalled {
    try {
        $version = & ollama --version 2>$null
        if ($LASTEXITCODE -eq 0) {
            Write-Host "✅ Ollama 설치 확인: $version" -ForegroundColor Green
            return $true
        }
    } catch {
        return $false
    }
    return $false
}

# Ollama 설치 함수
function Install-Ollama {
    Write-Host "📥 Ollama 설치를 시작합니다..." -ForegroundColor Yellow
    
    $downloadUrl = "https://ollama.com/download/OllamaSetup.exe"
    $installerPath = "$env:TEMP\OllamaSetup.exe"
    
    try {
        # 다운로드
        Write-Host "   다운로드 중..." -ForegroundColor Cyan
        Invoke-WebRequest -Uri $downloadUrl -OutFile $installerPath -UseBasicParsing
        
        # 설치
        Write-Host "   설치 중..." -ForegroundColor Cyan
        Start-Process -FilePath $installerPath -ArgumentList "/S" -Wait
        
        # 환경 변수 업데이트
        $env:Path = [System.Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path", "User")
        
        # 설치 확인
        Start-Sleep -Seconds 3
        if (Test-OllamaInstalled) {
            Write-Host "✅ Ollama 설치 완료!" -ForegroundColor Green
            return $true
        }
    } catch {
        Write-Host "❌ Ollama 설치 실패: $_" -ForegroundColor Red
        Write-Host "수동으로 https://ollama.com/download 에서 설치해주세요." -ForegroundColor Yellow
        return $false
    }
    return $false
}

# 시스템 사양 확인
function Get-SystemSpecs {
    $system = @{
        RAM = [math]::Round((Get-WmiObject Win32_ComputerSystem).TotalPhysicalMemory / 1GB, 2)
        CPU = (Get-WmiObject Win32_Processor).Name
        GPU = "없음"
        OS = (Get-WmiObject Win32_OperatingSystem).Caption
    }
    
    # GPU 확인
    try {
        $gpu = Get-WmiObject Win32_VideoController | Where-Object { $_.Name -match "NVIDIA|AMD|Intel" } | Select-Object -First 1
        if ($gpu) {
            $system.GPU = $gpu.Name
        }
    } catch {}
    
    return $system
}

# 모델 추천 함수
function Get-RecommendedModels {
    param($specs)
    
    $recommendations = @()
    
    # RAM 기준 추천
    if ($specs.RAM -ge 32) {
        Write-Host "🏆 고성능 시스템 감지 - 최고 성능 모델 사용 가능" -ForegroundColor Green
        $recommendations = @(
            [PSCustomObject]@{
                Grade = "대학생"
                Model = "qwen2.5:32b"
                Size = "19GB"
                Performance = "최고"
                Fallback = "llama3.2:13b"
            },
            [PSCustomObject]@{
                Grade = "고등학생"
                Model = "llama3.2:13b"
                Size = "7.9GB"
                Performance = "우수"
                Fallback = "mistral:7b"
            },
            [PSCustomObject]@{
                Grade = "중학생"
                Model = "gemma2:9b"
                Size = "5.5GB"
                Performance = "양호"
                Fallback = "phi3:mini"
            }
        )
    }
    elseif ($specs.RAM -ge 16) {
        Write-Host "💪 중간 성능 시스템 - 균형잡힌 모델 추천" -ForegroundColor Yellow
        $recommendations = @(
            [PSCustomObject]@{
                Grade = "대학생"
                Model = "llama3.2:13b"
                Size = "7.9GB"
                Performance = "양호"
                Fallback = "mistral:7b"
            },
            [PSCustomObject]@{
                Grade = "고등학생"
                Model = "mistral:7b"
                Size = "4.1GB"
                Performance = "양호"
                Fallback = "gemma:7b"
            },
            [PSCustomObject]@{
                Grade = "중학생"
                Model = "gemma2:9b"
                Size = "5.5GB"
                Performance = "양호"
                Fallback = "phi3:mini"
            }
        )
    }
    elseif ($specs.RAM -ge 8) {
        Write-Host "⚡ 기본 성능 시스템 - 경량 모델 추천" -ForegroundColor Yellow
        $recommendations = @(
            [PSCustomObject]@{
                Grade = "대학생/고등학생"
                Model = "mistral:7b"
                Size = "4.1GB"
                Performance = "기본"
                Fallback = "gemma:7b"
            },
            [PSCustomObject]@{
                Grade = "중학생"
                Model = "phi3:mini"
                Size = "2.3GB"
                Performance = "빠름"
                Fallback = "tinyllama"
            }
        )
    }
    else {
        Write-Host "⚠️  최소 사양 - 초경량 모델만 사용 가능" -ForegroundColor Red
        $recommendations = @(
            [PSCustomObject]@{
                Grade = "모든 학년"
                Model = "phi3:mini"
                Size = "2.3GB"
                Performance = "기본"
                Fallback = "tinyllama"
            }
        )
    }
    
    # GPU 가속 가능 여부
    if ($specs.GPU -match "NVIDIA") {
        Write-Host "🎮 NVIDIA GPU 감지 - CUDA 가속 사용 가능" -ForegroundColor Green
    }
    elseif ($specs.GPU -match "AMD") {
        Write-Host "🎮 AMD GPU 감지 - ROCm 지원 확인 필요" -ForegroundColor Yellow
    }
    
    return $recommendations
}

# Ollama 서버 시작
function Start-OllamaServer {
    $ollamaProcess = Get-Process ollama -ErrorAction SilentlyContinue
    
    if (-not $ollamaProcess) {
        Write-Host "🚀 Ollama 서버 시작 중..." -ForegroundColor Yellow
        
        # 백그라운드에서 시작
        Start-Process ollama -ArgumentList "serve" -WindowStyle Hidden
        
        # 서버 시작 대기
        $maxWait = 30
        $waited = 0
        while ($waited -lt $maxWait) {
            Start-Sleep -Seconds 1
            $waited++
            
            try {
                $response = Invoke-WebRequest -Uri "http://localhost:11434" -UseBasicParsing -TimeoutSec 1 -ErrorAction SilentlyContinue
                if ($response.StatusCode -eq 200) {
                    Write-Host "✅ Ollama 서버 실행 중 (http://localhost:11434)" -ForegroundColor Green
                    return $true
                }
            } catch {}
        }
        
        Write-Host "⚠️  Ollama 서버 시작 시간 초과" -ForegroundColor Red
        return $false
    }
    else {
        Write-Host "✅ Ollama 서버가 이미 실행 중입니다" -ForegroundColor Green
        return $true
    }
}

# 모델 다운로드 함수
function Install-Model {
    param(
        [string]$ModelName,
        [string]$Grade,
        [string]$Size
    )
    
    Write-Host "`n📥 $Grade 용 모델 설치: $ModelName ($Size)" -ForegroundColor Cyan
    
    # 이미 설치되어 있는지 확인
    $existingModels = & ollama list 2>$null
    if ($existingModels -match $ModelName) {
        Write-Host "   ✅ 이미 설치됨" -ForegroundColor Green
        return $true
    }
    
    # 모델 다운로드
    Write-Host "   다운로드 중... (시간이 걸릴 수 있습니다)" -ForegroundColor Yellow
    
    try {
        $process = Start-Process ollama -ArgumentList "pull", $ModelName -NoNewWindow -Wait -PassThru
        
        if ($process.ExitCode -eq 0) {
            Write-Host "   ✅ $ModelName 설치 완료!" -ForegroundColor Green
            return $true
        } else {
            Write-Host "   ❌ $ModelName 설치 실패" -ForegroundColor Red
            return $false
        }
    } catch {
        Write-Host "   ❌ 오류: $_" -ForegroundColor Red
        return $false
    }
}

# 모델 테스트 함수
function Test-Model {
    param(
        [string]$ModelName,
        [string]$Grade
    )
    
    Write-Host "`n🧪 $Grade 모델 테스트: $ModelName" -ForegroundColor Cyan
    
    $prompts = @{
        "중학생" = "광합성이 뭔지 쉽게 설명해줘"
        "고등학생" = "미적분의 기본 정리를 설명해주세요"
        "대학생" = "양자역학의 불확정성 원리를 설명해주세요"
    }
    
    $testPrompt = $prompts[$Grade]
    if (-not $testPrompt) {
        $testPrompt = "안녕하세요! 간단히 자기소개해주세요."
    }
    
    try {
        Write-Host "   프롬프트: $testPrompt" -ForegroundColor Gray
        Write-Host "   응답 대기 중..." -ForegroundColor Yellow
        
        $response = & ollama run $ModelName $testPrompt 2>&1
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host "   응답:" -ForegroundColor Green
            Write-Host "   $response" -ForegroundColor White
            return $true
        } else {
            Write-Host "   ❌ 테스트 실패" -ForegroundColor Red
            return $false
        }
    } catch {
        Write-Host "   ❌ 오류: $_" -ForegroundColor Red
        return $false
    }
}

# 설정 파일 생성
function Create-ConfigFile {
    param($models)
    
    $config = @{
        models = @{}
        default_models = @{
            university = ""
            high = ""
            middle = ""
        }
        server = @{
            url = "http://localhost:11434"
            keep_alive = "30m"
        }
        performance = @{
            gpu_layers = 999
            num_threads = 8
        }
    }
    
    foreach ($model in $models) {
        $config.models[$model.Model] = @{
            grade = $model.Grade
            size = $model.Size
            performance = $model.Performance
        }
        
        if ($model.Grade -eq "대학생") {
            $config.default_models.university = $model.Model
        }
        elseif ($model.Grade -eq "고등학생") {
            $config.default_models.high = $model.Model
        }
        elseif ($model.Grade -eq "중학생") {
            $config.default_models.middle = $model.Model
        }
    }
    
    $configPath = ".\ollama-config.json"
    $config | ConvertTo-Json -Depth 3 | Set-Content $configPath -Encoding UTF8
    Write-Host "`n💾 설정 파일 생성: $configPath" -ForegroundColor Green
    
    return $configPath
}

# 환경 변수 설정
function Set-OllamaEnvironment {
    Write-Host "`n⚙️  환경 변수 설정 중..." -ForegroundColor Cyan
    
    # GPU 사용 설정
    [System.Environment]::SetEnvironmentVariable("OLLAMA_GPU_LAYERS", "999", "User")
    [System.Environment]::SetEnvironmentVariable("OLLAMA_NUM_GPU", "1", "User")
    
    # 메모리 설정
    [System.Environment]::SetEnvironmentVariable("OLLAMA_KEEP_ALIVE", "30m", "User")
    [System.Environment]::SetEnvironmentVariable("OLLAMA_MAX_LOADED_MODELS", "2", "User")
    
    Write-Host "   ✅ 환경 변수 설정 완료" -ForegroundColor Green
}

# ============ 메인 실행 부분 ============

Clear-Host
Write-Host @"

╔════════════════════════════════════════════════════════════╗
║     🎓 StudyMate AI - Ollama 학년별 모델 설정 도구 🎓     ║
╚════════════════════════════════════════════════════════════╝

"@ -ForegroundColor Cyan

# 1. Ollama 설치 확인
Write-Host "1️⃣  Ollama 설치 확인" -ForegroundColor Yellow
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray

if (-not (Test-OllamaInstalled)) {
    Write-Host "❌ Ollama가 설치되어 있지 않습니다." -ForegroundColor Red
    Write-Host "Ollama를 설치하시겠습니까? (y/n): " -NoNewline -ForegroundColor Yellow
    $install = Read-Host
    
    if ($install -eq 'y') {
        if (-not (Install-Ollama)) {
            Write-Host "`n설치 실패. 수동으로 설치 후 다시 실행해주세요." -ForegroundColor Red
            Write-Host "https://ollama.com/download" -ForegroundColor Cyan
            pause
            exit 1
        }
    } else {
        Write-Host "Ollama 설치 후 다시 실행해주세요." -ForegroundColor Yellow
        pause
        exit 1
    }
}

# 2. 시스템 사양 확인
Write-Host "`n2️⃣  시스템 사양 분석" -ForegroundColor Yellow
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray

$specs = Get-SystemSpecs
Write-Host "   💻 OS: $($specs.OS)" -ForegroundColor White
Write-Host "   🧠 CPU: $($specs.CPU)" -ForegroundColor White
Write-Host "   💾 RAM: $($specs.RAM)GB" -ForegroundColor White
Write-Host "   🎮 GPU: $($specs.GPU)" -ForegroundColor White

# 3. 모델 추천
Write-Host "`n3️⃣  학년별 모델 추천" -ForegroundColor Yellow
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray

$recommendations = Get-RecommendedModels -specs $specs

Write-Host "`n추천 모델:" -ForegroundColor Cyan
$recommendations | Format-Table -Property Grade, Model, Size, Performance -AutoSize

# 4. 설치 확인
Write-Host "`n위 모델들을 설치하시겠습니까? (y/n): " -NoNewline -ForegroundColor Yellow
$proceed = Read-Host

if ($proceed -ne 'y') {
    Write-Host "설치 취소" -ForegroundColor Red
    pause
    exit 0
}

# 5. Ollama 서버 시작
Write-Host "`n4️⃣  Ollama 서버 시작" -ForegroundColor Yellow
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray

if (-not (Start-OllamaServer)) {
    Write-Host "Ollama 서버를 시작할 수 없습니다." -ForegroundColor Red
    pause
    exit 1
}

# 6. 모델 설치
Write-Host "`n5️⃣  모델 다운로드 및 설치" -ForegroundColor Yellow
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray

$installedModels = @()
$failedModels = @()

foreach ($rec in $recommendations) {
    $success = Install-Model -ModelName $rec.Model -Grade $rec.Grade -Size $rec.Size
    
    if ($success) {
        $installedModels += $rec
    } else {
        # Fallback 모델 시도
        Write-Host "   Fallback 모델 시도: $($rec.Fallback)" -ForegroundColor Yellow
        $fallbackSuccess = Install-Model -ModelName $rec.Fallback -Grade $rec.Grade -Size "작음"
        
        if ($fallbackSuccess) {
            $rec.Model = $rec.Fallback
            $installedModels += $rec
        } else {
            $failedModels += $rec
        }
    }
}

# 7. 모델 테스트
if ($installedModels.Count -gt 0) {
    Write-Host "`n6️⃣  모델 테스트" -ForegroundColor Yellow
    Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray
    
    Write-Host "간단한 테스트를 실행하시겠습니까? (y/n): " -NoNewline -ForegroundColor Yellow
    $test = Read-Host
    
    if ($test -eq 'y') {
        foreach ($model in $installedModels) {
            Test-Model -ModelName $model.Model -Grade $model.Grade
        }
    }
}

# 8. 설정 파일 생성
Write-Host "`n7️⃣  설정 파일 생성" -ForegroundColor Yellow
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray

$configPath = Create-ConfigFile -models $installedModels

# 9. 환경 변수 설정
Set-OllamaEnvironment

# 10. 최종 결과
Write-Host "`n" -NoNewline
Write-Host "╔════════════════════════════════════════════════════════════╗" -ForegroundColor Green
Write-Host "║                    ✅ 설정 완료!                           ║" -ForegroundColor Green
Write-Host "╚════════════════════════════════════════════════════════════╝" -ForegroundColor Green

Write-Host "`n📊 설치 결과:" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray

if ($installedModels.Count -gt 0) {
    Write-Host "`n✅ 성공적으로 설치된 모델:" -ForegroundColor Green
    foreach ($model in $installedModels) {
        Write-Host "   • $($model.Grade): $($model.Model)" -ForegroundColor White
    }
}

if ($failedModels.Count -gt 0) {
    Write-Host "`n❌ 설치 실패한 모델:" -ForegroundColor Red
    foreach ($model in $failedModels) {
        Write-Host "   • $($model.Grade): $($model.Model)" -ForegroundColor White
    }
}

Write-Host "`n📋 설치된 모든 모델 확인:" -ForegroundColor Cyan
& ollama list

Write-Host "`n💡 다음 단계:" -ForegroundColor Yellow
Write-Host "   1. 프로젝트에서 ollama-config.json 파일 사용" -ForegroundColor White
Write-Host "   2. API 엔드포인트: http://localhost:11434" -ForegroundColor White
Write-Host "   3. 모델 테스트: ollama run $($installedModels[0].Model) '안녕하세요'" -ForegroundColor White

Write-Host "`n" -NoNewline
pause