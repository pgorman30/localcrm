@echo off
title LocalCRM
echo Starting LocalCRM...

:: Start the backend server
start "LocalCRM Server" cmd /k "cd /d %~dp0 && npm run dev"

:: Wait for server to be ready
timeout /t 3 /nobreak > nul

:: Start the React frontend
start "LocalCRM Client" cmd /k "cd /d %~dp0client && npm start"

:: Wait for React to be ready then open browser
timeout /t 8 /nobreak > nul
start http://localhost:3000

echo LocalCRM is running!
exit
```

Save it, then let's also update `.gitignore` to make sure the Electron junk we added doesn't cause issues. Open `.gitignore` and make sure it has:
```
.env
node_modules/
client/node_modules/
server/db/crm.db
electron.js
electron-prod.js
dist/