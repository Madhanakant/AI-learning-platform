/* =========================================================================
   SKILLBRIDGE AI — Working Prototype for SIH PS 26101
   "AI-enabled learning platform that identifies competency gaps,
   recommends personalized training, and closes the loop with re-assessment."

   This is a self-contained functional demo (no backend server required).
   It simulates the core AI/ML pipeline with transparent, explainable logic
   so the methodology is visible and defensible in front of judges:

     1. Competency Framework  -> role -> weighted target skill vector
     2. Adaptive Assessment   -> difficulty adapts per answer (IRT-style)
     3. Gap Detection Engine  -> current vector vs target vector = gap matrix
     4. Recommendation Engine -> gap x weight ranked, explainable "why"
     5. Adaptive Delivery     -> learning path + closed-loop re-assessment
     6. Dashboards            -> learner (radar) + admin (heatmap, insights)

   Data persists in this browser's localStorage; it is not shared between devices.
   ========================================================================= */

/* ---------------------------- APP STATE --------------------------------- */

const state = {
  view: 'landing',            // landing | assessment | dashboard | admin
  entrySelect: null,          // 'learner' | 'admin'  (landing card selection)
  nameInput: '',
  roleInput: null,
  learners: {},                // { name: { role, scores:{skillId:score}, completed:[{skillId,title,ts}], history:[...] } }
  currentLearner: null,
  assessment: null,            // { role, skillIdx, stage:'t2'|'t1'|'t3', t2Correct:null, selected:null, revealed:false, scores:{} }
  modal: null,                 // { type:'retest', skillId, tier, selected, revealed }
  storageReady: false,
  practice: null,              // { skillId, draft, status:'idle'|'loading'|'done'|'error', result, message }
};

let radarChart = null;
let teamBarChart = null;

/* ---------------------------- STORAGE ------------------------------------ */

async function loadLearners(){
  try{
    const raw = localStorage.getItem('skillbridge_learners');
    // No prototype, so names like "constructor" are ordinary keys.
    return Object.assign(Object.create(null), raw ? JSON.parse(raw) : {});
  }catch(e){ return Object.create(null); }
}
async function saveLearners(){
  try{
    localStorage.setItem('skillbridge_learners', JSON.stringify(state.learners));
  }catch(e){ console.warn('Storage save failed, continuing in-memory only.', e); }
}

// Where the person was, so a refresh does not lose a half-finished assessment.
function saveSession(){
  try{
    const { view, currentLearner, assessment, practice } = state;
    localStorage.setItem('skillbridge_session', JSON.stringify({ view, currentLearner, assessment, practiceSkill: practice?.skillId, draft: practice?.draft }));
  }catch(e){ /* storage unavailable: the app still works */ }
}
function restoreSession(){
  try{
    const s = JSON.parse(localStorage.getItem('skillbridge_session'));
    if (!s) return;
    if (hasLearner(s.currentLearner)) state.currentLearner = s.currentLearner;
    if (s.assessment && ROLES[s.assessment.role]?.skills[s.assessment.skillIdx]) state.assessment = s.assessment;
    if (PRACTICE[s.practiceSkill]) state.practice = { skillId: s.practiceSkill, draft: s.draft ?? '', status:'idle' };
    state.view = s.view ?? 'landing';
  }catch(e){ /* ignore a damaged session */ }
}

async function init(){
  state.learners = await loadLearners();
  restoreSession();
  state.storageReady = true;
  render();
}

/* ---------------------------- HELPERS ------------------------------------ */

