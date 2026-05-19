const today = new Date().toISOString().slice(0,10);
const KEY = "brainResetAppRealV1";

const DATA = {
  tasks: {
    reading: {
      id:"reading", icon:"📖", color:"green", tag:"Morning • 20 min", title:"Read Mode", xp:20, minutes:20,
      summary:"Read today's essay, then answer 3 questions.",
      content: `
        <p><strong>Goal:</strong> rebuild long-form attention. Read slowly. No switching apps.</p>
        <div class="article">
          <h3>The Cost of Constant Novelty</h3>
          <p>Your brain is not weak for preferring quick stimulation. It is doing exactly what it was trained to do. Every time you scroll, your attention receives a tiny promise: the next post might be funnier, prettier, more dramatic, or more useful. The reward is unpredictable, and unpredictable rewards are powerful.</p>
          <p>The problem is not that short content exists. The problem is that short content trains one specific style of attention. It rewards fast judgment, quick emotional reaction, and rapid switching. Those skills are not useless, but they are not the same skills needed for reading a long article, holding an argument in your head, remembering what someone said, or explaining your thoughts clearly.</p>
          <p>Deep thinking has a different rhythm. It starts slower. At first it may feel boring, because the reward is delayed. A page of text does not immediately entertain you. A logic problem does not instantly flatter you. A blank journal does not offer novelty. But after several minutes, the brain begins to settle. It starts connecting ideas, predicting patterns, and retrieving memories.</p>
          <p>Formal education accidentally works like a brain gym. You read things you did not choose, explain ideas before you feel ready, remember information for later, and solve problems with rules. After graduation, many people enter work that uses only part of their mind. They may still focus at work, especially when there is pressure, but outside work their brain defaults to easier rewards.</p>
          <p>The fix is not dramatic. You do not need to delete every app forever. You need small, repeated exposure to effortful thinking. Twenty minutes of reading. Ten minutes of writing. Five minutes of memorizing. One puzzle. These are not impressive tasks individually, but together they send a clear message to the brain: this mode still matters.</p>
          <p>A sharper brain is not always a faster brain. Sometimes it is a brain that can stay with one thing long enough to understand it properly.</p>
        </div>
        <div class="quiz">
          <strong>Answer these:</strong>
          <ol>
            <li>Summarize the essay in 3 sentences.</li>
            <li>Which line felt most relevant to you?</li>
            <li>What is one habit you need to change this week?</li>
          </ol>
        </div>`
    },
    writing: {
      id:"writing", icon:"✍️", color:"yellow", tag:"Afternoon • 10 min", title:"Write Mode", xp:15, minutes:10,
      summary:"Write from a prompt to rebuild articulation.",
      content: `
        <p><strong>Prompt:</strong> “The version of me in college was mentally sharper because...”</p>
        <div class="quiz">
          <p>Write for 10 minutes. Do not edit. Do not make it aesthetic.</p>
          <ul>
            <li>Back then, I was forced to...</li>
            <li>Now, my brain usually spends energy on...</li>
            <li>The thing I miss most about that version of me is...</li>
            <li>One small way to rebuild it is...</li>
          </ul>
        </div>`
    },
    memory: {
      id:"memory", icon:"🧠", color:"blue", tag:"Evening • 5 min", title:"Memory Mode", xp:10, minutes:5,
      summary:"Memorize words and a sequence.",
      content: `
        <p><strong>Memorize these.</strong> Tomorrow, use Recall screen to test yourself.</p>
        <div class="memory-card">
          <h3>5 words</h3>
          <ul>
            <li><strong>Lucid</strong>, clear and easy to understand</li>
            <li><strong>Retain</strong>, to keep or remember</li>
            <li><strong>Infer</strong>, to conclude from evidence</li>
            <li><strong>Scarce</strong>, limited or not enough</li>
            <li><strong>Deliberate</strong>, intentional and careful</li>
          </ul>
        </div>
        <div class="memory-card">
          <h3>Number sequence</h3>
          <p><strong>27 - 04 - 91 - 63 - 18</strong></p>
        </div>`
    },
    thinking: {
      id:"thinking", icon:"🧩", color:"purple", tag:"Night • 10 min", title:"Think Mode", xp:15, minutes:10,
      summary:"Solve a logic puzzle with reasoning.",
      content: `
        <p><strong>Logic puzzle:</strong></p>
        <div class="quiz">
          <p>Three boxes are labeled Apples, Oranges, and Apples & Oranges. All labels are wrong. You may take only one fruit from one box.</p>
          <p><strong>Question:</strong> Which box should you choose so you can identify all three boxes?</p>
          <p>Write your answer and step-by-step reasoning.</p>
        </div>`
    }
  },
  tomorrow: {
    words:["Lucid","Retain","Infer","Scarce","Deliberate"],
    sequence:"27-04-91-63-18"
  }
};

