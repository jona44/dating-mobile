$files = Get-ChildItem -Path "app" -Recurse -Filter "*.tsx"
foreach ($file in $files) {
    $content = Get-Content $file.FullName -Raw
    $newContent = $content -replace '#FF4B4B', '#FF0080' -replace '#9B2242', '#7928CA'
    if ($content -ne $newContent) {
        Set-Content $file.FullName -Value $newContent -Encoding UTF8 -NoNewline
        Write-Output "Updated $($file.Name)"
    }
}
