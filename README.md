# 🛡️ Hack My Code

Paste your login/API code and instead of just saying "you have a bug," this tool:
1. Finds real vulnerabilities in it
2. Shows a proof-of-concept of how an attacker would exploit that exact code
3. Gives you the fixed, secure version

Built with plain HTML/CSS/JS + the free Google Gemini API. No payment, no backend server, no build tools needed.

## Setup (one-time)

1. Get a **free** Gemini API key: go to https://aistudio.google.com/app/apikey and click "Create API Key" (free tier, no credit card needed).
2. In this folder, copy `config.example.js` and rename the copy to `config.js`.
3. Open `config.js` and paste your key in:
   ```js
   const GEMINI_API_KEY = "your-real-key-here";
   ```
4. Open `index.html` in your browser (just double-click it, or use VS Code's "Live Server" extension).

## Usage

1. Paste a snippet of your code (e.g. a login function, an API route, a SQL query).
2. Click **💀 Hack My Code**.
3. Read the vulnerabilities, the proof-of-concept exploit, and the fixed code.

## ⚠️ Important notes

- `config.js` is in `.gitignore` on purpose — your API key should **never** be pushed to GitHub. Only `config.example.js` (with the placeholder) gets uploaded.
- Only paste code you own or have permission to test.
- This tool explains attacks conceptually against the snippet you paste — it does not scan or attack any live system.

## Roadmap ideas (v2+)
- Syntax highlighting in the textarea
- "Try the exploit in a sandbox" live runner for simple JS snippets
- History of past scans (saved in the browser)
- Deploy for free on GitHub Pages so you can share a live link