let state = JSON.parse(localStorage.getItem(KEY) || "null") || {
  date: today, done:{}, answers:{}, xp:0, streak:0, lastFullDay:null, recall:{}, history:[]
};
if(state.date !== today){
  state.history.push({date: state.date, done: {...state.done}, xp: state.xp});
  state.date = today;
  state.done = {};
  state.answers = {};
  state.recall = {};
  save();
}

let activeScreen = "today";
let activeTask = null;
let seconds = 0;
let timer = null;

function save(){ localStorage.setItem(KEY, JSON.stringify(state)); }

function levelName(xp){
  if(xp >= 800) return "Brain Beast";
  if(xp >= 500) return "Mental Athlete";
  if(xp >= 300) return "Logic Warrior";
  if(xp >= 160) return "Focus Apprentice";
  if(xp >= 60) return "Cognitive Intern";
  return "Brain Potato";
}

function doneCount(){ return Object.values(state.done).filter(Boolean).length; }

function render(){
  const app = document.getElementById("app");
  app.innerHTML = `
    <main class="app">
      <section id="today" class="screen ${activeScreen==='today'?'active':''}">
        ${renderToday()}
      </section>
      <section id="recall" class="screen ${activeScreen==='recall'?'active':''}">
        ${renderRecall()}
      </section>
      <section id="stats" class="screen ${activeScreen==='stats'?'active':''}">
        ${renderStats()}
      </section>
      <section id="settings" class="screen ${activeScreen==='settings'?'active':''}">
        ${renderSettings()}
      </section>
    </main>
    ${renderModal()}
    ${renderNav()}
    <div class="toast" id="toast"></div>
  `;
  attachEvents();
}

function renderHeader(title, kicker="Daily Brain Gym"){
  return `
    <div class="panel header">
      <div><p class="kicker">${kicker}</p><h1>${title}</h1></div>
      <button class="avatar" data-action="reset">🔥<br><small>${state.streak} day</small></button>
    </div>`;
}

function renderToday(){
  const tasks = Object.values(DATA.tasks);
  return `
    ${renderHeader("Brain Reset","Focus Rehab • Day 1")}
    <div class="panel hero">
      <div>
        <h2>Start tiny. Stay honest.</h2>
        <p>Today trains reading stamina, articulation, memory encoding, and logic.</p>
      </div>
      <div class="level"><span>${levelName(state.xp)}</span><strong>${state.xp} XP</strong></div>
    </div>
    <div class="panel progress">
      <div class="progress-top"><span>Today's progress</span><strong>${doneCount()}/4 done</strong></div>
      <div class="bar"><div class="fill" style="width:${doneCount()/4*100}%"></div></div>
    </div>
    <div class="task-list">
      ${tasks.map(t => `
        <button class="task ${t.color} ${state.done[t.id]?'done':''}" data-task="${t.id}">
          <div class="task-icon">${t.icon}</div>
          <div class="task-copy">
            <p class="tag">${t.tag}</p>
            <h3>${t.title}</h3>
            <p>${t.summary}</p>
          </div>
          <div class="check">✓</div>
        </button>`).join("")}
    </div>
    <div class="coach">
      <div class="owl">🦉</div>
      <div><h3>Coach note</h3><p>Do it imperfectly. The win is showing your brain that slow thinking is safe again.</p></div>
    </div>`;
}

