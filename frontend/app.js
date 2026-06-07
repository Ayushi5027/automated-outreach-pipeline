const socket = io("http://localhost:5000");

const runBtn = document.getElementById("runBtn");
const logsDiv = document.getElementById("logs");
const resultPre = document.getElementById("result");

socket.on("pipeline-log", (message) => {
  const line = document.createElement("div");
  line.className = "log-line";
  line.textContent = `> ${message}`;
  logsDiv.appendChild(line);
  logsDiv.scrollTop = logsDiv.scrollHeight;
});

runBtn.addEventListener("click", async () => {
  const domain = document.getElementById("domain").value.trim();
  const sendEmails = document.getElementById("sendEmails").checked;

  if (!domain) {
    alert("Please enter a company domain");
    return;
  }

  logsDiv.innerHTML = "";
  resultPre.textContent = "Running pipeline...";

  try {
    const response = await fetch("http://localhost:5000/api/pipeline/run", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ domain, sendEmails }),
    });

    const data = await response.json();
    resultPre.textContent = JSON.stringify(data, null, 2);
  } catch (error) {
    resultPre.textContent = "Error running pipeline";
    console.error(error);
  }
});