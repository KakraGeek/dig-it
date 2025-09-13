# ----------------------------------------
# Install uv (Astral) + spec-kit bootstrap
# ----------------------------------------

Write-Host ">>> Step 1: Download and install uv..."
powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"

# Default install path for uv (adjust if needed)
$UvBin = "$env:USERPROFILE\.local\bin"

# Step 2: Add to PATH if missing
if (-Not ($env:PATH -like "*$UvBin*")) {
    Write-Host ">>> Adding $UvBin to PATH..."
    [System.Environment]::SetEnvironmentVariable("PATH", $env:PATH + ";$UvBin", "User")
    Write-Host ">>> PATH updated. Restart your PowerShell to reload PATH."
}

# Step 3: Verify uv
Write-Host ">>> Verifying uv install..."
uv --version

if ($LASTEXITCODE -ne 0) {
    Write-Host "!!! uv not found on PATH. Try restarting PowerShell and re-run 'uv --version'."
    exit 1
}

# Step 4: Install Python if needed (example: 3.11)
Write-Host ">>> Ensuring Python 3.11 is available..."
uv python install 3.11
uv python pin 3.11

# Step 5 (Optional): Initialize a spec-kit project
Write-Host ">>> Bootstrapping spec-kit project in current folder..."
uvx --from git+https://github.com/github/spec-kit.git specify init --here --ai cursor --script ps

Write-Host "`n>>> DONE! You can now open this folder in Cursor and run:"
Write-Host "    /specify <your feature>"
Write-Host "    /plan <your stack>"
Write-Host "    /tasks"