function renderRecall(){
  const unlocked = state.done.memory;
  return `
    ${renderHeader("Recall","Memory Check")}
    <div class="challenge ${unlocked ? "" : "lock"}">
      <span class="badge">${unlocked ? "Unlocked" : "Do Memory Mode first"}</span>
      <h2>Recall Quiz</h2>
      <p>Try to recall yesterday’s or today’s memory set without opening Memory Mode.</p>
      <div class="input-row">
        <input id="recallWords" placeholder="Type the 5 words..." value="${state.recall.words || ""}" ${unlocked ? "" : "disabled"}>
      </div>
      <div class="input-row">
        <input id="recallSeq" placeholder="Type number sequence..." value="${state.recall.seq || ""}" ${unlocked ? "" : "disabled"}>
        <button data-action="checkRecall" ${unlocked ? "" : "disabled"}>Check</button>
      </div>
    </div>
    <div class="coach">
      <div class="owl">🧠</div>
      <div><h3>Why this matters</h3><p>Memory improves through retrieval. Re-reading feels good, but recall is the real workout.</p></div>
    </div>`;
}

function renderStats(){
  return `
    ${renderHeader("Stats","Progress")}
    <div class="stats-grid">
      <div class="stat-card"><small>Total XP</small><strong>${state.xp}</strong></div>
      <div class="stat-card"><small>Streak</small><strong>${state.streak}</strong></div>
      <div class="stat-card"><small>Level</small><strong style="font-size:22px">${levelName(state.xp)}</strong></div>
      <div class="stat-card"><small>Today</small><strong>${doneCount()}/4</strong></div>
    </div>
    <div class="challenge">
      <h2>Weekly Boss Fight</h2>
      <p>Locked until you complete 3 full days. It will combine reading, writing, memory, and logic in one longer challenge.</p>
    </div>`;
}

function renderSettings(){
  return `
    ${renderHeader("Settings","App")}
    <div class="challenge">
      <h2>Install on iPhone</h2>
      <p>Open this file in Safari, tap Share, then Add to Home Screen. Browser previews may limit install behavior, but the app data still saves locally.</p>
      <button class="primary" data-action="exportData">Export progress</button>
      <button class="secondary" data-action="reset">Reset app data</button>
    </div>
    <div class="challenge">
      <h2>Current version</h2>
      <p>Brain Reset V1, installable PWA-style app with local storage, task screens, timer, XP, streak, recall, and stats.</p>
    </div>`;
}

function renderModal(){
  if(!activeTask) return `<div class="modal" id="modal"></div>`;
  const t = DATA.tasks[activeTask];
  return `
    <div class="modal show" id="modal">
      <div class="modal-card">
        <button class="close" data-action="close">×</button>
        <p class="tag">${t.tag}</p>
        <h2>${t.icon} ${t.title}</h2>
        ${t.content}
        <div class="timerBox">
          <span class="timerText" id="timerText">${fmt(seconds || t.minutes*60)}</span>
          <button class="pill" data-action="timer">${timer ? "Pause" : "Start timer"}</button>
        </div>
        <textarea id="answerBox" placeholder="Write your answer here...">${state.answers[t.id] || ""}</textarea>
        <button class="primary" data-action="complete">Mark as done, +${t.xp} XP</button>
        <button class="secondary" data-action="close">Save and close</button>
      </div>
    </div>`;
}

function renderNav(){
  const items = [
    ["today","🏠","Today"],
    ["recall","🧠","Recall"],
    ["stats","📊","Stats"],
    ["settings","⚙️","Settings"]
  ];
  return `<nav class="bottom-nav">
    ${items.map(([id,icon,label]) => `<button class="${activeScreen===id?'active':''}" data-screen="${id}">${icon}<span>${label}</span></button>`).join("")}
  </nav>`;
}

