const clientSelect = document.querySelector("#clientSelect");
const runButton = document.querySelector("#runButton");
const managerSummary = document.querySelector("#managerSummary");
const matchContent = document.querySelector("#matchContent");
const scheduleContent = document.querySelector("#scheduleContent");
const pricingContent = document.querySelector("#pricingContent");
const trainersContent = document.querySelector("#trainersContent");

let clients = [];

function createMetric(title, body) {
  const wrapper = document.createElement("div");
  wrapper.className = "metric";
  wrapper.innerHTML = `<strong>${title}</strong><div>${body}</div>`;
  return wrapper;
}

function createPills(values) {
  return `<div class="pill-row">${values.map((value) => `<span class="pill">${value}</span>`).join("")}</div>`;
}

async function loadInitialData() {
  const [clientsResponse, trainersResponse] = await Promise.all([
    fetch("/api/clients"),
    fetch("/api/trainers"),
  ]);

  clients = await clientsResponse.json();
  const trainers = await trainersResponse.json();

  clientSelect.innerHTML = clients
    .map((client) => `<option value="${client.id}">${client.name} · ${client.goal.replace("_", " ")}</option>`)
    .join("");

  trainersContent.innerHTML = trainers
    .map(
      (trainer) => `
        <article class="trainer-card">
          <strong>${trainer.name}</strong>
          <p class="muted">$${trainer.basePrice}/session · ${trainer.bookedSessionsThisWeek}/${trainer.weeklyCapacity} booked</p>
          ${createPills(trainer.specialties)}
        </article>
      `,
    )
    .join("");
}

async function runManager() {
  const response = await fetch("/api/run-plan", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ clientId: clientSelect.value }),
  });

  const result = await response.json();

  if (!response.ok) {
    managerSummary.textContent = result.error;
    return;
  }

  managerSummary.textContent = result.managerSummary;

  matchContent.innerHTML = "";
  matchContent.appendChild(
    createMetric(
      `${result.trainer.name} · ${result.match.score}% match`,
      `<p>${result.match.reasons.join(". ")}.</p>${createPills(
        result.match.alternatives.map((alt) => `${alt.trainerName} ${alt.score}%`),
      )}`,
    ),
  );

  scheduleContent.innerHTML = "";
  result.schedule.sessions.forEach((session) => {
    scheduleContent.appendChild(
      createMetric(
        `Session ${session.sessionNumber}: ${session.day}`,
        `<p>${session.time} · ${session.durationMinutes} minutes</p><p class="muted">${session.focus}</p>`,
      ),
    );
  });
  scheduleContent.appendChild(createMetric("Schedule note", `<p>${result.schedule.notes}</p>`));

  pricingContent.innerHTML = "";
  pricingContent.appendChild(
    createMetric(
      `$${result.pricing.finalPrice} per session`,
      `<p>Demand: ${result.pricing.demandLevel} (${result.pricing.utilization}% utilized)</p><p class="muted">${result.pricing.explanation}</p>`,
    ),
  );
}

runButton.addEventListener("click", runManager);

loadInitialData().then(runManager).catch((error) => {
  managerSummary.textContent = `Failed to load app data: ${error.message}`;
});
