async function check() {
  const passwordInput = document.getElementById("pwd");
  const resultBox = document.getElementById("result");
  const password = passwordInput.value.trim();

  if (!password) {
    resultBox.className = "result-card empty";
    resultBox.innerHTML = "<p>Please enter a password to analyze.</p>";
    return;
  }

  resultBox.className = "result-card loading";
  resultBox.innerHTML = "<p>Analyzing password strength...</p>";

  try {
    const res = await fetch("/api/check", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ password })
    });

    const data = await res.json();
    const strengthClass = data.strength.toLowerCase();

    resultBox.className = `result-card ${strengthClass}`;
    resultBox.innerHTML = `
      <h3>Strength: ${data.strength}</h3>
      <p><strong>Reuse:</strong> ${data.reused}</p>
      <p><strong>Suggestions:</strong></p>
      <ul>${data.suggestions.map((suggestion) => `<li>${suggestion}</li>`).join("")}</ul>
    `;
  } catch (error) {
    resultBox.className = "result-card error";
    resultBox.innerHTML = "<p>Unable to analyze password right now.</p>";
  }
}