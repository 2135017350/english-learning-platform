$lockFile = ".git/index.lock"
if (Test-Path $lockFile) { Remove-Item -Force $lockFile }
git config --global --add safe.directory "f:/2025011487-参赛总文件夹/2025011487-02 素材与源码/2025011487源码/基于大语言模型的英语学习平台"
git add .gitignore package.json package-lock.json app.js schema.sql 研究报告.md
git add public/
git add src/
git commit -m "initial commit"
git branch -M main
git remote add origin https://github.com/2135017350/english-learning-platform.git
git push -u origin main
