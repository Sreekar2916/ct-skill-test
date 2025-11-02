// 1) API endpoint (use the one shown in your Postman doc if different)
const API_URL = "https://fedskillstest.coalitiontechnologies.workers.dev";

// 2) helper: safe text
const $ = (id) => document.getElementById(id);

async function main(){
  try{
    // 3) GET all patients
    const res = await fetch(API_URL, {
      headers: {
        "Authorization": "Basic Y29hbGl0aW9uOnNraWxscy10ZXN0"
      }
    });
    if (!res.ok) throw new Error("API request failed");
    const patients = await res.json();

    // 4) find Jessica Taylor
    const jt = patients.find(p => p.name === "Jessica Taylor");
    if(!jt) throw new Error("Jessica Taylor not found in API data");

    // 5) fill right profile panel
    $("name").textContent = jt.name ?? "Jessica Taylor";
    $("avatar").src = jt.profile_picture ?? "";
    $("dob").textContent = `Date of Birth: ${jt.date_of_birth ?? "-"}`;
    $("gender").textContent = `Gender: ${jt.gender ?? "-"}`;
    $("phone").textContent = `Phone: ${jt.phone_number ?? "-"}`;
    $("emergency").textContent = `Emergency Contact: ${jt.emergency_contact ?? "-"}`;
    $("insurance").textContent = `Insurance: ${jt.insurance_type ?? "-"}`;

    // 6) take diagnosis_history (array by month)
    const hist = Array.isArray(jt.diagnosis_history) ? jt.diagnosis_history : [];

    // labels might be like "Dec 2023", or fields year/month. Build labels safely.
    const labels = hist.map(h => '${h.month ?? h.date ?? h.year ?? ""}'.trim());

    // blood pressure values
    const systolic = hist.map(h => h.blood_pressure?.systolic?.value ?? null);
    const diastolic = hist.map(h => h.blood_pressure?.diastolic?.value ?? null);

    // current (last) values for small legend
    const last = hist[hist.length-1] || {};
    $("sysNow").textContent = last.blood_pressure?.systolic?.value ?? "–";
    $("diaNow").textContent = last.blood_pressure?.diastolic?.value ?? "–";

    // vitals (use latest)
    $("respRate").textContent = (last.respiratory_rate?.value ?? "–") + (last.respiratory_rate ? " bpm" : "");
    $("temperature").textContent = (last.temperature?.value ?? "–") + (last.temperature ? "°F" : "");
    $("heartRate").textContent = (last.heart_rate?.value ?? "–") + (last.heart_rate ? " bpm" : "");

    // 7) draw chart with Chart.js
    new Chart(document.getElementById("bpChart"), {
      type: "line",
      data: {
        labels,
        datasets: [
          { label: "Systolic", data: systolic, tension: 0.35 },
          { label: "Diastolic", data: diastolic, tension: 0.35 }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: "top" } },
        scales: { y: { beginAtZero: false } }
      }
    });
  }catch(err){
    console.error(err);
    alert("Something went wrong loading data. Check the API URL in app.js");
  }
}

main();