function attachEvents(){
  document.querySelectorAll("[data-screen]").forEach(btn => {
    btn.onclick = () => { activeScreen = btn.dataset.screen; activeTask = null; stopTimer(); render(); };
  });
  document.querySelectorAll("[data-task]").forEach(btn => {
    btn.onclick = () => openTask(btn.dataset.task);
  });
  document.querySelectorAll("[data-action]").forEach(btn => {
    const action = btn.dataset.action;
    btn.onclick = () => {
      if(action === "close") closeTask();
      if(action === "timer") toggleTimer();
      if(action === "complete") completeTask();
      if(action === "reset") resetData();
      if(action === "checkRecall") checkRecall();
      if(action === "exportData") exportData();
    };
  });
  const answer = document.getElementById("answerBox");
  if(answer) answer.oninput = () => {
    if(activeTask){ state.answers[activeTask] = answer.value; save(); }
  };
  const words = document.getElementById("recallWords");
  const seq = document.getElementById("recallSeq");
  if(words) words.oninput = () => { state.recall.words = words.value; save(); };
  if(seq) seq.oninput = () => { state.recall.seq = seq.value; save(); };
}

function openTask(id){
  activeTask = id;
  seconds = DATA.tasks[id].minutes * 60;
  stopTimer(false);
  render();
}

function closeTask(){
  const answer = document.getElementById("answerBox");
  if(answer && activeTask){ state.answers[activeTask] = answer.value; save(); }
  activeTask = null;
  stopTimer();
  render();
}

function completeTask(){
  if(!activeTask) return;
  const answer = document.getElementById("answerBox");
  if(answer) state.answers[activeTask] = answer.value;
  const t = DATA.tasks[activeTask];
  if(!state.done[activeTask]){
    state.done[activeTask] = true;
    state.xp += t.xp;
    showToast(`+${t.xp} XP`);
  }
  if(doneCount() === 4 && state.lastFullDay !== today){
    const y = new Date(Date.now() - 86400000).toISOString().slice(0,10);
    state.streak = state.lastFullDay === y ? state.streak + 1 : Math.max(1, state.streak);
    state.lastFullDay = today;
    showToast("Daily complete 🔥");
  }
  save();
  activeTask = null;
  stopTimer();
  render();
}

function toggleTimer(){
  if(timer){ stopTimer(false); render(); return; }
  timer = setInterval(() => {
    seconds = Math.max(0, seconds - 1);
    const el = document.getElementById("timerText");
    if(el) el.textContent = fmt(seconds);
    if(seconds === 0){
      stopTimer(false);
      showToast("Timer done");
      render();
    }
  }, 1000);
  render();
}

function stopTimer(reset=true){
  clearInterval(timer);
  timer = null;
  if(reset && activeTask) seconds = DATA.tasks[activeTask].minutes * 60;
}

function fmt(s){
  return String(Math.floor(s/60)).padStart(2,"0") + ":" + String(s%60).padStart(2,"0");
}

function checkRecall(){
  const words = (state.recall.words || "").toLowerCase();
  const seq = (state.recall.seq || "").replace(/\s/g,"");
  let score = 0;
  DATA.tomorrow.words.forEach(w => { if(words.includes(w.toLowerCase())) score++; });
  const seqOk = seq.includes(DATA.tomorrow.sequence.replace(/\s/g,""));
  if(seqOk) score++;
  showToast(`Recall score: ${score}/6`);
  if(score >= 5 && !state.done.recallBonus){
    state.done.recallBonus = true;
    state.xp += 10;
    showToast("Recall bonus +10 XP");
  }
  save();
  render();
}

function resetData(){
  if(confirm("Reset all Brain Reset data?")){
    localStorage.removeItem(KEY);
    location.reload();
  }
}

function exportData(){
  alert(JSON.stringify(state, null, 2));
}

function showToast(msg){
  let toast = document.getElementById("toast");
  if(!toast){
    toast = document.createElement("div");
    toast.id = "toast";
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 1600);
}

if("serviceWorker" in navigator){
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(()=>{}));
}

render();
