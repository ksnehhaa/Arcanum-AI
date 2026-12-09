// server/planner/testFetch.js
const response = await fetch("http://localhost:11434/api/generate", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    model: "llama3.2:1b",
    prompt: "say hello",
    format: "json",
    stream: false,
    options: { temperature: 0.2 },
  }),
});

console.log("status:", response.status);
const data = await response.json();
console.log(data);