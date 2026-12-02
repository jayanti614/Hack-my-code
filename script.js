const codeInput = document.getElementById("codeInput");
const langSelect = document.getElementById("langSelect");
const hackBtn = document.getElementById("hackBtn");
const apiKeyWarning = document.getElementById("apiKeyWarning");

const outputSection = document.getElementById("outputSection");
const loadingCard = document.getElementById("loadingCard");
const loadingText = document.getElementById("loadingText");
const vulnCard = document.getElementById("vulnCard");
const vulnList = document.getElementById("vulnList");
const exploitCard = document.getElementById("exploitCard");
const exploitCode = document.querySelector("#exploitCode code");
const fixCard = document.getElementById("fixCard");
const fixCode = document.querySelector("#fixCode code");

const LOADING_MESSAGES = [
  "Reading your code like an attacker would...",
  "Looking for the weak door...",
  "Building a proof-of-concept exploit...",
  "Writing the fix..."
];

// Warn early if config.js wasn't set up
window.addEventListener("DOMContentLoaded", () => {
  if (typeof GEMINI_API_KEY === "undefined" || GEMINI_API_KEY.includes("PASTE_YOUR")) {
    apiKeyWarning.textContent = "⚠️ No API key found. Copy config.example.js to config.js and add your free Gemini API key.";
  }
});

hackBtn.addEventListener("click", async () => {
  const code = codeInput.value.trim();
  if (!code) {
    alert("Paste some code first!");
    return;
  }
  if (typeof GEMINI_API_KEY === "undefined" || GEMINI_API_KEY.includes("PASTE_YOUR")) {
    alert("Add your Gemini API key in config.js first (see config.example.js for instructions).");
    return;
  }

  const lang = langSelect.value;

  hackBtn.disabled = true;
  outputSection.style.display = "block";
  loadingCard.style.display = "block";
  vulnCard.style.display = "none";
  exploitCard.style.display = "none";
  fixCard.style.display = "none";

  let msgIndex = 0;
  loadingText.textContent = LOADING_MESSAGES[0];
  const loadingInterval = setInterval(() => {
    msgIndex = (msgIndex + 1) % LOADING_MESSAGES.length;
    loadingText.textContent = LOADING_MESSAGES[msgIndex];
  }, 1800);

  try {
    const result = await analyzeCode(code, lang);
    renderResult(result);
  } catch (err) {
    console.error(err);
    loadingCard.style.display = "none";
    alert("Something went wrong talking to the AI. Check your API key and internet connection, then try again.\n\n" + err.message);
  } finally {
    clearInterval(loadingInterval);
    hackBtn.disabled = false;
    loadingCard.style.display = "none";
  }
});

async function analyzeCode(code, lang) {
  const systemInstruction = `You are a defensive application-security assistant inside a learning tool called "Hack My Code".
A student pastes a snippet of their own code. Your job, strictly scoped to the pasted snippet only:

1. Identify real security vulnerabilities in the snippet (e.g. SQL injection, XSS, hardcoded secrets, broken auth, missing input validation, insecure deserialization, path traversal, weak crypto, etc.)
2. For the most important vulnerability, write a short, concrete, conceptual proof-of-concept that demonstrates how the vulnerable INPUT to this exact function/endpoint could be abused (e.g. "if you send this as the username field: ' OR '1'='1' -- "). Keep it illustrative and scoped only to this snippet — do not write generic hacking tool code, do not write anything aimed at a real third-party system, and do not include network scanning, brute-force scripts, or malware.
3. Provide a corrected, secure version of the ORIGINAL code that fixes the vulnerabilities (e.g. parameterized queries, input sanitization, environment variables for secrets, proper auth checks).

Respond ONLY with strict JSON, no markdown fences, no extra prose, in exactly this shape:
{
  "vulnerabilities": [ { "title": "string", "description": "string" } ],
  "exploit_explanation": "string - plain English explanation of how the exploit works",
  "exploit_example": "string - the short illustrative malicious input or snippet",
  "fixed_code": "string - the full corrected code"
}`;

  const userMessage = `Language: ${lang}\n\nCode:\n${code}`;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents: [{ role: "user", parts: [{ text: userMessage }] }],
        generationConfig: { temperature: 0.4 }
      })
    }
  );

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`API error (${response.status}): ${errText}`);
  }

  const data = await response.json();
  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
  const cleaned = rawText.replace(/```json|```/g, "").trim();

  try {
    return JSON.parse(cleaned);
  } catch (e) {
    throw new Error("Couldn't parse the AI's response. Try again.");
  }
}

function renderResult(result) {
  vulnList.innerHTML = "";
  (result.vulnerabilities || []).forEach(v => {
    const div = document.createElement("div");
    div.className = "vuln-item";
    div.innerHTML = `<h3>${escapeHtml(v.title)}</h3><p>${escapeHtml(v.description)}</p>`;
    vulnList.appendChild(div);
  });
  vulnCard.style.display = "block";

  exploitCode.textContent =
    (result.exploit_explanation ? result.exploit_explanation + "\n\n" : "") +
    (result.exploit_example || "");
  exploitCard.style.display = "block";

  fixCode.textContent = result.fixed_code || "";
  fixCard.style.display = "block";
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}
