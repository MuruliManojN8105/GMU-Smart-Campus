// 1. Create a Supabase project, then paste the Project URL and anon/public key below.
const SUPABASE_URL = "https://mphhbftpgyforqbihibi.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_Ajn8mu1nXZfhW22MbXif9Q_4wT_Uryy";

const configured = SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("PASTE_") && !SUPABASE_ANON_KEY.includes("PASTE_");
const client = configured ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
const $ = (id) => document.getElementById(id);
let mode = "login";
let currentUser = null;
let currentRole = "student";

if (!configured) $("setupNotice").classList.remove("hidden");

$("loginTab").onclick = () => setMode("login");
$("signupTab").onclick = () => setMode("signup");
function setMode(next) {
  mode = next;
  $("loginTab").classList.toggle("active", mode === "login");
  $("signupTab").classList.toggle("active", mode === "signup");
  $("authSubmit").textContent = mode === "login" ? "Login" : "Create account";
  $("password").autocomplete = mode === "login" ? "current-password" : "new-password";
  $("authMessage").textContent = "";
}
$("authForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!client) return showAuthMessage("Complete the Supabase setup first.");
  const email = $("email").value.trim();
  const password = $("password").value;
  $("authSubmit").disabled = true;
  showAuthMessage("Please wait...");
  try {
    if (mode === "signup") {
      const { error } = await client.auth.signUp({ email, password });
      if (error) throw error;
      showAuthMessage("Account created. Check your email if confirmation is enabled, then log in.");
    } else {
      const { error } = await client.auth.signInWithPassword({ email, password });
      if (error) throw error;
      await loadApp();
    }
  } catch (error) { showAuthMessage(error.message); }
  finally { $("authSubmit").disabled = false; }
});
function showAuthMessage(message) { $("authMessage").textContent = message; }

$("logoutBtn").onclick = async () => { if (client) await client.auth.signOut(); currentUser = null; $("dashboard").classList.add("hidden"); $("authSection").classList.remove("hidden"); $("logoutBtn").classList.add("hidden"); };

async function loadApp() {
  if (!client) return;
  const { data: { user } } = await client.auth.getUser();
  if (!user) return;
  currentUser = user;
  const { data: profile, error } = await client.from("profiles").select("role, full_name").eq("id", user.id).single();
  if (error) { showAuthMessage("Could not load your profile: " + error.message); return; }
  currentRole = profile.role || "student";
  $("authSection").classList.add("hidden");
  $("dashboard").classList.remove("hidden");
  $("logoutBtn").classList.remove("hidden");
  $("welcomeTitle").textContent = `Welcome${profile.full_name ? ", " + profile.full_name : ""}`;
  $("userLine").textContent = user.email + " · User ID: " + user.id;
  $("roleBadge").textContent = currentRole.toUpperCase();
  const isAdmin = currentRole === "admin";
  $("studentDashboard").classList.toggle("hidden", isAdmin);
  $("adminDashboard").classList.toggle("hidden", !isAdmin);
  ["attendanceForm","marksForm","eventForm","adminFeedback"].forEach(id => $(id).classList.toggle("hidden", !isAdmin));
  await Promise.all([loadAttendance(), loadMarks(), loadEvents(), isAdmin ? loadFeedback() : Promise.resolve()]);
}
async function loadAttendance() {
  const { data, error } = await client.from("attendance").select("subject,class_date,status").order("class_date",{ascending:false}).limit(30);
  renderList("attendanceList", data, error, x => `<b>${esc(x.subject)}</b><small>${esc(x.class_date)} · ${esc(x.status)}</small>`);
  if (currentRole !== "admin") $("attendanceCount").textContent = error ? "—" : data.length;
}
async function loadMarks() {
  const { data, error } = await client.from("marks").select("subject,score,created_at").order("created_at",{ascending:false}).limit(30);
  renderList("marksList", data, error, x => `<b>${esc(x.subject)}</b><small>${esc(x.score)} / 100</small>`);
  if (currentRole !== "admin") $("marksCount").textContent = error ? "—" : data.length;
}
async function loadEvents() {
  const { data, error } = await client.from("events").select("title,event_date,event_time,details").order("event_date",{ascending:true}).limit(30);
  renderList("eventsList", data, error, x => `<b>${esc(x.title)}</b><small>${esc(x.event_date)} ${x.event_time ? "· "+esc(x.event_time) : ""} ${x.details ? "· "+esc(x.details) : ""}</small>`);
  if (currentRole !== "admin") $("eventCount").textContent = error ? "—" : data.length;
}
async function loadFeedback() {
  const { data, error } = await client.from("feedback").select("topic,message,created_at").order("created_at",{ascending:false}).limit(30);
  renderList("adminFeedback", data, error, x => `<b>${esc(x.topic)}</b><small>${esc(x.message)}</small>`);
}
function renderList(id, rows, error, format) {
  const el = $(id);
  if (error) { el.innerHTML = `<p class="muted">Could not load records. Check database setup and permissions.</p>`; return; }
  if (!rows || !rows.length) { el.innerHTML = `<p class="muted">No records yet.</p>`; return; }
  el.innerHTML = rows.map(x => `<div class="data-item">${format(x)}</div>`).join("");
}
function esc(value) { return String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }

async function submitAdminForm(formId, table, fields) {
  $(formId).addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());
    fields.forEach(f => { if (values[f] === "") values[f] = null; });
    const { error } = await client.from(table).insert(values);
    if (error) alert("Could not save: " + error.message);
    else { alert("Saved successfully."); form.reset(); await loadApp(); }
  });
}
if (client) {
  submitAdminForm("attendanceForm","attendance",["student_id","subject","class_date","status"]);
  submitAdminForm("marksForm","marks",["student_id","subject","score"]);
  submitAdminForm("eventForm","events",["title","event_date","event_time","details"]);
  $("feedbackForm").addEventListener("submit", async e => {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(e.currentTarget).entries());
    const { error } = await client.from("feedback").insert(values);
    $("feedbackMessage").textContent = error ? error.message : "Thank you! Your feedback has been submitted.";
    if (!error) e.currentTarget.reset();
  });
}

$("chatSend").onclick = askCampusBot;
$("chatInput").addEventListener("keydown", e => { if (e.key === "Enter") askCampusBot(); });
async function askCampusBot() {
  const question = $("chatInput").value.trim();
  if (!question) { $("chatAnswer").textContent = "Please type a question."; return; }
  $("chatAnswer").textContent = "Thinking...";
  // This starter version uses simple FAQ responses and does not send data to an AI provider.
  const q = question.toLowerCase();
  let answer = "I can help with general campus information. Please contact your department for official or personal academic information.";
  if (q.includes("library")) answer = "Library: Please check the university library for current opening hours, book availability and digital resources.";
  else if (q.includes("attendance") || q.includes("marks")) answer = "Attendance and marks: Log in to your student account to view your own published records. Contact your department if something looks incorrect.";
  else if (q.includes("timetable") || q.includes("class")) answer = "Timetable: Check the Timetable & Events section. Confirm schedule changes with your department.";
  else if (q.includes("event")) answer = "Events: Upcoming campus announcements are shown in the Timetable & Events section.";
  else if (q.includes("feedback")) answer = "Feedback: Use the Student Feedback form to share a suggestion with the campus administration.";
  $("chatAnswer").textContent = answer;
}

if (client) {
  client.auth.getSession().then(({data}) => { if (data.session) loadApp(); });
  client.auth.onAuthStateChange((_event, session) => { if (session) loadApp(); });
}