function esc(s){ return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

function hasLearner(name){ return Object.hasOwn(state.learners, name); }

function shuffle(items){
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--){
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
const optionOrder = () => shuffle([0,1,2,3]);

function unseenRetests(learner, skillId){
  const seen = learner.seen?.[skillId] ?? [];
  return RETEST[skillId].map((_, i) => i).filter(i => !seen.includes(i));
}

function gapStatus(score, target){
  const diff = target - score;
  if (diff <= 5) return 'ok';
  if (diff <= 20) return 'watch';
  return 'critical';
}
function statusLabel(status){
  return status === 'ok' ? 'On target' : status === 'watch' ? 'Developing' : 'Priority gap';
}

function computeLearnerStats(name){
  const L = state.learners[name];
  if (!L) return null;
  const role = ROLES[L.role];
  const gaps = role.skills.map(s => {
    const score = L.scores[s.id] ?? 0;
    const status = gapStatus(score, s.target);
    return { ...s, score, status, gap: Math.max(0, s.target - score) };
  });
  const priorityCount = gaps.filter(g => g.status === 'critical').length;
  const avgScore = Math.round(gaps.reduce((a,g)=>a+g.score,0) / gaps.length);
  const avgTarget = Math.round(gaps.reduce((a,g)=>a+g.target,0) / gaps.length);
  const readiness = Math.min(100, Math.round((gaps.reduce((a,g)=>a+Math.min(g.score,g.target),0)) / gaps.reduce((a,g)=>a+g.target,0) * 100));
  return { role, gaps, priorityCount, avgScore, avgTarget, readiness };
}

function skillDisplay(id){
  for (const rk in ROLES){ const s = ROLES[rk].skills.find(x=>x.id===id); if (s) return s.name; }
  return id;
}

/* ---------------------------- SEED / RESET -------------------------------- */

function seedDemoData(){
  const seed = {
    "Ananya Rao":  { role:'data_analyst', scores:{ sql:82, python:58, stats:65, dataviz:71, excel:70, comm:55 } },
    "Vikram Shah": { role:'data_analyst', scores:{ sql:45, python:40, stats:38, dataviz:60, excel:75, comm:62 } },
    "Priya Nair":  { role:'data_analyst', scores:{ sql:88, python:80, stats:74, dataviz:78, excel:68, comm:70 } },
    "Rohan Mehta": { role:'frontend_dev', scores:{ js:70, htmlcss:82, react:48, perf:40, git:65, uiux:58 } },
    "Sara Iyer":   { role:'frontend_dev', scores:{ js:90, htmlcss:85, react:80, perf:70, git:75, uiux:66 } },
    "Kabir Joshi": { role:'frontend_dev', scores:{ js:52, htmlcss:60, react:35, perf:30, git:40, uiux:45 } },
    "Meera Das":   { role:'ai_engineer',  scores:{ python:78, ml:55, dl:40, llm:68, stats:62, git:70 } },
    "Arjun Menon": { role:'backend_dev',  scores:{ api:72, sql:60, dsa:45, security:38, docker:50, git:66 } },
  };
  for (const name in seed){
    state.learners[name] = {
      role: seed[name].role,
      scores: seed[name].scores,
      completed: [],
      history: [{ ts: Date.now(), note: 'Seeded demo assessment' }],
    };
  }
  saveLearners();
  render();
}

function resetAllData(){
  if (!confirm('This clears all learner records from shared storage. Continue?')) return;
  state.learners = Object.create(null);
  saveLearners();
  state.currentLearner = null;
  state.assessment = null;
  state.practice = null;
  state.view = 'landing';
  render();
}

/* ---------------------------- ASSESSMENT LOGIC ----------------------------- */

function startAssessment(){
  if (!state.nameInput.trim() || !state.roleInput) return;
  const name = state.nameInput.trim();
  // Resume if already exists
  if (hasLearner(name)){
    state.currentLearner = name;
    state.view = 'dashboard';
    render();
    return;
  }
  state.assessment = {
    name,
    role: state.roleInput,
    skillIdx: 0,
    stage: 't2',
    order: optionOrder(),
    t2Correct: null,
    selected: null,
    revealed: false,
    scores: {},
  };
  state.view = 'assessment';
  render();
}

function retakeAssessment(name){
  state.nameInput = name;
  state.roleInput = state.learners[name].role;
  // The existing record stays until the new assessment is finished.
  state.assessment = {
    name, role: state.roleInput, skillIdx:0, stage:'t2', order: optionOrder(), t2Correct:null, selected:null, revealed:false, scores:{}
  };
  state.view = 'assessment';
  render();
}

function currentAssessmentSkill(){
  const a = state.assessment;
  const role = ROLES[a.role];
  return role.skills[a.skillIdx];
}

function selectOption(idx){
  if (state.assessment.revealed) return;
  state.assessment.selected = idx;
  render();
}
function selectModalOption(idx){
  if (state.modal.revealed) return;
  state.modal.selected = idx;
  render();
}

function submitAnswer(){
  const a = state.assessment;
  if (a.selected === null) return;
  a.revealed = true;
  render();
}

function nextStep(){
  const a = state.assessment;
  const skill = currentAssessmentSkill();
  const q = QUESTIONS[skill.id][a.stage];
  const correct = a.selected === q.a;

  if (a.stage === 't2'){
    a.t2Correct = correct;
    a.stage = correct ? 't3' : 't1';
    a.order = optionOrder();
    a.selected = null;
    a.revealed = false;
    render();
    return;
  }

  // second question answered -> compute skill score bucket
  let score;
  if (a.t2Correct && correct)      score = 90;      // t2 right, t3 right
  else if (a.t2Correct && !correct) score = 68;      // t2 right, t3 wrong
  else if (!a.t2Correct && correct) score = 50;      // t2 wrong, t1 right
  else                               score = 25;      // t2 wrong, t1 wrong

  a.scores[skill.id] = score;

  const role = ROLES[a.role];
  if (a.skillIdx < role.skills.length - 1){
    a.skillIdx += 1;
    a.stage = 't2';
    a.order = optionOrder();
    a.t2Correct = null;
    a.selected = null;
    a.revealed = false;
    render();
  } else {
    // assessment complete -> save learner
    const previous = hasLearner(a.name) ? state.learners[a.name] : null;
    state.learners[a.name] = {
      role: a.role,
      scores: { ...previous?.scores, ...a.scores },
      completed: previous?.completed ?? [],
      seen: previous?.seen ?? {},
      history: [...(previous?.history ?? []), { ts: Date.now(), note: previous ? `${role.name} assessment completed` : 'Initial adaptive assessment completed' }],
    };
    state.currentLearner = a.name;
    stampReadiness();
    saveLearners();
    state.assessment = null;
    state.view = 'dashboard';
    render();
  }
}

/* ---------------------------- RE-ASSESSMENT (closed loop) ------------------ */

const RETEST_SIZE = 2;   // both must be correct
const RETEST_GAIN = 20;  // a failed re-test never changes the score

function openRetest(skillId, title){
  const L = state.learners[state.currentLearner];
  const unseen = unseenRetests(L, skillId);
  if (unseen.length < RETEST_SIZE) return;
  const picked = shuffle(unseen).slice(0, RETEST_SIZE);
  // Marked as seen on opening, so cancelling cannot be used to preview questions.
  L.seen = L.seen || {};
  L.seen[skillId] = [...(L.seen[skillId] ?? []), ...picked];
  saveLearners();
  state.modal = { type:'retest', skillId, title, picked, order: optionOrder(), idx:0, correct:0, selected:null, revealed:false, returnFocus: focusKey(document.activeElement) };
  render();
}
function closeModal(){
  const back = state.modal.returnFocus;
  state.modal = null;
  render();
  if (back) document.querySelector(back)?.focus();
}

function submitRetest(){
  const m = state.modal;
  if (m.selected === null || m.revealed) return;
  m.revealed = true;
  if (m.selected === 0) m.correct += 1;   // index 0 is the correct answer in RETEST
  if (m.idx === RETEST_SIZE - 1) recordRetest();
  render();
}

function recordRetest(){
  const m = state.modal;
  const L = state.learners[state.currentLearner];
  const prev = L.scores[m.skillId] ?? 0;
  const passed = m.correct === RETEST_SIZE;
  if (passed){
    L.scores[m.skillId] = Math.min(95, prev + RETEST_GAIN);
    if (!L.completed.some(c => c.skillId===m.skillId && c.title===m.title)){
      L.completed.push({ skillId: m.skillId, title: m.title, ts: Date.now() });
    }
  }
  L.history.push({ ts: Date.now(), note: passed
    ? `Passed re-test for ${skillDisplay(m.skillId)}: ${prev} → ${L.scores[m.skillId]}`
    : `Re-test for ${skillDisplay(m.skillId)} not passed (${m.correct}/${RETEST_SIZE}): score stays ${prev}` });
  stampReadiness();
  saveLearners();
}

function nextRetestQuestion(){
  const m = state.modal;
  m.idx += 1;
  m.order = optionOrder();
  m.selected = null;
  m.revealed = false;
  render();
}

/* ---------------------------- RENDER: SHELL -------------------------------- */

function render(){
  const app = document.getElementById('app');
  const previousFocus = focusKey(document.activeElement);
  app.innerHTML = renderNav() + renderView() + (state.modal ? renderModal() : '');
  attachHandlers();
  if (state.modal) app.querySelectorAll('.topnav, .shell').forEach(el => el.inert = true);
  restoreFocus(previousFocus);
  saveSession();
  if (state.view === 'dashboard' && state.currentLearner){ drawRadar(); drawProgress(); }
  if (state.view === 'admin') drawTeamBar();
}

// Re-rendering replaces the DOM, so remember which control had keyboard focus.
function focusKey(el){
  if (!el || el === document.body) return null;
  if (el.id) return '#' + CSS.escape(el.id);
  const attrs = ['data-nav','data-entry','data-course','data-practice','data-role','data-opt','data-modalopt','data-retest','data-title']
    .filter(a => el.hasAttribute(a))
    .map(a => `[${a}="${CSS.escape(el.getAttribute(a))}"]`);
  return attrs.length ? attrs.join('') : null;
}
function restoreFocus(key){
  if (!key) return;
  const scope = document.querySelector('.modal-box') ?? document.getElementById('app');
  const same = scope.querySelector(key);
  (same && !same.disabled ? same : scope.querySelector('[data-autofocus]'))?.focus();
}

function renderNav(){
  const tab = (view, label) => `<button data-nav="${view}" class="${state.view===view?'active':''}" ${state.view===view?'aria-current="page"':''}>${label}</button>`;
  const who = state.currentLearner ? `<span class="who">${esc(state.currentLearner)} · ${esc(ROLES[state.learners[state.currentLearner].role].name)}</span>` : '';
  return `
  <nav class="topnav">
    <div class="brand"><span class="dot"></span>SkillBridge <span style="opacity:.55;font-weight:500;">AI</span></div>
    <div class="navlinks">
      ${who}
      ${tab('landing','Home')}
      ${tab('courses','Courses')}
      ${state.assessment ? tab('assessment','Resume assessment') : ''}
      ${state.currentLearner ? tab('dashboard','My Dashboard') : ''}
      ${tab('admin','Admin View')}
      ${state.currentLearner ? '<button id="signOutBtn">Sign out</button>' : ''}
    </div>
  </nav>`;
}

function renderView(){
  if (state.view === 'assessment' && state.assessment) return renderAssessment();
  if (state.view === 'dashboard' && state.currentLearner) return renderDashboard();
  if (state.view === 'courses') return renderCourses();
  if (state.view === 'practice' && state.practice) return renderPractice();
  if (state.view === 'admin') return renderAdmin();
  return renderLanding();
}

/* ---------------------------- RENDER: LANDING ------------------------------ */

function renderLanding(){
  const totalLearners = Object.keys(state.learners).length;
  let totalPriority = 0, totalClosed = 0;
  Object.keys(state.learners).forEach(n=>{
    const st = computeLearnerStats(n);
    totalPriority += st.priorityCount;
    totalClosed += state.learners[n].completed.length;
  });

  return `
  <div class="shell">
    <div class="hero">
      <div>
        <div class="eyebrow">SIH 2026 · PS 26101 · Smart Education</div>
        <h1>Close every competency gap with an evidence-based bridge, not a guess.</h1>
        <p class="lede">SkillBridge AI adaptively assesses a learner against a target role, computes an explainable gap matrix, recommends the highest-impact training first, and re-tests to confirm the gap actually closed.</p>
        <div class="entry-cards">
          <button type="button" class="entry-card ${state.entrySelect==='learner'?'selected':''}" data-entry="learner" aria-pressed="${state.entrySelect==='learner'}">
            <span class="num">01</span>
            <span class="title">I'm a learner</span>
            <span class="desc">Take an adaptive assessment, see your skill gaps, and follow a personalized path.</span>
          </button>
          <button type="button" class="entry-card ${state.entrySelect==='admin'?'selected':''}" data-entry="admin" aria-pressed="${state.entrySelect==='admin'}">
            <span class="num">02</span>
            <span class="title">I'm an admin / manager</span>
            <span class="desc">View team-wide competency heatmaps and workforce-readiness insights.</span>
          </button>
        </div>
        ${state.entrySelect === 'learner' ? renderLearnerEntryForm() : ''}
        ${state.entrySelect === 'admin' ? `<div style="margin-top:18px;"><button class="btn btn-primary" data-nav="admin">Open Admin Dashboard →</button></div>` : ''}
        <div class="stat-strip">
          <div class="stat"><b class="mono">${totalLearners}</b><span>Learners tracked</span></div>
          <div class="stat"><b class="mono">${totalPriority}</b><span>Open priority gaps</span></div>
          <div class="stat"><b class="mono">${totalClosed}</b><span>Modules completed</span></div>
          <div class="stat"><b class="mono">${Object.keys(ROLES).length}</b><span>Role frameworks live</span></div>
        </div>
      </div>
      <div class="bridge-wrap">${bridgeSVG()}</div>
    </div>

    <section>
      <div class="section-head"><div><div class="eyebrow">How it works</div><h2>Five stages, one closed loop</h2></div></div>
      <div class="about-grid">
        <div class="card"><h4>1 · Competency Framework</h4><p>Each role is defined as a weighted target-skill vector — the skills that matter most, and how proficient the role expects you to be.</p></div>
        <div class="card"><h4>2 · Adaptive Assessment</h4><p>Question difficulty adapts to each answer, similar in spirit to Item Response Theory — a quick, low-friction way to estimate true proficiency.</p></div>
        <div class="card"><h4>3 · Gap Detection Engine</h4><p>Current vs. target proficiency is compared per skill to produce an explainable gap matrix, not a single opaque score.</p></div>
        <div class="card"><h4>4 · Recommendation Engine</h4><p>Gaps are ranked by (gap size × role weight) so the highest-impact training surfaces first, with a plain-language "why".</p></div>
        <div class="card"><h4>5 · Closed-Loop Re-assessment</h4><p>Completing a module triggers a short re-check — the gap is only marked closed once it's actually verified.</p></div>
        <div class="card"><h4>Admin Insights</h4><p>Managers see a team-wide heatmap and the single most common skill gap across the organization — turning individual data into a training-budget decision.</p></div>
      </div>
    </section>

    <footer class="foot">
      <span>Prototype build for Smart India Hackathon 2026 · PS 26101 · Theme: Smart Education</span>
      <span>Data persists in this browser via localStorage — clearing site data resets it.</span>
    </footer>
  </div>`;
}

function renderLearnerEntryForm(){
  return `
  <div class="card pad" style="margin-top:18px;max-width:520px;">
    <label class="field-label" for="nameInput">Your name</label>
    <input class="text-input" id="nameInput" type="text" placeholder="e.g. Ananya Rao" value="${esc(state.nameInput)}">
    <div style="margin-top:16px;">
      <label class="field-label">Target role</label>
      <div class="role-pick">
        ${Object.keys(ROLES).map(rk => `
          <button type="button" class="role-card ${state.roleInput===rk?'selected':''}" data-role="${rk}" aria-pressed="${state.roleInput===rk}">
            <span class="title">${esc(ROLES[rk].name)}</span>
            <span class="skills-preview">${ROLES[rk].skills.map(s=>esc(s.name)).join(' · ')}</span>
          </button>`).join('')}
      </div>
    </div>
    <button class="btn btn-primary btn-block" style="margin-top:18px;" id="beginBtn" ${(!state.nameInput.trim()||!state.roleInput)?'disabled':''}>
      Begin Adaptive Assessment →
    </button>
    <p style="font-size:12px;color:var(--ink-faint);margin-top:10px;">Already assessed under this name? You'll be taken straight to your dashboard.</p>
  </div>`;
}

function bridgeSVG(){
  return `
  <svg viewBox="0 0 460 340" fill="none">
    <text x="30" y="34" font-family="JetBrains Mono, monospace" font-size="11" fill="#8993AA" letter-spacing="1">CURRENT STATE</text>
    <circle cx="60" cy="90" r="8" fill="#0F6B5C"/>
    <circle cx="60" cy="140" r="8" fill="#B7791F"/>
    <circle cx="60" cy="190" r="8" fill="#B3413A"/>
    <circle cx="60" cy="240" r="8" fill="#0F6B5C"/>

    <text x="330" y="34" font-family="JetBrains Mono, monospace" font-size="11" fill="#8993AA" letter-spacing="1">TARGET ROLE</text>
    <circle cx="400" cy="90" r="8" fill="#0F6B5C"/>
    <circle cx="400" cy="140" r="8" fill="#0F6B5C"/>
    <circle cx="400" cy="190" r="8" fill="#0F6B5C"/>
    <circle cx="400" cy="240" r="8" fill="#0F6B5C"/>

    <line class="rung" x1="68" y1="90" x2="392" y2="90" stroke="#0F6B5C" stroke-width="2"/>
    <line class="rung" x1="68" y1="140" x2="392" y2="140" stroke="#B7791F" stroke-width="2"/>
    <line class="rung" x1="68" y1="190" x2="392" y2="190" stroke="#B3413A" stroke-width="2"/>
    <line class="rung" x1="68" y1="240" x2="392" y2="240" stroke="#0F6B5C" stroke-width="2"/>

    <rect x="30" y="270" width="400" height="1" fill="#DBE1EC"/>
    <text x="30" y="300" font-family="Space Grotesk, sans-serif" font-size="13" fill="#16213A" font-weight="600">Each rung is a skill gap.</text>
    <text x="30" y="320" font-family="Inter, sans-serif" font-size="12" fill="#525C74">Teal rungs are closed. Amber and coral rungs are what the platform recommends training for next.</text>
  </svg>`;
}

/* ---------------------------- RENDER: ASSESSMENT --------------------------- */

function renderAssessment(){
  const a = state.assessment;
  const role = ROLES[a.role];
  const skill = currentAssessmentSkill();
  const q = QUESTIONS[skill.id][a.stage];
  const letters = ['A','B','C','D'];

  const progressSegs = role.skills.map((s,i) => {
    let cls = '';
    if (i < a.skillIdx) cls = 'done';
    else if (i === a.skillIdx) cls = 'current';
    return `<div class="seg ${cls}"></div>`;
  }).join('');

  return `
  <div class="shell" style="max-width:720px;">
    <div class="eyebrow">Adaptive Assessment · ${esc(role.name)}</div>
    <h2 style="margin:10px 0 20px;">Skill ${a.skillIdx+1} of ${role.skills.length}: ${esc(skill.name)}</h2>
    <div class="assess-progress">${progressSegs}</div>

    <div class="card pad-lg">
      <span class="q-skill-tag">${esc(skill.name)}</span><span class="q-tier">difficulty: ${a.stage==='t1'?'foundational':a.stage==='t2'?'core':'advanced'}</span>
      <div class="q-text" tabindex="-1" data-autofocus>${esc(q.q)}</div>
      <div class="options">
        ${a.order.map((i, pos) => {
          let cls = '';
          if (a.revealed){
            if (i === q.a) cls = 'correct';
            else if (i === a.selected) cls = 'wrong';
          } else if (i === a.selected) cls = 'selected';
          return `<button type="button" class="option ${cls}" data-opt="${i}" aria-pressed="${i === a.selected}" ${a.revealed?'disabled':''}><span class="k">${letters[pos]}</span><span>${esc(q.o[i])}</span></button>`;
        }).join('')}
      </div>
      ${a.revealed ? `
        <div class="feedback-line">
          ${a.selected === q.a ? '✓ Correct — difficulty will step up on the next skill check.' : '✕ Not quite — this response helps calibrate an accurate score, not just a pass/fail.'}
        </div>
        <button class="btn btn-primary" style="margin-top:18px;" id="nextStepBtn" data-autofocus>
          ${a.stage!=='t2' && a.skillIdx===role.skills.length-1 ? 'Finish Assessment →' : (a.stage!=='t2' ? 'Next Skill →' : 'Continue →')}
        </button>
      ` : `
        <button class="btn btn-primary" style="margin-top:18px;" id="submitAnswerBtn" ${a.selected===null?'disabled':''}>Submit Answer</button>
      `}
    </div>
  </div>`;
}

/* ---------------------------- RENDER: DASHBOARD ----------------------------- */

function renderDashboard(){
  const name = state.currentLearner;
  const st = computeLearnerStats(name);
  const L = state.learners[name];
  const sortedGaps = [...st.gaps].sort((a,b)=> (b.gap*b.weight) - (a.gap*a.weight));
  const priorityGaps = sortedGaps.filter(g => g.status !== 'ok');

  return `
  <div class="shell">
    <div class="section-head">
      <div>
        <div class="eyebrow">Learner Dashboard</div>
        <h2>${esc(name)} · Bridging toward ${esc(st.role.name)}</h2>
      </div>
      <div style="display:flex;gap:8px;">
        <button class="btn btn-ghost btn-sm" id="retakeBtn">Retake Assessment</button>
      </div>
    </div>

    <div class="kpi-row">
      <div class="card kpi"><div class="kpi-label">Role Readiness</div><div class="kpi-value mono">${st.readiness}%</div></div>
      <div class="card kpi"><div class="kpi-label">Avg. Proficiency</div><div class="kpi-value mono">${st.avgScore}<span style="font-size:14px;color:var(--ink-faint);">/${st.avgTarget}</span></div></div>
      <div class="card kpi"><div class="kpi-label">Priority Gaps</div><div class="kpi-value mono" style="color:${st.priorityCount>0?'var(--accent-coral)':'var(--accent-teal)'};">${st.priorityCount}</div></div>
      <div class="card kpi"><div class="kpi-label">Modules Completed</div><div class="kpi-value mono">${L.completed.length}</div></div>
    </div>

    <div class="dash-grid">
      <div class="card pad">
        <div class="eyebrow" style="margin-bottom:10px;">Skill Radar</div>
        <div class="chart-box"><canvas id="radarCanvas"></canvas></div>
      </div>
      <div class="card pad">
        <div class="eyebrow" style="margin-bottom:10px;">Competency Gap Matrix</div>
        ${st.gaps.map(g => `
          <div class="gap-row">
            <div style="flex:1;">
              <div class="name">${esc(g.name)} <span class="pill pill-${g.status}">${statusLabel(g.status)}</span></div>
              <div class="meta">Score ${g.score} / Target ${g.target} · weight ${g.weight}×</div>
              <div class="bar-track">
                <div class="bar-fill" style="width:${g.score}%; background:${g.status==='ok'?'var(--accent-teal)':g.status==='watch'?'var(--accent-amber)':'var(--accent-coral)'};"></div>
                <div class="bar-target-mark" style="left:${g.target}%;"></div>
              </div>
            </div>
          </div>`).join('')}
      </div>
    </div>

    ${renderPlan(L, priorityGaps)}

    ${readinessPoints(L).length > 1 ? `
    <section>
      <div class="section-head"><div><div class="eyebrow">Progress</div><h2>Role readiness over time</h2></div></div>
      <div class="card pad"><div class="chart-box-sm"><canvas id="progressCanvas" role="img" aria-label="Role readiness: ${readinessPoints(L).map(h=>h.readiness+'%').join(', ')}"></canvas></div></div>
    </section>` : ''}

    <section>
      <div class="section-head"><div><div class="eyebrow">Recommended learning path</div><h2>Ranked by impact, explained in plain language</h2></div></div>
      ${priorityGaps.length === 0 ? `
        <div class="card empty-state"><div class="glyph">✓</div><p>No priority gaps right now — every skill is at or near target. Retake the assessment periodically to keep this current.</p></div>
      ` : priorityGaps.map(g => `
        <div class="card pad" style="margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:8px;">
            <h3 style="margin:0;font-size:16px;">${esc(g.name)}</h3>
            <span class="pill pill-${g.status}">${statusLabel(g.status)} · gap of ${g.gap} pts</span>
          </div>
          <p style="font-size:13px;color:var(--ink-soft);margin:8px 0 14px;">
            Recommended because your proficiency is <b>${g.score}/100</b> against a target of <b>${g.target}</b> for this role, and this skill carries a <b>${g.weight===3?'high':g.weight===2?'medium':'standard'}</b> weight (${g.weight}×) in the ${esc(st.role.name)} framework — skills are ranked by gap size × weight.
          </p>
          ${CONTENT[g.id].map(mod => {
            const done = L.completed.some(c => c.skillId===g.id && c.title===mod.t);
            const canRetest = unseenRetests(L, g.id).length >= RETEST_SIZE;
            return `
            <div class="rec-card">
              <div class="top">
                <div><h4>${esc(mod.t)}</h4><span class="fmt">${esc(mod.f)}</span></div>
                ${done ? `<span class="pill pill-ok">Completed</span>` : ''}
              </div>
              <div class="actions">
                <a class="btn btn-ghost btn-sm" href="${esc(mod.url)}" target="_blank" rel="noopener">Open resource ↗</a>
                ${canRetest ? `<button class="btn btn-primary btn-sm" data-retest="${g.id}" data-title="${esc(mod.t)}">${done ? 'Re-test again' : 'I studied this: re-test'}</button>` : ''}
              </div>
            </div>`;
          }).join('')}
          ${unseenRetests(L, g.id).length >= RETEST_SIZE ? '' : `<p class="fmt-note">You have used every re-test question for this skill.</p>`}
          <button class="btn btn-ghost btn-sm" data-practice="${g.id}">Practise a written answer with AI feedback</button>
        </div>
      `).join('')}
    </section>

    ${L.history.length ? `
    <section>
      <div class="section-head"><div><div class="eyebrow">Activity log</div><h2>How your gaps have moved</h2></div></div>
      <div class="card pad">
        ${L.history.slice().reverse().map(h => `
          <div class="gap-row"><div><div class="name" style="font-weight:500;font-size:13.5px;">${esc(h.note)}</div><div class="meta">${new Date(h.ts).toLocaleString()}</div></div></div>
        `).join('')}
      </div>
    </section>` : ''}
  </div>`;
}

function drawRadar(){
  const canvas = document.getElementById('radarCanvas');
  if (!canvas) return;
  const st = computeLearnerStats(state.currentLearner);
  if (radarChart) radarChart.destroy();
  radarChart = new Chart(canvas.getContext('2d'), {
    type: 'radar',
    data: {
      labels: st.gaps.map(g=>g.name),
      datasets: [
        { label:'Current', data: st.gaps.map(g=>g.score), backgroundColor:'rgba(15,107,92,0.18)', borderColor:'#0F6B5C', pointBackgroundColor:'#0F6B5C', borderWidth:2 },
        { label:'Target', data: st.gaps.map(g=>g.target), backgroundColor:'rgba(183,121,31,0.08)', borderColor:'#B7791F', pointBackgroundColor:'#B7791F', borderWidth:1.5, borderDash:[4,4] },
      ]
    },
    options: {
      responsive:true, maintainAspectRatio:false,
      scales:{ r:{ min:0, max:100, ticks:{ display:false }, grid:{ color:'#DBE1EC' }, angleLines:{ color:'#DBE1EC' }, pointLabels:{ font:{ size: window.innerWidth < 640 ? 9 : 11, family:'Inter' }, color:'#525C74', callback: label => window.innerWidth < 640 ? label.split(' ') : label } } },
      plugins:{ legend:{ position:'bottom', labels:{ boxWidth:10, font:{ size:12, family:'Inter' } } } }
    }
  });
}

/* ---------------------------- PROGRESS & STUDY PLAN ------------------------- */

// Store readiness on the latest history entry so it can be charted.
function stampReadiness(){
  const L = state.learners[state.currentLearner];
  const last = L.history[L.history.length - 1];
  last.role = L.role;
  last.readiness = computeLearnerStats(state.currentLearner).readiness;
}
const readinessPoints = L => L.history.filter(h => h.role === L.role && Number.isFinite(h.readiness));

let progressChart = null;
function drawProgress(){
  const canvas = document.getElementById('progressCanvas');
  if (!canvas) return;
  const points = readinessPoints(state.learners[state.currentLearner]);
  if (progressChart) progressChart.destroy();
  progressChart = new Chart(canvas.getContext('2d'), {
    type: 'line',
    data: {
      labels: points.map(h => new Date(h.ts).toLocaleDateString(undefined, { day:'numeric', month:'short' })),
      datasets: [{ label:'Readiness %', data: points.map(h => h.readiness), borderColor:'#0F6B5C', backgroundColor:'#0F6B5C', tension:0.2 }]
    },
    options:{ responsive:true, maintainAspectRatio:false, scales:{ y:{ min:0, max:100 } }, plugins:{ legend:{ display:false } } }
  });
}

// Split this week's hours across the three biggest gaps, in proportion to gap × weight.
function weeklyPlan(gaps, hours){
  const top = [...gaps].filter(g => g.gap > 0).sort((a,b) => b.gap*b.weight - a.gap*a.weight).slice(0,3);
  const total = top.reduce((sum,g) => sum + g.gap*g.weight, 0);
  return top.map(g => ({ ...g, hours: Math.max(0.5, Math.round(hours * g.gap*g.weight / total * 2) / 2) }));
}

function renderPlan(L, gaps){
  const hours = L.hours ?? 4;
  const plan = weeklyPlan(gaps, hours);
  if (!plan.length) return '';
  return `
  <section>
    <div class="section-head">
      <div><div class="eyebrow">This week</div><h2>Your study plan</h2></div>
      <label class="field-label" for="hoursSelect">Hours per week
        <select id="hoursSelect" class="text-input">${[2,4,6,10].map(h => `<option value="${h}" ${h===hours?'selected':''}>${h} hours</option>`).join('')}</select>
      </label>
    </div>
    <div class="card pad">
      ${plan.map(g => {
        const next = CONTENT[g.id].find(m => !L.completed.some(c => c.skillId===g.id && c.title===m.t)) ?? CONTENT[g.id][0];
        return `<div class="gap-row"><div>
          <div class="name">${esc(g.name)} · about ${g.hours} h</div>
          <div class="meta">Study <a href="${esc(next.url)}" target="_blank" rel="noopener">${esc(next.t)}</a>, then take the re-test.</div>
        </div></div>`;
      }).join('')}
    </div>
  </section>`;
}

/* ---------------------------- COURSES --------------------------------------- */

function renderCourses(){
  return `
  <main class="shell">
    <div class="eyebrow">Course catalogue</div>
    <h2>Choose a track</h2>
    <p style="color:var(--ink-soft);">Every track has an assessment, curated resources, re-tests and written practice.</p>
    ${Object.entries(ROLES).map(([rk, role]) => `
      <div class="card pad" style="margin-top:16px;">
        <h3 style="margin:0 0 4px;">${esc(role.name)}</h3>
        <p style="margin:0 0 10px;color:var(--ink-soft);font-size:13.5px;">${esc(role.blurb)}</p>
        ${role.skills.map(s => `
          <details class="course-skill">
            <summary>${esc(s.name)}</summary>
            <ul>${CONTENT[s.id].map(m => `<li><a href="${esc(m.url)}" target="_blank" rel="noopener">${esc(m.t)}</a> <span class="fmt-note">${esc(m.f)}</span></li>`).join('')}</ul>
            <button class="btn btn-ghost btn-sm" data-practice="${s.id}">Practise a written answer</button>
          </details>`).join('')}
        <button class="btn btn-primary btn-sm" style="margin-top:14px;" data-course="${rk}">Assess me for this track →</button>
      </div>`).join('')}
  </main>`;
}

function startCourse(roleKey){
  state.roleInput = roleKey;
  if (!state.currentLearner){
    state.view = 'landing';
    state.entrySelect = 'learner';
  } else {
    if (state.assessment && !confirm('Discard the assessment you have in progress?')) return;
    state.assessment = { name: state.currentLearner, role: roleKey, skillIdx:0, stage:'t2', order: optionOrder(), t2Correct:null, selected:null, revealed:false, scores:{} };
    state.view = 'assessment';
  }
  render();
  window.scrollTo(0, 0);
}

/* ---------------------------- WRITTEN PRACTICE (AI) ------------------------- */

function openPractice(skillId){
  state.practice = { skillId, draft:'', status:'idle' };
  state.view = 'practice';
  render();
  window.scrollTo(0, 0);
}

async function requestFeedback(){
  const p = state.practice;
  if (p.status === 'loading') return;
  if (p.draft.trim().length < 20){
    Object.assign(p, { status:'error', message:'Write at least 20 characters first.' });
    return render();
  }
  p.status = 'loading';
  render();
  try{
    const res = await fetch('/api/feedback', { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify({ skillId: p.skillId, answer: p.draft }) });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(body.message || 'AI feedback is not available on this copy of the site.');
    Object.assign(p, { status:'done', result: body });
  }catch(e){
    const offline = e instanceof TypeError;
    Object.assign(p, { status:'error', message: offline ? 'Could not reach the feedback service. It works on the deployed site, not on a local file.' : e.message });
  }
  if (state.practice === p && state.view === 'practice') render();
}

function renderPractice(){
  const p = state.practice;
  const task = PRACTICE[p.skillId];
  const r = p.result;
  return `
  <main class="shell" style="max-width:720px;">
    <div class="eyebrow">Written practice · ${esc(skillDisplay(p.skillId))}</div>
    <div class="card pad-lg" style="margin-top:12px;">
      <label class="q-text" style="display:block;font-size:18px;" for="answerBox">${esc(task.prompt)}</label>
      <textarea id="answerBox" class="text-input" rows="8" maxlength="2000">${esc(p.draft)}</textarea>
      <p class="fmt-note">Your answer is sent to an AI provider for feedback, so leave out personal details. It does not change your score.</p>
      <button class="btn btn-primary" style="margin-top:12px;" id="feedbackBtn" ${p.status==='loading'?'disabled':''}>${p.status==='loading'?'Checking your answer…':'Get feedback'}</button>
      <div aria-live="polite">
        ${p.status==='error' ? `<p class="feedback-line" style="color:var(--accent-coral);">${esc(p.message)}</p>` : ''}
        ${p.status==='done' ? `
          <div class="divider"></div>
          <h3 style="margin:0 0 8px;">${r.met.filter(Boolean).length} of ${task.rubric.length} points covered</h3>
          <ul class="rubric">${task.rubric.map((item,i) => `<li>${r.met[i] ? '✓ Covered' : '○ Missing'}: ${esc(item)}</li>`).join('')}</ul>
          <p>${esc(r.feedback)}</p>
          <p><b>Next step:</b> ${esc(r.nextStep)}</p>
          <p class="fmt-note">AI feedback can be wrong. Check it against the course resources.</p>` : ''}
      </div>
    </div>
  </main>`;
}

/* ---------------------------- RENDER: ADMIN --------------------------------- */

function renderAdmin(){
  const names = Object.keys(state.learners);
  const roleGroups = {};
  names.forEach(n => {
    const r = state.learners[n].role;
    (roleGroups[r] = roleGroups[r] || []).push(n);
  });

  // Org-wide insight: most common critical skill gap
  const gapCounts = {};
  names.forEach(n => {
    const st = computeLearnerStats(n);
    st.gaps.filter(g=>g.status==='critical').forEach(g => { gapCounts[g.id] = (gapCounts[g.id]||0) + 1; });
  });
  let topGapSkill = null, topGapCount = 0;
  Object.keys(gapCounts).forEach(id => { if (gapCounts[id] > topGapCount){ topGapCount = gapCounts[id]; topGapSkill = id; } });

  const totalPriority = names.reduce((a,n)=> a + computeLearnerStats(n).priorityCount, 0);
  const avgReadiness = names.length ? Math.round(names.reduce((a,n)=> a + computeLearnerStats(n).readiness, 0) / names.length) : 0;

  return `
  <div class="shell">
    <div class="section-head">
      <div><div class="eyebrow">Admin / Manager View</div><h2>Team competency heatmap</h2></div>
      <div class="toolbar" style="margin:0;">
        <button class="btn btn-ghost btn-sm" id="seedBtn">Load demo dataset</button>
        <button class="btn btn-danger btn-sm" id="resetBtn">Reset all data</button>
      </div>
    </div>

    ${names.length === 0 ? `
      <div class="card empty-state">
        <div class="glyph">◌</div>
        <p>No learner records yet. Load the demo dataset to preview the admin experience, or go back Home and complete a learner assessment.</p>
      </div>
    ` : `
      <div class="kpi-row">
        <div class="card kpi"><div class="kpi-label">Learners Tracked</div><div class="kpi-value mono">${names.length}</div></div>
        <div class="card kpi"><div class="kpi-label">Avg. Role Readiness</div><div class="kpi-value mono">${avgReadiness}%</div></div>
        <div class="card kpi"><div class="kpi-label">Open Priority Gaps</div><div class="kpi-value mono" style="color:var(--accent-coral);">${totalPriority}</div></div>
        <div class="card kpi"><div class="kpi-label">Roles Active</div><div class="kpi-value mono">${Object.keys(roleGroups).length}</div></div>
      </div>

      ${topGapSkill ? `
      <div class="insight-card">
        <div class="ico">!</div>
        <p><strong>${esc(skillDisplay(topGapSkill))}</strong> is the most common priority gap across the team — ${topGapCount} learner${topGapCount>1?'s are':' is'} below target. This is the strongest candidate for a scheduled group training session rather than individual self-paced modules.</p>
      </div>` : ''}

      <div class="dash-grid" style="margin-top:20px;">
        <div class="card pad">
          <div class="eyebrow" style="margin-bottom:10px;">Average gap by skill (all learners)</div>
          <div class="chart-box-sm"><canvas id="teamBarCanvas"></canvas></div>
        </div>
        <div class="card pad">
          <div class="eyebrow" style="margin-bottom:10px;">Reading the heatmap</div>
          <p style="font-size:13px;color:var(--ink-soft);line-height:1.6;">
            Each cell below shows a learner's proficiency score for that skill.
            <span class="heat-cell heat-ok" style="margin:0 4px;">82</span> means on target,
            <span class="heat-cell heat-watch" style="margin:0 4px;">58</span> means developing,
            <span class="heat-cell heat-critical" style="margin:0 4px;">35</span> flags a priority gap needing intervention.
          </p>
        </div>
      </div>

      ${Object.keys(roleGroups).map(rk => renderRoleHeatTable(rk, roleGroups[rk])).join('')}
    `}
  </div>`;
}

function renderRoleHeatTable(roleKey, names){
  const role = ROLES[roleKey];
  return `
  <div class="role-block">
    <div class="section-head"><div><div class="eyebrow">${esc(role.name)}</div><h2 style="font-size:18px;">${names.length} learner${names.length>1?'s':''}</h2></div></div>
    <div class="card pad" style="overflow-x:auto;">
      <table class="heat">
        <thead><tr><th>Learner</th>${role.skills.map(s=>`<th>${esc(s.name)}</th>`).join('')}<th>Readiness</th></tr></thead>
        <tbody>
          ${names.map(n => {
            const L = state.learners[n];
            const st = computeLearnerStats(n);
            return `<tr>
              <td class="learner-name">${esc(n)}</td>
              ${role.skills.map(s => {
                const score = L.scores[s.id] ?? 0;
                const status = gapStatus(score, s.target);
                return `<td><span class="heat-cell heat-${status}">${score}</span></td>`;
              }).join('')}
              <td><b class="mono">${st.readiness}%</b></td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>
  </div>`;
}

function drawTeamBar(){
  const canvas = document.getElementById('teamBarCanvas');
  if (!canvas) return;
  const names = Object.keys(state.learners);
  if (!names.length) return;

  const skillTotals = {};
  const skillLabels = {};
  names.forEach(n => {
    const L = state.learners[n];
    const role = ROLES[L.role];
    role.skills.forEach(s => {
      const gap = Math.max(0, s.target - (L.scores[s.id] ?? 0));
      skillTotals[s.id] = skillTotals[s.id] || [];
      skillTotals[s.id].push(gap);
      skillLabels[s.id] = s.name;
    });
  });
  const ids = Object.keys(skillTotals);
  const avgGaps = ids.map(id => Math.round(skillTotals[id].reduce((a,b)=>a+b,0) / skillTotals[id].length));

  if (teamBarChart) teamBarChart.destroy();
  teamBarChart = new Chart(canvas.getContext('2d'), {
    type: 'bar',
    data: {
      labels: ids.map(id=>skillLabels[id]),
      datasets: [{ label:'Avg. gap (pts)', data: avgGaps, backgroundColor: avgGaps.map(v => v>20?'#B3413A':v>5?'#B7791F':'#0F6B5C'), borderRadius:6 }]
    },
    options:{
      responsive:true, maintainAspectRatio:false,
      scales:{ x:{ ticks:{ font:{ size:10.5, family:'Inter' }, color:'#525C74' }, grid:{ display:false } }, y:{ beginAtZero:true, grid:{ color:'#EEF1F6' }, ticks:{ font:{ family:'JetBrains Mono' } } } },
      plugins:{ legend:{ display:false } }
    }
  });
}

/* ---------------------------- RENDER: MODAL ---------------------------------- */

function renderModal(){
  const m = state.modal;
  if (m.type !== 'retest') return '';
  const [question, ...options] = RETEST[m.skillId][m.picked[m.idx]];
  const letters = ['A','B','C','D'];
  const last = m.idx === RETEST_SIZE - 1;
  const passed = m.correct === RETEST_SIZE;
  return `
  <div class="modal-overlay" id="modalOverlay">
    <div class="modal-box" role="dialog" aria-modal="true" aria-labelledby="retestTitle">
      <div class="eyebrow" id="retestTitle">Verifying: ${esc(skillDisplay(m.skillId))} · ${m.idx+1} of ${RETEST_SIZE}</div>
      <div class="q-text" style="font-size:18px;margin-top:10px;" tabindex="-1" data-autofocus>${esc(question)}</div>
      <div class="options">
        ${m.order.map((i, pos) => {
          let cls = '';
          if (m.revealed){ if (i===0) cls='correct'; else if (i===m.selected) cls='wrong'; }
          else if (i===m.selected) cls='selected';
          return `<button type="button" class="option ${cls}" data-modalopt="${i}" aria-pressed="${i===m.selected}" ${m.revealed?'disabled':''}><span class="k">${letters[pos]}</span><span>${esc(options[i])}</span></button>`;
        }).join('')}
      </div>
      ${m.revealed ? `
        <div class="feedback-line" role="status">${m.selected===0 ? '✓ Correct.' : '✕ Not quite.'} ${last ? (passed ? 'Re-test passed, your score has gone up.' : 'Re-test not passed, your score is unchanged.') : ''}</div>
        <button class="btn btn-primary" style="margin-top:16px;" id="${last?'closeRetestBtn':'nextRetestBtn'}" data-autofocus>${last?'Back to Dashboard →':'Next Question →'}</button>
      ` : `
        <p class="fmt-note">Answer both correctly to raise your score. These questions won't be asked again.</p>
        <div style="display:flex;gap:10px;margin-top:12px;">
          <button class="btn btn-ghost" id="cancelModalBtn">Cancel</button>
          <button class="btn btn-primary" id="submitRetestBtn" ${m.selected===null?'disabled':''}>Submit</button>
        </div>
      `}
    </div>
  </div>`;
}

/* ---------------------------- EVENT WIRING ------------------------------------ */

function attachHandlers(){
  document.querySelectorAll('[data-nav]').forEach(el => {
    el.addEventListener('click', () => {
      const v = el.getAttribute('data-nav');
      if (v === 'dashboard' && !state.currentLearner) return;
      state.view = v;
      render();
    });
  });

  document.querySelectorAll('[data-entry]').forEach(el => {
    el.addEventListener('click', () => { state.entrySelect = el.getAttribute('data-entry'); render(); });
  });

  document.querySelectorAll('[data-role]').forEach(el => {
    el.addEventListener('click', () => { state.roleInput = el.getAttribute('data-role'); render(); });
  });

  document.querySelectorAll('[data-course]').forEach(el => el.addEventListener('click', () => startCourse(el.getAttribute('data-course'))));
  document.querySelectorAll('[data-practice]').forEach(el => el.addEventListener('click', () => openPractice(el.getAttribute('data-practice'))));
  document.getElementById('answerBox')?.addEventListener('input', e => { state.practice.draft = e.target.value; saveSession(); });
  document.getElementById('feedbackBtn')?.addEventListener('click', requestFeedback);
  document.getElementById('hoursSelect')?.addEventListener('change', e => {
    state.learners[state.currentLearner].hours = Number(e.target.value);
    saveLearners();
    render();
  });
  document.getElementById('signOutBtn')?.addEventListener('click', () => {
    Object.assign(state, { currentLearner:null, assessment:null, practice:null, modal:null, nameInput:'', roleInput:null, entrySelect:null, view:'landing' });
    render();
  });

  const nameEl = document.getElementById('nameInput');
  if (nameEl){
    nameEl.addEventListener('input', (e) => {
      state.nameInput = e.target.value;
      // Update the button in place: re-rendering here would swallow the next click.
      document.getElementById('beginBtn').disabled = !state.nameInput.trim() || !state.roleInput;
    });
  }
  const beginBtn = document.getElementById('beginBtn');
  if (beginBtn) beginBtn.addEventListener('click', () => { state.nameInput = document.getElementById('nameInput').value; startAssessment(); });

  document.querySelectorAll('[data-opt]').forEach(el => {
    el.addEventListener('click', () => selectOption(parseInt(el.getAttribute('data-opt'))));
  });
  const submitAnswerBtn = document.getElementById('submitAnswerBtn');
  if (submitAnswerBtn) submitAnswerBtn.addEventListener('click', submitAnswer);
  const nextStepBtn = document.getElementById('nextStepBtn');
  if (nextStepBtn) nextStepBtn.addEventListener('click', nextStep);

  const retakeBtn = document.getElementById('retakeBtn');
  if (retakeBtn) retakeBtn.addEventListener('click', () => retakeAssessment(state.currentLearner));

  document.querySelectorAll('[data-retest]').forEach(el => {
    el.addEventListener('click', () => openRetest(el.getAttribute('data-retest'), el.getAttribute('data-title')));
  });

  document.querySelectorAll('[data-modalopt]').forEach(el => {
    el.addEventListener('click', () => selectModalOption(parseInt(el.getAttribute('data-modalopt'))));
  });
  const submitRetestBtn = document.getElementById('submitRetestBtn');
  if (submitRetestBtn) submitRetestBtn.addEventListener('click', submitRetest);
  const nextRetestBtn = document.getElementById('nextRetestBtn');
  if (nextRetestBtn) nextRetestBtn.addEventListener('click', nextRetestQuestion);
  const closeRetestBtn = document.getElementById('closeRetestBtn');
  if (closeRetestBtn) closeRetestBtn.addEventListener('click', closeModal);
  const cancelModalBtn = document.getElementById('cancelModalBtn');
  if (cancelModalBtn) cancelModalBtn.addEventListener('click', closeModal);

  const seedBtn = document.getElementById('seedBtn');
  if (seedBtn) seedBtn.addEventListener('click', seedDemoData);
  const resetBtn = document.getElementById('resetBtn');
  if (resetBtn) resetBtn.addEventListener('click', resetAllData);
}

document.addEventListener('keydown', e => { if (e.key === 'Escape' && state.modal) closeModal(); });

init();
