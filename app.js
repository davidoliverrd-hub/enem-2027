/* =========================================================
   ENEM 2027 — Plataforma Pessoal de Estudos (Lógica Completa)
   Persistência LocalStorage, Timers baseados em Timestamp,
   Gráficos Canvas Nativos, Catálogo Interativo e PWA.
   ========================================================= */

(function () {
  'use strict';

  const STORAGE_KEY = 'enem2027_platform_state_v1';

  const DEFAULT_SETTINGS = {
    studentName: 'Estudante',
    hoursWeekday: 4.5,
    hoursSaturday: 6.0,
    hoursSunday: 5.0,
    defaultExamMin: 330,
    defaultExamStart: '13:30',
    theme: 'light',
    soundAlerts: true
  };

  const LEVELS = [
    { level: 1, minXp: 0, title: 'Iniciante Focado' },
    { level: 2, minXp: 250, title: 'Constância em Construção' },
    { level: 3, minXp: 600, title: 'Estrategista de Base' },
    { level: 4, minXp: 1100, title: 'Explorador das Áreas' },
    { level: 5, minXp: 1800, title: 'Ritmo Consistente' },
    { level: 6, minXp: 2700, title: 'Analista de Provas' },
    { level: 7, minXp: 3800, title: 'Domínio Interdisciplinar' },
    { level: 8, minXp: 5200, title: 'Alta Performance' },
    { level: 9, minXp: 7000, title: 'Reta Final Consolidada' },
    { level: 10, minXp: 9500, title: 'Pronto para o ENEM 2027' }
  ];

  const ACHIEVEMENTS_DEF = [
    { id: 'ach_first_topic', title: 'Primeiro Conteúdo Concluído', desc: 'Conclua seu primeiro tópico oficial do catálogo.', xp: 80, check: (s) => countCompletedTopics(s) >= 1 },
    { id: 'ach_ten_topics', title: 'Dez Conteúdos Concluídos', desc: 'Conclua 10 conteúdos do catálogo ENEM 2027.', xp: 200, check: (s) => countCompletedTopics(s) >= 10 },
    { id: 'ach_fifty_topics', title: 'Cinquenta Conteúdos Concluídos', desc: 'Conclua 50 conteúdos da sua matriz de estudos.', xp: 500, check: (s) => countCompletedTopics(s) >= 50 },
    { id: 'ach_all_areas', title: 'Todas as Áreas Estudadas', desc: 'Registre estudo ou progresso nas 5 áreas do ENEM.', xp: 150, check: (s) => countStudiedAreas(s) >= 5 },
    { id: 'ach_100_questions', title: 'Primeiras 100 Questões Resolvidas', desc: 'Alcance a marca de 100 questões registradas.', xp: 150, check: (s) => totalQuestions(s) >= 100 },
    { id: 'ach_500_questions', title: '500 Questões Resolvidas', desc: 'Resolva e registre 500 questões de treino.', xp: 400, check: (s) => totalQuestions(s) >= 500 },
    { id: 'ach_first_essay', title: 'Primeira Redação Registrada', desc: 'Registre sua primeira redação avaliada por competências.', xp: 120, check: (s) => s.essays.length >= 1 },
    { id: 'ach_essay_900', title: 'Redação 900+', desc: 'Alcance 900 pontos ou mais em uma redação.', xp: 300, check: (s) => s.essays.some((e) => Number(e.total) >= 900) },
    { id: 'ach_first_exam', title: 'Primeiro Simulado Realizado', desc: 'Registre seu primeiro simulado na plataforma.', xp: 150, check: (s) => s.exams.length >= 1 },
    { id: 'ach_four_exams', title: 'Quatro Simulados Realizados', desc: 'Complete e registre 4 simulados.', xp: 350, check: (s) => s.exams.length >= 4 },
    { id: 'ach_first_week', title: 'Primeira Semana Concluída', desc: 'Conclua pelo menos 5 tarefas planejadas em uma semana.', xp: 150, check: (s) => hasCompletedWeek(s) },
    { id: 'ach_ten_reviews', title: 'Revisão Estratégica', desc: 'Conclua 10 revisões agendadas.', xp: 200, check: (s) => s.reviews.filter((r) => r.done).length >= 10 },
    { id: 'ach_25_hours', title: '25 Horas de Foco', desc: 'Acumule 25 horas de estudo registradas.', xp: 250, check: (s) => totalMinutes(s) >= 1500 },
    { id: 'ach_monthly_goal', title: 'Meta Mensal Alcançada', desc: 'Acumule pelo menos 60 horas de estudo em um mês.', xp: 400, check: (s) => hasMonthlyGoal(s) }
  ];

  // State initialization
  function createDefaultState() {
    return {
      version: 1,
      settings: { ...DEFAULT_SETTINGS },
      topics: {}, // topicId -> { status, difficulty, startDate, endDate, sessions, subtopicsDone:[], videoUrl, materials:[], exerciseLists:[], questionsTotal, questionsCorrect, notes, updatedAt }
      lastStudiedTopicId: null,
      planner: {}, // weekKey -> [ { id, dayIndex (0..6), title, topicId, disciplina, durationMin, priority, done } ]
      selectedWeekOffset: 0,
      sessions: [], // { id, date (YYYY-MM-DD), minutes, disciplina, areaKey, topicId, topicName, questions, correct }
      exams: [], // { id, date, type, totalQ, ling, hum, nat, mat, totalCorrect, timeUsed, obs }
      scheduledExams: {}, // YYYY-MM-DD -> { title, type }
      essays: [], // { id, title, date, status, c1, c2, c3, c4, c5, total, difficulties, notes }
      customPrompts: [], // { id, eixo, titulo, contexto }
      drawnPromptIds: [],
      reviews: [], // { id, topicId, topicName, disciplina, dueDate, done, doneDate, difficultyNote }
      xp: 0,
      unlockedAchievements: {}, // achId -> dateISO
      xpHistory: [], // { id, date, reason, points }
      activeStudyTimer: {
        running: false,
        startTime: null,
        accumulatedMs: 0,
        disciplina: 'Matemática',
        topicId: ''
      },
      examClock: {
        running: false,
        startTime: null,
        accumulatedMs: 0,
        durationMin: 330,
        startTimeStr: '13:30',
        triggeredMilestones: []
      }
    };
  }

  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      const base = createDefaultState();
      return {
        ...base,
        ...parsed,
        settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) },
        activeStudyTimer: { ...base.activeStudyTimer, ...(parsed.activeStudyTimer || {}) },
        examClock: { ...base.examClock, ...(parsed.examClock || {}) }
      };
    } catch (e) {
      console.error('Erro ao carregar dados locais:', e);
      return createDefaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      showToast('Aviso: limite de armazenamento local atingido. Exporte um backup.');
    }
  }

  // Helpers
  function todayISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function formatDateBR(iso) {
    if (!iso) return '—';
    const parts = iso.split('-');
    if (parts.length !== 3) return iso;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }

  function formatHoursMinutes(mins) {
    const m = Math.max(0, Math.round(mins || 0));
    const h = Math.floor(m / 60);
    const rem = m % 60;
    return `${h}h ${String(rem).padStart(2, '0')}m`;
  }

  function formatHMS(ms) {
    const totalSec = Math.max(0, Math.floor(ms / 1000));
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function escapeHTML(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function uid(prefix = 'id') {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function getTopicRecord(topicId) {
    if (!state.topics[topicId]) {
      state.topics[topicId] = {
        status: 'nao_iniciado',
        difficulty: 'media',
        startDate: '',
        endDate: '',
        sessions: 0,
        subtopicsDone: [],
        videoUrl: '',
        materials: [],
        exerciseLists: [],
        questionsTotal: 0,
        questionsCorrect: 0,
        notes: '',
        updatedAt: ''
      };
    }
    return state.topics[topicId];
  }

  function getCatalogTopic(topicId) {
    return ENEM_CATALOG.find((t) => t.id === topicId);
  }

  function countCompletedTopics(s = state) {
    return ENEM_CATALOG.filter((t) => s.topics[t.id]?.status === 'concluido').length;
  }

  function countCompletedSubtopics(s = state) {
    let total = 0;
    for (const t of ENEM_CATALOG) {
      total += (s.topics[t.id]?.subtopicsDone || []).length;
    }
    return total;
  }

  function countStudiedAreas(s = state) {
    const areas = new Set();
    ENEM_CATALOG.forEach((t) => {
      const rec = s.topics[t.id];
      if (rec && (rec.status !== 'nao_iniciado' || (rec.subtopicsDone && rec.subtopicsDone.length > 0) || rec.questionsTotal > 0)) {
        areas.add(t.areaKey);
      }
    });
    s.sessions.forEach((ses) => {
      if (ses.areaKey) areas.add(ses.areaKey);
    });
    return areas.size;
  }

  function totalQuestions(s = state) {
    let q = 0;
    ENEM_CATALOG.forEach((t) => {
      q += Number(s.topics[t.id]?.questionsTotal || 0);
    });
    return q;
  }

  function totalCorrectQuestions(s = state) {
    let c = 0;
    ENEM_CATALOG.forEach((t) => {
      c += Number(s.topics[t.id]?.questionsCorrect || 0);
    });
    return c;
  }

  function totalMinutes(s = state) {
    return s.sessions.reduce((acc, item) => acc + Number(item.minutes || 0), 0);
  }

  function hasCompletedWeek(s = state) {
    return Object.values(s.planner).some((tasks) => Array.isArray(tasks) && tasks.filter((t) => t.done).length >= 5);
  }

  function hasMonthlyGoal(s = state) {
    const byMonth = {};
    s.sessions.forEach((ses) => {
      const ym = (ses.date || '').slice(0, 7);
      if (ym) byMonth[ym] = (byMonth[ym] || 0) + Number(ses.minutes || 0);
    });
    return Object.values(byMonth).some((mins) => mins >= 3600);
  }

  // XP & Achievements
  function awardXP(points, reason) {
    if (!points || points <= 0) return;
    state.xp += points;
    state.xpHistory.unshift({
      id: uid('xp'),
      date: todayISO(),
      reason,
      points
    });
    if (state.xpHistory.length > 60) state.xpHistory.pop();
    checkAchievements();
    updateSidebarXP();
  }

  function checkAchievements() {
    let newlyUnlocked = [];
    ACHIEVEMENTS_DEF.forEach((ach) => {
      if (!state.unlockedAchievements[ach.id] && ach.check(state)) {
        state.unlockedAchievements[ach.id] = todayISO();
        state.xp += ach.xp;
        state.xpHistory.unshift({
          id: uid('xp'),
          date: todayISO(),
          reason: `Conquista desbloqueada: ${ach.title}`,
          points: ach.xp
        });
        newlyUnlocked.push(ach.title);
      }
    });
    if (newlyUnlocked.length > 0) {
      showToast(`Conquista desbloqueada: ${newlyUnlocked[0]}!`);
    }
  }

  function getCurrentLevelInfo() {
    let current = LEVELS[0];
    let next = LEVELS[1] || null;
    for (let i = 0; i < LEVELS.length; i++) {
      if (state.xp >= LEVELS[i].minXp) {
        current = LEVELS[i];
        next = LEVELS[i + 1] || null;
      }
    }
    return { current, next };
  }

  function updateSidebarXP() {
    const { current, next } = getCurrentLevelInfo();
    document.getElementById('sideLevelLabel').textContent = `Nível ${current.level}`;
    document.getElementById('sideXpLabel').textContent = `${state.xp} XP`;
    const pct = next
      ? Math.min(100, Math.round(((state.xp - current.minXp) / (next.minXp - current.minXp)) * 100))
      : 100;
    document.getElementById('sideXpBar').style.width = `${pct}%`;

    const doneCount = countCompletedTopics();
    document.getElementById('navCatalogBadge').textContent = `${doneCount}/${ENEM_CATALOG.length}`;

    const pendingRev = state.reviews.filter((r) => !r.done).length;
    const revBadge = document.getElementById('navReviewsBadge');
    if (pendingRev > 0) {
      revBadge.style.display = 'inline-block';
      revBadge.textContent = pendingRev;
    } else {
      revBadge.style.display = 'none';
    }
  }

  // Toast Notification
  function showToast(msg) {
    const container = document.getElementById('toastContainer');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      setTimeout(() => el.remove(), 220);
    }, 3200);
  }

  // Theme application
  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.settings.theme || 'light');
  }

  // Navigation
  const VIEW_TITLES = {
    inicio: 'Início',
    conteudos: 'Conteúdos ENEM 2027',
    planejamento: 'Planejamento Semanal',
    produtividade: 'Produtividade e Desempenho',
    simulados: 'Central de Simulados',
    redacao: 'Central de Redação',
    revisoes: 'Central de Revisões',
    conquistas: 'Conquistas e Níveis',
    relatorios: 'Relatórios Mensais',
    configuracoes: 'Configurações'
  };

  function navigateTo(viewName) {
    if (!VIEW_TITLES[viewName]) return;
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === viewName);
    });
    document.querySelectorAll('.view').forEach((sec) => {
      sec.classList.toggle('active', sec.id === `view-${viewName}`);
    });
    document.getElementById('topbarTitle').textContent = VIEW_TITLES[viewName];
    closeMobileSidebar();

    // Render target view
    if (viewName === 'inicio') renderDashboard();
    if (viewName === 'conteudos') renderCatalogView();
    if (viewName === 'planejamento') renderPlannerView();
    if (viewName === 'produtividade') renderProductivityView();
    if (viewName === 'simulados') renderExamsView();
    if (viewName === 'redacao') renderEssayView();
    if (viewName === 'revisoes') renderReviewsView();
    if (viewName === 'conquistas') renderAchievementsView();
    if (viewName === 'relatorios') renderReportsView();
    if (viewName === 'configuracoes') renderSettingsView();
  }

  function closeMobileSidebar() {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebarBackdrop').classList.remove('open');
  }

  // Week calculation helpers (Monday-based weeks)
  function getWeekInfo(offset = 0) {
    const now = new Date();
    const day = now.getDay(); // 0 Sun .. 6 Sat
    const diffToMon = (day === 0 ? -6 : 1 - day) + offset * 7;
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diffToMon);
    const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6);
    const key = `${monday.getFullYear()}-W${String(getISOWeekNumber(monday)).padStart(2, '0')}`;
    const fmt = (d) => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
    return {
      key,
      monday,
      sunday,
      label: `${fmt(monday)} a ${fmt(sunday)}`,
      weekNum: getISOWeekNumber(monday)
    };
  }

  function getISOWeekNumber(d) {
    const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    const dayNum = date.getUTCDay() || 7;
    date.setUTCDate(date.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
    return Math.ceil((((date - yearStart) / 86400000) + 1) / 7);
  }

  // =========================================================
  // 1. DASHBOARD (INÍCIO)
  // =========================================================
  function renderDashboard() {
    const now = new Date();
    const dateStr = now.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const weekInfo = getWeekInfo(0);

    document.getElementById('dashDateWeek').textContent = `${dateStr} • Semana ${weekInfo.weekNum}`;
    document.getElementById('dashGreeting').textContent = `Olá, ${state.settings.studentName || 'Estudante'}`;

    const totalTopics = ENEM_CATALOG.length;
    const doneTopics = countCompletedTopics();
    const doneSubs = countCompletedSubtopics();
    const pct = Math.round((doneTopics / totalTopics) * 100);

    document.getElementById('dashOverallPct').textContent = `${pct}%`;
    document.getElementById('dashOverallBar').style.width = `${pct}%`;
    document.getElementById('dashOverallSub').textContent = `${doneTopics} de ${totalTopics} conteúdos concluídos`;

    const qTotal = totalQuestions();
    const qCorrect = totalCorrectQuestions();
    const acc = qTotal > 0 ? Math.round((qCorrect / qTotal) * 100) : 0;

    document.getElementById('kpiCompletedContents').textContent = `${doneTopics} / ${totalTopics}`;
    document.getElementById('kpiSubtopicsCount').textContent = `${doneSubs} subtópicos concluídos`;
    document.getElementById('kpiQuestionsTotal').textContent = qTotal;
    document.getElementById('kpiAccuracyRate').textContent = `${acc}% de aproveitamento`;
    document.getElementById('kpiHoursTotal').textContent = formatHoursMinutes(totalMinutes());
    document.getElementById('kpiSessionsCount').textContent = `${state.sessions.length} sessões registradas`;

    document.getElementById('kpiEssaysCount').textContent = state.essays.length;
    const gradedEssays = state.essays.filter((e) => e.status === 'Corrigida');
    const avgEssay = gradedEssays.length > 0
      ? Math.round(gradedEssays.reduce((a, b) => a + Number(b.total || 0), 0) / gradedEssays.length)
      : null;
    document.getElementById('kpiEssayAvg').textContent = avgEssay !== null ? `Média corrigidas: ${avgEssay} pts` : 'Média: —';

    document.getElementById('kpiExamsCount').textContent = state.exams.length;
    if (state.exams.length > 0) {
      const last = state.exams[0];
      const lastPct = last.totalQ > 0 ? Math.round((last.totalCorrect / last.totalQ) * 100) : 0;
      document.getElementById('kpiExamLast').textContent = `Último: ${last.totalCorrect}/${last.totalQ} (${lastPct}%)`;
    } else {
      document.getElementById('kpiExamLast').textContent = 'Nenhum simulado registrado';
    }

    // Continue de onde parou
    const continueEl = document.getElementById('continueBody');
    const lastTopic = state.lastStudiedTopicId ? getCatalogTopic(state.lastStudiedTopicId) : null;
    if (lastTopic) {
      const rec = getTopicRecord(lastTopic.id);
      const subDone = rec.subtopicsDone.length;
      const subTotal = lastTopic.subtopicos.length;
      continueEl.innerHTML = `
        <div class="modal-badges">
          <span class="badge badge-primary">${escapeHTML(lastTopic.disciplina)}</span>
          ${priorityBadgeHTML(lastTopic.prioridade)}
          ${statusBadgeHTML(rec.status)}
        </div>
        <h4 style="font-size:1.05rem; margin: 0.35rem 0;">${escapeHTML(lastTopic.nome)}</h4>
        <p class="caption-text">${subDone} de ${subTotal} subtópicos concluídos • ${rec.sessions} sessão(ões) registrada(s)</p>
        <div class="progress-bar mt-05">
          <div class="progress-fill" style="width:${Math.round((subDone / subTotal) * 100)}%"></div>
        </div>
        <button class="btn btn-primary btn-sm mt-05" onclick="window.openTopicDetail('${lastTopic.id}')">Retomar conteúdo</button>
      `;
    } else {
      continueEl.innerHTML = `
        <div class="empty-state">
          <p>Você ainda não iniciou nenhum conteúdo do catálogo.</p>
          <button class="btn btn-primary btn-sm mt-05" data-goto="conteudos">Explorar conteúdos prioritários</button>
        </div>
      `;
    }

    // Minha semana
    const myWeekEl = document.getElementById('myWeekBody');
    const currentTasks = state.planner[weekInfo.key] || [];
    if (currentTasks.length === 0) {
      myWeekEl.innerHTML = `
        <div class="empty-state">
          <p>Nenhuma atividade planejada para esta semana (${weekInfo.label}).</p>
          <button class="btn btn-outline btn-sm mt-05" data-goto="planejamento">Montar minha semana</button>
        </div>
      `;
    } else {
      const doneW = currentTasks.filter((t) => t.done).length;
      const pctW = Math.round((doneW / currentTasks.length) * 100);
      const previewTasks = currentTasks.slice(0, 4);
      myWeekEl.innerHTML = `
        <div class="flex-between">
          <span class="caption-text">Semana ${weekInfo.label}</span>
          <strong>${doneW}/${currentTasks.length} (${pctW}%)</strong>
        </div>
        <div class="progress-bar">
          <div class="progress-fill success" style="width:${pctW}%"></div>
        </div>
        <div class="mt-05">
          ${previewTasks.map((t) => `
            <div class="list-row">
              <label class="checkbox-inline" style="font-size:0.86rem;">
                <input type="checkbox" ${t.done ? 'checked' : ''} onchange="window.togglePlanTask('${weekInfo.key}', '${t.id}')" />
                <span style="${t.done ? 'text-decoration:line-through;opacity:0.6' : ''}">${escapeHTML(t.title)}</span>
              </label>
              <span class="badge badge-neutral">${DAYS_SHORT[t.dayIndex]}</span>
            </div>
          `).join('')}
        </div>
      `;
    }

    // Conteúdos pendentes prioritários
    const pendingEl = document.getElementById('dashPendingList');
    const priorityPending = ENEM_CATALOG.filter((t) => {
      const st = state.topics[t.id]?.status || 'nao_iniciado';
      return st !== 'concluido' && t.prioridade === 'alta';
    }).slice(0, 5);

    pendingEl.innerHTML = priorityPending.map((t) => {
      const st = state.topics[t.id]?.status || 'nao_iniciado';
      return `
        <div class="list-row">
          <div>
            <strong style="font-size:0.88rem; cursor:pointer;" onclick="window.openTopicDetail('${t.id}')">${escapeHTML(t.nome)}</strong>
            <div class="caption-text">${escapeHTML(t.disciplina)} • ${t.subtopicos.length} subtópicos</div>
          </div>
          ${statusBadgeHTML(st)}
        </div>
      `;
    }).join('');

    // Revisões próximas e próximo simulado
    const revExamEl = document.getElementById('dashReviewsAndExam');
    const pendingRevs = state.reviews.filter((r) => !r.done).sort((a, b) => a.dueDate.localeCompare(b.dueDate)).slice(0, 3);
    const today = todayISO();
    const upcomingScheduled = Object.entries(state.scheduledExams)
      .filter(([d]) => d >= today)
      .sort(([a], [b]) => a.localeCompare(b))[0];

    let htmlRevEx = '';
    if (upcomingScheduled) {
      htmlRevEx += `
        <div class="info-callout" style="margin-bottom:0.75rem;">
          <strong>Próximo simulado programado:</strong> ${formatDateBR(upcomingScheduled[0])} — ${escapeHTML(upcomingScheduled[1].title)}
        </div>
      `;
    } else {
      htmlRevEx += `
        <div class="info-callout" style="margin-bottom:0.75rem;">
          <strong>Nenhum simulado programado.</strong> <a href="#" onclick="event.preventDefault();window.appNav('simulados')">Agendar no calendário</a>
        </div>
      `;
    }

    if (pendingRevs.length === 0) {
      htmlRevEx += `<p class="caption-text">Nenhuma revisão pendente agendada no momento.</p>`;
    } else {
      htmlRevEx += pendingRevs.map((r) => `
        <div class="list-row">
          <div>
            <strong style="font-size:0.87rem;">${escapeHTML(r.topicName)}</strong>
            <div class="caption-text">${escapeHTML(r.disciplina)} • Para ${formatDateBR(r.dueDate)}</div>
          </div>
          <button class="btn btn-outline btn-sm" onclick="window.completeReview('${r.id}')">Revisado</button>
        </div>
      `).join('');
    }
    revExamEl.innerHTML = htmlRevEx;
  }

  // =========================================================
  // 2. CATÁLOGO DE CONTEÚDOS
  // =========================================================
  function priorityBadgeHTML(p) {
    if (p === 'alta') return `<span class="badge badge-alta">Alta prioridade</span>`;
    if (p === 'media') return `<span class="badge badge-media">Média prioridade</span>`;
    return `<span class="badge badge-complementar">Complementar</span>`;
  }

  function statusBadgeHTML(st) {
    if (st === 'concluido') return `<span class="badge badge-success">Concluído</span>`;
    if (st === 'em_andamento') return `<span class="badge badge-primary">Em andamento</span>`;
    return `<span class="badge badge-neutral">Não iniciado</span>`;
  }

  function populateDisciplineFilters() {
    const discs = [...new Set(ENEM_CATALOG.map((t) => t.disciplina))];
    const filterSel = document.getElementById('filterDisciplina');
    filterSel.innerHTML = `<option value="all">Todas as disciplinas</option>` +
      discs.map((d) => `<option value="${escapeHTML(d)}">${escapeHTML(d)}</option>`).join('');

    ['timerDisciplina', 'manualDisciplina'].forEach((id) => {
      const sel = document.getElementById(id);
      if (sel) {
        sel.innerHTML = discs.map((d) => `<option value="${escapeHTML(d)}">${escapeHTML(d)}</option>`).join('');
      }
    });
    updateTopicSelectByDiscipline('timerDisciplina', 'timerConteudo');
    updateTopicSelectByDiscipline('manualDisciplina', 'manualConteudo');
  }

  function updateTopicSelectByDiscipline(discSelectId, topicSelectId) {
    const disc = document.getElementById(discSelectId)?.value;
    const topicSel = document.getElementById(topicSelectId);
    if (!topicSel) return;
    const topics = ENEM_CATALOG.filter((t) => t.disciplina === disc);
    topicSel.innerHTML = `<option value="">-- Geral da disciplina --</option>` +
      topics.map((t) => `<option value="${t.id}">${escapeHTML(t.nome)}</option>`).join('');
  }

  function renderAreaSummaryCards() {
    const areas = [
      { key: 'matematica', label: 'Matemática' },
      { key: 'natureza', label: 'Ciências da Natureza' },
      { key: 'humanas', label: 'Ciências Humanas' },
      { key: 'linguagens', label: 'Linguagens' },
      { key: 'redacao', label: 'Redação' }
    ];
    const container = document.getElementById('areaProgressCards');
    container.innerHTML = areas.map((a) => {
      const items = ENEM_CATALOG.filter((t) => t.areaKey === a.key);
      const done = items.filter((t) => state.topics[t.id]?.status === 'concluido').length;
      const pct = items.length ? Math.round((done / items.length) * 100) : 0;
      return `
        <div class="area-card" onclick="document.getElementById('filterArea').value='${a.key}';window.renderCatalogList();">
          <div class="flex-between">
            <strong style="font-size:0.86rem;">${a.label}</strong>
            <span class="caption-text">${done}/${items.length}</span>
          </div>
          <div class="progress-bar">
            <div class="progress-fill ${pct === 100 ? 'success' : ''}" style="width:${pct}%"></div>
          </div>
          <span class="caption-text">${pct}% concluído</span>
        </div>
      `;
    }).join('');
  }

  let expandedCatalogCards = new Set();

  function renderCatalogView() {
    renderAreaSummaryCards();
    renderCatalogList();
  }

  function renderCatalogList() {
    const search = (document.getElementById('catalogSearch').value || '').trim().toLowerCase();
    const area = document.getElementById('filterArea').value;
    const disc = document.getElementById('filterDisciplina').value;
    const prio = document.getElementById('filterPrioridade').value;
    const status = document.getElementById('filterStatus').value;
    const onlyVideo = document.getElementById('filterHasVideo').checked;

    const filtered = ENEM_CATALOG.filter((item) => {
      const rec = state.topics[item.id] || { status: 'nao_iniciado' };
      if (area !== 'all' && item.areaKey !== area) return false;
      if (disc !== 'all' && item.disciplina !== disc) return false;
      if (prio !== 'all' && item.prioridade !== prio) return false;
      if (status !== 'all' && rec.status !== status) return false;
      if (onlyVideo && !item.assistirAula) return false;
      if (search) {
        const matchMain = item.nome.toLowerCase().includes(search) || item.disciplina.toLowerCase().includes(search);
        const matchSub = item.subtopicos.some((s) => s.toLowerCase().includes(search));
        if (!matchMain && !matchSub) return false;
      }
      return true;
    });

    document.getElementById('catalogResultCount').textContent = `Exibindo ${filtered.length} de ${ENEM_CATALOG.length} conteúdos`;

    const listEl = document.getElementById('catalogList');
    if (filtered.length === 0) {
      listEl.innerHTML = `<div class="empty-state">Nenhum conteúdo encontrado com os filtros selecionados.</div>`;
      return;
    }

    listEl.innerHTML = filtered.map((item) => {
      const rec = getTopicRecord(item.id);
      const subDoneCount = rec.subtopicsDone.length;
      const subTotal = item.subtopicos.length;
      const isExpanded = expandedCatalogCards.has(item.id);
      const acc = rec.questionsTotal > 0 ? Math.round((rec.questionsCorrect / rec.questionsTotal) * 100) : null;

      return `
        <article class="topic-card ${rec.status === 'concluido' ? 'is-done' : rec.status === 'em_andamento' ? 'is-progress' : ''}">
          <div class="topic-top">
            <div style="flex:1; min-width: 240px;">
              <div class="topic-title-row">
                <span class="topic-name" onclick="window.openTopicDetail('${item.id}')">${escapeHTML(item.nome)}</span>
                <span class="badge badge-neutral">${escapeHTML(item.disciplina)}</span>
                ${priorityBadgeHTML(item.prioridade)}
                ${statusBadgeHTML(rec.status)}
                ${item.assistirAula ? `<span class="badge badge-video" title="Indicação presente no checklist Assaad">▶ Assistir aula</span>` : ''}
              </div>
              <div class="topic-meta-line">
                <span>Subtópicos: <strong>${subDoneCount}/${subTotal}</strong></span>
                <span>Sessões: <strong>${rec.sessions}</strong></span>
                <span>Questões: <strong>${rec.questionsTotal}</strong>${acc !== null ? ` (${acc}% acertos)` : ''}</span>
                ${rec.videoUrl ? `<a href="${escapeHTML(rec.videoUrl)}" target="_blank" rel="noopener noreferrer" style="color:var(--primary);font-weight:600;">Abrir link da aula ↗</a>` : ''}
              </div>
            </div>

            <div class="btn-group">
              <button class="btn btn-outline btn-sm" onclick="window.toggleSubtopicsDrawer('${item.id}')">
                ${isExpanded ? 'Ocultar tópicos' : `Tópicos (${subTotal})`}
              </button>
              <button class="btn btn-primary btn-sm" onclick="window.openTopicDetail('${item.id}')">Estudar / Detalhes</button>
            </div>
          </div>

          ${isExpanded ? `
            <div class="subtopics-drawer">
              ${item.subtopicos.map((sub, idx) => {
                const checked = rec.subtopicsDone.includes(idx);
                return `
                  <label class="subtopic-check ${checked ? 'checked' : ''}">
                    <input type="checkbox" ${checked ? 'checked' : ''} onchange="window.toggleSubtopic('${item.id}', ${idx})" />
                    <span>${escapeHTML(sub)}</span>
                  </label>
                `;
              }).join('')}
            </div>
          ` : ''}
        </article>
      `;
    }).join('');
  }

  window.toggleSubtopicsDrawer = function (topicId) {
    if (expandedCatalogCards.has(topicId)) expandedCatalogCards.delete(topicId);
    else expandedCatalogCards.add(topicId);
    renderCatalogList();
  };

  window.toggleSubtopic = function (topicId, subIdx) {
    const item = getCatalogTopic(topicId);
    const rec = getTopicRecord(topicId);
    const pos = rec.subtopicsDone.indexOf(subIdx);
    if (pos >= 0) {
      rec.subtopicsDone.splice(pos, 1);
    } else {
      rec.subtopicsDone.push(subIdx);
      if (!rec.startDate) rec.startDate = todayISO();
      if (rec.status === 'nao_iniciado') rec.status = 'em_andamento';
      awardXP(10, `Subtópico concluído em ${item.nome}`);
    }
    rec.updatedAt = todayISO();
    state.lastStudiedTopicId = topicId;
    saveState();
    renderAreaSummaryCards();
    renderCatalogList();
    if (document.getElementById('topicModalBackdrop').classList.contains('open')) {
      window.openTopicDetail(topicId);
    }
  };

  // Modal Completo do Conteúdo (8 blocos)
  window.openTopicDetail = function (topicId) {
    const item = getCatalogTopic(topicId);
    if (!item) return;
    const rec = getTopicRecord(topicId);
    state.lastStudiedTopicId = topicId;
    saveState();

    document.getElementById('topicModalBadges').innerHTML = `
      <span class="badge badge-neutral">${escapeHTML(item.area)}</span>
      <span class="badge badge-primary">${escapeHTML(item.disciplina)}</span>
      ${priorityBadgeHTML(item.prioridade)}
      ${statusBadgeHTML(rec.status)}
    `;
    document.getElementById('topicModalTitle').textContent = item.nome;

    const acc = rec.questionsTotal > 0 ? Math.round((rec.questionsCorrect / rec.questionsTotal) * 100) : 0;
    const wrong = Math.max(0, rec.questionsTotal - rec.questionsCorrect);

    document.getElementById('topicModalBody').innerHTML = `
      <!-- 8. Status, Dificuldade, Sessões e Conclusão -->
      <div class="detail-block">
        <div class="flex-between wrap-gap">
          <div>
            <h4>Acompanhamento e Conclusão</h4>
            <p class="caption-text">Início: ${formatDateBR(rec.startDate)} • Conclusão: ${formatDateBR(rec.endDate)} • Sessões realizadas: <strong>${rec.sessions}</strong></p>
          </div>
          <div class="btn-group">
            <button class="btn btn-outline btn-sm" onclick="window.adjustTopicSessions('${topicId}', 1)">+1 Sessão</button>
            <button class="btn btn-success btn-sm" onclick="window.markTopicCompleted('${topicId}')">
              ${rec.status === 'concluido' ? '✓ Concluído' : 'Marcar como concluído'}
            </button>
          </div>
        </div>
        <div class="form-grid-2 mt-05">
          <div class="form-group">
            <label>Status do conteúdo</label>
            <select onchange="window.updateTopicField('${topicId}', 'status', this.value)">
              <option value="nao_iniciado" ${rec.status === 'nao_iniciado' ? 'selected' : ''}>Não iniciado</option>
              <option value="em_andamento" ${rec.status === 'em_andamento' ? 'selected' : ''}>Em andamento</option>
              <option value="concluido" ${rec.status === 'concluido' ? 'selected' : ''}>Concluído</option>
            </select>
          </div>
          <div class="form-group">
            <label>Dificuldade pessoal</label>
            <select onchange="window.updateTopicField('${topicId}', 'difficulty', this.value)">
              <option value="facil" ${rec.difficulty === 'facil' ? 'selected' : ''}>Fácil</option>
              <option value="media" ${rec.difficulty === 'media' ? 'selected' : ''}>Média</option>
              <option value="dificil" ${rec.difficulty === 'dificil' ? 'selected' : ''}>Difícil</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Checklist de Subtópicos -->
      <div class="detail-block">
        <h4>Subtópicos do Checklist Oficial (${rec.subtopicsDone.length}/${item.subtopicos.length})</h4>
        <div class="subtopics-drawer" style="border-top:none; padding-top:0.25rem; margin-top:0.25rem;">
          ${item.subtopicos.map((sub, idx) => {
            const checked = rec.subtopicsDone.includes(idx);
            return `
              <label class="subtopic-check ${checked ? 'checked' : ''}">
                <input type="checkbox" ${checked ? 'checked' : ''} onchange="window.toggleSubtopic('${topicId}', ${idx})" />
                <span>${escapeHTML(sub)}</span>
              </label>
            `;
          }).join('')}
        </div>
      </div>

      <!-- 1. Aula Teórica -->
      <div class="detail-block">
        <h4>1. Aula Teórica</h4>
        <p class="caption-text">
          ${item.assistirAula
            ? 'Este conteúdo possui indicação "Assistir aula" no Checklist Plataforma Assaad (o PDF não traz URL embutida; cole o link da aula escolhida abaixo).'
            : 'Você pode anexar o link da videoaula que utilizar para estudar este conteúdo.'}
        </p>
        <div class="form-grid-2 mt-05" style="grid-template-columns: 1fr auto;">
          <input type="url" id="topicVideoInput" value="${escapeHTML(rec.videoUrl)}" placeholder="https://www.youtube.com/watch?v=..." />
          <button class="btn btn-primary btn-sm" onclick="window.saveTopicVideo('${topicId}')">Salvar link</button>
        </div>
        ${rec.videoUrl ? `<div class="mt-05"><a href="${escapeHTML(rec.videoUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">Assistir aula vinculada ↗</a></div>` : ''}
      </div>

      <!-- 2 e 3. Material de Apoio & Lista de Exercícios -->
      <div class="grid-2-col">
        <div class="detail-block">
          <h4>2. Material de Apoio</h4>
          <div class="form-grid-2" style="grid-template-columns: 1fr auto;">
            <input type="text" id="newMaterialInput" placeholder="Ex: Apostila Poliedro cap. 3 / Resumo PDF" />
            <button class="btn btn-outline btn-sm" onclick="window.addTopicListItem('${topicId}', 'materials', 'newMaterialInput')">Adicionar</button>
          </div>
          <div class="mt-05">
            ${(rec.materials || []).length === 0 ? '<span class="caption-text">Nenhum material registrado.</span>' :
              rec.materials.map((m, i) => `
                <div class="list-row" style="padding:0.35rem 0;">
                  <span style="font-size:0.84rem;">${escapeHTML(m)}</span>
                  <button class="icon-btn" onclick="window.removeTopicListItem('${topicId}', 'materials', ${i})">✕</button>
                </div>
              `).join('')}
          </div>
        </div>

        <div class="detail-block">
          <h4>3. Lista de Exercícios</h4>
          <div class="form-grid-2" style="grid-template-columns: 1fr auto;">
            <input type="text" id="newExListInput" placeholder="Ex: Lista 02 - Questões ENEM PPL" />
            <button class="btn btn-outline btn-sm" onclick="window.addTopicListItem('${topicId}', 'exerciseLists', 'newExListInput')">Adicionar</button>
          </div>
          <div class="mt-05">
            ${(rec.exerciseLists || []).length === 0 ? '<span class="caption-text">Nenhuma lista registrada.</span>' :
              rec.exerciseLists.map((m, i) => `
                <div class="list-row" style="padding:0.35rem 0;">
                  <span style="font-size:0.84rem;">${escapeHTML(m)}</span>
                  <button class="icon-btn" onclick="window.removeTopicListItem('${topicId}', 'exerciseLists', ${i})">✕</button>
                </div>
              `).join('')}
          </div>
        </div>
      </div>

      <!-- 4 e 5. Registro de Questões, Acertos e Erros -->
      <div class="detail-block">
        <h4>4 & 5. Questões Resolvidas, Acertos e Erros</h4>
        <div class="kpi-grid mt-05" style="grid-template-columns: repeat(4, 1fr);">
          <div style="background:var(--surface-subtle);padding:0.6rem;border-radius:8px;text-align:center;">
            <span class="caption-text">Total</span>
            <strong style="display:block;font-size:1.1rem;">${rec.questionsTotal}</strong>
          </div>
          <div style="background:var(--success-soft);padding:0.6rem;border-radius:8px;text-align:center;color:var(--success);">
            <span class="caption-text">Acertos</span>
            <strong style="display:block;font-size:1.1rem;">${rec.questionsCorrect}</strong>
          </div>
          <div style="background:var(--danger-soft);padding:0.6rem;border-radius:8px;text-align:center;color:var(--danger);">
            <span class="caption-text">Erros</span>
            <strong style="display:block;font-size:1.1rem;">${wrong}</strong>
          </div>
          <div style="background:var(--primary-soft);padding:0.6rem;border-radius:8px;text-align:center;color:var(--primary);">
            <span class="caption-text">Aproveitamento</span>
            <strong style="display:block;font-size:1.1rem;">${acc}%</strong>
          </div>
        </div>
        <div class="form-grid-3 mt-05" style="align-items:end;">
          <div class="form-group">
            <label>Novas questões feitas</label>
            <input type="number" id="modalAddQTotal" min="1" max="500" value="10" />
          </div>
          <div class="form-group">
            <label>Acertos nesse bloco</label>
            <input type="number" id="modalAddQCorrect" min="0" max="500" value="7" />
          </div>
          <button class="btn btn-primary" onclick="window.logTopicQuestions('${topicId}')">+ Registrar questões</button>
        </div>
      </div>

      <!-- 6. Campo de Anotações & 7. Revisão -->
      <div class="grid-2-col">
        <div class="detail-block">
          <h4>6. Anotações e Observações Pessoais</h4>
          <textarea id="topicNotesArea" rows="4" placeholder="Escreva fórmulas, erros recorrentes, pontos de atenção...">${escapeHTML(rec.notes)}</textarea>
          <button class="btn btn-outline btn-sm mt-05" onclick="window.saveTopicNotes('${topicId}')">Salvar anotações</button>
        </div>

        <div class="detail-block">
          <h4>7. Agendar Revisão</h4>
          <p class="caption-text">Programe uma retomada rápida deste conteúdo na Central de Revisões.</p>
          <div class="btn-group mt-05">
            <button class="btn btn-outline btn-sm" onclick="window.quickScheduleReview('${topicId}', 1)">Em 1 dia</button>
            <button class="btn btn-outline btn-sm" onclick="window.quickScheduleReview('${topicId}', 7)">Em 7 dias</button>
            <button class="btn btn-outline btn-sm" onclick="window.quickScheduleReview('${topicId}', 15)">Em 15 dias</button>
            <button class="btn btn-outline btn-sm" onclick="window.quickScheduleReview('${topicId}', 30)">Em 30 dias</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('topicModalBackdrop').classList.add('open');
  };

  window.updateTopicField = function (topicId, field, value) {
    const rec = getTopicRecord(topicId);
    rec[field] = value;
    if (field === 'status') {
      if (value === 'em_andamento' && !rec.startDate) rec.startDate = todayISO();
      if (value === 'concluido') {
        if (!rec.startDate) rec.startDate = todayISO();
        rec.endDate = todayISO();
      }
    }
    rec.updatedAt = todayISO();
    saveState();
    renderCatalogView();
    window.openTopicDetail(topicId);
  };

  window.adjustTopicSessions = function (topicId, delta) {
    const rec = getTopicRecord(topicId);
    rec.sessions = Math.max(0, (rec.sessions || 0) + delta);
    if (delta > 0) {
      if (!rec.startDate) rec.startDate = todayISO();
      if (rec.status === 'nao_iniciado') rec.status = 'em_andamento';
      awardXP(15, `Sessão de estudo registrada`);
    }
    rec.updatedAt = todayISO();
    saveState();
    renderCatalogView();
    window.openTopicDetail(topicId);
  };

  window.markTopicCompleted = function (topicId) {
    const item = getCatalogTopic(topicId);
    const rec = getTopicRecord(topicId);
    if (rec.status !== 'concluido') {
      rec.status = 'concluido';
      if (!rec.startDate) rec.startDate = todayISO();
      rec.endDate = todayISO();
      rec.subtopicsDone = item.subtopicos.map((_, idx) => idx);
      awardXP(50, `Conteúdo concluído: ${item.nome}`);
      showToast(`Conteúdo "${item.nome}" marcado como concluído!`);
    } else {
      rec.status = 'em_andamento';
      rec.endDate = '';
    }
    rec.updatedAt = todayISO();
    saveState();
    renderCatalogView();
    window.openTopicDetail(topicId);
  };

  window.saveTopicVideo = function (topicId) {
    const url = document.getElementById('topicVideoInput').value.trim();
    const rec = getTopicRecord(topicId);
    rec.videoUrl = url;
    saveState();
    showToast('Link da aula atualizado.');
    renderCatalogList();
    window.openTopicDetail(topicId);
  };

  window.addTopicListItem = function (topicId, listKey, inputId) {
    const val = document.getElementById(inputId).value.trim();
    if (!val) return;
    const rec = getTopicRecord(topicId);
    if (!Array.isArray(rec[listKey])) rec[listKey] = [];
    rec[listKey].push(val);
    saveState();
    window.openTopicDetail(topicId);
  };

  window.removeTopicListItem = function (topicId, listKey, index) {
    const rec = getTopicRecord(topicId);
    rec[listKey].splice(index, 1);
    saveState();
    window.openTopicDetail(topicId);
  };

  window.logTopicQuestions = function (topicId) {
    const total = parseInt(document.getElementById('modalAddQTotal').value, 10) || 0;
    const correct = parseInt(document.getElementById('modalAddQCorrect').value, 10) || 0;
    if (total <= 0 || correct < 0 || correct > total) {
      showToast('Verifique os valores: acertos devem ser entre 0 e o total de questões.');
      return;
    }
    const item = getCatalogTopic(topicId);
    const rec = getTopicRecord(topicId);
    rec.questionsTotal += total;
    rec.questionsCorrect += correct;
    if (!rec.startDate) rec.startDate = todayISO();
    if (rec.status === 'nao_iniciado') rec.status = 'em_andamento';
    rec.updatedAt = todayISO();

    // Also record in sessions log for monthly & evolution tracking
    state.sessions.unshift({
      id: uid('ses'),
      date: todayISO(),
      minutes: 0,
      disciplina: item.disciplina,
      areaKey: item.areaKey,
      topicId: item.id,
      topicName: item.nome,
      questions: total,
      correct
    });

    awardXP(Math.max(10, total * 2), `${total} questões registradas em ${item.nome}`);
    saveState();
    showToast(`${total} questões registradas (${correct} acertos).`);
    renderCatalogList();
    window.openTopicDetail(topicId);
  };

  window.saveTopicNotes = function (topicId) {
    const rec = getTopicRecord(topicId);
    rec.notes = document.getElementById('topicNotesArea').value;
    saveState();
    showToast('Anotações salvas.');
  };

  window.quickScheduleReview = function (topicId, daysAhead) {
    const item = getCatalogTopic(topicId);
    const target = new Date();
    target.setDate(target.getDate() + daysAhead);
    const dueDate = `${target.getFullYear()}-${String(target.getMonth() + 1).padStart(2, '0')}-${String(target.getDate()).padStart(2, '0')}`;
    state.reviews.push({
      id: uid('rev'),
      topicId: item.id,
      topicName: item.nome,
      disciplina: item.disciplina,
      dueDate,
      done: false,
      doneDate: '',
      difficultyNote: ''
    });
    saveState();
    updateSidebarXP();
    showToast(`Revisão agendada para ${formatDateBR(dueDate)}.`);
  };

  // =========================================================
  // 3. PLANEJAMENTO SEMANAL FLEXÍVEL
  // =========================================================
  const DAYS_FULL = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];
  const DAYS_SHORT = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

  function renderPlannerView() {
    const weekInfo = getWeekInfo(state.selectedWeekOffset);
    document.getElementById('plannerWeekLabel').textContent = `Semana ${weekInfo.weekNum} (${weekInfo.label})`;

    if (!state.planner[weekInfo.key]) state.planner[weekInfo.key] = [];
    const tasks = state.planner[weekInfo.key];

    const doneCount = tasks.filter((t) => t.done).length;
    const pct = tasks.length > 0 ? Math.round((doneCount / tasks.length) * 100) : 0;
    const plannedMins = tasks.reduce((a, b) => a + Number(b.durationMin || 0), 0);
    const weeklyTargetHours = (state.settings.hoursWeekday * 5) + state.settings.hoursSaturday + state.settings.hoursSunday;

    document.getElementById('plannerWeekProgressText').textContent = `${doneCount}/${tasks.length} atividades (${pct}%)`;
    document.getElementById('plannerHoursSummary').textContent = `${formatHoursMinutes(plannedMins)} / ${weeklyTargetHours}h meta`;

    const grid = document.getElementById('plannerDaysGrid');
    grid.innerHTML = DAYS_FULL.map((dayName, dayIdx) => {
      const dayTasks = tasks.filter((t) => Number(t.dayIndex) === dayIdx);
      const dayMins = dayTasks.reduce((a, b) => a + Number(b.durationMin || 0), 0);
      const targetH = dayIdx < 5 ? state.settings.hoursWeekday : dayIdx === 5 ? state.settings.hoursSaturday : state.settings.hoursSunday;

      return `
        <div class="day-column ${dayIdx === 6 ? 'is-sunday' : ''}">
          <div class="day-head">
            <div>
              <strong>${dayName}</strong>
              <span class="caption-text" style="display:block;">${dayIdx === 6 ? 'Simulados / Análise' : `Meta: ${targetH}h`} • Plan: ${formatHoursMinutes(dayMins)}</span>
            </div>
            <button class="icon-btn" title="Adicionar neste dia" onclick="window.openAddPlannerTaskModal(${dayIdx})">+</button>
          </div>
          ${dayTasks.length === 0
            ? `<p class="caption-text" style="padding:0.75rem 0;text-align:center;">Livre — clique em + para adicionar</p>`
            : dayTasks.map((t) => `
              <div class="plan-task-item ${t.done ? 'done' : ''}">
                <div class="plan-task-top">
                  <input type="checkbox" ${t.done ? 'checked' : ''} onchange="window.togglePlanTask('${weekInfo.key}', '${t.id}')" />
                  <span class="plan-task-title">${escapeHTML(t.title)}</span>
                </div>
                <div class="plan-task-actions">
                  <span>${escapeHTML(t.disciplina || 'Geral')} • ${t.durationMin}m</span>
                  <div class="btn-group" style="gap:2px;">
                    <select aria-label="Mover dia" style="padding:1px 4px;font-size:0.72rem;width:auto;" onchange="window.movePlanTaskDay('${weekInfo.key}', '${t.id}', this.value)">
                      ${DAYS_SHORT.map((ds, i) => `<option value="${i}" ${i === dayIdx ? 'selected' : ''}>${ds}</option>`).join('')}
                    </select>
                    <button class="icon-btn" style="padding:2px 4px;" title="Remover" onclick="window.removePlanTask('${weekInfo.key}', '${t.id}')">✕</button>
                  </div>
                </div>
              </div>
            `).join('')}
        </div>
      `;
    }).join('');

    // Sugestões inteligentes
    const suggestions = ENEM_CATALOG
      .map((item) => {
        const rec = state.topics[item.id] || { status: 'nao_iniciado', difficulty: 'media', questionsTotal: 0, questionsCorrect: 0 };
        if (rec.status === 'concluido') return null;
        let score = 0;
        if (item.prioridade === 'alta') score += 50;
        else if (item.prioridade === 'media') score += 25;
        if (rec.difficulty === 'dificil') score += 30;
        if (rec.status === 'em_andamento') score += 20;
        if (rec.questionsTotal > 0 && (rec.questionsCorrect / rec.questionsTotal) < 0.6) score += 25;
        return { item, rec, score };
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score)
      .slice(0, 12);

    document.getElementById('plannerSuggestionsList').innerHTML = suggestions.map(({ item, rec }) => `
      <div class="suggestion-card">
        <div class="flex-between">
          <span class="badge badge-neutral">${escapeHTML(item.disciplina)}</span>
          ${priorityBadgeHTML(item.prioridade)}
        </div>
        <strong style="display:block;font-size:0.86rem;margin:0.35rem 0;">${escapeHTML(item.nome)}</strong>
        <div class="flex-between">
          <span class="caption-text">${rec.status === 'em_andamento' ? 'Em andamento' : 'Pendente'}</span>
          <button class="btn btn-outline btn-sm" onclick="window.quickAddTopicToPlanner('${item.id}')">+ Na semana</button>
        </div>
      </div>
    `).join('');
  }

  window.togglePlanTask = function (weekKey, taskId) {
    const list = state.planner[weekKey] || [];
    const task = list.find((t) => t.id === taskId);
    if (!task) return;
    task.done = !task.done;
    if (task.done) {
      awardXP(20, `Tarefa semanal concluída: ${task.title}`);
    }
    saveState();
    renderPlannerView();
    if (document.getElementById('view-inicio').classList.contains('active')) renderDashboard();
  };

  window.movePlanTaskDay = function (weekKey, taskId, newDayIdx) {
    const list = state.planner[weekKey] || [];
    const task = list.find((t) => t.id === taskId);
    if (task) {
      task.dayIndex = parseInt(newDayIdx, 10);
      saveState();
      renderPlannerView();
    }
  };

  window.removePlanTask = function (weekKey, taskId) {
    state.planner[weekKey] = (state.planner[weekKey] || []).filter((t) => t.id !== taskId);
    saveState();
    renderPlannerView();
  };

  window.quickAddTopicToPlanner = function (topicId) {
    const item = getCatalogTopic(topicId);
    if (!item) return;
    const weekInfo = getWeekInfo(state.selectedWeekOffset);
    if (!state.planner[weekInfo.key]) state.planner[weekInfo.key] = [];
    // Pick day with fewest tasks (Mon-Sat)
    let bestDay = 0;
    let minCount = 999;
    for (let d = 0; d < 6; d++) {
      const c = state.planner[weekInfo.key].filter((t) => t.dayIndex === d).length;
      if (c < minCount) { minCount = c; bestDay = d; }
    }
    state.planner[weekInfo.key].push({
      id: uid('plan'),
      dayIndex: bestDay,
      title: item.nome,
      topicId: item.id,
      disciplina: item.disciplina,
      durationMin: 90,
      priority: item.prioridade,
      done: false
    });
    saveState();
    renderPlannerView();
    showToast(`"${item.nome}" adicionado em ${DAYS_FULL[bestDay]}.`);
  };

  window.openAddPlannerTaskModal = function (defaultDay = 0) {
    const modal = document.getElementById('genericModalBackdrop');
    document.getElementById('genericModalTitle').textContent = 'Adicionar Atividade na Semana';
    document.getElementById('genericModalBody').innerHTML = `
      <form id="addPlanTaskForm" class="stack-form">
        <div class="form-group">
          <label>Escolher conteúdo do catálogo (opcional)</label>
          <select id="planSelectCatalog">
            <option value="">-- Atividade personalizada --</option>
            ${ENEM_CATALOG.map((t) => `<option value="${t.id}">[${escapeHTML(t.disciplina)}] ${escapeHTML(t.nome)}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label>Título da atividade</label>
          <input type="text" id="planTaskTitleInput" required placeholder="Ex: Estudar Geometria Plana + 15 questões" />
        </div>
        <div class="form-grid-3">
          <div class="form-group">
            <label>Dia da semana</label>
            <select id="planTaskDayInput">
              ${DAYS_FULL.map((d, i) => `<option value="${i}" ${i === defaultDay ? 'selected' : ''}>${d}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Disciplina</label>
            <input type="text" id="planTaskDiscInput" value="Matemática" />
          </div>
          <div class="form-group">
            <label>Duração (min)</label>
            <input type="number" id="planTaskDurInput" min="15" max="480" value="90" />
          </div>
        </div>
        <button type="submit" class="btn btn-primary btn-block">Adicionar ao Planejamento</button>
      </form>
    `;
    modal.classList.add('open');

    document.getElementById('planSelectCatalog').addEventListener('change', (e) => {
      const t = getCatalogTopic(e.target.value);
      if (t) {
        document.getElementById('planTaskTitleInput').value = t.nome;
        document.getElementById('planTaskDiscInput').value = t.disciplina;
      }
    });

    document.getElementById('addPlanTaskForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const weekInfo = getWeekInfo(state.selectedWeekOffset);
      if (!state.planner[weekInfo.key]) state.planner[weekInfo.key] = [];
      const topicId = document.getElementById('planSelectCatalog').value;
      state.planner[weekInfo.key].push({
        id: uid('plan'),
        dayIndex: parseInt(document.getElementById('planTaskDayInput').value, 10),
        title: document.getElementById('planTaskTitleInput').value.trim(),
        topicId,
        disciplina: document.getElementById('planTaskDiscInput').value.trim() || 'Geral',
        durationMin: parseInt(document.getElementById('planTaskDurInput').value, 10) || 60,
        priority: 'alta',
        done: false
      });
      saveState();
      modal.classList.remove('open');
      renderPlannerView();
      showToast('Atividade adicionada à semana.');
    });
  };

  // =========================================================
  // 4. PRODUTIVIDADE & CRONÔMETRO DE SESSÃO (TIMESTAMP)
  // =========================================================
  function getStudyTimerElapsedMs() {
    const t = state.activeStudyTimer;
    if (!t.running || !t.startTime) return t.accumulatedMs || 0;
    return (t.accumulatedMs || 0) + (Date.now() - t.startTime);
  }

  function updateStudyStopwatchUI() {
    const elapsed = getStudyTimerElapsedMs();
    const formatted = formatHMS(elapsed);
    const disp = document.getElementById('studyStopwatchDisplay');
    if (disp) disp.textContent = formatted;

    const pill = document.getElementById('activeTimerPill');
    const pillTxt = document.getElementById('pillTimerText');
    if (state.activeStudyTimer.running || elapsed > 0) {
      pill.style.display = 'inline-flex';
      pillTxt.textContent = formatted;
    } else {
      pill.style.display = 'none';
    }

    const startBtn = document.getElementById('startStudyTimerBtn');
    const pauseBtn = document.getElementById('pauseStudyTimerBtn');
    const finBtn = document.getElementById('finishStudyTimerBtn');
    const rstBtn = document.getElementById('resetStudyTimerBtn');
    const badge = document.getElementById('studyTimerStateBadge');

    if (startBtn) {
      startBtn.disabled = state.activeStudyTimer.running;
      startBtn.textContent = !state.activeStudyTimer.running && elapsed > 0 ? 'Continuar' : 'Iniciar';
      pauseBtn.disabled = !state.activeStudyTimer.running;
      finBtn.disabled = elapsed < 1000;
      rstBtn.disabled = elapsed === 0 && !state.activeStudyTimer.running;
      badge.textContent = state.activeStudyTimer.running ? 'Em andamento' : elapsed > 0 ? 'Pausado' : 'Pronto';
    }
  }

  function renderProductivityView() {
    updateStudyStopwatchUI();
    renderRecentSessions();
    renderAllProductivityCharts();
  }

  function renderRecentSessions() {
    const el = document.getElementById('recentSessionsList');
    if (state.sessions.length === 0) {
      el.innerHTML = `<div class="empty-state">Nenhuma sessão registrada ainda. Inicie o cronômetro acima ou use o registro manual.</div>`;
      return;
    }
    el.innerHTML = state.sessions.slice(0, 12).map((s) => `
      <div class="list-row">
        <div>
          <strong>${escapeHTML(s.disciplina)}</strong> ${s.topicName ? `• ${escapeHTML(s.topicName)}` : ''}
          <div class="caption-text">${formatDateBR(s.date)} • ${formatHoursMinutes(s.minutes)} ${s.questions > 0 ? `• ${s.correct}/${s.questions} questões` : ''}</div>
        </div>
        <button class="icon-btn" title="Excluir registro" onclick="window.deleteSession('${s.id}')">✕</button>
      </div>
    `).join('');
  }

  window.deleteSession = function (id) {
    state.sessions = state.sessions.filter((s) => s.id !== id);
    saveState();
    renderProductivityView();
    showToast('Registro removido.');
  };

  // =========================================================
  // NATIVE HTML5 CANVAS CHART ENGINE (Crisp HiDPI, Real Data)
  // =========================================================
  function setupCanvas(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return null;
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const w = Math.max(260, rect.width);
    const h = Math.max(200, rect.height);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);
    return { ctx, w, h };
  }

  function drawEmptyChart(ctx, w, h, msg) {
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text-light').trim() || '#64748B';
    ctx.font = '13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(msg, w / 2, h / 2);
  }

  function drawBarChart(canvasId, labels, values, unit = '', color = '#2563EB') {
    const setup = setupCanvas(canvasId);
    if (!setup) return;
    const { ctx, w, h } = setup;
    if (!labels.length || values.every((v) => v === 0)) {
      drawEmptyChart(ctx, w, h, 'Sem dados registrados para exibir neste gráfico');
      return;
    }

    const padL = 42, padR = 16, padT = 20, padB = 34;
    const chartW = w - padL - padR;
    const chartH = h - padT - padB;
    const maxVal = Math.max(...values, 1) * 1.15;

    const textColor = getComputedStyle(document.documentElement).getPropertyValue('--text-muted').trim() || '#475569';
    const gridColor = getComputedStyle(document.documentElement).getPropertyValue('--border').trim() || '#E2E8F0';

    // Grid lines
    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = padT + (chartH * i) / 4;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(w - padR, y);
      ctx.stroke();

      const valLabel = Math.round(maxVal * (1 - i / 4));
      ctx.fillStyle = textColor;
      ctx.font = '11px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(`${valLabel}${unit}`, padL - 6, y + 4);
    }

    const slotW = chartW / labels.length;
    const barW = Math.min(38, slotW * 0.62);

    labels.forEach((lbl, idx) => {
      const val = values[idx];
      const barH = (val / maxVal) * chartH;
      const x = padL + idx * slotW + (slotW - barW) / 2;
      const y = padT + chartH - barH;

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(x, y, barW, barH, [4, 4, 0, 0]) : ctx.rect(x, y, barW, barH);
      ctx.fill();

      ctx.fillStyle = textColor;
      ctx.font = '11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(lbl.slice(0, 8), padL + idx * slotW + slotW / 2, h - 12);
    });
  }

  function drawLineChart(canvasId, labels, values, maxFixed = null, unit = '%', color = '#059669') {
    const setup = setupCanvas(canvasId);
    if (!setup) return;
    const { ctx, w, h } = setup;
    if (!labels.length) {
      drawEmptyChart(ctx, w, h, 'Registre atividades para acompanhar a evolução');
      return;
    }

    const padL = 44, padR = 20, padT = 20, padB = 34;
    const chartW = w - padL - padR;
    const chartH = h - padT - padB;
    const maxVal = maxFixed || Math.max(...values, 10) * 1.1;

    const textColor = getComputedStyle(document.documentElement).getPropertyValue('--text-muted').trim() || '#475569';
    const gridColor = getComputedStyle(document.documentElement).getPropertyValue('--border').trim() || '#E2E8F0';

    ctx.strokeStyle = gridColor;
    for (let i = 0; i <= 4; i++) {
      const y = padT + (chartH * i) / 4;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(w - padR, y);
      ctx.stroke();

      const v = Math.round(maxVal * (1 - i / 4));
      ctx.fillStyle = textColor;
      ctx.font = '11px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(`${v}${unit}`, padL - 6, y + 4);
    }

    const pts = values.map((v, i) => ({
      x: labels.length === 1 ? padL + chartW / 2 : padL + (chartW * i) / (labels.length - 1),
      y: padT + chartH - (v / maxVal) * chartH,
      v,
      lbl: labels[i]
    }));

    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.stroke();

    pts.forEach((p) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = textColor;
      ctx.font = '11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(p.lbl, p.x, h - 12);
    });
  }

  function drawDonutChart(canvasId, labels, values) {
    const setup = setupCanvas(canvasId);
    if (!setup) return;
    const { ctx, w, h } = setup;
    const sum = values.reduce((a, b) => a + b, 0);
    if (sum === 0) {
      drawEmptyChart(ctx, w, h, 'Nenhuma hora registrada por área ainda');
      return;
    }

    const colors = ['#2563EB', '#059669', '#D97706', '#7C3AED', '#DB2777'];
    const cx = Math.min(w * 0.32, 120);
    const cy = h / 2;
    const r = Math.min(cx - 16, cy - 16, 76);

    let startAngle = -Math.PI / 2;
    values.forEach((val, idx) => {
      if (val <= 0) return;
      const slice = (val / sum) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, startAngle, startAngle + slice);
      ctx.lineWidth = 22;
      ctx.strokeStyle = colors[idx % colors.length];
      ctx.stroke();
      startAngle += slice;
    });

    const textColor = getComputedStyle(document.documentElement).getPropertyValue('--text').trim() || '#0F172A';
    labels.forEach((lbl, idx) => {
      const ly = 32 + idx * 34;
      const lx = cx + r + 32;
      if (lx > w - 40) return;
      ctx.fillStyle = colors[idx % colors.length];
      ctx.fillRect(lx, ly - 9, 12, 12);
      ctx.fillStyle = textColor;
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'left';
      const pct = Math.round((values[idx] / sum) * 100);
      ctx.fillText(`${lbl} (${pct}%)`, lx + 18, ly + 1);
    });
  }

  function renderAllProductivityCharts() {
    // 1. Horas estudadas por semana (últimas 8 semanas com registros)
    const weekMap = {};
    state.sessions.forEach((s) => {
      if (!s.date) return;
      const d = new Date(s.date + 'T12:00:00');
      const wk = `S${getISOWeekNumber(d)}`;
      weekMap[wk] = (weekMap[wk] || 0) + (Number(s.minutes || 0) / 60);
    });
    const wkLabels = Object.keys(weekMap).slice(-8);
    const wkVals = wkLabels.map((k) => Number(weekMap[k].toFixed(1)));
    drawBarChart('chartWeeklyHours', wkLabels, wkVals, 'h', '#2563EB');

    // 2. Horas por disciplina
    const discs = ['Matemática', 'Física', 'Química', 'Biologia', 'História', 'Geografia', 'Filosofia', 'Sociologia', 'Linguagens', 'Redação'];
    const discHours = discs.map((d) => {
      const mins = state.sessions.filter((s) => s.disciplina === d).reduce((a, b) => a + Number(b.minutes || 0), 0);
      return Number((mins / 60).toFixed(1));
    });
    drawBarChart('chartDisciplineHours', discs.map((d) => d.slice(0, 4)), discHours, 'h', '#3B82F6');

    // 3. Evolução percentual de acertos (últimos 10 blocos de questões)
    const qBlocks = state.sessions.filter((s) => Number(s.questions) > 0).slice(0, 10).reverse();
    const qLabels = qBlocks.map((s) => formatDateBR(s.date).slice(0, 5));
    const qVals = qBlocks.map((s) => Math.round((s.correct / s.questions) * 100));
    drawLineChart('chartAccuracyTrend', qLabels, qVals, 100, '%', '#059669');

    // 4. Distribuição entre as 5 áreas
    const areas = [
      { key: 'matematica', label: 'Matemática' },
      { key: 'natureza', label: 'Natureza' },
      { key: 'humanas', label: 'Humanas' },
      { key: 'linguagens', label: 'Linguagens' },
      { key: 'redacao', label: 'Redação' }
    ];
    const areaMins = areas.map((a) =>
      state.sessions.filter((s) => s.areaKey === a.key).reduce((acc, b) => acc + Number(b.minutes || 0), 0)
    );
    drawDonutChart('chartAreaDistribution', areas.map((a) => a.label), areaMins);

    // 5. Conteúdos concluídos por disciplina
    const compCounts = discs.map((d) =>
      ENEM_CATALOG.filter((t) => t.disciplina === d && state.topics[t.id]?.status === 'concluido').length
    );
    drawBarChart('chartCompletedByDisc', discs.map((d) => d.slice(0, 4)), compCounts, '', '#059669');
  }

  // =========================================================
  // 5. CENTRAL DE SIMULADOS + CRONÔMETRO OFICIAL ENEM
  // =========================================================
  let audioCtx = null;
  function playMilestoneBeep() {
    if (!state.settings.soundAlerts) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(660, audioCtx.currentTime);
      osc.frequency.setValueAtTime(880, audioCtx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.18, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.55);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.55);
    } catch (e) {
      // Browser audio restriction fallback: visual banner still triggers
    }
  }

  function parseStartTimeMinutes(hhmm) {
    const [h, m] = (hhmm || '13:30').split(':').map((n) => parseInt(n, 10) || 0);
    return h * 60 + m;
  }

  function formatMinutesAsClock(totalMin) {
    const wrapped = ((totalMin % 1440) + 1440) % 1440;
    const h = Math.floor(wrapped / 60);
    const m = wrapped % 60;
    return `${String(h).padStart(2, '0')}h${String(m).padStart(2, '0')}`;
  }

  function getExamElapsedMs() {
    const ec = state.examClock;
    if (!ec.running || !ec.startTime) return ec.accumulatedMs || 0;
    return (ec.accumulatedMs || 0) + (Date.now() - ec.startTime);
  }

  function buildEnemMilestones(startTimeStr, durationMin) {
    const startMin = parseStartTimeMinutes(startTimeStr);
    const endMin = startMin + durationMin;
    const milestones = [
      { offsetMin: 0, clock: formatMinutesAsClock(startMin), label: 'Início da prova' }
    ];
    for (let m = 60; m < durationMin; m += 60) {
      const hrs = m / 60;
      milestones.push({
        offsetMin: m,
        clock: formatMinutesAsClock(startMin + m),
        label: hrs === 1 ? '1 hora transcorrida' : `${hrs} horas transcorridas`
      });
    }
    if (durationMin > 30) {
      milestones.push({
        offsetMin: durationMin - 30,
        clock: formatMinutesAsClock(endMin - 30),
        label: 'Faltam 30 minutos'
      });
    }
    milestones.push({
      offsetMin: durationMin,
      clock: formatMinutesAsClock(endMin),
      label: 'Encerramento da prova'
    });
    return milestones;
  }

  function updateExamClockUI() {
    const ec = state.examClock;
    const totalMs = ec.durationMin * 60 * 1000;
    const elapsedMs = Math.min(totalMs, getExamElapsedMs());
    const remainingMs = Math.max(0, totalMs - elapsedMs);
    const elapsedMin = Math.floor(elapsedMs / 60000);

    const startMin = parseStartTimeMinutes(ec.startTimeStr);
    const endClock = formatMinutesAsClock(startMin + ec.durationMin);

    document.getElementById('examStartClockLabel').textContent = ec.startTimeStr;
    document.getElementById('examEndClockLabel').textContent = endClock;
    document.getElementById('examTotalDurLabel').textContent = formatHoursMinutes(ec.durationMin);
    document.getElementById('examRemainingDisplay').textContent = formatHMS(remainingMs);
    document.getElementById('examElapsedDisplay').textContent = formatHMS(elapsedMs);

    const pct = totalMs > 0 ? Math.min(100, Math.round((elapsedMs / totalMs) * 100)) : 0;
    document.getElementById('examPctDisplay').textContent = `${pct}%`;
    document.getElementById('examProgressBar').style.width = `${pct}%`;

    const statusBadge = document.getElementById('examClockStatus');
    const startBtn = document.getElementById('examStartBtn');
    const pauseBtn = document.getElementById('examPauseBtn');
    const resumeBtn = document.getElementById('examResumeBtn');

    if (ec.running) {
      statusBadge.textContent = 'Prova em andamento';
      startBtn.style.display = 'none';
      pauseBtn.disabled = false;
      pauseBtn.style.display = 'inline-flex';
      resumeBtn.style.display = 'none';
    } else if (elapsedMs > 0 && remainingMs > 0) {
      statusBadge.textContent = 'Pausado';
      startBtn.style.display = 'none';
      pauseBtn.style.display = 'none';
      resumeBtn.style.display = 'inline-flex';
    } else if (remainingMs === 0 && elapsedMs > 0) {
      statusBadge.textContent = 'Tempo encerrado';
      startBtn.style.display = 'inline-flex';
      pauseBtn.disabled = true;
      resumeBtn.style.display = 'none';
    } else {
      statusBadge.textContent = 'Configurado';
      startBtn.style.display = 'inline-flex';
      pauseBtn.disabled = true;
      pauseBtn.style.display = 'inline-flex';
      resumeBtn.style.display = 'none';
    }

    // Quadro de horários
    const milestones = buildEnemMilestones(ec.startTimeStr, ec.durationMin);
    let currentIdx = 0;
    milestones.forEach((ms, i) => {
      if (elapsedMin >= ms.offsetMin) currentIdx = i;
    });

    // Check newly reached milestone while running
    if (ec.running) {
      milestones.forEach((ms) => {
        if (ms.offsetMin > 0 && elapsedMin >= ms.offsetMin && !ec.triggeredMilestones.includes(ms.offsetMin)) {
          ec.triggeredMilestones.push(ms.offsetMin);
          saveState();
          playMilestoneBeep();
          const banner = document.getElementById('examMilestoneBanner');
          banner.style.display = 'flex';
          banner.innerHTML = `
            <span>Quadro ENEM (${ms.clock}): <strong>${ms.label}</strong></span>
            <button class="btn btn-sm" style="background:#fff;color:#0f172a;" onclick="this.parentElement.style.display='none'">OK</button>
          `;
        }
      });
      if (remainingMs === 0) {
        ec.running = false;
        ec.accumulatedMs = totalMs;
        saveState();
      }
    }

    const boardEl = document.getElementById('enemScheduleBoard');
    boardEl.innerHTML = milestones.map((ms, idx) => {
      let cls = '';
      if (elapsedMs > 0) {
        if (idx < currentIdx) cls = 'past';
        else if (idx === currentIdx) cls = 'current';
      }
      return `
        <div class="board-row ${cls}">
          <span><strong>${ms.clock}</strong> — ${ms.label}</span>
          <span class="caption-text">${idx === currentIdx && elapsedMs > 0 ? 'Marco atual' : idx < currentIdx && elapsedMs > 0 ? 'Concluído' : 'Previsto'}</span>
        </div>
      `;
    }).join('');
  }

  function renderExamsView() {
    document.getElementById('examDurationInput').value = state.examClock.durationMin;
    document.getElementById('examStartTimeInput').value = state.examClock.startTimeStr;
    document.getElementById('examSoundToggle').checked = state.settings.soundAlerts;
    updateExamClockUI();
    renderExamsHistory();
    renderExamCalendar();
  }

  function renderExamsHistory() {
    const list = document.getElementById('examsHistoryList');
    if (state.exams.length === 0) {
      list.innerHTML = `<div class="empty-state">Nenhum simulado registrado ainda.</div>`;
    } else {
      list.innerHTML = state.exams.map((ex) => {
        const pct = ex.totalQ > 0 ? Math.round((ex.totalCorrect / ex.totalQ) * 100) : 0;
        return `
          <div class="list-row">
            <div>
              <strong>${escapeHTML(ex.type)}</strong> • ${formatDateBR(ex.date)}
              <div class="caption-text">
                Acertos: <strong>${ex.totalCorrect}/${ex.totalQ} (${pct}%)</strong>
                ${ex.ling ? ` • Ling: ${ex.ling}` : ''}${ex.hum ? ` • Hum: ${ex.hum}` : ''}${ex.nat ? ` • Nat: ${ex.nat}` : ''}${ex.mat ? ` • Mat: ${ex.mat}` : ''}
                ${ex.timeUsed ? ` • Tempo: ${escapeHTML(ex.timeUsed)}` : ''}
              </div>
              ${ex.obs ? `<div class="caption-text">${escapeHTML(ex.obs)}</div>` : ''}
            </div>
            <button class="icon-btn" onclick="window.deleteExamRecord('${ex.id}')">✕</button>
          </div>
        `;
      }).join('');
    }

    const ordered = [...state.exams].reverse();
    drawLineChart(
      'chartExamEvolution',
      ordered.map((e) => formatDateBR(e.date).slice(0, 5)),
      ordered.map((e) => (e.totalQ > 0 ? Math.round((e.totalCorrect / e.totalQ) * 100) : 0)),
      100,
      '%',
      '#2563EB'
    );
  }

  window.deleteExamRecord = function (id) {
    state.exams = state.exams.filter((e) => e.id !== id);
    saveState();
    renderExamsHistory();
  };

  function renderExamCalendar() {
    const month = parseInt(document.getElementById('examCalMonthSelect').value, 10) || 0;
    const year = 2027;
    const firstDay = new Date(year, month, 1).getDay(); // 0 Sun
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const weekDays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    let html = weekDays.map((w) => `<div class="cal-head">${w}</div>`).join('');

    for (let i = 0; i < firstDay; i++) {
      html += `<div class="cal-cell empty"></div>`;
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dateObj = new Date(year, month, d);
      const isSun = dateObj.getDay() === 0;
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const sched = state.scheduledExams[iso];
      const doneExam = state.exams.find((e) => e.date === iso);

      html += `
        <div class="cal-cell ${isSun ? 'is-sun' : ''}" onclick="window.scheduleExamOnDate('${iso}')">
          <div class="flex-between">
            <strong>${d}</strong>
            ${isSun ? `<span class="caption-text">Dom</span>` : ''}
          </div>
          <div>
            ${doneExam ? `<span class="badge badge-success" style="font-size:0.68rem;">Realizado</span>` : ''}
            ${sched ? `<span class="badge badge-primary" style="font-size:0.68rem;white-space:normal;">${escapeHTML(sched.title)}</span>` : ''}
          </div>
        </div>
      `;
    }
    document.getElementById('examCalendarGrid').innerHTML = html;
  }

  window.scheduleExamOnDate = function (iso) {
    const existing = state.scheduledExams[iso];
    const modal = document.getElementById('genericModalBackdrop');
    document.getElementById('genericModalTitle').textContent = `Programar Simulado (${formatDateBR(iso)})`;
    document.getElementById('genericModalBody').innerHTML = `
      <form id="schedExamForm" class="stack-form">
        <div class="form-group">
          <label>Descrição do simulado</label>
          <input type="text" id="schedExamTitle" required value="${escapeHTML(existing ? existing.title : 'Simulado ENEM Completo')}" />
        </div>
        <div class="btn-group">
          <button type="submit" class="btn btn-primary">Salvar no Calendário</button>
          ${existing ? `<button type="button" class="btn btn-danger" id="removeSchedExamBtn">Remover</button>` : ''}
        </div>
      </form>
    `;
    modal.classList.add('open');

    document.getElementById('schedExamForm').addEventListener('submit', (e) => {
      e.preventDefault();
      state.scheduledExams[iso] = { title: document.getElementById('schedExamTitle').value.trim() };
      saveState();
      modal.classList.remove('open');
      renderExamCalendar();
      showToast('Simulado programado no calendário.');
    });

    const remBtn = document.getElementById('removeSchedExamBtn');
    if (remBtn) {
      remBtn.addEventListener('click', () => {
        delete state.scheduledExams[iso];
        saveState();
        modal.classList.remove('open');
        renderExamCalendar();
      });
    }
  };

  // =========================================================
  // 6. CENTRAL DE REDAÇÃO
  // =========================================================
  function getAllPrompts() {
    return [...ESSAY_PROMPTS_BANK, ...(state.customPrompts || [])];
  }

  function renderEssayView() {
    updateEssayTotalPreview();
    renderEssayBank();
    renderEssaysHistoryAndCharts();
  }

  function updateEssayTotalPreview() {
    const sum = ['comp1', 'comp2', 'comp3', 'comp4', 'comp5']
      .reduce((acc, id) => acc + (parseInt(document.getElementById(id).value, 10) || 0), 0);
    document.getElementById('essayTotalPreview').textContent = sum;
  }

  function drawRandomEssayPrompt() {
    const axis = document.getElementById('essayAxisFilter').value;
    const all = getAllPrompts().filter((p) => axis === 'all' || p.eixo === axis);
    if (all.length === 0) {
      showToast('Nenhuma proposta disponível para este filtro.');
      return;
    }
    let pool = all.filter((p) => !state.drawnPromptIds.includes(p.id));
    if (pool.length === 0) {
      // Reset recent history for this pool when all options have been drawn
      state.drawnPromptIds = [];
      pool = all;
    }
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    state.drawnPromptIds.push(chosen.id);
    if (state.drawnPromptIds.length > 25) state.drawnPromptIds.shift();
    saveState();

    document.getElementById('drawnThemeResult').innerHTML = `
      <div class="flex-between wrap-gap">
        <span class="badge badge-primary">Eixo: ${escapeHTML(chosen.eixo)}</span>
        <button class="btn btn-primary btn-sm" onclick="window.usePromptInForm('${escapeHTML(chosen.titulo)}')">Usar este tema no registro</button>
      </div>
      <h4 style="font-size:1.02rem; margin: 0.45rem 0 0.25rem;">${escapeHTML(chosen.titulo)}</h4>
      <p class="muted-text">${escapeHTML(chosen.contexto)}</p>
    `;
  }

  window.usePromptInForm = function (title) {
    document.getElementById('essayTitleInput').value = title;
    document.getElementById('essayTitleInput').focus();
    showToast('Tema preenchido no formulário de registro.');
  };

  function renderEssayBank() {
    const axis = document.getElementById('essayAxisFilter').value;
    const list = getAllPrompts().filter((p) => axis === 'all' || p.eixo === axis);
    document.getElementById('essayBankList').innerHTML = list.map((p) => `
      <div class="list-row" style="align-items:flex-start;">
        <div>
          <span class="badge badge-neutral">${escapeHTML(p.eixo)}</span>
          <strong style="display:block;font-size:0.87rem;margin-top:0.25rem;">${escapeHTML(p.titulo)}</strong>
          <span class="caption-text">${escapeHTML(p.contexto)}</span>
        </div>
        <button class="btn btn-ghost btn-sm" onclick="window.usePromptInForm('${escapeHTML(p.titulo)}')">Usar</button>
      </div>
    `).join('');
  }

  function renderEssaysHistoryAndCharts() {
    const listEl = document.getElementById('essaysHistoryList');
    if (state.essays.length === 0) {
      listEl.innerHTML = `<div class="empty-state">Nenhuma redação registrada ainda.</div>`;
    } else {
      listEl.innerHTML = state.essays.map((e) => `
        <div class="list-row" style="align-items:flex-start;">
          <div>
            <div class="modal-badges">
              <span class="badge ${e.status === 'Corrigida' ? 'badge-success' : 'badge-neutral'}">${escapeHTML(e.status)}</span>
              <span class="badge badge-primary">${e.total} pts</span>
              <span class="caption-text">${formatDateBR(e.date)}</span>
            </div>
            <strong style="display:block;font-size:0.9rem;">${escapeHTML(e.title)}</strong>
            <span class="caption-text">C1: ${e.c1} | C2: ${e.c2} | C3: ${e.c3} | C4: ${e.c4} | C5: ${e.c5}</span>
            ${e.difficulties ? `<div class="caption-text">Dificuldades: ${escapeHTML(e.difficulties)}</div>` : ''}
          </div>
          <button class="icon-btn" onclick="window.deleteEssay('${e.id}')">✕</button>
        </div>
      `).join('');
    }

    const graded = [...state.essays].filter((e) => e.status === 'Corrigida').reverse();
    drawLineChart(
      'chartEssayScores',
      graded.map((e) => formatDateBR(e.date).slice(0, 5)),
      graded.map((e) => Number(e.total)),
      1000,
      '',
      '#2563EB'
    );

    if (graded.length > 0) {
      const avgs = ['c1', 'c2', 'c3', 'c4', 'c5'].map((k) =>
        Math.round(graded.reduce((a, b) => a + Number(b[k] || 0), 0) / graded.length)
      );
      drawBarChart('chartCompetencesAvg', ['Comp 1', 'Comp 2', 'Comp 3', 'Comp 4', 'Comp 5'], avgs, '', '#059669');
    } else {
      drawBarChart('chartCompetencesAvg', [], [], '', '#059669');
    }
  }

  window.deleteEssay = function (id) {
    state.essays = state.essays.filter((e) => e.id !== id);
    saveState();
    renderEssaysHistoryAndCharts();
  };

  // =========================================================
  // 7. CENTRAL DE REVISÕES
  // =========================================================
  function renderReviewsView() {
    const today = todayISO();
    const pending = state.reviews.filter((r) => !r.done).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    const completed = state.reviews.filter((r) => r.done).sort((a, b) => (b.doneDate || '').localeCompare(a.doneDate || ''));

    const pendEl = document.getElementById('pendingReviewsList');
    if (pending.length === 0) {
      pendEl.innerHTML = `<div class="empty-state">Nenhuma revisão pendente. Use "+ Agendar revisão" ou aceite uma sugestão ao lado.</div>`;
    } else {
      pendEl.innerHTML = pending.map((r) => {
        const overdue = r.dueDate < today;
        return `
          <div class="list-row">
            <div>
              <div class="modal-badges">
                <span class="badge badge-neutral">${escapeHTML(r.disciplina)}</span>
                <span class="badge ${overdue ? 'badge-alta' : 'badge-primary'}">${overdue ? 'Atrasada • ' : ''}${formatDateBR(r.dueDate)}</span>
              </div>
              <strong style="font-size:0.9rem;">${escapeHTML(r.topicName)}</strong>
              ${r.difficultyNote ? `<div class="caption-text">Obs: ${escapeHTML(r.difficultyNote)}</div>` : ''}
            </div>
            <div class="btn-group">
              <button class="btn btn-success btn-sm" onclick="window.completeReview('${r.id}')">Marcar revisado</button>
              <button class="icon-btn" onclick="window.deleteReview('${r.id}')">✕</button>
            </div>
          </div>
        `;
      }).join('');
    }

    // Sugestões inteligentes
    const alreadyScheduledIds = new Set(pending.map((r) => r.topicId));
    const suggestions = ENEM_CATALOG.filter((t) => {
      if (alreadyScheduledIds.has(t.id)) return false;
      const rec = state.topics[t.id];
      if (!rec || rec.status === 'nao_iniciado') return false;
      const accLow = rec.questionsTotal > 0 && (rec.questionsCorrect / rec.questionsTotal) < 0.65;
      const isHard = rec.difficulty === 'dificil';
      const oldStudy = rec.updatedAt && ((new Date(today) - new Date(rec.updatedAt)) / 86400000) >= 7;
      return accLow || isHard || oldStudy;
    }).slice(0, 8);

    const sugEl = document.getElementById('suggestedReviewsList');
    if (suggestions.length === 0) {
      sugEl.innerHTML = `<div class="empty-state">Conforme você concluir conteúdos, registrar dificuldades ou passar 7 dias sem rever um assunto, sugestões aparecerão aqui.</div>`;
    } else {
      sugEl.innerHTML = suggestions.map((t) => {
        const rec = getTopicRecord(t.id);
        const reason = rec.difficulty === 'dificil'
          ? 'Marcado como difícil'
          : (rec.questionsTotal > 0 && (rec.questionsCorrect / rec.questionsTotal) < 0.65)
            ? 'Aproveitamento abaixo de 65%'
            : 'Estudado há 7+ dias';
        return `
          <div class="list-row">
            <div>
              <strong style="font-size:0.88rem;">${escapeHTML(t.nome)}</strong>
              <div class="caption-text">${escapeHTML(t.disciplina)} • Motivo: ${reason}</div>
            </div>
            <button class="btn btn-outline btn-sm" onclick="window.quickScheduleReview('${t.id}', 1);window.renderReviewsView();">Agendar amanhã</button>
          </div>
        `;
      }).join('');
    }

    const compEl = document.getElementById('completedReviewsList');
    if (completed.length === 0) {
      compEl.innerHTML = `<p class="caption-text">Nenhuma revisão concluída registrada ainda.</p>`;
    } else {
      compEl.innerHTML = completed.slice(0, 10).map((r) => `
        <div class="list-row">
          <span><strong>${escapeHTML(r.topicName)}</strong> (${escapeHTML(r.disciplina)})</span>
          <span class="caption-text">Revisado em ${formatDateBR(r.doneDate)}</span>
        </div>
      `).join('');
    }
  }

  window.completeReview = function (revId) {
    const rev = state.reviews.find((r) => r.id === revId);
    if (!rev) return;
    rev.done = true;
    rev.doneDate = todayISO();
    awardXP(25, `Revisão concluída: ${rev.topicName}`);
    saveState();
    updateSidebarXP();
    if (document.getElementById('view-revisoes').classList.contains('active')) renderReviewsView();
    if (document.getElementById('view-inicio').classList.contains('active')) renderDashboard();
    showToast(`Revisão de "${rev.topicName}" concluída (+25 XP).`);
  };

  window.deleteReview = function (revId) {
    state.reviews = state.reviews.filter((r) => r.id !== revId);
    saveState();
    updateSidebarXP();
    renderReviewsView();
  };

  // =========================================================
  // 8. CONQUISTAS E RECOMPENSAS
  // =========================================================
  function renderAchievementsView() {
    checkAchievements();
    const { current, next } = getCurrentLevelInfo();
    document.getElementById('achLevelBadge').textContent = `Nível ${current.level}`;
    document.getElementById('achLevelTitle').textContent = current.title;

    if (next) {
      const pct = Math.min(100, Math.round(((state.xp - current.minXp) / (next.minXp - current.minXp)) * 100));
      document.getElementById('achXpFraction').textContent = `${state.xp} / ${next.minXp} XP`;
      document.getElementById('achXpBar').style.width = `${pct}%`;
    } else {
      document.getElementById('achXpFraction').textContent = `${state.xp} XP (Nível Máximo)`;
      document.getElementById('achXpBar').style.width = '100%';
    }

    document.getElementById('achievementsGrid').innerHTML = ACHIEVEMENTS_DEF.map((ach) => {
      const unlockedDate = state.unlockedAchievements[ach.id];
      return `
        <div class="ach-card ${unlockedDate ? 'unlocked' : ''}">
          <div class="flex-between">
            <span class="badge ${unlockedDate ? 'badge-success' : 'badge-neutral'}">${unlockedDate ? 'Desbloqueada' : 'Bloqueada'}</span>
            <strong style="font-size:0.8rem;color:var(--primary);">+${ach.xp} XP</strong>
          </div>
          <h4 style="margin-top:0.25rem;">${escapeHTML(ach.title)}</h4>
          <p class="caption-text">${escapeHTML(ach.desc)}</p>
          ${unlockedDate ? `<span class="caption-text" style="color:var(--success);font-weight:600;">Conquistada em ${formatDateBR(unlockedDate)}</span>` : ''}
        </div>
      `;
    }).join('');

    const histEl = document.getElementById('xpHistoryList');
    if (state.xpHistory.length === 0) {
      histEl.innerHTML = `<div class="empty-state">Suas recompensas aparecerão aqui conforme você concluir conteúdos, questões, revisões e simulados.</div>`;
    } else {
      histEl.innerHTML = state.xpHistory.slice(0, 20).map((h) => `
        <div class="list-row">
          <span>${escapeHTML(h.reason)} <span class="caption-text">• ${formatDateBR(h.date)}</span></span>
          <strong style="color:var(--primary);">+${h.points} XP</strong>
        </div>
      `).join('');
    }
  }

  // =========================================================
  // 9. RELATÓRIOS MENSAIS (JANEIRO A NOVEMBRO 2027)
  // =========================================================
  const MONTHS_2027 = [
    { ym: '2027-01', name: 'Janeiro 2027' },
    { ym: '2027-02', name: 'Fevereiro 2027' },
    { ym: '2027-03', name: 'Março 2027' },
    { ym: '2027-04', name: 'Abril 2027' },
    { ym: '2027-05', name: 'Maio 2027' },
    { ym: '2027-06', name: 'Junho 2027' },
    { ym: '2027-07', name: 'Julho 2027' },
    { ym: '2027-08', name: 'Agosto 2027' },
    { ym: '2027-09', name: 'Setembro 2027' },
    { ym: '2027-10', name: 'Outubro 2027' },
    { ym: '2027-11', name: 'Novembro 2027' }
  ];

  function getMonthStats(ym) {
    const ses = state.sessions.filter((s) => (s.date || '').startsWith(ym));
    const mins = ses.reduce((a, b) => a + Number(b.minutes || 0), 0);
    const qTotal = ses.reduce((a, b) => a + Number(b.questions || 0), 0);
    const qCorr = ses.reduce((a, b) => a + Number(b.correct || 0), 0);
    const acc = qTotal > 0 ? Math.round((qCorr / qTotal) * 100) : 0;

    const doneTopics = ENEM_CATALOG.filter((t) => (state.topics[t.id]?.endDate || '').startsWith(ym)).length;
    const essays = state.essays.filter((e) => (e.date || '').startsWith(ym));
    const graded = essays.filter((e) => e.status === 'Corrigida');
    const essayAvg = graded.length > 0 ? Math.round(graded.reduce((a, b) => a + Number(b.total || 0), 0) / graded.length) : null;
    const exams = state.exams.filter((e) => (e.date || '').startsWith(ym));

    return { mins, qTotal, qCorr, acc, doneTopics, essaysCount: essays.length, essayAvg, examsCount: exams.length, ses };
  }

  function renderReportsView() {
    const ym = document.getElementById('reportMonthSelect').value;
    const st = getMonthStats(ym);

    document.getElementById('monthlyReportKpis').innerHTML = `
      <div class="card kpi-card"><span class="kpi-label">Horas estudadas</span><strong class="kpi-value">${formatHoursMinutes(st.mins)}</strong></div>
      <div class="card kpi-card"><span class="kpi-label">Conteúdos concluídos</span><strong class="kpi-value">${st.doneTopics}</strong></div>
      <div class="card kpi-card"><span class="kpi-label">Questões resolvidas</span><strong class="kpi-value">${st.qTotal}</strong><span class="kpi-foot">${st.acc}% de acertos</span></div>
      <div class="card kpi-card"><span class="kpi-label">Redações</span><strong class="kpi-value">${st.essaysCount}</strong><span class="kpi-foot">Média: ${st.essayAvg !== null ? st.essayAvg : '—'}</span></div>
      <div class="card kpi-card"><span class="kpi-label">Simulados</span><strong class="kpi-value">${st.examsCount}</strong></div>
    `;

    const areas = [
      { key: 'matematica', label: 'Matemática e suas Tecnologias' },
      { key: 'natureza', label: 'Ciências da Natureza' },
      { key: 'humanas', label: 'Ciências Humanas' },
      { key: 'linguagens', label: 'Linguagens e Códigos' },
      { key: 'redacao', label: 'Redação' }
    ];

    document.getElementById('monthlyAreaBreakdown').innerHTML = areas.map((a) => {
      const aSes = st.ses.filter((s) => s.areaKey === a.key);
      const aMins = aSes.reduce((acc, b) => acc + Number(b.minutes || 0), 0);
      const aQ = aSes.reduce((acc, b) => acc + Number(b.questions || 0), 0);
      const aC = aSes.reduce((acc, b) => acc + Number(b.correct || 0), 0);
      const aAcc = aQ > 0 ? `${Math.round((aC / aQ) * 100)}% acertos` : 'Sem questões';
      return `
        <div class="list-row">
          <strong>${a.label}</strong>
          <span class="caption-text">${formatHoursMinutes(aMins)} • ${aQ}q (${aAcc})</span>
        </div>
      `;
    }).join('');

    const attention = ENEM_CATALOG.filter((t) => {
      const rec = state.topics[t.id];
      if (!rec) return false;
      const lowAcc = rec.questionsTotal > 0 && (rec.questionsCorrect / rec.questionsTotal) < 0.6;
      return rec.difficulty === 'dificil' || lowAcc;
    }).slice(0, 6);

    document.getElementById('monthlyAttentionList').innerHTML = attention.length === 0
      ? `<p class="caption-text">Nenhum conteúdo marcado com dificuldade alta ou baixo aproveitamento até o momento.</p>`
      : attention.map((t) => {
          const rec = getTopicRecord(t.id);
          const acc = rec.questionsTotal > 0 ? Math.round((rec.questionsCorrect / rec.questionsTotal) * 100) : null;
          return `
            <div class="list-row">
              <div>
                <strong style="font-size:0.88rem;">${escapeHTML(t.nome)}</strong>
                <div class="caption-text">${escapeHTML(t.disciplina)} • Dificuldade: ${rec.difficulty}${acc !== null ? ` • ${acc}% acertos` : ''}</div>
              </div>
              <button class="btn btn-outline btn-sm" onclick="window.openTopicDetail('${t.id}')">Revisar</button>
            </div>
          `;
        }).join('');

    // Comparativo Jan - Nov 2027
    const allStats = MONTHS_2027.map((m) => ({ ...m, ...getMonthStats(m.ym) }));
    drawBarChart(
      'chartMonthlyComparison',
      allStats.map((m) => m.name.slice(0, 3)),
      allStats.map((m) => Number((m.mins / 60).toFixed(1))),
      'h',
      '#2563EB'
    );

    document.getElementById('monthlyComparisonTable').innerHTML = `
      <table>
        <thead>
          <tr>
            <th>Mês</th>
            <th>Horas</th>
            <th>Concluídos</th>
            <th>Questões</th>
            <th>Acertos</th>
            <th>Redações</th>
            <th>Simulados</th>
          </tr>
        </thead>
        <tbody>
          ${allStats.map((m) => `
            <tr>
              <td><strong>${m.name}</strong></td>
              <td>${formatHoursMinutes(m.mins)}</td>
              <td>${m.doneTopics}</td>
              <td>${m.qTotal}</td>
              <td>${m.acc}%</td>
              <td>${m.essaysCount}</td>
              <td>${m.examsCount}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  }

  // =========================================================
  // 10. CONFIGURAÇÕES & BACKUP
  // =========================================================
  function renderSettingsView() {
    document.getElementById('cfgStudentName').value = state.settings.studentName;
    document.getElementById('cfgHoursWeekday').value = state.settings.hoursWeekday;
    document.getElementById('cfgHoursSaturday').value = state.settings.hoursSaturday;
    document.getElementById('cfgHoursSunday').value = state.settings.hoursSunday;
    document.getElementById('cfgDefaultExamMin').value = state.settings.defaultExamMin;
    document.getElementById('cfgDefaultExamStart').value = state.settings.defaultExamStart;
    document.getElementById('cfgTheme').value = state.settings.theme;
    document.getElementById('cfgSoundAlerts').value = String(state.settings.soundAlerts);
  }

  function exportBackupJSON() {
    const payload = JSON.stringify(state, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup-enem-2027-${todayISO()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Backup JSON exportado com sucesso!');
  }

  // =========================================================
  // EVENT BINDINGS & INITIALIZATION
  // =========================================================
  function bindEvents() {
    // Sidebar navigation
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.addEventListener('click', () => navigateTo(btn.dataset.view));
    });

    document.body.addEventListener('click', (e) => {
      const gotoBtn = e.target.closest('[data-goto]');
      if (gotoBtn) navigateTo(gotoBtn.dataset.goto);
    });

    document.getElementById('openSidebarBtn').addEventListener('click', () => {
      document.getElementById('sidebar').classList.add('open');
      document.getElementById('sidebarBackdrop').classList.add('open');
    });
    document.getElementById('closeSidebarBtn').addEventListener('click', closeMobileSidebar);
    document.getElementById('sidebarBackdrop').addEventListener('click', closeMobileSidebar);

    document.getElementById('quickStudyBtn').addEventListener('click', () => navigateTo('produtividade'));
    document.getElementById('activeTimerPill').addEventListener('click', () => navigateTo('produtividade'));
    document.getElementById('quickBackupBtn').addEventListener('click', exportBackupJSON);

    // Modals close
    document.getElementById('closeTopicModalBtn').addEventListener('click', () => {
      document.getElementById('topicModalBackdrop').classList.remove('open');
    });
    document.getElementById('topicModalBackdrop').addEventListener('click', (e) => {
      if (e.target.id === 'topicModalBackdrop') e.target.classList.remove('open');
    });
    document.getElementById('closeGenericModalBtn').addEventListener('click', () => {
      document.getElementById('genericModalBackdrop').classList.remove('open');
    });
    document.getElementById('genericModalBackdrop').addEventListener('click', (e) => {
      if (e.target.id === 'genericModalBackdrop') e.target.classList.remove('open');
    });

    // Catalog filters
    ['catalogSearch', 'filterArea', 'filterDisciplina', 'filterPrioridade', 'filterStatus', 'filterHasVideo'].forEach((id) => {
      document.getElementById(id).addEventListener('input', renderCatalogList);
      document.getElementById(id).addEventListener('change', renderCatalogList);
    });

    // Planner controls
    document.getElementById('prevWeekBtn').addEventListener('click', () => {
      state.selectedWeekOffset -= 1;
      renderPlannerView();
    });
    document.getElementById('currentWeekBtn').addEventListener('click', () => {
      state.selectedWeekOffset = 0;
      renderPlannerView();
    });
    document.getElementById('nextWeekBtn').addEventListener('click', () => {
      state.selectedWeekOffset += 1;
      renderPlannerView();
    });
    document.getElementById('openAddPlanTaskBtn').addEventListener('click', () => window.openAddPlannerTaskModal(0));
    document.getElementById('carryOverTasksBtn').addEventListener('click', () => {
      const curr = getWeekInfo(state.selectedWeekOffset);
      const next = getWeekInfo(state.selectedWeekOffset + 1);
      const pending = (state.planner[curr.key] || []).filter((t) => !t.done);
      if (pending.length === 0) {
        showToast('Não há atividades pendentes nesta semana para transferir.');
        return;
      }
      if (!state.planner[next.key]) state.planner[next.key] = [];
      pending.forEach((t) => state.planner[next.key].push({ ...t, id: uid('plan') }));
      state.planner[curr.key] = (state.planner[curr.key] || []).filter((t) => t.done);
      saveState();
      renderPlannerView();
      showToast(`${pending.length} atividade(s) transferida(s) para a semana seguinte.`);
    });

    // Productivity Stopwatch & Manual Form
    document.getElementById('timerDisciplina').addEventListener('change', (e) => {
      state.activeStudyTimer.disciplina = e.target.value;
      updateTopicSelectByDiscipline('timerDisciplina', 'timerConteudo');
      saveState();
    });
    document.getElementById('timerConteudo').addEventListener('change', (e) => {
      state.activeStudyTimer.topicId = e.target.value;
      saveState();
    });
    document.getElementById('manualDisciplina').addEventListener('change', () => {
      updateTopicSelectByDiscipline('manualDisciplina', 'manualConteudo');
    });

    document.getElementById('startStudyTimerBtn').addEventListener('click', () => {
      if (!state.activeStudyTimer.running) {
        state.activeStudyTimer.running = true;
        state.activeStudyTimer.startTime = Date.now();
        saveState();
        updateStudyStopwatchUI();
      }
    });
    document.getElementById('pauseStudyTimerBtn').addEventListener('click', () => {
      if (state.activeStudyTimer.running) {
        state.activeStudyTimer.accumulatedMs = getStudyTimerElapsedMs();
        state.activeStudyTimer.running = false;
        state.activeStudyTimer.startTime = null;
        saveState();
        updateStudyStopwatchUI();
      }
    });
    document.getElementById('resetStudyTimerBtn').addEventListener('click', () => {
      state.activeStudyTimer.running = false;
      state.activeStudyTimer.startTime = null;
      state.activeStudyTimer.accumulatedMs = 0;
      saveState();
      updateStudyStopwatchUI();
    });
    document.getElementById('finishStudyTimerBtn').addEventListener('click', () => {
      const elapsedMs = getStudyTimerElapsedMs();
      const mins = Math.max(1, Math.round(elapsedMs / 60000));
      const disc = document.getElementById('timerDisciplina').value;
      const topicId = document.getElementById('timerConteudo').value;
      const catalogItem = topicId ? getCatalogTopic(topicId) : ENEM_CATALOG.find((t) => t.disciplina === disc);

      state.sessions.unshift({
        id: uid('ses'),
        date: todayISO(),
        minutes: mins,
        disciplina: disc,
        areaKey: catalogItem ? catalogItem.areaKey : 'matematica',
        topicId: topicId || '',
        topicName: topicId && catalogItem ? catalogItem.nome : '',
        questions: 0,
        correct: 0
      });

      if (topicId) {
        const rec = getTopicRecord(topicId);
        rec.sessions += 1;
        if (!rec.startDate) rec.startDate = todayISO();
        if (rec.status === 'nao_iniciado') rec.status = 'em_andamento';
        rec.updatedAt = todayISO();
        state.lastStudiedTopicId = topicId;
      }

      state.activeStudyTimer.running = false;
      state.activeStudyTimer.startTime = null;
      state.activeStudyTimer.accumulatedMs = 0;

      awardXP(Math.max(15, Math.round(mins / 2)), `Sessão cronometrada: ${formatHoursMinutes(mins)} (${disc})`);
      saveState();
      renderProductivityView();
      showToast(`Sessão de ${formatHoursMinutes(mins)} salva com sucesso!`);
    });

    document.getElementById('manualDate').value = todayISO();
    document.getElementById('manualStudyForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const date = document.getElementById('manualDate').value || todayISO();
      const minutes = parseInt(document.getElementById('manualMinutes').value, 10) || 0;
      const disc = document.getElementById('manualDisciplina').value;
      const topicId = document.getElementById('manualConteudo').value;
      const questions = parseInt(document.getElementById('manualQuestions').value, 10) || 0;
      const correct = parseInt(document.getElementById('manualCorrect').value, 10) || 0;

      if (correct > questions) {
        showToast('O número de acertos não pode ser maior que o de questões.');
        return;
      }

      const catalogItem = topicId ? getCatalogTopic(topicId) : ENEM_CATALOG.find((t) => t.disciplina === disc);
      state.sessions.unshift({
        id: uid('ses'),
        date,
        minutes,
        disciplina: disc,
        areaKey: catalogItem ? catalogItem.areaKey : 'matematica',
        topicId: topicId || '',
        topicName: topicId && catalogItem ? catalogItem.nome : '',
        questions,
        correct
      });

      if (topicId) {
        const rec = getTopicRecord(topicId);
        rec.sessions += 1;
        rec.questionsTotal += questions;
        rec.questionsCorrect += correct;
        if (!rec.startDate) rec.startDate = date;
        if (rec.status === 'nao_iniciado') rec.status = 'em_andamento';
        rec.updatedAt = date;
        state.lastStudiedTopicId = topicId;
      }

      awardXP(Math.max(15, Math.round(minutes / 2) + questions * 2), `Estudo registrado: ${disc}`);
      saveState();
      renderProductivityView();
      showToast('Atividade registrada com sucesso!');
    });

    // Exams Tabs & Clock Controls
    document.querySelectorAll('#examTabs .tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#examTabs .tab-btn').forEach((b) => b.classList.remove('active'));
        document.querySelectorAll('.exam-tab-pane').forEach((p) => p.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(`examtab-${btn.dataset.examtab}`).classList.add('active');
        if (btn.dataset.examtab === 'historico') renderExamsHistory();
        if (btn.dataset.examtab === 'calendario') renderExamCalendar();
      });
    });

    document.getElementById('examPresetSelect').addEventListener('change', (e) => {
      if (e.target.value !== 'custom') {
        const mins = parseInt(e.target.value, 10);
        document.getElementById('examDurationInput').value = mins;
        state.examClock.durationMin = mins;
        saveState();
        updateExamClockUI();
      }
    });
    document.getElementById('examDurationInput').addEventListener('change', (e) => {
      state.examClock.durationMin = Math.max(15, parseInt(e.target.value, 10) || 330);
      saveState();
      updateExamClockUI();
    });
    document.getElementById('examStartTimeInput').addEventListener('change', (e) => {
      state.examClock.startTimeStr = e.target.value || '13:30';
      saveState();
      updateExamClockUI();
    });
    document.getElementById('examSoundToggle').addEventListener('change', (e) => {
      state.settings.soundAlerts = e.target.checked;
      saveState();
    });
    document.getElementById('testExamSoundBtn').addEventListener('click', () => {
      playMilestoneBeep();
      showToast('Teste de aviso sonoro executado.');
    });

    document.getElementById('examStartBtn').addEventListener('click', () => {
      state.examClock.running = true;
      state.examClock.startTime = Date.now();
      state.examClock.accumulatedMs = 0;
      state.examClock.triggeredMilestones = [];
      saveState();
      updateExamClockUI();
    });
    document.getElementById('examPauseBtn').addEventListener('click', () => {
      if (state.examClock.running) {
        state.examClock.accumulatedMs = getExamElapsedMs();
        state.examClock.running = false;
        state.examClock.startTime = null;
        saveState();
        updateExamClockUI();
      }
    });
    document.getElementById('examResumeBtn').addEventListener('click', () => {
      state.examClock.running = true;
      state.examClock.startTime = Date.now();
      saveState();
      updateExamClockUI();
    });
    document.getElementById('examResetBtn').addEventListener('click', () => {
      state.examClock.running = false;
      state.examClock.startTime = null;
      state.examClock.accumulatedMs = 0;
      state.examClock.triggeredMilestones = [];
      document.getElementById('examMilestoneBanner').style.display = 'none';
      saveState();
      updateExamClockUI();
    });

    document.getElementById('recExamDate').value = todayISO();
    document.getElementById('examRecordForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const date = document.getElementById('recExamDate').value || todayISO();
      const type = document.getElementById('recExamType').value;
      const totalQ = parseInt(document.getElementById('recExamTotalQ').value, 10) || 90;
      const timeUsed = document.getElementById('recExamTime').value.trim();
      const ling = parseInt(document.getElementById('recExamLing').value, 10) || 0;
      const hum = parseInt(document.getElementById('recExamHum').value, 10) || 0;
      const nat = parseInt(document.getElementById('recExamNat').value, 10) || 0;
      const mat = parseInt(document.getElementById('recExamMat').value, 10) || 0;
      const totalCorrect = ling + hum + nat + mat;
      const obs = document.getElementById('recExamObs').value.trim();

      if (totalCorrect > totalQ) {
        showToast('A soma dos acertos por área excede o total de questões informado.');
        return;
      }

      state.exams.unshift({
        id: uid('exam'),
        date,
        type,
        totalQ,
        ling,
        hum,
        nat,
        mat,
        totalCorrect,
        timeUsed,
        obs
      });
      awardXP(100, `Simulado registrado: ${type}`);
      saveState();
      e.target.reset();
      document.getElementById('recExamDate').value = todayISO();
      renderExamsHistory();
      showToast('Simulado salvo com sucesso (+100 XP)!');
    });

    document.getElementById('examCalMonthSelect').addEventListener('change', renderExamCalendar);

    // Essay events
    document.getElementById('drawEssayThemeBtn').addEventListener('click', drawRandomEssayPrompt);
    document.getElementById('essayAxisFilter').addEventListener('change', renderEssayBank);
    ['comp1', 'comp2', 'comp3', 'comp4', 'comp5'].forEach((id) => {
      document.getElementById(id).addEventListener('input', updateEssayTotalPreview);
    });

    document.getElementById('essayDateInput').value = todayISO();
    document.getElementById('essayRecordForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const c1 = parseInt(document.getElementById('comp1').value, 10) || 0;
      const c2 = parseInt(document.getElementById('comp2').value, 10) || 0;
      const c3 = parseInt(document.getElementById('comp3').value, 10) || 0;
      const c4 = parseInt(document.getElementById('comp4').value, 10) || 0;
      const c5 = parseInt(document.getElementById('comp5').value, 10) || 0;
      const total = c1 + c2 + c3 + c4 + c5;

      state.essays.unshift({
        id: uid('ess'),
        title: document.getElementById('essayTitleInput').value.trim(),
        date: document.getElementById('essayDateInput').value || todayISO(),
        status: document.getElementById('essayStatusInput').value,
        c1, c2, c3, c4, c5, total,
        difficulties: document.getElementById('essayDifficultiesInput').value.trim(),
        notes: document.getElementById('essayNotesInput').value.trim()
      });

      awardXP(80, 'Redação registrada');
      saveState();
      renderEssaysHistoryAndCharts();
      showToast(`Redação salva (${total} pontos, +80 XP)!`);
    });

    document.getElementById('addCustomPromptBtn').addEventListener('click', () => {
      const modal = document.getElementById('genericModalBackdrop');
      document.getElementById('genericModalTitle').textContent = 'Adicionar Proposta ao Banco';
      document.getElementById('genericModalBody').innerHTML = `
        <form id="customPromptForm" class="stack-form">
          <div class="form-group">
            <label>Eixo temático</label>
            <select id="cpAxis">
              <option>Educação</option><option>Saúde</option><option>Tecnologia</option><option>Meio ambiente</option>
              <option>Cultura</option><option>Cidadania</option><option>Desigualdade social</option><option>Direitos humanos</option>
              <option>Trabalho</option><option>Segurança</option><option>Sociedade</option><option>Outros temas relevantes</option>
            </select>
          </div>
          <div class="form-group">
            <label>Título da proposta</label>
            <input type="text" id="cpTitle" required placeholder="Frase temática estilo ENEM" />
          </div>
          <div class="form-group">
            <label>Contextualização breve</label>
            <textarea id="cpContext" rows="2"></textarea>
          </div>
          <button type="submit" class="btn btn-primary btn-block">Salvar Proposta</button>
        </form>
      `;
      modal.classList.add('open');
      document.getElementById('customPromptForm').addEventListener('submit', (ev) => {
        ev.preventDefault();
        state.customPrompts.unshift({
          id: uid('cp'),
          eixo: document.getElementById('cpAxis').value,
          titulo: document.getElementById('cpTitle').value.trim(),
          contexto: document.getElementById('cpContext').value.trim()
        });
        saveState();
        modal.classList.remove('open');
        renderEssayBank();
        showToast('Nova proposta adicionada ao banco.');
      });
    });

    // Reviews add modal
    document.getElementById('openAddReviewBtn').addEventListener('click', () => {
      const modal = document.getElementById('genericModalBackdrop');
      document.getElementById('genericModalTitle').textContent = 'Agendar Revisão de Conteúdo';
      document.getElementById('genericModalBody').innerHTML = `
        <form id="addReviewForm" class="stack-form">
          <div class="form-group">
            <label>Conteúdo do catálogo</label>
            <select id="revTopicSelect">
              ${ENEM_CATALOG.map((t) => `<option value="${t.id}">[${escapeHTML(t.disciplina)}] ${escapeHTML(t.nome)}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Data prevista da revisão</label>
            <input type="date" id="revDateInput" value="${todayISO()}" required />
          </div>
          <div class="form-group">
            <label>Dificuldades / Foco da revisão</label>
            <input type="text" id="revNoteInput" placeholder="Ex: Refazer exercícios de aplicação" />
          </div>
          <button type="submit" class="btn btn-primary btn-block">Agendar Revisão</button>
        </form>
      `;
      modal.classList.add('open');
      document.getElementById('addReviewForm').addEventListener('submit', (ev) => {
        ev.preventDefault();
        const t = getCatalogTopic(document.getElementById('revTopicSelect').value);
        state.reviews.push({
          id: uid('rev'),
          topicId: t.id,
          topicName: t.nome,
          disciplina: t.disciplina,
          dueDate: document.getElementById('revDateInput').value || todayISO(),
          done: false,
          doneDate: '',
          difficultyNote: document.getElementById('revNoteInput').value.trim()
        });
        saveState();
        updateSidebarXP();
        modal.classList.remove('open');
        renderReviewsView();
        showToast('Revisão agendada!');
      });
    });

    // Reports month selector
    document.getElementById('reportMonthSelect').addEventListener('change', renderReportsView);

    // Settings & Backup
    document.getElementById('settingsForm').addEventListener('submit', (e) => {
      e.preventDefault();
      state.settings.studentName = document.getElementById('cfgStudentName').value.trim() || 'Estudante';
      state.settings.hoursWeekday = parseFloat(document.getElementById('cfgHoursWeekday').value) || 4.5;
      state.settings.hoursSaturday = parseFloat(document.getElementById('cfgHoursSaturday').value) || 6.0;
      state.settings.hoursSunday = parseFloat(document.getElementById('cfgHoursSunday').value) || 5.0;
      state.settings.defaultExamMin = parseInt(document.getElementById('cfgDefaultExamMin').value, 10) || 330;
      state.settings.defaultExamStart = document.getElementById('cfgDefaultExamStart').value || '13:30';
      state.settings.theme = document.getElementById('cfgTheme').value;
      state.settings.soundAlerts = document.getElementById('cfgSoundAlerts').value === 'true';

      if (!state.examClock.running && state.examClock.accumulatedMs === 0) {
        state.examClock.durationMin = state.settings.defaultExamMin;
        state.examClock.startTimeStr = state.settings.defaultExamStart;
      }

      applyTheme();
      saveState();
      showToast('Configurações salvas!');
    });

    document.getElementById('exportBackupBtn').addEventListener('click', exportBackupJSON);

    document.getElementById('importBackupInput').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const imported = JSON.parse(ev.target.result);
          if (!imported || typeof imported !== 'object' || !imported.topics) {
            throw new Error('Arquivo inválido');
          }
          const base = createDefaultState();
          state = {
            ...base,
            ...imported,
            settings: { ...DEFAULT_SETTINGS, ...(imported.settings || {}) }
          };
          saveState();
          applyTheme();
          updateSidebarXP();
          navigateTo('inicio');
          showToast('Backup restaurado com sucesso!');
        } catch (err) {
          showToast('Erro: o arquivo selecionado não é um backup válido da plataforma.');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    document.getElementById('resetSettingsOnlyBtn').addEventListener('click', () => {
      if (confirm('Deseja restaurar apenas as configurações visuais e metas para o padrão? Seus estudos serão mantidos.')) {
        state.settings = { ...DEFAULT_SETTINGS };
        applyTheme();
        saveState();
        renderSettingsView();
        showToast('Configurações restauradas ao padrão.');
      }
    });

    document.getElementById('wipeAllDataBtn').addEventListener('click', () => {
      if (confirm('ATENÇÃO: Isso apagará permanentemente todo o seu progresso, questões, redações e simulados salvos neste navegador. Deseja continuar?')) {
        localStorage.removeItem(STORAGE_KEY);
        state = createDefaultState();
        saveState();
        applyTheme();
        updateSidebarXP();
        navigateTo('inicio');
        showToast('Todos os dados foram apagados.');
      }
    });

    window.appNav = navigateTo;
  }

  // Heartbeat loop for background-accurate timers
  setInterval(() => {
    if (state.activeStudyTimer.running || getStudyTimerElapsedMs() > 0) {
      updateStudyStopwatchUI();
    }
    if (state.examClock.running) {
      updateExamClockUI();
    }
  }, 1000);

  // Register Service Worker for PWA
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./service-worker.js').catch(() => {});
    });
  }

  // Boot
  applyTheme();
  populateDisciplineFilters();
  bindEvents();
  updateSidebarXP();
  renderDashboard();
})();
