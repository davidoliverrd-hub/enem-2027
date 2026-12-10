// ============================================================================
// ENEM 2027 — PERFORMANCE & TRACKING
// app.js — Motor Principal, Persistência IndexedDB/LocalStorage,
//          Cronômetros Persistentes, Gráficos SVG Dinâmicos e Módulos Integrados
// ============================================================================

(() => {
  'use strict';

  const CAT = window.ENEM_CATALOG;
  const DB_NAME = 'Enem2027PerformanceDB';
  const DB_VERSION = 1;
  const STORE_NAME = 'appState';
  const MIRROR_KEY = 'enem2027_state_mirror_v1';
  const STUDY_TIMER_KEY = 'enem2027_study_timer_v1';
  const EXAM_TIMER_KEY = 'enem2027_exam_timer_v1';

  // --------------------------------------------------------------------------
  // 1. UTILITÁRIOS DE DATA/HORA (FUSO PERNAMBUCO / BRASIL — America/Recife)
  // --------------------------------------------------------------------------
  const TZ = 'America/Recife';

  function getRecifeNowParts(dateObj = new Date()) {
    const fmt = new Intl.DateTimeFormat('en-CA', {
      timeZone: TZ,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });
    const parts = {};
    fmt.formatToParts(dateObj).forEach((p) => {
      if (p.type !== 'literal') parts[p.type] = p.value;
    });
    const isoDate = `${parts.year}-${parts.month}-${parts.day}`;
    const localMidday = new Date(`${isoDate}T12:00:00-03:00`);
    const weekdayFmt = new Intl.DateTimeFormat('pt-BR', { timeZone: TZ, weekday: 'long' });
    const fullFmt = new Intl.DateTimeFormat('pt-BR', {
      timeZone: TZ,
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
    const weekdayRaw = weekdayFmt.format(localMidday);
    const weekdayCap = weekdayRaw.charAt(0).toUpperCase() + weekdayRaw.slice(1);
    const fullRaw = fullFmt.format(localMidday);
    const fullCap = fullRaw.charAt(0).toUpperCase() + fullRaw.slice(1);
    const isoWeek = getISOWeekNumber(localMidday);

    return {
      year: Number(parts.year),
      month: Number(parts.month),
      day: Number(parts.day),
      isoDate,
      monthKey: `${parts.year}-${parts.month}`,
      weekdayCap,
      fullDateCap: fullCap,
      isoWeek
    };
  }

  function getISOWeekNumber(d) {
    const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    const dayNum = date.getUTCDay() || 7;
    date.setUTCDate(date.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
    return Math.ceil((((date - yearStart) / 86400000) + 1) / 7);
  }

  function getWeekBoundsFromIsoDate(isoDate) {
    const d = new Date(`${isoDate}T12:00:00-03:00`);
    const day = d.getDay(); // 0=Dom, 1=Seg...
    const diffToMonday = day === 0 ? -6 : 1 - day;
    const monday = new Date(d);
    monday.setDate(d.getDate() + diffToMonday);
    const days = [];
    for (let i = 0; i < 7; i++) {
      const cur = new Date(monday);
      cur.setDate(monday.getDate() + i);
      const y = cur.getFullYear();
      const m = String(cur.getMonth() + 1).padStart(2, '0');
      const dd = String(cur.getDate()).padStart(2, '0');
      days.push(`${y}-${m}-${dd}`);
    }
    return {
      start: days[0],
      end: days[6],
      days
    };
  }

  function formatDateBR(isoDate) {
    if (!isoDate) return '—';
    const [y, m, d] = isoDate.split('-');
    if (!y || !m || !d) return isoDate;
    return `${d}/${m}/${y}`;
  }

  function formatMinutes(mins) {
    const m = Math.round(Number(mins) || 0);
    const h = Math.floor(m / 60);
    const rem = m % 60;
    if (h === 0) return `${rem}min`;
    if (rem === 0) return `${h}h`;
    return `${h}h ${String(rem).padStart(2, '0')}m`;
  }

  function formatSecondsHMS(totalSec) {
    const sec = Math.max(0, Math.floor(totalSec));
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function uid(prefix = 'id') {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // --------------------------------------------------------------------------
  // 2. ESTADO PADRÃO E CAMADA DE PERSISTÊNCIA (IndexedDB + LocalStorage Mirror)
  // --------------------------------------------------------------------------
  function getDefaultColors() {
    const map = {};
    CAT.DISCIPLINAS.forEach((d) => {
      map[d.id] = d.cor;
    });
    return map;
  }

  function createInitialState() {
    return {
      schemaVersion: 1,
      studentName: 'Robertt',
      lastUpdated: new Date().toISOString(),
      lastBackupAt: null,
      settings: {
        metasDesempenho: {
          linguagens: 40,
          humanas: 40,
          matematica: 35,
          natureza: 35,
          redacao: 960
        },
        metasHorasSemanais: {
          1: 5, // Segunda
          2: 5, // Terça
          3: 5, // Quarta
          4: 5, // Quinta
          5: 5, // Sexta
          6: 7, // Sábado (referência 6 a 8h)
          0: 5  // Domingo
        },
        frequenciaSimuladosDias: {
          janMar: 30,
          abrAgo: 21,
          setOut: 14,
          nov: 21
        },
        cronometroOficialMinutos: {
          dia1: 330, // 5h30 (13h30 às 19h00)
          dia2: 300  // 5h00 (13h30 às 18h30)
        },
        mensagemCategoria: 'ambas', // 'versiculo' | 'intelectual' | 'ambas' | 'desativado'
        alertasSonoros: true,
        coresDisciplinas: getDefaultColors(),
        eixosRedacaoCustom: []
      },
      sessions: [],
      weeklyPlans: [],
      simulados: [],
      scheduledSimulados: [],
      dismissedSuggestions: [],
      essays: [],
      errors: [],
      revisions: [],
      xpLedger: [],
      unlockedAchievements: []
    };
  }

  let appState = createInitialState();

  function openIDB() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error('IndexedDB indisponível'));
        return;
      }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'key' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function loadPersistedState() {
    let loaded = null;
    try {
      const db = await openIDB();
      loaded = await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.get('primary');
        req.onsuccess = () => resolve(req.result ? req.result.data : null);
        req.onerror = () => reject(req.error);
      });
    } catch (err) {
      console.warn('Fallback para localStorage:', err);
    }

    if (!loaded) {
      try {
        const raw = localStorage.getItem(MIRROR_KEY);
        if (raw) loaded = JSON.parse(raw);
      } catch (e) {
        console.warn('Erro ao ler mirror localStorage:', e);
      }
    }

    if (loaded && typeof loaded === 'object') {
      const base = createInitialState();
      appState = {
        ...base,
        ...loaded,
        settings: {
          ...base.settings,
          ...(loaded.settings || {}),
          metasDesempenho: { ...base.settings.metasDesempenho, ...(loaded.settings?.metasDesempenho || {}) },
          metasHorasSemanais: { ...base.settings.metasHorasSemanais, ...(loaded.settings?.metasHorasSemanais || {}) },
          frequenciaSimuladosDias: { ...base.settings.frequenciaSimuladosDias, ...(loaded.settings?.frequenciaSimuladosDias || {}) },
          cronometroOficialMinutos: { ...base.settings.cronometroOficialMinutos, ...(loaded.settings?.cronometroOficialMinutos || {}) },
          coresDisciplinas: { ...base.settings.coresDisciplinas, ...(loaded.settings?.coresDisciplinas || {}) }
        }
      };
    }
    await savePersistedState();
  }

  async function savePersistedState() {
    appState.lastUpdated = new Date().toISOString();
    try {
      localStorage.setItem(MIRROR_KEY, JSON.stringify(appState));
    } catch (e) {
      console.warn('Aviso localStorage mirror:', e);
    }
    try {
      const db = await openIDB();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        const req = store.put({ key: 'primary', data: appState });
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
    } catch (e) {
      console.warn('Aviso IndexedDB save:', e);
    }
  }

  // --------------------------------------------------------------------------
  // 3. HELPERS DE DOMÍNIO, MÉTRICAS, XP E CONQUISTAS
  // --------------------------------------------------------------------------
  function getDisciplineObj(id) {
    const found = CAT.DISCIPLINAS.find((d) => d.id === id) || {
      id,
      nome: id,
      area: 'linguagens',
      cor: '#8B5CF6'
    };
    const customColor = appState.settings.coresDisciplinas?.[id];
    return { ...found, cor: customColor || found.cor };
  }

  function renderDiscBadge(discId) {
    const d = getDisciplineObj(discId);
    return `<span class="disc-badge" style="background:${d.cor}22; border-color:${d.cor}55; color:${d.cor};">
      <span class="disc-dot" style="background:${d.cor};"></span>${escapeHtml(d.nome)}
    </span>`;
  }

  function computeGlobalStats() {
    // Sessões de estudo
    let totalMinutes = 0;
    let sessionQuestions = 0;
    let sessionHits = 0;
    let praticaMinutes = 0;
    let teoriaMinutes = 0;

    appState.sessions.forEach((s) => {
      const dur = Number(s.duracaoMin) || 0;
      totalMinutes += dur;
      const tipoObj = CAT.TIPOS_ATIVIDADE.find((t) => t.id === s.tipo);
      if (tipoObj && tipoObj.categoria === 'teoria') {
        teoriaMinutes += dur;
      } else {
        praticaMinutes += dur;
      }
      // Regra anti-duplicação: se a sessão foi gerada/vinculada a um simulado já contabilizado, não soma questões duas vezes
      if (!s.linkedSimuladoId) {
        sessionQuestions += Number(s.questoes) || 0;
        sessionHits += Number(s.acertos) || 0;
      }
    });

    // Simulados
    let simQuestions = 0;
    let simHits = 0;
    let simuladosCompletos = 0;

    appState.simulados.forEach((sim) => {
      simQuestions += Number(sim.questoesTotais) || 0;
      simHits += Number(sim.acertosTotais) || 0;
      if (sim.tipoProva === 'Completo') simuladosCompletos += 1;
      // Se o simulado não possui sessão de estudo vinculada, contabiliza seu tempo na produtividade
      if (!sim.linkedSessionId && sim.tempoMin) {
        totalMinutes += Number(sim.tempoMin) || 0;
        praticaMinutes += Number(sim.tempoMin) || 0;
      }
    });

    const totalQuestoes = sessionQuestions + simQuestions;
    const totalAcertos = sessionHits + simHits;
    const aproveitamentoGeral = totalQuestoes > 0 ? (totalAcertos / totalQuestoes) * 100 : 0;
    const totalHoras = totalMinutes / 60;

    // Redações
    const totalRedacoes = appState.essays.length;
    const somaRedacoes = appState.essays.reduce((acc, e) => acc + (Number(e.notaTotal) || 0), 0);
    const mediaRedacoes = totalRedacoes > 0 ? somaRedacoes / totalRedacoes : 0;
    const maiorRedacao = totalRedacoes > 0 ? Math.max(...appState.essays.map((e) => Number(e.notaTotal) || 0)) : 0;
    const menorRedacao = totalRedacoes > 0 ? Math.min(...appState.essays.map((e) => Number(e.notaTotal) || 0)) : 0;

    // Revisões
    const revisoesConcluidas = appState.revisions.filter((r) => r.status === 'Concluída').length;

    // Semanas consecutivas com atividade
    const weekSet = new Set();
    appState.sessions.forEach((s) => {
      if (s.data) weekSet.add(`${s.data.slice(0, 4)}-W${getISOWeekNumber(new Date(`${s.data}T12:00:00-03:00`))}`);
    });
    appState.simulados.forEach((s) => {
      if (s.data) weekSet.add(`${s.data.slice(0, 4)}-W${getISOWeekNumber(new Date(`${s.data}T12:00:00-03:00`))}`);
    });

    // XP e Nível (progressão de 250 XP por nível)
    const totalXP = appState.xpLedger.reduce((acc, item) => acc + (Number(item.xp) || 0), 0);
    const nivelAtual = Math.floor(totalXP / 250) + 1;
    const xpNivelAtualBase = (nivelAtual - 1) * 250;
    const xpProximoNivel = nivelAtual * 250;
    const xpProgressoPct = Math.min(100, ((totalXP - xpNivelAtualBase) / 250) * 100);

    return {
      totalMinutes,
      totalHoras,
      praticaMinutes,
      teoriaMinutes,
      totalQuestoes,
      totalAcertos,
      aproveitamentoGeral,
      totalSimulados: appState.simulados.length,
      simuladosCompletos,
      totalRedacoes,
      mediaRedacoes,
      maiorRedacao,
      menorRedacao,
      revisoesConcluidas,
      semanasConsecutivas: weekSet.size,
      totalXP,
      nivelAtual,
      xpProximoNivel,
      xpProgressoPct
    };
  }

  function awardXP(refKey, motivo, xpAmount) {
    if (!xpAmount || xpAmount <= 0) return;
    if (appState.xpLedger.some((x) => x.refKey === refKey)) return; // Anti-duplicação de XP
    appState.xpLedger.unshift({
      id: uid('xp'),
      refKey,
      motivo,
      xp: Math.round(xpAmount),
      data: getRecifeNowParts().isoDate,
      createdAt: new Date().toISOString()
    });
  }

  function evaluateAchievementsAndWeeklyXP() {
    const stats = computeGlobalStats();
    // Verifica meta semanal atual
    const nowParts = getRecifeNowParts();
    const week = getWeekBoundsFromIsoDate(nowParts.isoDate);
    const weekMinutes = getExecutedMinutesInRange(week.start, week.end);
    const targetWeekHours = Object.values(appState.settings.metasHorasSemanais).reduce((a, b) => a + Number(b || 0), 0);
    if (targetWeekHours > 0 && weekMinutes / 60 >= targetWeekHours) {
      awardXP(`weekly_goal_${nowParts.year}_W${nowParts.isoWeek}`, `Meta semanal alcançada (Semana ${nowParts.isoWeek})`, 100);
    }

    const updatedStats = computeGlobalStats();
    let newlyUnlocked = [];
    CAT.CONQUISTAS.forEach((c) => {
      const already = appState.unlockedAchievements.some((u) => u.id === c.id);
      if (!already && c.criterio(updatedStats)) {
        appState.unlockedAchievements.push({
          id: c.id,
          unlockedAt: new Date().toISOString()
        });
        newlyUnlocked.push(c.titulo);
      }
    });

    if (newlyUnlocked.length > 0) {
      showToast(`Conquista desbloqueada: ${newlyUnlocked.join(', ')}!`);
    }
  }

  function getExecutedMinutesInRange(startIso, endIso) {
    let mins = 0;
    appState.sessions.forEach((s) => {
      if (s.data >= startIso && s.data <= endIso) {
        mins += Number(s.duracaoMin) || 0;
      }
    });
    appState.simulados.forEach((sim) => {
      if (sim.data >= startIso && sim.data <= endIso && !sim.linkedSessionId) {
        mins += Number(sim.tempoMin) || 0;
      }
    });
    return mins;
  }

  // --------------------------------------------------------------------------
  // 4. SISTEMA DE ÁUDIO (Web Audio API para Cronômetro Oficial do ENEM)
  // --------------------------------------------------------------------------
  let audioCtx = null;

  function unlockAndPlayChime(type = 'mark') {
    if (!appState.settings.alertasSonoros) return false;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return false;
      if (!audioCtx) audioCtx = new AudioContextClass();
      if (audioCtx.state === 'suspended') audioCtx.resume();

      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';

      if (type === 'end') {
        osc.frequency.setValueAtTime(587.33, now);
        osc.frequency.setValueAtTime(880, now + 0.18);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.65);
      } else {
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.14);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.45);
      }
      return true;
    } catch (e) {
      return false;
    }
  }

  // --------------------------------------------------------------------------
  // 5. CRONÔMETROS PERSISTENTES (Estudo Livre + Oficial ENEM)
  // --------------------------------------------------------------------------
  function getStudyTimerState() {
    try {
      const raw = localStorage.getItem(STUDY_TIMER_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return { running: false, startedAt: null, accumulatedSec: 0, disciplina: 'matematica', tipo: 'questoes' };
  }

  function setStudyTimerState(st) {
    localStorage.setItem(STUDY_TIMER_KEY, JSON.stringify(st));
  }

  function getStudyTimerElapsedSec() {
    const st = getStudyTimerState();
    if (st.running && st.startedAt) {
      return st.accumulatedSec + Math.floor((Date.now() - st.startedAt) / 1000);
    }
    return st.accumulatedSec || 0;
  }

  function getExamTimerState() {
    try {
      const raw = localStorage.getItem(EXAM_TIMER_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    const totalSec = (appState.settings.cronometroOficialMinutos?.dia1 || 330) * 60;
    return {
      mode: 'dia1',
      running: false,
      startedAt: null,
      elapsedBeforePauseSec: 0,
      totalDurationSec: totalSec,
      lastAlertMark: -1,
      provaId: ''
    };
  }

  function setExamTimerState(st) {
    localStorage.setItem(EXAM_TIMER_KEY, JSON.stringify(st));
  }

  function getExamTimerMetrics() {
    const st = getExamTimerState();
    let elapsed = st.elapsedBeforePauseSec || 0;
    if (st.running && st.startedAt) {
      elapsed += Math.floor((Date.now() - st.startedAt) / 1000);
    }
    const remaining = Math.max(0, st.totalDurationSec - elapsed);
    return { ...st, elapsedSec: elapsed, remainingSec: remaining };
  }

  // Loop global de verificação a cada 1s (atualiza badges no topo e alertas a cada 30 min)
  setInterval(() => {
    updateTopbarTimersAndAlerts();
    if (currentView === 'produtividade') {
      const el = document.getElementById('liveStudyClockDisplay');
      if (el) el.textContent = formatSecondsHMS(getStudyTimerElapsedSec());
    }
    if (currentView === 'simulados' && simuladosSubTab === 'cronometro') {
      const m = getExamTimerMetrics();
      const remEl = document.getElementById('officialExamRemainingDisplay');
      const elapEl = document.getElementById('officialExamElapsedDisplay');
      const barEl = document.getElementById('officialExamProgressBar');
      if (remEl) remEl.textContent = formatSecondsHMS(m.remainingSec);
      if (elapEl) elapEl.textContent = formatSecondsHMS(m.elapsedSec);
      if (barEl) {
        const pct = m.totalDurationSec > 0 ? Math.min(100, (m.elapsedSec / m.totalDurationSec) * 100) : 0;
        barEl.style.width = `${pct.toFixed(1)}%`;
      }
    }
  }, 1000);

  function updateTopbarTimersAndAlerts() {
    const container = document.getElementById('topbarActiveTimers');
    if (!container) return;
    let html = '';

    const studySt = getStudyTimerState();
    const studySec = getStudyTimerElapsedSec();
    if (studySt.running || studySec > 0) {
      html += `<button class="live-timer-indicator" onclick="window.ENEM_NAV('produtividade')" title="Abrir cronômetro de estudo">
        <span>Estudo: ${formatSecondsHMS(studySec)}</span>
      </button>`;
    }

    const examM = getExamTimerMetrics();
    if (examM.running || examM.elapsedSec > 0) {
      html += `<button class="live-timer-indicator" style="border-color:#3b82f6; background:rgba(59,130,246,0.18);" onclick="window.ENEM_OPEN_EXAM_TIMER()" title="Abrir Cronômetro Oficial ENEM">
        <span>ENEM ${examM.mode === 'dia1' ? 'Dia 1' : 'Dia 2'}: ${formatSecondsHMS(examM.remainingSec)}</span>
      </button>`;
    }

    // Verifica alertas sonoros a cada 30 minutos (1800s) do cronômetro oficial
    if (examM.running) {
      const thirtyMinBlocks = Math.floor(examM.elapsedSec / 1800);
      if (thirtyMinBlocks > 0 && thirtyMinBlocks !== examM.lastAlertMark) {
        const updated = getExamTimerState();
        updated.lastAlertMark = thirtyMinBlocks;
        setExamTimerState(updated);
        unlockAndPlayChime('mark');
        const minsPassed = thirtyMinBlocks * 30;
        showToast(`Alerta Oficial ENEM: ${formatMinutes(minsPassed)} decorridos. Restam ${formatMinutes(Math.ceil(examM.remainingSec / 60))}.`);
      }
      if (examM.remainingSec === 0) {
        const updated = getExamTimerState();
        updated.running = false;
        updated.elapsedBeforePauseSec = updated.totalDurationSec;
        updated.startedAt = null;
        setExamTimerState(updated);
        unlockAndPlayChime('end');
        showToast('Tempo oficial do simulado encerrado!');
      }
    }

    container.innerHTML = html;
  }

  // --------------------------------------------------------------------------
  // 6. GERADOR DE GRÁFICOS SVG DINÂMICOS (100% OFFLINE E RESPONSIVO)
  // --------------------------------------------------------------------------
  function renderSvgBarChart(items, options = {}) {
    if (!items || items.length === 0) {
      return `<div class="empty-state">Sem dados suficientes neste período para gerar o gráfico.</div>`;
    }
    const maxVal = options.maxVal || Math.max(...items.map((i) => i.value), 1);
    const unit = options.unit || '';
    return `<div style="display:flex; flex-direction:column; gap:10px;">
      ${items
        .map((item) => {
          const pct = Math.min(100, Math.max(0, (item.value / maxVal) * 100));
          const color = item.color || '#8B5CF6';
          return `<div>
            <div style="display:flex; justify-content:space-between; font-size:12.5px; margin-bottom:4px;">
              <span style="font-weight:600; color:var(--text-primary);">${escapeHtml(item.label)}</span>
              <span style="color:var(--text-secondary); font-weight:600;">${escapeHtml(item.displayValue || `${item.value}${unit}`)}</span>
            </div>
            <div style="width:100%; height:9px; background:var(--bg-input); border-radius:99px; overflow:hidden; border:1px solid var(--border-subtle);">
              <div style="width:${pct.toFixed(1)}%; height:100%; background:${color}; border-radius:99px; transition:width 0.4s ease;"></div>
            </div>
          </div>`;
        })
        .join('')}
    </div>`;
  }

  function renderSvgLineChart(points, options = {}) {
    if (!points || points.length === 0) {
      return `<div class="empty-state">Registre sessões ou simulados para visualizar a curva de evolução.</div>`;
    }
    const w = 640;
    const h = 210;
    const padL = 42;
    const padR = 20;
    const padT = 20;
    const padB = 34;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const maxY = options.maxY || Math.max(...points.map((p) => p.value), 10);
    const minY = options.minY || 0;
    const rangeY = Math.max(1, maxY - minY);
    const color = options.color || '#3B82F6';

    const coords = points.map((p, idx) => {
      const x = points.length === 1 ? padL + plotW / 2 : padL + (idx / (points.length - 1)) * plotW;
      const y = padT + plotH - ((p.value - minY) / rangeY) * plotH;
      return { x, y, label: p.label, value: p.value, display: p.display || String(p.value) };
    });

    const polylinePoints = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
    const areaPoints = `${coords[0].x.toFixed(1)},${padT + plotH} ${polylinePoints} ${coords[coords.length - 1].x.toFixed(1)},${padT + plotH}`;

    return `<svg viewBox="0 0 ${w} ${h}" style="width:100%; height:auto; display:block;">
      <defs>
        <linearGradient id="lineGrad_${color.replace('#', '')}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${color}" stop-opacity="0.32"/>
          <stop offset="100%" stop-color="${color}" stop-opacity="0.0"/>
        </linearGradient>
      </defs>
      <!-- Linhas de grade -->
      ${[0, 0.5, 1]
        .map((ratio) => {
          const gy = padT + plotH - ratio * plotH;
          const valLabel = Math.round(minY + ratio * rangeY);
          return `<line x1="${padL}" y1="${gy}" x2="${w - padR}" y2="${gy}" stroke="#22273a" stroke-dasharray="4 4"/>
                  <text x="${padL - 8}" y="${gy + 4}" fill="#64748b" font-size="11" text-anchor="end">${valLabel}</text>`;
        })
        .join('')}
      <!-- Área e Linha -->
      <polygon points="${areaPoints}" fill="url(#lineGrad_${color.replace('#', '')})"/>
      <polyline fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" points="${polylinePoints}"/>
      <!-- Pontos e Rótulos -->
      ${coords
        .map(
          (c) => `<circle cx="${c.x}" cy="${c.y}" r="4.5" fill="#090a0f" stroke="${color}" stroke-width="2.5"/>
                  <text x="${c.x}" y="${c.y - 10}" fill="#f8fafc" font-size="11" font-weight="600" text-anchor="middle">${escapeHtml(c.display)}</text>
                  <text x="${c.x}" y="${h - 10}" fill="#94a3b8" font-size="11" text-anchor="middle">${escapeHtml(c.label)}</text>`
        )
        .join('')}
    </svg>`;
  }

  // --------------------------------------------------------------------------
  // 7. UI HELPERS (Modal, Toast, Navegação)
  // --------------------------------------------------------------------------
  let currentView = 'dashboard';
  let simuladosSubTab = 'historico';
  let selectedPlanWeekOffset = 0;

  function showToast(msg) {
    const box = document.getElementById('toastContainer');
    if (!box) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.3s ease';
      setTimeout(() => el.remove(), 320);
    }, 3800);
  }

  function openModal(htmlContent) {
    const modal = document.getElementById('globalModal');
    const content = document.getElementById('globalModalContent');
    if (!modal || !content) return;
    content.innerHTML = htmlContent;
    modal.classList.add('open');
  }

  function closeModal() {
    const modal = document.getElementById('globalModal');
    if (modal) modal.classList.remove('open');
  }

  window.ENEM_CLOSE_MODAL = closeModal;

  window.ENEM_NAV = (viewName) => {
    currentView = viewName;
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === viewName);
    });
    const sidebar = document.getElementById('sidebar');
    if (sidebar) sidebar.classList.remove('open');
    renderCurrentView();
  };

  window.ENEM_OPEN_EXAM_TIMER = () => {
    simuladosSubTab = 'cronometro';
    window.ENEM_NAV('simulados');
  };

  function updateHeaderAndSidebarChrome() {
    const recife = getRecifeNowParts();
    const topDate = document.getElementById('topbarDateRecife');
    if (topDate) {
      topDate.textContent = `${recife.fullDateCap} • Semana ${recife.isoWeek}`;
    }

    const stats = computeGlobalStats();
    const lvlEl = document.getElementById('sidebarLevelLabel');
    const xpEl = document.getElementById('sidebarXpLabel');
    const barEl = document.getElementById('sidebarXpBar');
    if (lvlEl) lvlEl.textContent = `Nível ${stats.nivelAtual}`;
    if (xpEl) xpEl.textContent = `${stats.totalXP} / ${stats.xpProximoNivel} XP`;
    if (barEl) barEl.style.width = `${stats.xpProgressoPct.toFixed(1)}%`;
  }

  // --------------------------------------------------------------------------
  // 8. MÓDULO 1 — DASHBOARD PRINCIPAL
  // --------------------------------------------------------------------------
  function getDailyMessageForToday() {
    const catPref = appState.settings.mensagemCategoria || 'ambas';
    if (catPref === 'desativado') return null;

    const pool = CAT.MENSAGENS_DIARIAS.filter((m) => {
      if (catPref === 'versiculo') return m.categoria === 'versiculo';
      if (catPref === 'intelectual') return m.categoria === 'intelectual';
      return true;
    });
    if (pool.length === 0) return null;

    const recife = getRecifeNowParts();
    let hash = 0;
    for (let i = 0; i < recife.isoDate.length; i++) {
      hash = (hash * 31 + recife.isoDate.charCodeAt(i)) % 100000;
    }
    return pool[hash % pool.length];
  }

  function getDailyHeaderPhrase() {
    const recife = getRecifeNowParts();
    let hash = 0;
    for (let i = 0; i < recife.isoDate.length; i++) {
      hash = (hash * 17 + recife.isoDate.charCodeAt(i)) % 10000;
    }
    return CAT.FRASES_CABECALHO[hash % CAT.FRASES_CABECALHO.length];
  }

  function computeAreaPerformanceSummary() {
    const areas = ['linguagens', 'humanas', 'natureza', 'matematica'];
    const result = {};
    areas.forEach((a) => {
      result[a] = { simuladosQ: 0, simuladosH: 0, simuladosCount: 0, sessoesQ: 0, sessoesH: 0 };
    });

    appState.simulados.forEach((sim) => {
      if (sim.areasDetalhadas) {
        Object.entries(sim.areasDetalhadas).forEach(([areaId, obj]) => {
          if (result[areaId] && Number(obj.questoes) > 0) {
            result[areaId].simuladosQ += Number(obj.questoes) || 0;
            result[areaId].simuladosH += Number(obj.acertos) || 0;
            result[areaId].simuladosCount += 1;
          }
        });
      }
    });

    appState.sessions.forEach((s) => {
      if (!s.linkedSimuladoId && Number(s.questoes) > 0) {
        const dObj = getDisciplineObj(s.disciplina);
        if (result[dObj.area]) {
          result[dObj.area].sessoesQ += Number(s.questoes) || 0;
          result[dObj.area].sessoesH += Number(s.acertos) || 0;
        }
      }
    });

    return result;
  }

  function renderDashboardView() {
    const recife = getRecifeNowParts();
    const stats = computeGlobalStats();
    const dailyMsg = getDailyMessageForToday();
    const areaPerf = computeAreaPerformanceSummary();
    const metas = appState.settings.metasDesempenho;

    // Resumo da semana atual
    const week = getWeekBoundsFromIsoDate(recife.isoDate);
    const weekExecMin = getExecutedMinutesInRange(week.start, week.end);
    const weekTargetHours = Object.values(appState.settings.metasHorasSemanais).reduce((a, b) => a + Number(b || 0), 0);
    const weekPct = weekTargetHours > 0 ? Math.min(100, ((weekExecMin / 60) / weekTargetHours) * 100) : 0;

    // Próximo simulado agendado
    const upcomingSims = appState.scheduledSimulados
      .filter((s) => !s.concluido && s.data >= recife.isoDate)
      .sort((a, b) => a.data.localeCompare(b.data));
    const nextSim = upcomingSims[0] || null;

    // Revisões pendentes ou vencidas
    const pendingRevs = appState.revisions
      .filter((r) => r.status !== 'Concluída')
      .sort((a, b) => (a.dataAgendamento || '').localeCompare(b.dataAgendamento || ''));

    // Evolução mensal (questões + aproveitamento)
    const monthlyMap = {};
    appState.sessions.forEach((s) => {
      if (!s.data) return;
      const mk = s.data.slice(0, 7);
      if (!monthlyMap[mk]) monthlyMap[mk] = { q: 0, h: 0 };
      if (!s.linkedSimuladoId) {
        monthlyMap[mk].q += Number(s.questoes) || 0;
        monthlyMap[mk].h += Number(s.acertos) || 0;
      }
    });
    appState.simulados.forEach((sim) => {
      if (!sim.data) return;
      const mk = sim.data.slice(0, 7);
      if (!monthlyMap[mk]) monthlyMap[mk] = { q: 0, h: 0 };
      monthlyMap[mk].q += Number(sim.questoesTotais) || 0;
      monthlyMap[mk].h += Number(sim.acertosTotais) || 0;
    });
    const evolutionPoints = Object.keys(monthlyMap)
      .sort()
      .slice(-6)
      .map((mk) => {
        const item = monthlyMap[mk];
        const pct = item.q > 0 ? Math.round((item.h / item.q) * 100) : 0;
        return { label: mk.slice(5) + '/' + mk.slice(2, 4), value: pct, display: `${pct}% (${item.q}q)` };
      });

    // Últimas atividades (união real de sessões, simulados e redações)
    const feed = [
      ...appState.sessions.map((s) => ({
        date: s.data,
        createdAt: s.createdAt || s.data,
        title: `${getDisciplineObj(s.disciplina).nome} — ${CAT.TIPOS_ATIVIDADE.find((t) => t.id === s.tipo)?.label || s.tipo}`,
        detail: `${formatMinutes(s.duracaoMin)}${s.questoes > 0 ? ` • ${s.acertos}/${s.questoes} acertos` : ''}`,
        cor: getDisciplineObj(s.disciplina).cor
      })),
      ...appState.simulados.map((sim) => ({
        date: sim.data,
        createdAt: sim.createdAt || sim.data,
        title: `Simulado: ${sim.nome}`,
        detail: `${sim.acertosTotais}/${sim.questoesTotais} acertos (${sim.questoesTotais > 0 ? Math.round((sim.acertosTotais / sim.questoesTotais) * 100) : 0}%)`,
        cor: '#3B82F6'
      })),
      ...appState.essays.map((e) => ({
        date: e.data,
        createdAt: e.createdAt || e.data,
        title: `Redação: ${e.tema}`,
        detail: `Nota ${e.notaTotal}/1000 • Eixo: ${e.eixo}`,
        cor: '#FBBF77'
      }))
    ]
      .sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.createdAt || '').localeCompare(a.createdAt || ''))
      .slice(0, 6);

    return `
      <div class="page-header">
        <div>
          <h2 class="page-title">Olá, ${escapeHtml(appState.studentName)}!</h2>
          <p class="page-subtitle">${escapeHtml(getDailyHeaderPhrase())}</p>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
          <span class="badge-pill">${escapeHtml(recife.weekdayCap)}, ${recife.day}/${String(recife.month).padStart(2, '0')}/${recife.year}</span>
          <span class="badge-pill purple">Semana ${recife.isoWeek} • Preparação ENEM 2027</span>
          <button class="btn btn-primary btn-sm" onclick="window.ENEM_NAV('produtividade')">+ Registrar Sessão</button>
        </div>
      </div>

      ${
        dailyMsg
          ? `<div class="daily-message-card">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                <span class="badge-pill purple">Mensagem do dia • ${
                  dailyMsg.categoria === 'versiculo'
                    ? 'Versículo Bíblico'
                    : dailyMsg.categoria === 'intelectual'
                    ? 'Pensamento Intelectual'
                    : 'Reflexão de Preparação'
                }</span>
                <button class="btn btn-secondary btn-sm" onclick="window.ENEM_NAV('configuracoes')">Preferências</button>
              </div>
              <p class="daily-quote">“${escapeHtml(dailyMsg.texto)}”</p>
              <div class="daily-author">— ${escapeHtml(dailyMsg.autor)}</div>
              <div class="daily-meta-box">
                <div><strong>Contextualização:</strong> ${escapeHtml(dailyMsg.contexto)}</div>
                <div><strong>Repertório Sociocultural (Redação):</strong> ${escapeHtml(dailyMsg.repertorio)}</div>
              </div>
            </div>`
          : ''
      }

      <!-- 8 INDICADORES PRINCIPAIS -->
      <div class="grid-4" style="margin-bottom:22px;">
        <div class="kpi-card">
          <span class="kpi-label">Questões no Ano</span>
          <span class="kpi-value">${stats.totalQuestoes}</span>
          <span class="kpi-foot">${stats.totalAcertos} acertos acumulados</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Horas Acumuladas</span>
          <span class="kpi-value">${stats.totalHoras.toFixed(1)}h</span>
          <span class="kpi-foot">${formatMinutes(stats.totalMinutes)} totais</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Redações Produzidas</span>
          <span class="kpi-value">${stats.totalRedacoes}</span>
          <span class="kpi-foot">Meta referência: ${metas.redacao}+ pts</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Média das Redações</span>
          <span class="kpi-value">${stats.totalRedacoes > 0 ? Math.round(stats.mediaRedacoes) : '—'}</span>
          <span class="kpi-foot">${stats.totalRedacoes > 0 ? `Maior: ${stats.maiorRedacao} pts` : 'Aguardando 1º registro'}</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Simulados Realizados</span>
          <span class="kpi-value">${stats.totalSimulados}</span>
          <span class="kpi-foot">${stats.simuladosCompletos} completos</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Aproveitamento Geral</span>
          <span class="kpi-value">${stats.totalQuestoes > 0 ? `${stats.aproveitamentoGeral.toFixed(1)}%` : '—'}</span>
          <span class="kpi-foot">Sessões + Simulados</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">XP Acumulado</span>
          <span class="kpi-value">${stats.totalXP} XP</span>
          <span class="kpi-foot">Próximo nível em ${stats.xpProximoNivel} XP</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Nível Atual</span>
          <span class="kpi-value">Nível ${stats.nivelAtual}</span>
          <span class="kpi-foot">${appState.unlockedAchievements.length} conquistas desbloqueadas</span>
        </div>
      </div>

      <!-- GRÁFICO DE EVOLUÇÃO + PROGRESSO DAS METAS -->
      <div class="grid-2-1" style="margin-bottom:22px;">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Evolução Mensal de Aproveitamento (%)</h3>
            <span class="badge-pill blue">Dados Reais</span>
          </div>
          ${renderSvgLineChart(evolutionPoints, { minY: 0, maxY: 100, color: '#3B82F6' })}
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Progresso das Metas ENEM 2027</h3>
            <span class="badge-pill" title="As metas são referências de desempenho, não garantias de aprovação.">Referência</span>
          </div>
          <div style="display:flex; flex-direction:column; gap:12px;">
            ${['linguagens', 'humanas', 'natureza', 'matematica']
              .map((areaKey) => {
                const areaInfo = CAT.AREAS[areaKey];
                const metaAlvo = Number(metas[areaKey]) || areaInfo.metaPadrao;
                const p = areaPerf[areaKey];
                // Usa média em simulados da área (escala 45 questões); se ainda não houver simulado, projeta % das sessões sobre 45 apenas como referência
                let atualEq = 0;
                let fonteLabel = 'Sem registros ainda';
                if (p.simuladosQ > 0) {
                  atualEq = (p.simuladosH / p.simuladosQ) * 45;
                  fonteLabel = `Média simulados: ${atualEq.toFixed(1)}/45`;
                } else if (p.sessoesQ > 0) {
                  atualEq = (p.sessoesH / p.sessoesQ) * 45;
                  fonteLabel = `Ref. questões (${p.sessoesQ}q): ${atualEq.toFixed(1)}/45`;
                }
                const pct = Math.min(100, (atualEq / metaAlvo) * 100);
                return `<div>
                  <div style="display:flex; justify-content:space-between; font-size:12.5px; margin-bottom:4px;">
                    <span style="font-weight:600; color:${areaInfo.cor};">${areaInfo.sigla}</span>
                    <span style="color:var(--text-secondary);">${fonteLabel} • Meta: ${metaAlvo}+</span>
                  </div>
                  <div class="progress-track">
                    <div class="progress-fill" style="width:${pct.toFixed(1)}%; background:${areaInfo.cor};"></div>
                  </div>
                </div>`;
              })
              .join('')}

            <div>
              <div style="display:flex; justify-content:space-between; font-size:12.5px; margin-bottom:4px;">
                <span style="font-weight:600; color:#FBBF77;">Redação</span>
                <span style="color:var(--text-secondary);">${
                  stats.totalRedacoes > 0 ? `Média: ${Math.round(stats.mediaRedacoes)}/1000` : 'Sem redações ainda'
                } • Meta: ${metas.redacao}+</span>
              </div>
              <div class="progress-track">
                <div class="progress-fill" style="width:${Math.min(100, (stats.mediaRedacoes / (metas.redacao || 960)) * 100).toFixed(1)}%; background:#FBBF77;"></div>
              </div>
            </div>
            <p style="font-size:11.5px; color:var(--text-muted); margin-top:4px;">
              Nota: As metas são referências de desempenho para orientar seus estudos, não garantias de aprovação.
            </p>
          </div>
        </div>
      </div>

      <!-- RESUMO DA SEMANA + PRÓXIMO SIMULADO + REVISÕES PENDENTES -->
      <div class="grid-3" style="margin-bottom:22px;">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Resumo da Semana ${recife.isoWeek}</h3>
            <button class="btn btn-secondary btn-sm" onclick="window.ENEM_NAV('planejamento')">Planejar</button>
          </div>
          <p style="font-size:22px; font-weight:700; margin-bottom:6px;">
            ${(weekExecMin / 60).toFixed(1)}h <span style="font-size:13px; color:var(--text-secondary); font-weight:400;">/ ${weekTargetHours}h meta</span>
          </p>
          <div class="progress-track" style="margin-bottom:10px;">
            <div class="progress-fill" style="width:${weekPct.toFixed(1)}%;"></div>
          </div>
          <p style="font-size:12.5px; color:var(--text-secondary);">
            Cumprimento semanal: <strong>${weekPct.toFixed(0)}%</strong> • Período: ${formatDateBR(week.start)} a ${formatDateBR(week.end)}
          </p>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Próximo Simulado</h3>
            <button class="btn btn-secondary btn-sm" onclick="window.ENEM_NAV('simulados')">Ver Todos</button>
          </div>
          ${
            nextSim
              ? `<p style="font-weight:600; font-size:15px; margin-bottom:6px;">${escapeHtml(nextSim.titulo)}</p>
                 <p style="font-size:13px; color:var(--text-secondary); margin-bottom:10px;">Data agendada: <strong>${formatDateBR(nextSim.data)}</strong> (${escapeHtml(nextSim.origem)})</p>
                 <button class="btn btn-primary btn-sm" onclick="window.ENEM_OPEN_EXAM_TIMER()">Abrir Cronômetro Oficial</button>`
              : `<p style="font-size:13px; color:var(--text-secondary); margin-bottom:12px;">Nenhum simulado agendado no calendário ainda.</p>
                 <button class="btn btn-primary btn-sm" onclick="window.ENEM_NAV('simulados')">Agendar ou Ver Sugestão</button>`
          }
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Revisões Pendentes</h3>
            <button class="btn btn-secondary btn-sm" onclick="window.ENEM_NAV('revisoes')">Caderno</button>
          </div>
          <p style="font-size:22px; font-weight:700; margin-bottom:6px;">
            ${pendingRevs.length} <span style="font-size:13px; color:var(--text-secondary); font-weight:400;">revisões na fila</span>
          </p>
          ${
            pendingRevs.length > 0
              ? `<p style="font-size:12.5px; color:var(--text-secondary);">Próxima: <strong>${escapeHtml(pendingRevs[0].conteudo)}</strong> (${formatDateBR(pendingRevs[0].dataAgendamento)})</p>`
              : `<p style="font-size:12.5px; color:var(--text-secondary);">Registre dificuldades no Caderno de Erros para programar revisões.</p>`
          }
        </div>
      </div>

      <!-- ÚLTIMAS ATIVIDADES REALIZADAS -->
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Últimas Atividades Realizadas</h3>
          <span class="badge-pill">Histórico Recente</span>
        </div>
        ${
          feed.length === 0
            ? `<div class="empty-state">Nenhuma atividade registrada ainda. Comece registrando uma sessão de estudo, simulado ou redação!</div>`
            : `<div class="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Data</th>
                      <th>Atividade</th>
                      <th>Desempenho / Duração</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${feed
                      .map(
                        (item) => `<tr>
                          <td>${formatDateBR(item.date)}</td>
                          <td><span class="disc-dot" style="display:inline-block; background:${item.cor}; margin-right:8px;"></span><strong>${escapeHtml(item.title)}</strong></td>
                          <td style="color:var(--text-secondary);">${escapeHtml(item.detail)}</td>
                        </tr>`
                      )
                      .join('')}
                  </tbody>
                </table>
              </div>`
        }
      </div>
    `;
  }

  // --------------------------------------------------------------------------
  // 9. MÓDULO 2 — PLANEJAMENTO SEMANAL FLEXÍVEL
  // --------------------------------------------------------------------------
  function renderPlanejamentoView() {
    const recife = getRecifeNowParts();
    const baseDate = new Date(`${recife.isoDate}T12:00:00-03:00`);
    baseDate.setDate(baseDate.getDate() + selectedPlanWeekOffset * 7);
    const targetIso = baseDate.toISOString().slice(0, 10);
    const week = getWeekBoundsFromIsoDate(targetIso);
    const weekNum = getISOWeekNumber(baseDate);

    const dayNames = ['Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado', 'Domingo'];
    const dayDowMap = [1, 2, 3, 4, 5, 6, 0];

    let totalPlannedMin = 0;
    let totalTargetWeekMin = 0;

    week.days.forEach((dIso, idx) => {
      const dow = dayDowMap[idx];
      totalTargetWeekMin += (Number(appState.settings.metasHorasSemanais[dow]) || 0) * 60;
      appState.weeklyPlans
        .filter((p) => p.data === dIso)
        .forEach((p) => {
          totalPlannedMin += Number(p.duracaoMin) || 0;
        });
    });

    const totalExecMin = getExecutedMinutesInRange(week.start, week.end);
    const refBasisMin = totalPlannedMin > 0 ? totalPlannedMin : totalTargetWeekMin;
    const cumprimentoPct = refBasisMin > 0 ? Math.min(100, (totalExecMin / refBasisMin) * 100) : 0;
    const diffMin = totalExecMin - refBasisMin;

    return `
      <div class="page-header">
        <div>
          <h2 class="page-title">Planejamento Semanal Flexível</h2>
          <p class="page-subtitle">Semana ${weekNum} (${formatDateBR(week.start)} a ${formatDateBR(week.end)}) • Organize suas metas sem engessar sua rotina.</p>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button class="btn btn-secondary btn-sm" onclick="window.ENEM_PLAN_WEEK(-1)">← Semana Anterior</button>
          <button class="btn btn-secondary btn-sm" onclick="window.ENEM_PLAN_WEEK(0)">Semana Atual</button>
          <button class="btn btn-secondary btn-sm" onclick="window.ENEM_PLAN_WEEK(1)">Próxima Semana →</button>
          <button class="btn btn-primary btn-sm" onclick="window.ENEM_OPEN_PLAN_MODAL()">+ Nova Atividade Planejada</button>
        </div>
      </div>

      <!-- COMPARATIVO PLANEJAMENTO VS EXECUÇÃO -->
      <div class="grid-4" style="margin-bottom:20px;">
        <div class="kpi-card">
          <span class="kpi-label">Meta Base da Semana</span>
          <span class="kpi-value">${(totalTargetWeekMin / 60).toFixed(1)}h</span>
          <span class="kpi-foot">Configurável (ref. 36–38h)</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Horas Planejadas</span>
          <span class="kpi-value">${(totalPlannedMin / 60).toFixed(1)}h</span>
          <span class="kpi-foot">${formatMinutes(totalPlannedMin)} distribuídos</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Horas Realizadas</span>
          <span class="kpi-value">${(totalExecMin / 60).toFixed(1)}h</span>
          <span class="kpi-foot">Inclui sessões e simulados</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Cumprimento</span>
          <span class="kpi-value">${cumprimentoPct.toFixed(0)}%</span>
          <span class="kpi-foot">${diffMin >= 0 ? `+${formatMinutes(diffMin)} além da referência` : `${formatMinutes(Math.abs(diffMin))} restantes para a meta`}</span>
        </div>
      </div>

      <div class="card" style="margin-bottom:18px; padding:14px 18px;">
        <p style="font-size:13px; color:var(--text-secondary);">
          <strong>Orientação flexível:</strong> Quando houver simulado completo na semana, o tempo de prova é contabilizado automaticamente nas horas realizadas e substitui o estudo comum daquele período. Ajuste atividades livremente conforme o ritmo das aulas do cursinho.
        </p>
      </div>

      <!-- GRADE DOS 7 DIAS DA SEMANA -->
      <div class="week-grid">
        ${week.days
          .map((dIso, idx) => {
            const dow = dayDowMap[idx];
            const metaDiaH = Number(appState.settings.metasHorasSemanais[dow]) || 0;
            const dayPlans = appState.weeklyPlans.filter((p) => p.data === dIso);
            const daySims = appState.scheduledSimulados.filter((s) => s.data === dIso);
            const dayPlannedMin = dayPlans.reduce((a, b) => a + (Number(b.duracaoMin) || 0), 0);
            const dayExecMin = getExecutedMinutesInRange(dIso, dIso);

            return `<div class="day-column">
              <div class="day-column-header">
                <div>
                  <div style="font-weight:700; font-size:13.5px;">${dayNames[idx]}</div>
                  <div style="font-size:11.5px; color:var(--text-muted);">${formatDateBR(dIso)} • Meta: ${metaDiaH}h</div>
                </div>
                <button class="btn btn-secondary btn-sm" style="padding:4px 8px;" onclick="window.ENEM_OPEN_PLAN_MODAL('${dIso}')" title="Adicionar atividade neste dia">+</button>
              </div>

              <div style="font-size:11.5px; color:var(--text-secondary); display:flex; justify-content:space-between;">
                <span>Plan: ${formatMinutes(dayPlannedMin)}</span>
                <span>Exec: ${formatMinutes(dayExecMin)}</span>
              </div>

              ${daySims
                .map(
                  (sim) => `<div class="plan-item" style="border-left-color:#3B82F6; background:rgba(59,130,246,0.1);">
                    <div style="font-size:11px; font-weight:700; color:#93c5fd;">SIMULADO AGENDADO</div>
                    <div style="font-size:12.5px; font-weight:600;">${escapeHtml(sim.titulo)}</div>
                  </div>`
                )
                .join('')}

              ${
                dayPlans.length === 0 && daySims.length === 0
                  ? `<div style="font-size:12px; color:var(--text-muted); text-align:center; margin-top:24px;">Dia livre para organizar</div>`
                  : dayPlans
                      .map((item) => {
                        const dObj = getDisciplineObj(item.disciplina);
                        const tipoLabel = CAT.TIPOS_ATIVIDADE.find((t) => t.id === item.tipo)?.label || item.tipo;
                        return `<div class="plan-item ${item.concluida ? 'done' : ''}" style="border-left-color:${dObj.cor};">
                          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:6px;">
                            <span style="font-size:11.5px; font-weight:700; color:${dObj.cor};">${escapeHtml(dObj.nome)}</span>
                            <input type="checkbox" style="width:16px; height:16px; cursor:pointer;" ${item.concluida ? 'checked' : ''} onchange="window.ENEM_TOGGLE_PLAN('${item.id}')" title="Marcar como concluída" />
                          </div>
                          <div class="plan-item-title" style="font-size:12.5px; font-weight:600;">${escapeHtml(tipoLabel)}</div>
                          ${item.descricao ? `<div style="font-size:11.5px; color:var(--text-secondary);">${escapeHtml(item.descricao)}</div>` : ''}
                          <div style="display:flex; justify-content:space-between; align-items:center; margin-top:4px; font-size:11px; color:var(--text-muted);">
                            <span>${item.horario ? `${escapeHtml(item.horario)} • ` : ''}${formatMinutes(item.duracaoMin)}</span>
                            <div style="display:flex; gap:6px;">
                              <button style="background:none; border:none; color:#93c5fd; cursor:pointer; font-size:11px;" onclick="window.ENEM_OPEN_PLAN_MODAL('${dIso}', '${item.id}')">Editar</button>
                              <button style="background:none; border:none; color:#fca5a5; cursor:pointer; font-size:11px;" onclick="window.ENEM_DELETE_PLAN('${item.id}')">Excluir</button>
                            </div>
                          </div>
                        </div>`;
                      })
                      .join('')
              }
            </div>`;
          })
          .join('')}
      </div>
    `;
  }

  window.ENEM_PLAN_WEEK = (delta) => {
    if (delta === 0) selectedPlanWeekOffset = 0;
    else selectedPlanWeekOffset += delta;
    renderCurrentView();
  };

  window.ENEM_OPEN_PLAN_MODAL = (defaultDate = '', editId = '') => {
    const recife = getRecifeNowParts();
    const existing = editId ? appState.weeklyPlans.find((p) => p.id === editId) : null;
    const dateVal = existing ? existing.data : defaultDate || recife.isoDate;

    openModal(`
      <div class="card-header">
        <h3 class="card-title">${existing ? 'Editar Atividade Planejada' : 'Adicionar Atividade no Planejamento'}</h3>
        <button class="btn btn-secondary btn-sm" onclick="window.ENEM_CLOSE_MODAL()">Fechar</button>
      </div>
      <form id="planForm" style="display:flex; flex-direction:column; gap:14px;">
        <div class="form-grid">
          <div class="form-group">
            <label>Data</label>
            <input type="date" name="data" value="${dateVal}" required />
          </div>
          <div class="form-group">
            <label>Disciplina</label>
            <select name="disciplina" required>
              ${CAT.DISCIPLINAS.map((d) => `<option value="${d.id}" ${existing?.disciplina === d.id ? 'selected' : ''}>${escapeHtml(d.nome)}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Tipo de Atividade</label>
            <select name="tipo" required>
              ${CAT.TIPOS_ATIVIDADE.map((t) => `<option value="${t.id}" ${existing?.tipo === t.id ? 'selected' : ''}>${escapeHtml(t.label)}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Duração Planejada (minutos)</label>
            <input type="number" name="duracaoMin" min="10" max="600" step="5" value="${existing ? existing.duracaoMin : 90}" required />
          </div>
          <div class="form-group">
            <label>Horário Previsto (opcional)</label>
            <input type="time" name="horario" value="${existing?.horario || ''}" />
          </div>
        </div>
        <div class="form-group">
          <label>Conteúdo ou Foco da Atividade (opcional)</label>
          <input type="text" name="descricao" placeholder="Ex.: Lista de 30 questões de Eletrodinâmica" value="${escapeHtml(existing?.descricao || '')}" />
        </div>
        <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:6px;">
          <button type="button" class="btn btn-secondary" onclick="window.ENEM_CLOSE_MODAL()">Cancelar</button>
          <button type="submit" class="btn btn-primary">Salvar Planejamento</button>
        </div>
      </form>
    `);

    document.getElementById('planForm').onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const payload = {
        id: existing ? existing.id : uid('plan'),
        data: fd.get('data'),
        disciplina: fd.get('disciplina'),
        tipo: fd.get('tipo'),
        duracaoMin: Number(fd.get('duracaoMin')) || 60,
        horario: fd.get('horario') || '',
        descricao: fd.get('descricao').trim(),
        concluida: existing ? existing.concluida : false
      };
      if (existing) {
        const idx = appState.weeklyPlans.findIndex((p) => p.id === existing.id);
        if (idx >= 0) appState.weeklyPlans[idx] = payload;
      } else {
        appState.weeklyPlans.push(payload);
      }
      await savePersistedState();
      closeModal();
      showToast('Planejamento atualizado com sucesso!');
      renderCurrentView();
    };
  };

  window.ENEM_TOGGLE_PLAN = async (id) => {
    const item = appState.weeklyPlans.find((p) => p.id === id);
    if (!item) return;
    item.concluida = !item.concluida;
    await savePersistedState();
    renderCurrentView();
  };

  window.ENEM_DELETE_PLAN = async (id) => {
    appState.weeklyPlans = appState.weeklyPlans.filter((p) => p.id !== id);
    await savePersistedState();
    showToast('Atividade removida do planejamento.');
    renderCurrentView();
  };

  // --------------------------------------------------------------------------
  // 10. MÓDULO 3 — PRODUTIVIDADE E SESSÕES DE ESTUDO
  // --------------------------------------------------------------------------
  function renderProdutividadeView() {
    const recife = getRecifeNowParts();
    const timerSt = getStudyTimerState();
    const elapsedSec = getStudyTimerElapsedSec();
    const stats = computeGlobalStats();

    // Proporção 70% prática vs 30% teoria
    const totalStudyMin = stats.praticaMinutes + stats.teoriaMinutes;
    const praticaPct = totalStudyMin > 0 ? Math.round((stats.praticaMinutes / totalStudyMin) * 100) : 0;
    const teoriaPct = totalStudyMin > 0 ? 100 - praticaPct : 0;

    // Horas por disciplina
    const discMinutesMap = {};
    CAT.DISCIPLINAS.forEach((d) => (discMinutesMap[d.id] = 0));
    appState.sessions.forEach((s) => {
      discMinutesMap[s.disciplina] = (discMinutesMap[s.disciplina] || 0) + (Number(s.duracaoMin) || 0);
    });
    const discBars = CAT.DISCIPLINAS.map((d) => {
      const info = getDisciplineObj(d.id);
      const mins = discMinutesMap[d.id] || 0;
      return {
        label: info.nome,
        value: Number((mins / 60).toFixed(2)),
        displayValue: formatMinutes(mins),
        color: info.cor
      };
    }).filter((x) => x.value > 0);

    // Horas por tipo de atividade
    const typeBars = CAT.TIPOS_ATIVIDADE.map((t) => {
      const mins = appState.sessions
        .filter((s) => s.tipo === t.id)
        .reduce((acc, s) => acc + (Number(s.duracaoMin) || 0), 0);
      return {
        label: t.label,
        value: Number((mins / 60).toFixed(2)),
        displayValue: formatMinutes(mins),
        color: t.categoria === 'pratica' ? '#8B5CF6' : '#3B82F6'
      };
    }).filter((x) => x.value > 0);

    const mediaDuracao = appState.sessions.length > 0 ? stats.totalMinutes / appState.sessions.length : 0;

    return `
      <div class="page-header">
        <div>
          <h2 class="page-title">Produtividade e Sessões Reais de Estudo</h2>
          <p class="page-subtitle">Registre o que você efetivamente executou, sem duplicar horas e acompanhando sua proporção 70% prática / 30% teoria.</p>
        </div>
      </div>

      <!-- CRONÔMETRO DE PRODUTIVIDADE + BALANÇO 70/30 -->
      <div class="grid-2" style="margin-bottom:22px;">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Cronômetro de Sessão de Estudo</h3>
            <span class="badge-pill purple">${timerSt.running ? 'Em andamento' : elapsedSec > 0 ? 'Pausado' : 'Pronto'}</span>
          </div>
          <div class="form-grid" style="margin-bottom:10px;">
            <div class="form-group">
              <label>Disciplina em foco</label>
              <select id="timerDiscSelect" onchange="window.ENEM_UPDATE_STUDY_TIMER_META()">
                ${CAT.DISCIPLINAS.map((d) => `<option value="${d.id}" ${timerSt.disciplina === d.id ? 'selected' : ''}>${escapeHtml(d.nome)}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label>Tipo de atividade</label>
              <select id="timerTipoSelect" onchange="window.ENEM_UPDATE_STUDY_TIMER_META()">
                ${CAT.TIPOS_ATIVIDADE.map((t) => `<option value="${t.id}" ${timerSt.tipo === t.id ? 'selected' : ''}>${escapeHtml(t.label)}</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="timer-display-giant" id="liveStudyClockDisplay">${formatSecondsHMS(elapsedSec)}</div>

          <div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap;">
            ${
              !timerSt.running
                ? `<button class="btn btn-primary" onclick="window.ENEM_STUDY_TIMER_ACTION('start')">${elapsedSec > 0 ? 'Retomar' : 'Iniciar'}</button>`
                : `<button class="btn btn-secondary" onclick="window.ENEM_STUDY_TIMER_ACTION('pause')">Pausar</button>`
            }
            <button class="btn btn-success" ${elapsedSec < 60 ? 'disabled' : ''} onclick="window.ENEM_STUDY_TIMER_ACTION('finish')">Finalizar e Preencher Registro</button>
            <button class="btn btn-danger btn-sm" ${elapsedSec === 0 ? 'disabled' : ''} onclick="window.ENEM_STUDY_TIMER_ACTION('reset')">Zerar</button>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Balanço Metodológico (Meta: 70% Questões / 30% Teoria)</h3>
            <span class="badge-pill blue">${appState.sessions.length} sessões</span>
          </div>
          <div class="grid-2" style="margin-bottom:14px;">
            <div class="kpi-card">
              <span class="kpi-label">Prática / Questões / Revisão</span>
              <span class="kpi-value" style="color:#8B5CF6;">${praticaPct}%</span>
              <span class="kpi-foot">${formatMinutes(stats.praticaMinutes)} acumulados</span>
            </div>
            <div class="kpi-card">
              <span class="kpi-label">Aulas Cursinho / Teoria</span>
              <span class="kpi-value" style="color:#3B82F6;">${teoriaPct}%</span>
              <span class="kpi-foot">${formatMinutes(stats.teoriaMinutes)} acumulados</span>
            </div>
          </div>
          <div class="progress-track" style="height:12px; margin-bottom:12px;">
            <div style="width:${praticaPct}%; height:100%; background:#8B5CF6; float:left;"></div>
            <div style="width:${teoriaPct}%; height:100%; background:#3B82F6; float:left;"></div>
          </div>
          <p style="font-size:12.5px; color:var(--text-secondary);">
            Duração média por sessão: <strong>${formatMinutes(mediaDuracao)}</strong> • Regra anti-duplicação ativa: tempo e questões da mesma sessão são consolidados sem soma dupla.
          </p>
        </div>
      </div>

      <!-- FORMULÁRIO DE REGISTRO DE SESSÃO -->
      <div class="card" style="margin-bottom:22px;">
        <div class="card-header">
          <h3 class="card-title">Registrar Sessão de Estudo</h3>
          <span class="badge-pill">Registro Manual ou Pós-Cronômetro</span>
        </div>
        <form id="sessionForm" style="display:flex; flex-direction:column; gap:14px;">
          <div class="form-grid">
            <div class="form-group">
              <label>Data</label>
              <input type="date" name="data" id="sessData" value="${recife.isoDate}" required />
            </div>
            <div class="form-group">
              <label>Disciplina</label>
              <select name="disciplina" id="sessDisciplina" onchange="window.ENEM_UPDATE_TOPIC_DATALIST(this.value, 'sessTopicList')" required>
                ${CAT.DISCIPLINAS.map((d) => `<option value="${d.id}">${escapeHtml(d.nome)}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label>Tipo de Atividade</label>
              <select name="tipo" id="sessTipo" required>
                ${CAT.TIPOS_ATIVIDADE.map((t) => `<option value="${t.id}">${escapeHtml(t.label)}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label>Horário Início (opcional)</label>
              <input type="time" name="inicio" id="sessInicio" onchange="window.ENEM_CALC_SESSION_DURATION()" />
            </div>
            <div class="form-group">
              <label>Horário Término (opcional)</label>
              <input type="time" name="termino" id="sessTermino" onchange="window.ENEM_CALC_SESSION_DURATION()" />
            </div>
            <div class="form-group">
              <label>Duração Real (minutos)</label>
              <input type="number" name="duracaoMin" id="sessDuracao" min="1" max="720" value="60" required />
            </div>
            <div class="form-group">
              <label>Questões Resolvidas</label>
              <input type="number" name="questoes" id="sessQuestoes" min="0" max="500" value="0" />
            </div>
            <div class="form-group">
              <label>Acertos</label>
              <input type="number" name="acertos" id="sessAcertos" min="0" max="500" value="0" />
            </div>
            <div class="form-group">
              <label>Erros (auto se vazio)</label>
              <input type="number" name="erros" id="sessErros" min="0" max="500" placeholder="Auto" />
            </div>
          </div>

          <div class="form-grid">
            <div class="form-group">
              <label>Conteúdo Estudado (opcional)</label>
              <input type="text" name="conteudo" list="sessTopicList" placeholder="Selecione ou digite o assunto..." />
              <datalist id="sessTopicList">
                ${(CAT.CONTEUDOS_POR_DISCIPLINA.matematica || []).map((c) => `<option value="${escapeHtml(c)}"></option>`).join('')}
              </datalist>
            </div>
            <div class="form-group">
              <label>Observações (opcional)</label>
              <input type="text" name="observacoes" placeholder="Ex.: Lista do módulo Fernanda Pessoa, revisão de fórmulas..." />
            </div>
          </div>

          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
            <label style="display:inline-flex; align-items:center; gap:8px; font-size:12.5px; color:var(--text-secondary); cursor:pointer;">
              <input type="checkbox" name="linkedSimulado" style="width:16px; height:16px;" />
              Estas questões já foram registradas no módulo de Simulados (evitar soma dupla de questões)
            </label>
            <button type="submit" class="btn btn-primary">Salvar Sessão de Estudo</button>
          </div>
        </form>
      </div>

      <!-- GRÁFICOS DE DEDICAÇÃO -->
      <div class="grid-2" style="margin-bottom:22px;">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Dedicação por Disciplina (Color Code Fixo)</h3>
          </div>
          ${renderSvgBarChart(discBars)}
        </div>
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Horas por Tipo de Atividade</h3>
          </div>
          ${renderSvgBarChart(typeBars)}
        </div>
      </div>

      <!-- HISTÓRICO DE SESSÕES -->
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Histórico de Sessões Registradas</h3>
          <span class="badge-pill">${appState.sessions.length} registros</span>
        </div>
        ${
          appState.sessions.length === 0
            ? `<div class="empty-state">Nenhuma sessão registrada ainda.</div>`
            : `<div class="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Data</th>
                      <th>Disciplina</th>
                      <th>Atividade</th>
                      <th>Duração</th>
                      <th>Questões / Acertos</th>
                      <th>Conteúdo</th>
                      <th>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${[...appState.sessions]
                      .sort((a, b) => (b.data || '').localeCompare(a.data || ''))
                      .map((s) => {
                        const tipoLabel = CAT.TIPOS_ATIVIDADE.find((t) => t.id === s.tipo)?.label || s.tipo;
                        const pct = s.questoes > 0 ? Math.round((s.acertos / s.questoes) * 100) : null;
                        return `<tr>
                          <td>${formatDateBR(s.data)}</td>
                          <td>${renderDiscBadge(s.disciplina)}</td>
                          <td>${escapeHtml(tipoLabel)}</td>
                          <td><strong>${formatMinutes(s.duracaoMin)}</strong></td>
                          <td>${s.questoes > 0 ? `${s.acertos}/${s.questoes} (${pct}%)` : '—'}</td>
                          <td style="color:var(--text-secondary);">${escapeHtml(s.conteudo || '—')}</td>
                          <td><button class="btn btn-danger btn-sm" onclick="window.ENEM_DELETE_SESSION('${s.id}')">Excluir</button></td>
                        </tr>`;
                      })
                      .join('')}
                  </tbody>
                </table>
              </div>`
        }
      </div>
    `;
  }

  window.ENEM_UPDATE_STUDY_TIMER_META = () => {
    const st = getStudyTimerState();
    const dSel = document.getElementById('timerDiscSelect');
    const tSel = document.getElementById('timerTipoSelect');
    if (dSel) st.disciplina = dSel.value;
    if (tSel) st.tipo = tSel.value;
    setStudyTimerState(st);
  };

  window.ENEM_STUDY_TIMER_ACTION = (action) => {
    const st = getStudyTimerState();
    if (action === 'start') {
      if (!st.running) {
        st.running = true;
        st.startedAt = Date.now();
        setStudyTimerState(st);
      }
    } else if (action === 'pause') {
      if (st.running) {
        st.accumulatedSec = getStudyTimerElapsedSec();
        st.running = false;
        st.startedAt = null;
        setStudyTimerState(st);
      }
    } else if (action === 'reset') {
      setStudyTimerState({
        running: false,
        startedAt: null,
        accumulatedSec: 0,
        disciplina: st.disciplina,
        tipo: st.tipo
      });
    } else if (action === 'finish') {
      const totalSec = getStudyTimerElapsedSec();
      const mins = Math.max(1, Math.round(totalSec / 60));
      setStudyTimerState({
        running: false,
        startedAt: null,
        accumulatedSec: 0,
        disciplina: st.disciplina,
        tipo: st.tipo
      });
      renderCurrentView();
      const dEl = document.getElementById('sessDisciplina');
      const tEl = document.getElementById('sessTipo');
      const durEl = document.getElementById('sessDuracao');
      if (dEl) dEl.value = st.disciplina;
      if (tEl) tEl.value = st.tipo;
      if (durEl) durEl.value = mins;
      showToast(`Cronômetro finalizado (${formatMinutes(mins)}). Complete os detalhes e clique em Salvar Sessão!`);
      return;
    }
    renderCurrentView();
  };

  window.ENEM_UPDATE_TOPIC_DATALIST = (discId, listId) => {
    const dl = document.getElementById(listId);
    if (!dl) return;
    const topics = CAT.CONTEUDOS_POR_DISCIPLINA[discId] || [];
    dl.innerHTML = topics.map((c) => `<option value="${escapeHtml(c)}"></option>`).join('');
  };

  window.ENEM_CALC_SESSION_DURATION = () => {
    const ini = document.getElementById('sessInicio')?.value;
    const fim = document.getElementById('sessTermino')?.value;
    const durEl = document.getElementById('sessDuracao');
    if (!ini || !fim || !durEl) return;
    const [h1, m1] = ini.split(':').map(Number);
    const [h2, m2] = fim.split(':').map(Number);
    let diff = (h2 * 60 + m2) - (h1 * 60 + m1);
    if (diff < 0) diff += 24 * 60;
    if (diff > 0) durEl.value = diff;
  };

  window.ENEM_DELETE_SESSION = async (id) => {
    appState.sessions = appState.sessions.filter((s) => s.id !== id);
    await savePersistedState();
    showToast('Sessão removida.');
    renderCurrentView();
  };

  function bindSessionFormEvents() {
    const form = document.getElementById('sessionForm');
    if (!form) return;
    form.onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const questoes = Number(fd.get('questoes')) || 0;
      const acertos = Number(fd.get('acertos')) || 0;
      const errosRaw = fd.get('erros');
      const erros = errosRaw !== '' && errosRaw !== null ? Number(errosRaw) : Math.max(0, questoes - acertos);

      if (acertos > questoes) {
        showToast('Erro de validação: o número de acertos não pode ser maior que o total de questões.');
        return;
      }

      const duracaoMin = Number(fd.get('duracaoMin')) || 0;
      const linkedSim = fd.get('linkedSimulado') === 'on';
      const sessionObj = {
        id: uid('sess'),
        data: fd.get('data'),
        disciplina: fd.get('disciplina'),
        tipo: fd.get('tipo'),
        inicio: fd.get('inicio') || '',
        termino: fd.get('termino') || '',
        duracaoMin,
        questoes,
        acertos,
        erros,
        conteudo: fd.get('conteudo').trim(),
        observacoes: fd.get('observacoes').trim(),
        linkedSimuladoId: linkedSim ? 'manual_linked' : null,
        createdAt: new Date().toISOString()
      };

      appState.sessions.push(sessionObj);

      // XP equilibrado: 20 XP por hora + 1 XP por questão não duplicada
      const xpTempo = Math.round((duracaoMin / 60) * 20);
      const xpQuest = linkedSim ? 0 : questoes * 1;
      awardXP(`sess_${sessionObj.id}`, `Sessão de ${getDisciplineObj(sessionObj.disciplina).nome}`, xpTempo + xpQuest);
      evaluateAchievementsAndWeeklyXP();

      await savePersistedState();
      showToast('Sessão de estudo registrada com sucesso!');
      renderCurrentView();
    };
  }

  // --------------------------------------------------------------------------
  // 11. MÓDULO 4 — SIMULADOS, PROVAS OFICIAIS, PLANEJADOR E CRONÔMETRO OFICIAL
  // --------------------------------------------------------------------------
  function renderSimuladosView() {
    return `
      <div class="page-header">
        <div>
          <h2 class="page-title">Simulados, Provas Oficiais &amp; Cronômetro ENEM</h2>
          <p class="page-subtitle">Acompanhe simulados completos e por área, organize provas oficiais desde 2022 e simule o tempo oficial de prova.</p>
        </div>
      </div>

      <div class="tabs-bar">
        <button class="tab-btn ${simuladosSubTab === 'historico' ? 'active' : ''}" onclick="window.ENEM_SET_SIM_TAB('historico')">Registrar &amp; Histórico</button>
        <button class="tab-btn ${simuladosSubTab === 'oficiais' ? 'active' : ''}" onclick="window.ENEM_SET_SIM_TAB('oficiais')">Banco de Provas Oficiais (2022+)</button>
        <button class="tab-btn ${simuladosSubTab === 'planejador' ? 'active' : ''}" onclick="window.ENEM_SET_SIM_TAB('planejador')">Planejador Inteligente &amp; Calendário</button>
        <button class="tab-btn ${simuladosSubTab === 'cronometro' ? 'active' : ''}" onclick="window.ENEM_SET_SIM_TAB('cronometro')">Cronômetro Oficial do ENEM</button>
      </div>

      ${
        simuladosSubTab === 'historico'
          ? renderSimuladosHistoricoSubTab()
          : simuladosSubTab === 'oficiais'
          ? renderSimuladosOficiaisSubTab()
          : simuladosSubTab === 'planejador'
          ? renderSimuladosPlanejadorSubTab()
          : renderSimuladosCronometroSubTab()
      }
    `;
  }

  window.ENEM_SET_SIM_TAB = (tab) => {
    simuladosSubTab = tab;
    renderCurrentView();
  };

  function renderSimuladosHistoricoSubTab() {
    const recife = getRecifeNowParts();
    const sortedSims = [...appState.simulados].sort((a, b) => (b.data || '').localeCompare(a.data || ''));

    // Gráfico de evolução percentual
    const simPoints = [...appState.simulados]
      .sort((a, b) => (a.data || '').localeCompare(b.data || ''))
      .map((s) => {
        const pct = s.questoesTotais > 0 ? Math.round((s.acertosTotais / s.questoesTotais) * 100) : 0;
        return { label: formatDateBR(s.data).slice(0, 5), value: pct, display: `${pct}%` };
      });

    // Comparação entre origens/aplicações
    const origens = ['ENEM Oficial', 'Simulado Fernanda Pessoa', 'Simulado Personalizado', 'Outras Plataformas'];
    const origemBars = origens
      .map((orig) => {
        const list = appState.simulados.filter((s) => s.origem === orig);
        if (list.length === 0) return null;
        const totQ = list.reduce((a, b) => a + (Number(b.questoesTotais) || 0), 0);
        const totH = list.reduce((a, b) => a + (Number(b.acertosTotais) || 0), 0);
        const pct = totQ > 0 ? Math.round((totH / totQ) * 100) : 0;
        return { label: `${orig} (${list.length})`, value: pct, displayValue: `${pct}%`, color: '#8B5CF6' };
      })
      .filter(Boolean);

    return `
      <!-- FORMULÁRIO DE REGISTRO DE SIMULADO -->
      <div class="card" style="margin-bottom:22px;">
        <div class="card-header">
          <h3 class="card-title">Registrar Resultado de Simulado</h3>
          <span class="badge-pill blue">Acertos e Percentuais Reais (Sem TRI fictícia)</span>
        </div>
        <form id="simuladoForm" style="display:flex; flex-direction:column; gap:14px;">
          <div class="form-grid">
            <div class="form-group">
              <label>Nome do Simulado</label>
              <input type="text" name="nome" id="simNomeInput" placeholder="Ex.: Simulado 01 Fernanda Pessoa ou ENEM 2024 Regular Dia 1" required />
            </div>
            <div class="form-group">
              <label>Origem</label>
              <select name="origem" id="simOrigemSelect" required>
                <option value="Simulado Fernanda Pessoa">Simulado do cursinho Fernanda Pessoa</option>
                <option value="ENEM Oficial">ENEM oficial</option>
                <option value="Simulado Personalizado">Simulado personalizado</option>
                <option value="Outras Plataformas">Outras plataformas</option>
              </select>
            </div>
            <div class="form-group">
              <label>Vincular Prova Oficial (opcional)</label>
              <select name="officialProvaId" id="simOfficialSelect">
                <option value="">— Não vinculada / Simulado de cursinho —</option>
                ${CAT.PROVAS_OFICIAIS.map((p) => `<option value="${p.id}">${escapeHtml(p.nome)}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label>Data de Realização</label>
              <input type="date" name="data" value="${recife.isoDate}" required />
            </div>
            <div class="form-group">
              <label>Tipo de Prova</label>
              <select name="tipoProva" required>
                <option value="Completo">Simulado Completo (Dia 1 ou Dia 2 ou 180q)</option>
                <option value="Por Área">Simulado por Área</option>
              </select>
            </div>
            <div class="form-group">
              <label>Aplicação</label>
              <select name="aplicacao">
                <option value="Aplicação Regular">Aplicação regular</option>
                <option value="Segunda Aplicação">Segunda aplicação</option>
                <option value="ENEM PPL">ENEM PPL</option>
                <option value="Cursinho / Inédita">Cursinho / Inédita</option>
              </select>
            </div>
            <div class="form-group">
              <label>Dia de Prova</label>
              <select name="diaProva">
                <option value="Dia 1">Dia 1 (Linguagens, Humanas e Redação)</option>
                <option value="Dia 2">Dia 2 (Natureza e Matemática)</option>
                <option value="Completo (2 Dias)">Completo (2 Dias)</option>
                <option value="Área Específica">Área Específica</option>
              </select>
            </div>
            <div class="form-group">
              <label>Tempo Utilizado (minutos)</label>
              <input type="number" name="tempoMin" id="simTempoInput" min="10" max="720" value="300" required />
            </div>
          </div>

          <!-- DESEMPENHO POR ÁREA DO CONHECIMENTO -->
          <div style="background:var(--bg-surface); border:1px solid var(--border-subtle); border-radius:var(--radius-md); padding:14px;">
            <div style="font-size:13px; font-weight:700; margin-bottom:10px; color:var(--text-primary);">
              Detalhamento por Área do Conhecimento (Preencha apenas as áreas presentes neste simulado)
            </div>
            <div class="form-grid">
              <div class="form-group">
                <label style="color:#FACC15;">Linguagens (Acertos / Total)</label>
                <div style="display:flex; gap:6px;">
                  <input type="number" name="ling_h" min="0" max="45" placeholder="Acertos" />
                  <input type="number" name="ling_q" min="0" max="45" placeholder="Total (ex: 45)" />
                </div>
              </div>
              <div class="form-group">
                <label style="color:#FB923C;">Ciências Humanas (Acertos / Total)</label>
                <div style="display:flex; gap:6px;">
                  <input type="number" name="hum_h" min="0" max="45" placeholder="Acertos" />
                  <input type="number" name="hum_q" min="0" max="45" placeholder="Total (ex: 45)" />
                </div>
              </div>
              <div class="form-group">
                <label style="color:#22C55E;">Ciências da Natureza (Acertos / Total)</label>
                <div style="display:flex; gap:6px;">
                  <input type="number" name="nat_h" min="0" max="45" placeholder="Acertos" />
                  <input type="number" name="nat_q" min="0" max="45" placeholder="Total (ex: 45)" />
                </div>
              </div>
              <div class="form-group">
                <label style="color:#8B5CF6;">Matemática (Acertos / Total)</label>
                <div style="display:flex; gap:6px;">
                  <input type="number" name="mat_h" min="0" max="45" placeholder="Acertos" />
                  <input type="number" name="mat_q" min="0" max="45" placeholder="Total (ex: 45)" />
                </div>
              </div>
              <div class="form-group">
                <label style="color:#FBBF77;">Nota Redação (opcional, 0–1000)</label>
                <input type="number" name="notaRedacao" min="0" max="1000" step="20" placeholder="Se houve redação" />
              </div>
              <div class="form-group">
                <label>Nota TRI Oficial (opcional, se divulgada)</label>
                <input type="number" name="notaTriOficial" min="0" max="1000" step="0.1" placeholder="Nunca estimada automaticamente" />
              </div>
            </div>
          </div>

          <div class="form-grid">
            <div class="form-group">
              <label>Conteúdos com maior dificuldade (separados por vírgula — alimenta o Caderno de Erros)</label>
              <input type="text" name="dificuldades" placeholder="Ex.: Porcentagem, Eletrodinâmica, Estequiometria" />
            </div>
            <div class="form-group">
              <label>Disciplina principal das dificuldades (para o Caderno de Erros)</label>
              <select name="dificuldadeDisciplina">
                ${CAT.DISCIPLINAS.map((d) => `<option value="${d.id}">${escapeHtml(d.nome)}</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="form-group">
            <label>Observações de Prova (gestão de tempo, cansaço, estratégia)</label>
            <textarea name="observacoes" placeholder="Anote percepções sobre ritmo de leitura, ordem das provas, etc."></textarea>
          </div>

          <div style="display:flex; justify-content:flex-end;">
            <button type="submit" class="btn btn-primary">Salvar Simulado</button>
          </div>
        </form>
      </div>

      <!-- GRÁFICOS DE SIMULADOS -->
      <div class="grid-2" style="margin-bottom:22px;">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Evolução do Aproveitamento nos Simulados (%)</h3>
          </div>
          ${renderSvgLineChart(simPoints, { minY: 0, maxY: 100, color: '#8B5CF6' })}
        </div>
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Comparação por Origem de Simulado</h3>
          </div>
          ${renderSvgBarChart(origemBars, { maxVal: 100, unit: '%' })}
        </div>
      </div>

      <!-- LISTA DE SIMULADOS REALIZADOS -->
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Histórico de Simulados</h3>
          <span class="badge-pill">${sortedSims.length} realizados</span>
        </div>
        ${
          sortedSims.length === 0
            ? `<div class="empty-state">Nenhum simulado registrado ainda.</div>`
            : `<div class="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Data</th>
                      <th>Simulado</th>
                      <th>Origem / Dia</th>
                      <th>Acertos / Total</th>
                      <th>Aproveitamento</th>
                      <th>Tempo</th>
                      <th>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${sortedSims
                      .map((s) => {
                        const pct = s.questoesTotais > 0 ? ((s.acertosTotais / s.questoesTotais) * 100).toFixed(1) : '0.0';
                        return `<tr>
                          <td>${formatDateBR(s.data)}</td>
                          <td>
                            <strong>${escapeHtml(s.nome)}</strong>
                            ${s.notaRedacao ? `<div style="font-size:11.5px; color:#FBBF77;">Redação: ${s.notaRedacao} pts</div>` : ''}
                          </td>
                          <td>${escapeHtml(s.origem)}<div style="font-size:11.5px; color:var(--text-muted);">${escapeHtml(s.aplicacao)} • ${escapeHtml(s.diaProva)}</div></td>
                          <td><strong>${s.acertosTotais} / ${s.questoesTotais}</strong></td>
                          <td><span class="badge-pill blue">${pct}%</span></td>
                          <td>${formatMinutes(s.tempoMin)}</td>
                          <td><button class="btn btn-danger btn-sm" onclick="window.ENEM_DELETE_SIMULADO('${s.id}')">Excluir</button></td>
                        </tr>`;
                      })
                      .join('')}
                  </tbody>
                </table>
              </div>`
        }
      </div>
    `;
  }

  function renderSimuladosOficiaisSubTab() {
    const anos = [2022, 2023, 2024, 2025, 2026];
    const completedIds = new Set(appState.simulados.map((s) => s.officialProvaId).filter(Boolean));

    return `
      <div class="card" style="margin-bottom:18px;">
        <div class="card-header">
          <h3 class="card-title">Banco Estruturado de Provas Oficiais do ENEM (2022–2026)</h3>
          <a href="https://www.gov.br/inep/pt-br/areas-de-atuacao/avaliacao-e-exames-educacionais/enem/provas-e-gabaritos" target="_blank" rel="noopener noreferrer" class="btn btn-blue btn-sm">Portal Oficial INEP ↗</a>
        </div>
        <p style="font-size:13px; color:var(--text-secondary);">
          Cada edição é separada entre <strong>Aplicação Regular</strong>, <strong>Segunda Aplicação</strong> e <strong>ENEM PPL</strong>, com seus respectivos Dias 1 e 2. Ao registrar uma prova como realizada, ela sai automaticamente da fila de sugestões pendentes.
        </p>
      </div>

      ${anos
        .map((ano) => {
          const provasAno = CAT.PROVAS_OFICIAIS.filter((p) => p.ano === ano);
          return `<div class="card" style="margin-bottom:16px;">
            <div class="card-header">
              <h3 class="card-title">ENEM ${ano}</h3>
              <span class="badge-pill">${provasAno.filter((p) => completedIds.has(p.id)).length} / ${provasAno.length} dias realizados</span>
            </div>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Caderno / Aplicação</th>
                    <th>Dia</th>
                    <th>Áreas</th>
                    <th>Status</th>
                    <th>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  ${provasAno
                    .map((p) => {
                      const doneSim = appState.simulados.find((s) => s.officialProvaId === p.id);
                      return `<tr>
                        <td><strong>${escapeHtml(p.nome)}</strong></td>
                        <td>Dia ${p.dia} (${p.questoes}q)</td>
                        <td style="font-size:12px; color:var(--text-secondary);">${p.areas.map((a) => CAT.AREAS[a]?.sigla || a).join(', ')}</td>
                        <td>
                          ${
                            doneSim
                              ? `<span class="badge-pill success">Realizada (${doneSim.acertosTotais}/${doneSim.questoesTotais})</span>`
                              : `<span class="badge-pill">Pendente</span>`
                          }
                        </td>
                        <td style="display:flex; gap:6px; flex-wrap:wrap;">
                          <button class="btn btn-primary btn-sm" onclick="window.ENEM_START_OFFICIAL_PROVA('${p.id}', ${p.dia})">Cronômetro</button>
                          <button class="btn btn-secondary btn-sm" onclick="window.ENEM_PREFILL_OFFICIAL_SIM('${p.id}')">Registrar</button>
                        </td>
                      </tr>`;
                    })
                    .join('')}
                </tbody>
              </table>
            </div>
          </div>`;
        })
        .join('')}
    `;
  }

  function getSmartSimuladoSuggestion() {
    const recife = getRecifeNowParts();
    const completedIds = new Set(appState.simulados.map((s) => s.officialProvaId).filter(Boolean));
    const scheduledIds = new Set(appState.scheduledSimulados.map((s) => s.officialProvaId).filter(Boolean));
    const dismissed = new Set(appState.dismissedSuggestions || []);

    // Determina intervalo sugerido conforme mês atual
    const m = recife.month;
    const freq = appState.settings.frequenciaSimuladosDias;
    let intervalDays = freq.janMar || 30;
    let faseLabel = 'Base (Jan–Mar: 1 simulado/mês)';
    if (m >= 4 && m <= 8) {
      intervalDays = freq.abrAgo || 21;
      faseLabel = 'Consolidação (Abr–Ago: a cada 3 semanas)';
    } else if (m === 9 || m === 10) {
      intervalDays = freq.setOut || 14;
      faseLabel = 'Reta Final (Set–Out: a cada 2 semanas)';
    } else if (m >= 11) {
      intervalDays = freq.nov || 21;
      faseLabel = 'Ajuste Fino (Redução gradual)';
    }

    // Próximo domingo a partir de hoje
    const nowD = new Date(`${recife.isoDate}T12:00:00-03:00`);
    const daysUntilSunday = (7 - nowD.getDay()) % 7 || 7;
    const nextSunday = new Date(nowD);
    nextSunday.setDate(nowD.getDate() + daysUntilSunday);
    const suggestedDate = nextSunday.toISOString().slice(0, 10);

    // Seleciona prova oficial ainda não realizada, priorizando PPL e Aplicações Regulares recentes (ex.: 2024, 2023, 2025)
    const candidateOrder = [
      ...CAT.PROVAS_OFICIAIS.filter((p) => p.ano === 2024),
      ...CAT.PROVAS_OFICIAIS.filter((p) => p.ano === 2023),
      ...CAT.PROVAS_OFICIAIS.filter((p) => p.ano === 2025),
      ...CAT.PROVAS_OFICIAIS.filter((p) => p.ano === 2022),
      ...CAT.PROVAS_OFICIAIS.filter((p) => p.ano === 2026)
    ];

    const nextProva = candidateOrder.find(
      (p) => !completedIds.has(p.id) && !scheduledIds.has(p.id) && !dismissed.has(p.id)
    );

    const lastSim = [...appState.simulados].sort((a, b) => (b.data || '').localeCompare(a.data || ''))[0];
    return {
      prova: nextProva || null,
      suggestedDate,
      intervalDays,
      faseLabel,
      lastSimDate: lastSim ? lastSim.data : null
    };
  }

  function renderSimuladosPlanejadorSubTab() {
    const recife = getRecifeNowParts();
    const suggestion = getSmartSimuladoSuggestion();

    // Calendário do mês atual (Recife)
    const year = recife.year;
    const month = recife.month; // 1..12
    const firstDayOfMonth = new Date(`${year}-${String(month).padStart(2, '0')}-01T12:00:00-03:00`);
    const startWeekday = firstDayOfMonth.getDay(); // 0=Dom
    const daysInMonth = new Date(year, month, 0).getDate();

    const monthPrefix = `${year}-${String(month).padStart(2, '0')}`;
    const calEvents = [
      ...appState.scheduledSimulados
        .filter((s) => s.data.startsWith(monthPrefix))
        .map((s) => ({ date: s.data, title: s.titulo, status: s.concluido ? 'Concluído' : 'Agendado' })),
      ...appState.simulados
        .filter((s) => s.data.startsWith(monthPrefix))
        .map((s) => ({ date: s.data, title: s.nome, status: 'Concluído' }))
    ];

    let cellsHtml = '';
    for (let i = 0; i < startWeekday; i++) {
      cellsHtml += `<div class="cal-cell empty"></div>`;
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${monthPrefix}-${String(d).padStart(2, '0')}`;
      const isToday = iso === recife.isoDate;
      const dayEvs = calEvents.filter((e) => e.date === iso);
      cellsHtml += `<div class="cal-cell ${isToday ? 'today' : ''}">
        <div style="font-weight:700; color:${isToday ? '#c4b5fd' : 'var(--text-secondary)'};">${d}</div>
        ${dayEvs
          .map(
            (ev) => `<div class="cal-event-pill" style="background:${
              ev.status === 'Concluído' ? 'rgba(34,197,94,0.2); color:#86efac;' : 'rgba(139,92,246,0.25); color:#ddd6fe;'
            }" title="${escapeHtml(ev.title)}">${escapeHtml(ev.title)}</div>`
          )
          .join('')}
      </div>`;
    }

    return `
      <!-- SUGESTÃO INTELIGENTE (REQUER CONFIRMAÇÃO DO USUÁRIO) -->
      <div class="daily-message-card" style="margin-bottom:22px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <span class="badge-pill purple">Planejador Inteligente de Simulados</span>
          <span style="font-size:12px; color:var(--text-secondary);">${escapeHtml(suggestion.faseLabel)}</span>
        </div>
        ${
          suggestion.prova
            ? `<p style="font-size:16px; font-weight:600; margin:12px 0 6px;">
                Sugestão: “No domingo (${formatDateBR(suggestion.suggestedDate)}), você poderá realizar o <strong>${escapeHtml(suggestion.prova.nome)}</strong>.”
              </p>
              <p style="font-size:12.5px; color:var(--text-secondary); margin-bottom:14px;">
                ${suggestion.lastSimDate ? `Último simulado registrado em ${formatDateBR(suggestion.lastSimDate)}.` : 'Nenhum simulado registrado anteriormente.'} Esta prova ainda consta como pendente no seu banco oficial.
              </p>
              <div style="display:flex; gap:10px; flex-wrap:wrap;">
                <button class="btn btn-primary btn-sm" onclick="window.ENEM_ACCEPT_SIM_SUGGESTION('${suggestion.prova.id}', '${suggestion.suggestedDate}')">Aceitar e Agendar</button>
                <button class="btn btn-secondary btn-sm" onclick="window.ENEM_OPEN_SCHEDULE_SIM_MODAL('${suggestion.prova.id}', '${suggestion.suggestedDate}')">Alterar Data / Prova</button>
                <button class="btn btn-danger btn-sm" onclick="window.ENEM_DISMISS_SIM_SUGGESTION('${suggestion.prova.id}')">Recusar Sugestão</button>
              </div>`
            : `<p style="font-size:14px; margin-top:10px;">Todas as provas oficiais catalogadas já foram realizadas ou agendadas! Você pode agendar um simulado do cursinho Fernanda Pessoa abaixo.</p>`
        }
      </div>

      <!-- AGENDAR MANUALMENTE + CALENDÁRIO VISUAL -->
      <div class="grid-2-1" style="margin-bottom:22px;">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Calendário de Simulados (${String(month).padStart(2, '0')}/${year})</h3>
            <button class="btn btn-primary btn-sm" onclick="window.ENEM_OPEN_SCHEDULE_SIM_MODAL()">+ Agendar Simulado</button>
          </div>
          <div class="calendar-grid">
            <div class="cal-day-header">Dom</div>
            <div class="cal-day-header">Seg</div>
            <div class="cal-day-header">Ter</div>
            <div class="cal-day-header">Qua</div>
            <div class="cal-day-header">Qui</div>
            <div class="cal-day-header">Sex</div>
            <div class="cal-day-header">Sáb</div>
            ${cellsHtml}
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Simulados Agendados</h3>
          </div>
          ${
            appState.scheduledSimulados.length === 0
              ? `<div class="empty-state">Nenhum simulado agendado.</div>`
              : `<div style="display:flex; flex-direction:column; gap:10px;">
                  ${[...appState.scheduledSimulados]
                    .sort((a, b) => a.data.localeCompare(b.data))
                    .map(
                      (s) => `<div class="plan-item" style="border-left-color:${s.concluido ? '#22C55E' : '#8B5CF6'};">
                        <div style="display:flex; justify-content:space-between; align-items:center;">
                          <span class="badge-pill ${s.concluido ? 'success' : 'purple'}">${s.concluido ? 'Concluído' : 'Pendente'}</span>
                          <span style="font-size:12px; color:var(--text-secondary);">${formatDateBR(s.data)}</span>
                        </div>
                        <div style="font-weight:600; font-size:13.5px;">${escapeHtml(s.titulo)}</div>
                        <div style="font-size:12px; color:var(--text-muted);">${escapeHtml(s.origem)}</div>
                        <div style="display:flex; gap:8px; margin-top:4px;">
                          ${!s.concluido ? `<button class="btn btn-success btn-sm" onclick="window.ENEM_MARK_SCHEDULED_SIM_DONE('${s.id}')">Marcar Concluído</button>` : ''}
                          <button class="btn btn-danger btn-sm" onclick="window.ENEM_DELETE_SCHEDULED_SIM('${s.id}')">Remover</button>
                        </div>
                      </div>`
                    )
                    .join('')}
                </div>`
          }
        </div>
      </div>
    `;
  }

  function renderSimuladosCronometroSubTab() {
    const m = getExamTimerMetrics();
    const dia1Min = appState.settings.cronometroOficialMinutos?.dia1 || 330;
    const dia2Min = appState.settings.cronometroOficialMinutos?.dia2 || 300;
    const pct = m.totalDurationSec > 0 ? Math.min(100, (m.elapsedSec / m.totalDurationSec) * 100) : 0;

    return `
      <div class="official-exam-screen">
        <span class="badge-pill purple">Modo Simulado Oficial ENEM</span>
        <h3 style="font-size:22px; margin:12px 0 6px;">Cronômetro Oficial de Prova</h3>
        <p style="font-size:13.5px; color:var(--text-secondary); margin-bottom:20px;">
          Alertas sonoros automáticos a cada 30 minutos. A contagem permanece ativa mesmo enquanto você navega em outras abas da plataforma.
        </p>

        <div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap; margin-bottom:20px;">
          <button class="btn ${m.mode === 'dia1' ? 'btn-primary' : 'btn-secondary'}" onclick="window.ENEM_EXAM_TIMER_MODE('dia1')">
            Dia 1 (13h30–19h00 • ${formatMinutes(dia1Min)})
          </button>
          <button class="btn ${m.mode === 'dia2' ? 'btn-primary' : 'btn-secondary'}" onclick="window.ENEM_EXAM_TIMER_MODE('dia2')">
            Dia 2 (13h30–18h30 • ${formatMinutes(dia2Min)})
          </button>
          <button class="btn btn-blue" onclick="window.ENEM_TEST_EXAM_AUDIO()">Testar / Autorizar Áudio</button>
        </div>

        <div style="background:var(--bg-surface); border:1px solid var(--border-subtle); border-radius:var(--radius-md); padding:20px; margin-bottom:20px;">
          <div style="font-size:12px; text-transform:uppercase; letter-spacing:0.06em; color:var(--text-secondary);">Tempo Restante</div>
          <div class="timer-display-giant" id="officialExamRemainingDisplay">${formatSecondsHMS(m.remainingSec)}</div>

          <div class="progress-track" style="height:10px; margin:14px 0;">
            <div class="progress-fill" id="officialExamProgressBar" style="width:${pct.toFixed(1)}%;"></div>
          </div>

          <div style="display:flex; justify-content:space-around; font-size:13px; color:var(--text-secondary); flex-wrap:wrap; gap:10px;">
            <span>Horário padrão: <strong>${m.mode === 'dia1' ? '13h30 às 19h00' : '13h30 às 18h30'}</strong></span>
            <span>Decorrido: <strong id="officialExamElapsedDisplay">${formatSecondsHMS(m.elapsedSec)}</strong></span>
            <span>Próximo alerta: <strong>A cada 30 min</strong></span>
          </div>
        </div>

        <div style="display:flex; justify-content:center; gap:12px; flex-wrap:wrap;">
          ${
            !m.running
              ? `<button class="btn btn-primary" onclick="window.ENEM_EXAM_TIMER_ACTION('start')">${m.elapsedSec > 0 ? 'Retomar Prova' : 'Iniciar Prova'}</button>`
              : `<button class="btn btn-secondary" onclick="window.ENEM_EXAM_TIMER_ACTION('pause')">Pausar</button>`
          }
          <button class="btn btn-success" ${m.elapsedSec < 60 ? 'disabled' : ''} onclick="window.ENEM_EXAM_TIMER_ACTION('finish')">Finalizar e Registrar Resultado</button>
          <button class="btn btn-danger" onclick="window.ENEM_EXAM_TIMER_ACTION('reset')">Reiniciar Relógio</button>
        </div>
      </div>
    `;
  }

  window.ENEM_TEST_EXAM_AUDIO = () => {
    const ok = unlockAndPlayChime('mark');
    if (ok) showToast('Áudio autorizado! Você ouvirá este alerta sonoro a cada 30 minutos.');
    else showToast('Ative os alertas sonoros nas Configurações ou verifique o volume do navegador.');
  };

  window.ENEM_EXAM_TIMER_MODE = (mode) => {
    const mins = mode === 'dia1'
      ? (appState.settings.cronometroOficialMinutos?.dia1 || 330)
      : (appState.settings.cronometroOficialMinutos?.dia2 || 300);
    setExamTimerState({
      mode,
      running: false,
      startedAt: null,
      elapsedBeforePauseSec: 0,
      totalDurationSec: mins * 60,
      lastAlertMark: -1,
      provaId: ''
    });
    renderCurrentView();
  };

  window.ENEM_EXAM_TIMER_ACTION = (action) => {
    const st = getExamTimerState();
    if (action === 'start') {
      unlockAndPlayChime('mark');
      if (!st.running) {
        st.running = true;
        st.startedAt = Date.now();
        setExamTimerState(st);
      }
    } else if (action === 'pause') {
      if (st.running) {
        st.elapsedBeforePauseSec = getExamTimerMetrics().elapsedSec;
        st.running = false;
        st.startedAt = null;
        setExamTimerState(st);
      }
    } else if (action === 'reset') {
      window.ENEM_EXAM_TIMER_MODE(st.mode);
      return;
    } else if (action === 'finish') {
      const m = getExamTimerMetrics();
      const usedMins = Math.max(1, Math.round(m.elapsedSec / 60));
      const provaId = st.provaId || '';
      window.ENEM_EXAM_TIMER_MODE(st.mode);
      simuladosSubTab = 'historico';
      renderCurrentView();
      const tInput = document.getElementById('simTempoInput');
      if (tInput) tInput.value = usedMins;
      if (provaId) window.ENEM_PREFILL_OFFICIAL_SIM(provaId, usedMins);
      showToast(`Tempo oficial registrado (${formatMinutes(usedMins)}). Preencha seus acertos abaixo!`);
      return;
    }
    renderCurrentView();
  };

  window.ENEM_START_OFFICIAL_PROVA = (provaId, dia) => {
    const mode = dia === 1 ? 'dia1' : 'dia2';
    const mins = mode === 'dia1'
      ? (appState.settings.cronometroOficialMinutos?.dia1 || 330)
      : (appState.settings.cronometroOficialMinutos?.dia2 || 300);
    setExamTimerState({
      mode,
      running: false,
      startedAt: null,
      elapsedBeforePauseSec: 0,
      totalDurationSec: mins * 60,
      lastAlertMark: -1,
      provaId
    });
    simuladosSubTab = 'cronometro';
    renderCurrentView();
  };

  window.ENEM_PREFILL_OFFICIAL_SIM = (provaId, overrideMins = null) => {
    const prova = CAT.PROVAS_OFICIAIS.find((p) => p.id === provaId);
    simuladosSubTab = 'historico';
    renderCurrentView();
    if (!prova) return;
    const nomeEl = document.getElementById('simNomeInput');
    const origEl = document.getElementById('simOrigemSelect');
    const offEl = document.getElementById('simOfficialSelect');
    const tEl = document.getElementById('simTempoInput');
    if (nomeEl) nomeEl.value = prova.nome;
    if (origEl) origEl.value = 'ENEM Oficial';
    if (offEl) offEl.value = prova.id;
    if (tEl && overrideMins) tEl.value = overrideMins;
  };

  window.ENEM_ACCEPT_SIM_SUGGESTION = async (provaId, dateIso) => {
    const prova = CAT.PROVAS_OFICIAIS.find((p) => p.id === provaId);
    if (!prova) return;
    appState.scheduledSimulados.push({
      id: uid('sched_sim'),
      titulo: prova.nome,
      origem: 'ENEM Oficial',
      officialProvaId: prova.id,
      data: dateIso,
      concluido: false
    });
    await savePersistedState();
    showToast(`Simulado agendado para ${formatDateBR(dateIso)}!`);
    renderCurrentView();
  };

  window.ENEM_DISMISS_SIM_SUGGESTION = async (provaId) => {
    if (!appState.dismissedSuggestions) appState.dismissedSuggestions = [];
    appState.dismissedSuggestions.push(provaId);
    await savePersistedState();
    renderCurrentView();
  };

  window.ENEM_OPEN_SCHEDULE_SIM_MODAL = (provaId = '', defaultDate = '') => {
    const recife = getRecifeNowParts();
    const prova = provaId ? CAT.PROVAS_OFICIAIS.find((p) => p.id === provaId) : null;
    openModal(`
      <div class="card-header">
        <h3 class="card-title">Agendar Simulado no Calendário</h3>
        <button class="btn btn-secondary btn-sm" onclick="window.ENEM_CLOSE_MODAL()">Fechar</button>
      </div>
      <form id="schedSimForm" style="display:flex; flex-direction:column; gap:14px;">
        <div class="form-group">
          <label>Título do Simulado</label>
          <input type="text" name="titulo" value="${escapeHtml(prova ? prova.nome : 'Simulado Cursinho Fernanda Pessoa')}" required />
        </div>
        <div class="form-grid">
          <div class="form-group">
            <label>Origem</label>
            <select name="origem">
              <option value="Simulado Fernanda Pessoa" ${!prova ? 'selected' : ''}>Simulado Fernanda Pessoa</option>
              <option value="ENEM Oficial" ${prova ? 'selected' : ''}>ENEM Oficial</option>
              <option value="Simulado Personalizado">Simulado Personalizado</option>
            </select>
          </div>
          <div class="form-group">
            <label>Data Agendada</label>
            <input type="date" name="data" value="${defaultDate || recife.isoDate}" required />
          </div>
        </div>
        <input type="hidden" name="officialProvaId" value="${prova ? prova.id : ''}" />
        <div style="display:flex; justify-content:flex-end; gap:10px;">
          <button type="button" class="btn btn-secondary" onclick="window.ENEM_CLOSE_MODAL()">Cancelar</button>
          <button type="submit" class="btn btn-primary">Confirmar Agendamento</button>
        </div>
      </form>
    `);
    document.getElementById('schedSimForm').onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      appState.scheduledSimulados.push({
        id: uid('sched_sim'),
        titulo: fd.get('titulo').trim(),
        origem: fd.get('origem'),
        officialProvaId: fd.get('officialProvaId') || '',
        data: fd.get('data'),
        concluido: false
      });
      await savePersistedState();
      closeModal();
      showToast('Simulado agendado!');
      renderCurrentView();
    };
  };

  window.ENEM_MARK_SCHEDULED_SIM_DONE = async (id) => {
    const s = appState.scheduledSimulados.find((x) => x.id === id);
    if (s) s.concluido = true;
    await savePersistedState();
    renderCurrentView();
  };

  window.ENEM_DELETE_SCHEDULED_SIM = async (id) => {
    appState.scheduledSimulados = appState.scheduledSimulados.filter((x) => x.id !== id);
    await savePersistedState();
    renderCurrentView();
  };

  window.ENEM_DELETE_SIMULADO = async (id) => {
    appState.simulados = appState.simulados.filter((s) => s.id !== id);
    await savePersistedState();
    showToast('Simulado excluído.');
    renderCurrentView();
  };

  function bindSimuladoFormEvents() {
    const form = document.getElementById('simuladoForm');
    if (!form) return;
    form.onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const areasDetalhadas = {
        linguagens: { acertos: Number(fd.get('ling_h')) || 0, questoes: Number(fd.get('ling_q')) || 0 },
        humanas: { acertos: Number(fd.get('hum_h')) || 0, questoes: Number(fd.get('hum_q')) || 0 },
        natureza: { acertos: Number(fd.get('nat_h')) || 0, questoes: Number(fd.get('nat_q')) || 0 },
        matematica: { acertos: Number(fd.get('mat_h')) || 0, questoes: Number(fd.get('mat_q')) || 0 }
      };

      let questoesTotais = 0;
      let acertosTotais = 0;
      Object.values(areasDetalhadas).forEach((a) => {
        if (a.acertos > a.questoes) a.questoes = a.acertos;
        questoesTotais += a.questoes;
        acertosTotais += a.acertos;
      });

      if (questoesTotais === 0) {
        showToast('Informe a quantidade de questões e acertos em pelo menos uma área.');
        return;
      }

      const officialProvaId = fd.get('officialProvaId') || '';
      const notaRedacaoRaw = fd.get('notaRedacao');
      const notaTriRaw = fd.get('notaTriOficial');
      const dificuldadesStr = fd.get('dificuldades').trim();
      const difDisc = fd.get('dificuldadeDisciplina');

      const simObj = {
        id: uid('sim'),
        nome: fd.get('nome').trim(),
        origem: fd.get('origem'),
        officialProvaId,
        data: fd.get('data'),
        tipoProva: fd.get('tipoProva'),
        aplicacao: fd.get('aplicacao'),
        diaProva: fd.get('diaProva'),
        tempoMin: Number(fd.get('tempoMin')) || 0,
        areasDetalhadas,
        questoesTotais,
        acertosTotais,
        errosTotais: questoesTotais - acertosTotais,
        notaRedacao: notaRedacaoRaw !== '' ? Number(notaRedacaoRaw) : null,
        notaTriOficial: notaTriRaw !== '' ? Number(notaTriRaw) : null,
        observacoes: fd.get('observacoes').trim(),
        createdAt: new Date().toISOString()
      };

      appState.simulados.push(simObj);

      // Marca simulado agendado correspondente como concluído se existir
      if (officialProvaId) {
        const sched = appState.scheduledSimulados.find((s) => s.officialProvaId === officialProvaId && !s.concluido);
        if (sched) sched.concluido = true;
      }

      // Alimenta automaticamente o Caderno de Erros com conteúdos difíceis (sem duplicar no mesmo simulado)
      if (dificuldadesStr) {
        const topics = dificuldadesStr.split(',').map((t) => t.trim()).filter(Boolean);
        topics.forEach((topic) => {
          appState.errors.push({
            id: uid('err'),
            disciplina: difDisc,
            conteudo: topic,
            data: simObj.data,
            origem: `Simulado: ${simObj.nome}`,
            motivo: 'Falta de conhecimento',
            observacoes: 'Importado automaticamente do registro de dificuldades do simulado.',
            status: 'Pendente',
            simuladoRefId: simObj.id
          });
        });
      }

      awardXP(`sim_${simObj.id}`, `Simulado realizado: ${simObj.nome}`, simObj.tipoProva === 'Completo' ? 120 : 60);
      evaluateAchievementsAndWeeklyXP();

      await savePersistedState();
      showToast('Simulado registrado com sucesso!');
      renderCurrentView();
    };
  }

  // --------------------------------------------------------------------------
  // 12. MÓDULO 5 — REDAÇÕES
  // --------------------------------------------------------------------------
  function renderRedacoesView() {
    const recife = getRecifeNowParts();
    const stats = computeGlobalStats();
    const metas = appState.settings.metasDesempenho;
    const allEixos = [...new Set([...CAT.EIXOS_REDACAO_PADRAO, ...(appState.settings.eixosRedacaoCustom || [])])];

    const sortedEssays = [...appState.essays].sort((a, b) => (b.data || '').localeCompare(a.data || ''));
    const evoPoints = [...appState.essays]
      .sort((a, b) => (a.data || '').localeCompare(b.data || ''))
      .map((e) => ({ label: formatDateBR(e.data).slice(0, 5), value: Number(e.notaTotal), display: String(e.notaTotal) }));

    // Média por Competência (C1..C5)
    const compBars = [1, 2, 3, 4, 5].map((cNum) => {
      const avg = appState.essays.length > 0
        ? Math.round(appState.essays.reduce((acc, e) => acc + (Number(e[`c${cNum}`]) || 0), 0) / appState.essays.length)
        : 0;
      return {
        label: `Competência ${cNum}`,
        value: avg,
        displayValue: `${avg} / 200`,
        color: avg >= 180 ? '#22C55E' : avg >= 160 ? '#8B5CF6' : '#F59E0B'
      };
    });

    // Média por Eixo Temático (com proteção estatística para amostras pequenas)
    const eixoBars = allEixos
      .map((eixo) => {
        const list = appState.essays.filter((e) => e.eixo === eixo);
        if (list.length === 0) return null;
        const avg = Math.round(list.reduce((a, b) => a + (Number(b.notaTotal) || 0), 0) / list.length);
        const avisoAmostra = list.length < 3 ? ` (amostra inicial: ${list.length})` : ` (${list.length} redações)`;
        return {
          label: `${eixo}${avisoAmostra}`,
          value: avg,
          displayValue: `${avg} pts`,
          color: '#FBBF77'
        };
      })
      .filter(Boolean);

    return `
      <div class="page-header">
        <div>
          <h2 class="page-title">Módulo de Redações</h2>
          <p class="page-subtitle">Acompanhe suas produções dos temas do cursinho Fernanda Pessoa, notas por competência e evolução por eixo temático.</p>
        </div>
      </div>

      <div class="grid-4" style="margin-bottom:22px;">
        <div class="kpi-card">
          <span class="kpi-label">Total de Redações</span>
          <span class="kpi-value">${stats.totalRedacoes}</span>
          <span class="kpi-foot">Produções corrigidas</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Média Geral</span>
          <span class="kpi-value">${stats.totalRedacoes > 0 ? Math.round(stats.mediaRedacoes) : '—'}</span>
          <span class="kpi-foot">Meta referência: ${metas.redacao}+</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Maior Nota</span>
          <span class="kpi-value" style="color:#22C55E;">${stats.totalRedacoes > 0 ? stats.maiorRedacao : '—'}</span>
          <span class="kpi-foot">Recorde pessoal</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Menor Nota</span>
          <span class="kpi-value">${stats.totalRedacoes > 0 ? stats.menorRedacao : '—'}</span>
          <span class="kpi-foot">Ponto de partida</span>
        </div>
      </div>

      <!-- FORMULÁRIO DE REGISTRO DE REDAÇÃO -->
      <div class="card" style="margin-bottom:22px;">
        <div class="card-header">
          <h3 class="card-title">Registrar Redação Corrigida</h3>
          <button class="btn btn-secondary btn-sm" onclick="window.ENEM_ADD_CUSTOM_EIXO()">+ Novo Eixo Temático</button>
        </div>
        <form id="essayForm" style="display:flex; flex-direction:column; gap:14px;">
          <div class="form-grid">
            <div class="form-group">
              <label>Data de Produção</label>
              <input type="date" name="data" value="${recife.isoDate}" required />
            </div>
            <div class="form-group">
              <label>Eixo Temático</label>
              <select name="eixo" required>
                ${allEixos.map((ex) => `<option value="${escapeHtml(ex)}">${escapeHtml(ex)}</option>`).join('')}
              </select>
            </div>
            <div class="form-group" style="grid-column: span 2;">
              <label>Tema da Redação</label>
              <input type="text" name="tema" placeholder="Ex.: Desafios para a valorização das comunidades tradicionais no Brasil" required />
            </div>
          </div>

          <div class="form-grid">
            ${[1, 2, 3, 4, 5]
              .map(
                (n) => `<div class="form-group">
                  <label>Competência ${n} (0–200)</label>
                  <input type="number" name="c${n}" class="essay-comp-input" min="0" max="200" step="20" value="160" oninput="window.ENEM_SUM_ESSAY_COMPS()" required />
                </div>`
              )
              .join('')}
            <div class="form-group">
              <label>Nota Total (Calculada)</label>
              <input type="number" name="notaTotal" id="essayTotalInput" value="800" readonly style="font-weight:700; color:#FBBF77;" />
            </div>
          </div>

          <div class="form-grid">
            <div class="form-group">
              <label>Observações do Corretor</label>
              <textarea name="observacoesCorretor" placeholder="Principais apontamentos da correção..."></textarea>
            </div>
            <div class="form-group">
              <label>Pontos que Preciso Melhorar</label>
              <textarea name="pontosMelhorar" placeholder="Ex.: Detalhar melhor o meio/modo na C5, evitar repetição de conectivos na C4..."></textarea>
            </div>
          </div>

          <div style="display:flex; justify-content:flex-end;">
            <button type="submit" class="btn btn-primary">Salvar Redação</button>
          </div>
        </form>
      </div>

      <!-- GRÁFICOS DE REDAÇÃO -->
      <div class="grid-3" style="margin-bottom:22px;">
        <div class="card">
          <div class="card-header"><h3 class="card-title">Evolução das Notas</h3></div>
          ${renderSvgLineChart(evoPoints, { minY: 400, maxY: 1000, color: '#FBBF77' })}
        </div>
        <div class="card">
          <div class="card-header"><h3 class="card-title">Média por Competência</h3></div>
          ${appState.essays.length > 0 ? renderSvgBarChart(compBars, { maxVal: 200 }) : `<div class="empty-state">Sem redações registradas.</div>`}
        </div>
        <div class="card">
          <div class="card-header"><h3 class="card-title">Média por Eixo Temático</h3></div>
          ${renderSvgBarChart(eixoBars, { maxVal: 1000 })}
          <p style="font-size:11px; color:var(--text-muted); margin-top:8px;">Eixos com menos de 3 redações são sinalizados como amostra inicial.</p>
        </div>
      </div>

      <!-- TABELA DE REDAÇÕES -->
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Histórico de Redações</h3>
        </div>
        ${
          sortedEssays.length === 0
            ? `<div class="empty-state">Nenhuma redação registrada ainda.</div>`
            : `<div class="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Data</th>
                      <th>Tema</th>
                      <th>Eixo</th>
                      <th>C1–C5</th>
                      <th>Total</th>
                      <th>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${sortedEssays
                      .map(
                        (e) => `<tr>
                          <td>${formatDateBR(e.data)}</td>
                          <td>
                            <strong>${escapeHtml(e.tema)}</strong>
                            ${e.pontosMelhorar ? `<div style="font-size:11.5px; color:var(--text-secondary);">Foco: ${escapeHtml(e.pontosMelhorar)}</div>` : ''}
                          </td>
                          <td><span class="badge-pill">${escapeHtml(e.eixo)}</span></td>
                          <td style="font-size:12px;">${e.c1} | ${e.c2} | ${e.c3} | ${e.c4} | ${e.c5}</td>
                          <td><strong style="color:#FBBF77;">${e.notaTotal}</strong></td>
                          <td><button class="btn btn-danger btn-sm" onclick="window.ENEM_DELETE_ESSAY('${e.id}')">Excluir</button></td>
                        </tr>`
                      )
                      .join('')}
                  </tbody>
                </table>
              </div>`
        }
      </div>
    `;
  }

  window.ENEM_SUM_ESSAY_COMPS = () => {
    const inputs = document.querySelectorAll('.essay-comp-input');
    let sum = 0;
    inputs.forEach((inp) => (sum += Number(inp.value) || 0));
    const tot = document.getElementById('essayTotalInput');
    if (tot) tot.value = sum;
  };

  window.ENEM_ADD_CUSTOM_EIXO = () => {
    openModal(`
      <div class="card-header">
        <h3 class="card-title">Criar Novo Eixo Temático</h3>
        <button class="btn btn-secondary btn-sm" onclick="window.ENEM_CLOSE_MODAL()">Fechar</button>
      </div>
      <form id="customEixoForm" style="display:flex; flex-direction:column; gap:14px;">
        <div class="form-group">
          <label>Nome do Eixo Temático</label>
          <input type="text" name="eixo" placeholder="Ex.: Ciência e Bioética" required />
        </div>
        <div style="display:flex; justify-content:flex-end; gap:10px;">
          <button type="button" class="btn btn-secondary" onclick="window.ENEM_CLOSE_MODAL()">Cancelar</button>
          <button type="submit" class="btn btn-primary">Adicionar Eixo</button>
        </div>
      </form>
    `);
    document.getElementById('customEixoForm').onsubmit = async (e) => {
      e.preventDefault();
      const val = new FormData(e.target).get('eixo').trim();
      if (val && !appState.settings.eixosRedacaoCustom.includes(val)) {
        appState.settings.eixosRedacaoCustom.push(val);
        await savePersistedState();
      }
      closeModal();
      showToast('Eixo temático adicionado!');
      renderCurrentView();
    };
  };

  window.ENEM_DELETE_ESSAY = async (id) => {
    appState.essays = appState.essays.filter((e) => e.id !== id);
    await savePersistedState();
    showToast('Redação excluída.');
    renderCurrentView();
  };

  function bindEssayFormEvents() {
    const form = document.getElementById('essayForm');
    if (!form) return;
    form.onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const c1 = Number(fd.get('c1')) || 0;
      const c2 = Number(fd.get('c2')) || 0;
      const c3 = Number(fd.get('c3')) || 0;
      const c4 = Number(fd.get('c4')) || 0;
      const c5 = Number(fd.get('c5')) || 0;
      const notaTotal = c1 + c2 + c3 + c4 + c5;

      const essayObj = {
        id: uid('red'),
        data: fd.get('data'),
        eixo: fd.get('eixo'),
        tema: fd.get('tema').trim(),
        c1,
        c2,
        c3,
        c4,
        c5,
        notaTotal,
        observacoesCorretor: fd.get('observacoesCorretor').trim(),
        pontosMelhorar: fd.get('pontosMelhorar').trim(),
        createdAt: new Date().toISOString()
      };

      appState.essays.push(essayObj);
      awardXP(`red_${essayObj.id}`, `Redação registrada (${notaTotal} pts)`, notaTotal >= 960 ? 120 : 80);
      evaluateAchievementsAndWeeklyXP();

      await savePersistedState();
      showToast('Redação registrada com sucesso!');
      renderCurrentView();
    };
  }

  // --------------------------------------------------------------------------
  // 13. MÓDULO 6 — CADERNO DE ERROS E REVISÕES PROGRAMADAS
  // --------------------------------------------------------------------------
  function renderRevisoesView() {
    const recife = getRecifeNowParts();
    const vencidas = appState.revisions.filter((r) => r.status !== 'Concluída' && r.dataAgendamento < recife.isoDate);
    const proximas = appState.revisions.filter((r) => r.status !== 'Concluída' && r.dataAgendamento >= recife.isoDate);
    const concluidas = appState.revisions.filter((r) => r.status === 'Concluída');

    // Indicador de conteúdos com erros recorrentes
    const freqMap = {};
    appState.errors.forEach((err) => {
      const key = `${err.disciplina}::${err.conteudo || 'Geral'}`;
      if (!freqMap[key]) freqMap[key] = { disciplina: err.disciplina, conteudo: err.conteudo || 'Geral', count: 0 };
      freqMap[key].count += 1;
    });
    const recorrentes = Object.values(freqMap).sort((a, b) => b.count - a.count).slice(0, 6);

    return `
      <div class="page-header">
        <div>
          <h2 class="page-title">Caderno de Erros e Revisões Programadas</h2>
          <p class="page-subtitle">Mapeie padrões de erro e transforme dificuldades em revisões confirmadas no seu calendário.</p>
        </div>
      </div>

      <!-- INDICADORES DE REVISÃO -->
      <div class="grid-4" style="margin-bottom:22px;">
        <div class="kpi-card">
          <span class="kpi-label">Erros Mapeados</span>
          <span class="kpi-value">${appState.errors.length}</span>
          <span class="kpi-foot">Registros no caderno</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Revisões Vencidas</span>
          <span class="kpi-value" style="color:${vencidas.length > 0 ? '#ef4444' : 'inherit'};">${vencidas.length}</span>
          <span class="kpi-foot">Prioridade de retomada</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Revisões Próximas</span>
          <span class="kpi-value" style="color:#8B5CF6;">${proximas.length}</span>
          <span class="kpi-foot">Agendadas no cronograma</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Revisões Concluídas</span>
          <span class="kpi-value" style="color:#22C55E;">${concluidas.length}</span>
          <span class="kpi-foot">+30 XP por revisão concluída</span>
        </div>
      </div>

      <!-- FORMULÁRIO DE REGISTRO DE ERRO + CONTEÚDOS RECORRENTES -->
      <div class="grid-2-1" style="margin-bottom:22px;">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Registrar Dificuldade / Erro</h3>
          </div>
          <form id="errorForm" style="display:flex; flex-direction:column; gap:12px;">
            <div class="form-grid">
              <div class="form-group">
                <label>Disciplina</label>
                <select name="disciplina" onchange="window.ENEM_UPDATE_TOPIC_DATALIST(this.value, 'errTopicList')" required>
                  ${CAT.DISCIPLINAS.map((d) => `<option value="${d.id}">${escapeHtml(d.nome)}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label>Conteúdo Específico (recomendado)</label>
                <input type="text" name="conteudo" list="errTopicList" placeholder="Ex.: Razão e Proporção" />
                <datalist id="errTopicList">
                  ${(CAT.CONTEUDOS_POR_DISCIPLINA.matematica || []).map((c) => `<option value="${escapeHtml(c)}"></option>`).join('')}
                </datalist>
              </div>
              <div class="form-group">
                <label>Data do Erro</label>
                <input type="date" name="data" value="${recife.isoDate}" required />
              </div>
              <div class="form-group">
                <label>Origem do Erro</label>
                <input type="text" name="origem" placeholder="Ex.: Lista Cursinho FP / ENEM 2023" required />
              </div>
              <div class="form-group">
                <label>Motivo do Erro</label>
                <select name="motivo" required>
                  ${CAT.MOTIVOS_ERRO.map((m) => `<option value="${escapeHtml(m)}">${escapeHtml(m)}</option>`).join('')}
                </select>
              </div>
            </div>
            <div class="form-group">
              <label>Observações (o que faltou notar na questão)</label>
              <input type="text" name="observacoes" placeholder="Ex.: Esqueci de converter unidades antes de aplicar a fórmula" />
            </div>
            <div style="display:flex; justify-content:flex-end;">
              <button type="submit" class="btn btn-primary">Salvar no Caderno de Erros</button>
            </div>
          </form>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Conteúdos com Erros Recorrentes</h3>
          </div>
          ${
            recorrentes.length === 0
              ? `<div class="empty-state">Nenhum padrão de erro registrado ainda.</div>`
              : `<div style="display:flex; flex-direction:column; gap:10px;">
                  ${recorrentes
                    .map(
                      (r) => `<div style="display:flex; justify-content:space-between; align-items:center; padding:8px 10px; background:var(--bg-surface); border-radius:var(--radius-sm); border:1px solid var(--border-subtle);">
                        <div>
                          ${renderDiscBadge(r.disciplina)}
                          <div style="font-size:13px; font-weight:600; margin-top:4px;">${escapeHtml(r.conteudo)}</div>
                        </div>
                        <div style="text-align:right;">
                          <span class="badge-pill warning">${r.count}x</span>
                          <div style="margin-top:4px;">
                            <button class="btn btn-secondary btn-sm" onclick="window.ENEM_OPEN_REVISION_MODAL('${r.disciplina}', '${escapeHtml(r.conteudo)}')">Agendar Revisão</button>
                          </div>
                        </div>
                      </div>`
                    )
                    .join('')}
                </div>`
          }
        </div>
      </div>

      <!-- REVISÕES PROGRAMADAS -->
      <div class="card" style="margin-bottom:22px;">
        <div class="card-header">
          <h3 class="card-title">Agenda de Revisões</h3>
          <button class="btn btn-primary btn-sm" onclick="window.ENEM_OPEN_REVISION_MODAL()">+ Agendar Revisão Manual</button>
        </div>
        ${
          appState.revisions.length === 0
            ? `<div class="empty-state">Nenhuma revisão programada. Clique em “Agendar Revisão” em qualquer erro abaixo para confirmar uma data.</div>`
            : `<div class="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Agendamento</th>
                      <th>Disciplina</th>
                      <th>Conteúdo</th>
                      <th>Status</th>
                      <th>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${[...appState.revisions]
                      .sort((a, b) => (a.dataAgendamento || '').localeCompare(b.dataAgendamento || ''))
                      .map((rev) => {
                        const isOverdue = rev.status !== 'Concluída' && rev.dataAgendamento < recife.isoDate;
                        return `<tr>
                          <td><strong>${formatDateBR(rev.dataAgendamento)}</strong></td>
                          <td>${renderDiscBadge(rev.disciplina)}</td>
                          <td>
                            <strong>${escapeHtml(rev.conteudo)}</strong>
                            ${rev.observacao ? `<div style="font-size:11.5px; color:var(--text-secondary);">${escapeHtml(rev.observacao)}</div>` : ''}
                          </td>
                          <td>
                            <span class="badge-pill ${
                              rev.status === 'Concluída' ? 'success' : isOverdue ? 'danger' : 'warning'
                            }">${rev.status === 'Concluída' ? 'Concluída' : isOverdue ? 'Vencida' : rev.status}</span>
                          </td>
                          <td style="display:flex; gap:6px; flex-wrap:wrap;">
                            ${
                              rev.status !== 'Concluída'
                                ? `<button class="btn btn-success btn-sm" onclick="window.ENEM_COMPLETE_REVISION('${rev.id}')">Concluir</button>
                                   <button class="btn btn-secondary btn-sm" onclick="window.ENEM_RESCHEDULE_REVISION('${rev.id}')">Reagendar</button>`
                                : `<span style="font-size:12px; color:var(--text-muted);">Em ${formatDateBR(rev.dataConclusao)}</span>`
                            }
                            <button class="btn btn-danger btn-sm" onclick="window.ENEM_DELETE_REVISION('${rev.id}')">Excluir</button>
                          </td>
                        </tr>`;
                      })
                      .join('')}
                  </tbody>
                </table>
              </div>`
        }
      </div>

      <!-- LISTA DO CADERNO DE ERROS -->
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Registros do Caderno de Erros</h3>
        </div>
        ${
          appState.errors.length === 0
            ? `<div class="empty-state">Nenhum erro registrado ainda.</div>`
            : `<div class="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Data</th>
                      <th>Disciplina</th>
                      <th>Conteúdo</th>
                      <th>Motivo</th>
                      <th>Origem</th>
                      <th>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${[...appState.errors]
                      .sort((a, b) => (b.data || '').localeCompare(a.data || ''))
                      .map(
                        (err) => `<tr>
                          <td>${formatDateBR(err.data)}</td>
                          <td>${renderDiscBadge(err.disciplina)}</td>
                          <td>
                            <strong>${escapeHtml(err.conteudo || 'Geral')}</strong>
                            ${err.observacoes ? `<div style="font-size:11.5px; color:var(--text-secondary);">${escapeHtml(err.observacoes)}</div>` : ''}
                          </td>
                          <td><span class="badge-pill">${escapeHtml(err.motivo)}</span></td>
                          <td style="color:var(--text-secondary);">${escapeHtml(err.origem)}</td>
                          <td style="display:flex; gap:6px;">
                            <button class="btn btn-primary btn-sm" onclick="window.ENEM_OPEN_REVISION_MODAL('${err.disciplina}', '${escapeHtml(err.conteudo || 'Revisão Geral')}', '${err.id}')">Programar Revisão</button>
                            <button class="btn btn-danger btn-sm" onclick="window.ENEM_DELETE_ERROR('${err.id}')">Excluir</button>
                          </td>
                        </tr>`
                      )
                      .join('')}
                  </tbody>
                </table>
              </div>`
        }
      </div>
    `;
  }

  window.ENEM_OPEN_REVISION_MODAL = (discId = 'matematica', conteudo = '', errorId = '') => {
    const recife = getRecifeNowParts();
    const dPlus3 = new Date(`${recife.isoDate}T12:00:00-03:00`);
    dPlus3.setDate(dPlus3.getDate() + 3);
    const defaultDate = dPlus3.toISOString().slice(0, 10);

    openModal(`
      <div class="card-header">
        <h3 class="card-title">Confirmar Agendamento de Revisão</h3>
        <button class="btn btn-secondary btn-sm" onclick="window.ENEM_CLOSE_MODAL()">Fechar</button>
      </div>
      <form id="revModalForm" style="display:flex; flex-direction:column; gap:14px;">
        <div class="form-grid">
          <div class="form-group">
            <label>Disciplina</label>
            <select name="disciplina">
              ${CAT.DISCIPLINAS.map((d) => `<option value="${d.id}" ${d.id === discId ? 'selected' : ''}>${escapeHtml(d.nome)}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Data da Revisão</label>
            <input type="date" name="dataAgendamento" value="${defaultDate}" required />
          </div>
        </div>
        <div class="form-group">
          <label>Conteúdo a Revisar</label>
          <input type="text" name="conteudo" value="${escapeHtml(conteudo)}" required />
        </div>
        <div class="form-group">
          <label>Observação (opcional)</label>
          <input type="text" name="observacao" placeholder="Ex.: Refazer questões erradas do simulado" />
        </div>
        <div style="display:flex; justify-content:flex-end; gap:10px;">
          <button type="button" class="btn btn-secondary" onclick="window.ENEM_CLOSE_MODAL()">Cancelar</button>
          <button type="submit" class="btn btn-primary">Confirmar Revisão</button>
        </div>
      </form>
    `);

    document.getElementById('revModalForm').onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      appState.revisions.push({
        id: uid('rev'),
        errorId: errorId || null,
        disciplina: fd.get('disciplina'),
        conteudo: fd.get('conteudo').trim(),
        dataAgendamento: fd.get('dataAgendamento'),
        status: 'Pendente',
        dataConclusao: null,
        observacao: fd.get('observacao').trim()
      });
      await savePersistedState();
      closeModal();
      showToast('Revisão agendada com sucesso!');
      renderCurrentView();
    };
  };

  window.ENEM_COMPLETE_REVISION = async (id) => {
    const rev = appState.revisions.find((r) => r.id === id);
    if (!rev) return;
    rev.status = 'Concluída';
    rev.dataConclusao = getRecifeNowParts().isoDate;
    awardXP(`rev_${rev.id}`, `Revisão concluída: ${rev.conteudo}`, 30);
    evaluateAchievementsAndWeeklyXP();
    await savePersistedState();
    showToast('Revisão concluída (+30 XP)!');
    renderCurrentView();
  };

  window.ENEM_RESCHEDULE_REVISION = async (id) => {
    const rev = appState.revisions.find((r) => r.id === id);
    if (!rev) return;
    const nextD = new Date(`${getRecifeNowParts().isoDate}T12:00:00-03:00`);
    nextD.setDate(nextD.getDate() + 2);
    rev.dataAgendamento = nextD.toISOString().slice(0, 10);
    rev.status = 'Reagendada';
    await savePersistedState();
    showToast(`Revisão reagendada para ${formatDateBR(rev.dataAgendamento)}.`);
    renderCurrentView();
  };

  window.ENEM_DELETE_REVISION = async (id) => {
    appState.revisions = appState.revisions.filter((r) => r.id !== id);
    await savePersistedState();
    renderCurrentView();
  };

  window.ENEM_DELETE_ERROR = async (id) => {
    appState.errors = appState.errors.filter((e) => e.id !== id);
    await savePersistedState();
    renderCurrentView();
  };

  function bindErrorFormEvents() {
    const form = document.getElementById('errorForm');
    if (!form) return;
    form.onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      appState.errors.push({
        id: uid('err'),
        disciplina: fd.get('disciplina'),
        conteudo: fd.get('conteudo').trim() || 'Conteúdo Geral',
        data: fd.get('data'),
        origem: fd.get('origem').trim(),
        motivo: fd.get('motivo'),
        observacoes: fd.get('observacoes').trim(),
        status: 'Pendente'
      });
      await savePersistedState();
      showToast('Registro adicionado ao Caderno de Erros!');
      renderCurrentView();
    };
  }

  // --------------------------------------------------------------------------
  // 14. MÓDULO 7 — CONQUISTAS, XP E NÍVEIS
  // --------------------------------------------------------------------------
  function renderConquistasView() {
    const stats = computeGlobalStats();
    const unlockedIds = new Set(appState.unlockedAchievements.map((u) => u.id));

    return `
      <div class="page-header">
        <div>
          <h2 class="page-title">Conquistas, XP e Níveis</h2>
          <p class="page-subtitle">Gamificação equilibrada baseada exclusivamente em entregas reais (progressão contínua a cada 250 XP).</p>
        </div>
      </div>

      <div class="card" style="margin-bottom:22px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-bottom:12px;">
          <div>
            <span class="badge-pill purple">Nível ${stats.nivelAtual}</span>
            <h3 style="font-size:22px; margin-top:6px;">${stats.totalXP} XP Acumulado</h3>
          </div>
          <div style="text-align:right;">
            <div style="font-size:13px; color:var(--text-secondary);">Próximo nível: <strong>Nível ${stats.nivelAtual + 1} (${stats.xpProximoNivel} XP)</strong></div>
            <div style="font-size:12px; color:var(--text-muted);">Faltam ${Math.max(0, stats.xpProximoNivel - stats.totalXP)} XP</div>
          </div>
        </div>
        <div class="progress-track" style="height:12px;">
          <div class="progress-fill" style="width:${stats.xpProgressoPct.toFixed(1)}%;"></div>
        </div>
      </div>

      <div class="grid-3" style="margin-bottom:22px;">
        ${CAT.CONQUISTAS.map((c) => {
          const isUnlocked = unlockedIds.has(c.id);
          const pct = Math.round(c.progresso(stats));
          return `<div class="card" style="border-color:${isUnlocked ? 'rgba(34,197,94,0.45)' : 'var(--border-subtle)'};">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
              <span class="badge-pill ${isUnlocked ? 'success' : ''}">${isUnlocked ? 'Desbloqueada' : escapeHtml(c.categoria)}</span>
              <span style="font-size:12px; color:var(--text-secondary);">${pct}%</span>
            </div>
            <h4 style="font-size:15px; margin-bottom:4px;">${escapeHtml(c.titulo)}</h4>
            <p style="font-size:12.5px; color:var(--text-secondary); margin-bottom:12px;">${escapeHtml(c.descricao)}</p>
            <div class="progress-track">
              <div class="progress-fill" style="width:${pct}%; background:${isUnlocked ? '#22C55E' : 'var(--gradient-brand)'};"></div>
            </div>
          </div>`;
        }).join('')}
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Histórico de Pontuação XP</h3>
          <span class="badge-pill">${appState.xpLedger.length} registros</span>
        </div>
        ${
          appState.xpLedger.length === 0
            ? `<div class="empty-state">Conclua sessões de estudo, simulados, redações ou revisões para acumular XP.</div>`
            : `<div class="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Data</th>
                      <th>Atividade</th>
                      <th>XP Ganho</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${appState.xpLedger
                      .slice(0, 25)
                      .map(
                        (item) => `<tr>
                          <td>${formatDateBR(item.data)}</td>
                          <td>${escapeHtml(item.motivo)}</td>
                          <td><strong style="color:#c4b5fd;">+${item.xp} XP</strong></td>
                        </tr>`
                      )
                      .join('')}
                  </tbody>
                </table>
              </div>`
        }
      </div>
    `;
  }

  // --------------------------------------------------------------------------
  // 15. MÓDULO 8 — RELATÓRIOS E ANÁLISE DE DESEMPENHO (DIAGNÓSTICO REAL)
  // --------------------------------------------------------------------------
  let relatorioMonthA = '';
  let relatorioMonthB = '';
  let relatorioPeriodFilter = 'all';

  function getMonthlyMetrics(monthPrefix) {
    const sess = appState.sessions.filter((s) => (s.data || '').startsWith(monthPrefix));
    const sims = appState.simulados.filter((s) => (s.data || '').startsWith(monthPrefix));
    const reds = appState.essays.filter((e) => (e.data || '').startsWith(monthPrefix));

    let mins = 0;
    let q = 0;
    let h = 0;
    sess.forEach((s) => {
      mins += Number(s.duracaoMin) || 0;
      if (!s.linkedSimuladoId) {
        q += Number(s.questoes) || 0;
        h += Number(s.acertos) || 0;
      }
    });
    sims.forEach((s) => {
      if (!s.linkedSessionId) mins += Number(s.tempoMin) || 0;
      q += Number(s.questoesTotais) || 0;
      h += Number(s.acertosTotais) || 0;
    });

    const pct = q > 0 ? (h / q) * 100 : 0;
    const redAvg = reds.length > 0 ? reds.reduce((a, b) => a + (Number(b.notaTotal) || 0), 0) / reds.length : 0;

    return {
      horas: mins / 60,
      questoes: q,
      acertos: h,
      pct,
      simulados: sims.length,
      redacoes: reds.length,
      mediaRedacao: redAvg
    };
  }

  function buildDataDrivenDiagnostics() {
    const diagnostics = [];
    const metas = appState.settings.metasDesempenho;
    const areaPerf = computeAreaPerformanceSummary();

    // Analisa desempenho por disciplina com base em questões reais
    const discStats = CAT.DISCIPLINAS.filter((d) => d.id !== 'redacao').map((d) => {
      const sess = appState.sessions.filter((s) => s.disciplina === d.id && !s.linkedSimuladoId && Number(s.questoes) > 0);
      const q = sess.reduce((a, b) => a + (Number(b.questoes) || 0), 0);
      const h = sess.reduce((a, b) => a + (Number(b.acertos) || 0), 0);
      const pct = q > 0 ? (h / q) * 100 : null;
      return { id: d.id, nome: getDisciplineObj(d.id).nome, q, h, pct };
    });

    const validDiscs = discStats.filter((d) => d.q >= 10).sort((a, b) => b.pct - a.pct);

    if (validDiscs.length >= 2) {
      const best = validDiscs[0];
      const worst = validDiscs[validDiscs.length - 1];
      diagnostics.push({
        tipo: 'destaque',
        titulo: `Maior aproveitamento: ${best.nome} (${best.pct.toFixed(1)}%)`,
        texto: `Em ${best.q} questões registradas de ${best.nome}, você acertou ${best.h}. Mantenha revisões espaçadas para preservar esse patamar.`
      });

      const errTopicos = appState.errors
        .filter((e) => e.disciplina === worst.id)
        .map((e) => e.conteudo)
        .filter(Boolean);
      const topFreq = {};
      errTopicos.forEach((t) => (topFreq[t] = (topFreq[t] || 0) + 1));
      const topList = Object.entries(topFreq).sort((a, b) => b[1] - a[1]).slice(0, 2).map((x) => x[0]);

      diagnostics.push({
        tipo: 'atencao',
        titulo: `Ponto de atenção: ${worst.nome} (${worst.pct.toFixed(1)}%)`,
        texto: `Seu aproveitamento em ${worst.nome} (${worst.h}/${worst.q} questões) está abaixo das demais disciplinas.${
          topList.length > 0 ? ` Os conteúdos de ${topList.join(' e ')} aparecem com maior frequência nos seus erros. Considere priorizar esses assuntos nas próximas sessões.` : ' Registre os assuntos errados no Caderno de Erros para mapear os tópicos prioritários.'
        }`
      });
    } else {
      diagnostics.push({
        tipo: 'info',
        titulo: 'Amostra de questões em construção',
        texto: 'Resolva e registre pelo menos 10 questões em duas ou mais disciplinas para liberar o comparativo estatístico entre matérias.'
      });
    }

    // Gap entre desempenho em simulados e metas
    ['matematica', 'natureza', 'linguagens', 'humanas'].forEach((areaKey) => {
      const p = areaPerf[areaKey];
      const info = CAT.AREAS[areaKey];
      const meta = Number(metas[areaKey]) || info.metaPadrao;
      if (p.simuladosQ > 0) {
        const media45 = (p.simuladosH / p.simuladosQ) * 45;
        const diff = meta - media45;
        if (diff > 0) {
          diagnostics.push({
            tipo: 'meta',
            titulo: `${info.sigla}: faltam ${diff.toFixed(1)} acertos para a meta (${meta}+)`,
            texto: `Sua média atual em simulados de ${info.sigla} equivale a ${media45.toFixed(1)}/45 acertos.`
          });
        } else {
          diagnostics.push({
            tipo: 'destaque',
            titulo: `${info.sigla}: meta de ${meta}+ acertos atingida na média!`,
            texto: `Sua média atual em simulados equivale a ${media45.toFixed(1)}/45 acertos.`
          });
        }
      }
    });

    return diagnostics;
  }

  function renderRelatoriosView() {
    const recife = getRecifeNowParts();
    const stats = computeGlobalStats();

    if (!relatorioMonthB) relatorioMonthB = recife.monthKey;
    if (!relatorioMonthA) {
      const prevM = recife.month === 1 ? `${recife.year - 1}-12` : `${recife.year}-${String(recife.month - 1).padStart(2, '0')}`;
      relatorioMonthA = prevM;
    }

    const metA = getMonthlyMetrics(relatorioMonthA);
    const metB = getMonthlyMetrics(relatorioMonthB);

    // Filtro de período para disciplinas
    const cutoffDate = relatorioPeriodFilter === '30d'
      ? new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10)
      : '0000-00-00';

    const discPerfBars = CAT.DISCIPLINAS.filter((d) => d.id !== 'redacao')
      .map((d) => {
        const info = getDisciplineObj(d.id);
        const sess = appState.sessions.filter(
          (s) => s.disciplina === d.id && !s.linkedSimuladoId && s.data >= cutoffDate && Number(s.questoes) > 0
        );
        const q = sess.reduce((a, b) => a + (Number(b.questoes) || 0), 0);
        const h = sess.reduce((a, b) => a + (Number(b.acertos) || 0), 0);
        const pct = q > 0 ? Math.round((h / q) * 100) : 0;
        return {
          label: `${info.nome} (${h}/${q}q)`,
          value: pct,
          displayValue: q > 0 ? `${pct}%` : 'Sem questões',
          color: info.cor
        };
      });

    const diagnostics = buildDataDrivenDiagnostics();

    return `
      <div class="page-header">
        <div>
          <h2 class="page-title">Relatórios e Análise de Desempenho</h2>
          <p class="page-subtitle">Consolidação de todos os módulos para transformar seus registros em decisões estratégicas.</p>
        </div>
        <button class="btn btn-secondary btn-sm" onclick="window.print()">Imprimir / Salvar Relatório PDF</button>
      </div>

      <!-- DIAGNÓSTICO DE DESEMPENHO BASEADO EM DADOS -->
      <div class="card" style="margin-bottom:22px;">
        <div class="card-header">
          <h3 class="card-title">Diagnóstico Inteligente de Desempenho</h3>
          <span class="badge-pill purple">Baseado 100% nos seus registros</span>
        </div>
        <div class="grid-2">
          ${diagnostics
            .map(
              (d) => `<div style="background:var(--bg-surface); border:1px solid var(--border-subtle); border-radius:var(--radius-md); padding:14px;">
                <div style="font-weight:700; font-size:14px; margin-bottom:4px; color:${
                  d.tipo === 'destaque' ? '#86efac' : d.tipo === 'atencao' ? '#fcd34d' : '#93c5fd'
                };">${escapeHtml(d.titulo)}</div>
                <p style="font-size:13px; color:var(--text-secondary);">${escapeHtml(d.texto)}</p>
              </div>`
            )
            .join('')}
        </div>
      </div>

      <!-- COMPARAÇÃO MENSAL -->
      <div class="card" style="margin-bottom:22px;">
        <div class="card-header">
          <h3 class="card-title">Comparação Mensal</h3>
          <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
            <input type="month" value="${relatorioMonthA}" onchange="window.ENEM_SET_REL_MONTH('A', this.value)" style="width:auto;" />
            <span style="color:var(--text-secondary);">versus</span>
            <input type="month" value="${relatorioMonthB}" onchange="window.ENEM_SET_REL_MONTH('B', this.value)" style="width:auto;" />
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Indicador</th>
                <th>Mês A (${relatorioMonthA})</th>
                <th>Mês B (${relatorioMonthB})</th>
                <th>Variação</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Horas Estudadas</td>
                <td>${metA.horas.toFixed(1)}h</td>
                <td>${metB.horas.toFixed(1)}h</td>
                <td>${(metB.horas - metA.horas) >= 0 ? '+' : ''}${(metB.horas - metA.horas).toFixed(1)}h</td>
              </tr>
              <tr>
                <td>Questões Resolvidas</td>
                <td>${metA.questoes}</td>
                <td>${metB.questoes}</td>
                <td>${(metB.questoes - metA.questoes) >= 0 ? '+' : ''}${metB.questoes - metA.questoes}</td>
              </tr>
              <tr>
                <td>Percentual de Acertos</td>
                <td>${metA.questoes > 0 ? `${metA.pct.toFixed(1)}%` : '—'}</td>
                <td>${metB.questoes > 0 ? `${metB.pct.toFixed(1)}%` : '—'}</td>
                <td>${metA.questoes > 0 && metB.questoes > 0 ? `${(metB.pct - metA.pct) >= 0 ? '+' : ''}${(metB.pct - metA.pct).toFixed(1)} p.p.` : '—'}</td>
              </tr>
              <tr>
                <td>Simulados Realizados</td>
                <td>${metA.simulados}</td>
                <td>${metB.simulados}</td>
                <td>${(metB.simulados - metA.simulados) >= 0 ? '+' : ''}${metB.simulados - metA.simulados}</td>
              </tr>
              <tr>
                <td>Redações Produzidas (Média)</td>
                <td>${metA.redacoes} (${metA.redacoes > 0 ? Math.round(metA.mediaRedacao) : '—'})</td>
                <td>${metB.redacoes} (${metB.redacoes > 0 ? Math.round(metB.mediaRedacao) : '—'})</td>
                <td>${metA.redacoes > 0 && metB.redacoes > 0 ? `${Math.round(metB.mediaRedacao - metA.mediaRedacao)} pts` : '—'}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- DESEMPENHO POR DISCIPLINA -->
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Aproveitamento por Disciplina</h3>
          <select onchange="window.ENEM_SET_REL_FILTER(this.value)" style="width:auto;">
            <option value="all" ${relatorioPeriodFilter === 'all' ? 'selected' : ''}>Todo o período</option>
            <option value="30d" ${relatorioPeriodFilter === '30d' ? 'selected' : ''}>Últimos 30 dias</option>
          </select>
        </div>
        ${renderSvgBarChart(discPerfBars, { maxVal: 100, unit: '%' })}
      </div>
    `;
  }

  window.ENEM_SET_REL_MONTH = (which, val) => {
    if (which === 'A') relatorioMonthA = val;
    else relatorioMonthB = val;
    renderCurrentView();
  };

  window.ENEM_SET_REL_FILTER = (val) => {
    relatorioPeriodFilter = val;
    renderCurrentView();
  };

  // --------------------------------------------------------------------------
  // 16. MÓDULO 9 — CONFIGURAÇÕES E BACKUPS (JSON + CSV + VALIDAÇÃO SEGURA)
  // --------------------------------------------------------------------------
  function renderConfiguracoesView() {
    const s = appState.settings;
    const dayLabels = [
      { dow: 1, nome: 'Segunda-feira' },
      { dow: 2, nome: 'Terça-feira' },
      { dow: 3, nome: 'Quarta-feira' },
      { dow: 4, nome: 'Quinta-feira' },
      { dow: 5, nome: 'Sexta-feira' },
      { dow: 6, nome: 'Sábado (ref. 6–8h)' },
      { dow: 0, nome: 'Domingo' }
    ];

    return `
      <div class="page-header">
        <div>
          <h2 class="page-title">Configurações e Backups</h2>
          <p class="page-subtitle">Exporte backups completos em JSON, importe com segurança e personalize suas metas de 2027.</p>
        </div>
      </div>

      <!-- SISTEMA DE BACKUP E EXPORTAÇÃO -->
      <div class="card" style="margin-bottom:22px; border-color:rgba(139,92,246,0.4);">
        <div class="card-header">
          <h3 class="card-title">Backup Completo &amp; Exportação de Dados</h3>
          <span class="badge-pill purple">Último backup: ${appState.lastBackupAt ? new Date(appState.lastBackupAt).toLocaleString('pt-BR', { timeZone: TZ }) : 'Nenhum realizado ainda'}</span>
        </div>
        <p style="font-size:13px; color:var(--text-secondary); margin-bottom:16px;">
          Seus registros ficam salvos localmente no navegador (IndexedDB + LocalStorage). Atualizar os arquivos no GitHub Pages <strong>não apaga</strong> seus dados, mas fazer backups regulares em JSON garante segurança total caso troque de computador ou limpe o navegador.
        </p>

        <div style="display:flex; flex-wrap:wrap; gap:10px; margin-bottom:16px;">
          <button class="btn btn-primary" onclick="window.ENEM_EXPORT_FULL_JSON()">Baixar Backup Completo (.JSON)</button>
          <label class="btn btn-secondary" style="cursor:pointer;">
            Importar Backup (.JSON)
            <input type="file" accept=".json,application/json" style="display:none;" onchange="window.ENEM_HANDLE_IMPORT_JSON(this)" />
          </label>
          <button class="btn btn-blue" onclick="window.ENEM_EXPORT_CSV('sessions')">Exportar Sessões (.CSV)</button>
          <button class="btn btn-blue" onclick="window.ENEM_EXPORT_CSV('simulados')">Exportar Simulados (.CSV)</button>
          <button class="btn btn-blue" onclick="window.ENEM_EXPORT_CSV('essays')">Exportar Redações (.CSV)</button>
          <button class="btn btn-blue" onclick="window.ENEM_EXPORT_CSV('errors')">Exportar Erros (.CSV)</button>
        </div>
      </div>

      <!-- PREFERÊNCIAS GERAIS E METAS -->
      <form id="settingsForm" style="display:flex; flex-direction:column; gap:20px;">
        <div class="grid-2">
          <div class="card">
            <div class="card-header"><h3 class="card-title">Metas de Desempenho ENEM 2027</h3></div>
            <div class="form-grid">
              <div class="form-group">
                <label>Linguagens (acertos de 45)</label>
                <input type="number" name="meta_linguagens" min="1" max="45" value="${s.metasDesempenho.linguagens}" />
              </div>
              <div class="form-group">
                <label>Ciências Humanas (acertos de 45)</label>
                <input type="number" name="meta_humanas" min="1" max="45" value="${s.metasDesempenho.humanas}" />
              </div>
              <div class="form-group">
                <label>Matemática (acertos de 45)</label>
                <input type="number" name="meta_matematica" min="1" max="45" value="${s.metasDesempenho.matematica}" />
              </div>
              <div class="form-group">
                <label>Ciências da Natureza (acertos de 45)</label>
                <input type="number" name="meta_natureza" min="1" max="45" value="${s.metasDesempenho.natureza}" />
              </div>
              <div class="form-group">
                <label>Redação (pontos de 1000)</label>
                <input type="number" name="meta_redacao" min="100" max="1000" step="20" value="${s.metasDesempenho.redacao}" />
              </div>
            </div>
          </div>

          <div class="card">
            <div class="card-header"><h3 class="card-title">Metas Diárias de Horas de Estudo</h3></div>
            <div class="form-grid">
              ${dayLabels
                .map(
                  (d) => `<div class="form-group">
                    <label>${d.nome}</label>
                    <input type="number" name="hora_dow_${d.dow}" min="0" max="16" step="0.5" value="${s.metasHorasSemanais[d.dow]}" />
                  </div>`
                )
                .join('')}
            </div>
          </div>
        </div>

        <div class="grid-2">
          <div class="card">
            <div class="card-header"><h3 class="card-title">Mensagens Diárias, Cronômetro &amp; Áudio</h3></div>
            <div class="form-grid">
              <div class="form-group">
                <label>Categoria da Mensagem do Dia</label>
                <select name="mensagemCategoria">
                  <option value="ambas" ${s.mensagemCategoria === 'ambas' ? 'selected' : ''}>Ambas as categorias (Versículos + Intelectuais + Reflexões)</option>
                  <option value="versiculo" ${s.mensagemCategoria === 'versiculo' ? 'selected' : ''}>Somente versículos bíblicos</option>
                  <option value="intelectual" ${s.mensagemCategoria === 'intelectual' ? 'selected' : ''}>Somente pensamentos intelectuais</option>
                  <option value="desativado" ${s.mensagemCategoria === 'desativado' ? 'selected' : ''}>Desativar mensagens</option>
                </select>
              </div>
              <div class="form-group">
                <label>Alertas Sonoros do Cronômetro</label>
                <select name="alertasSonoros">
                  <option value="true" ${s.alertasSonoros ? 'selected' : ''}>Ativados (a cada 30 min)</option>
                  <option value="false" ${!s.alertasSonoros ? 'selected' : ''}>Desativados</option>
                </select>
              </div>
              <div class="form-group">
                <label>Duração Oficial Dia 1 (minutos)</label>
                <input type="number" name="crono_dia1" min="60" max="600" value="${s.cronometroOficialMinutos.dia1}" />
              </div>
              <div class="form-group">
                <label>Duração Oficial Dia 2 (minutos)</label>
                <input type="number" name="crono_dia2" min="60" max="600" value="${s.cronometroOficialMinutos.dia2}" />
              </div>
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <h3 class="card-title">Color Code das Disciplinas</h3>
              <button type="button" class="btn btn-secondary btn-sm" onclick="window.ENEM_RESET_COLORS()">Restaurar Cores Padrão</button>
            </div>
            <div class="form-grid">
              ${CAT.DISCIPLINAS.map((d) => {
                const curColor = s.coresDisciplinas[d.id] || d.cor;
                return `<div class="form-group">
                  <label>${escapeHtml(d.nome)}</label>
                  <input type="color" name="cor_${d.id}" value="${curColor}" style="height:38px; padding:3px;" />
                </div>`;
              }).join('')}
            </div>
          </div>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
          <button type="button" class="btn btn-danger" onclick="window.ENEM_OPEN_RESET_DATA_MODAL()">Limpar Todos os Dados Locais</button>
          <button type="submit" class="btn btn-primary">Salvar Todas as Configurações</button>
        </div>
      </form>
    `;
  }

  window.ENEM_EXPORT_FULL_JSON = async () => {
    appState.lastBackupAt = new Date().toISOString();
    await savePersistedState();
    const recife = getRecifeNowParts();
    const filename = `backup-enem-2027-${recife.isoDate}.json`;
    const blob = new Blob([JSON.stringify(appState, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Backup completo exportado: ${filename}`);
    renderCurrentView();
  };

  window.ENEM_HANDLE_IMPORT_JSON = (inputEl) => {
    const file = inputEl.files && inputEl.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.sessions) || !Array.isArray(parsed.simulados)) {
          showToast('Arquivo inválido: o JSON não corresponde à estrutura do ENEM 2027.');
          return;
        }
        openModal(`
          <div class="card-header">
            <h3 class="card-title">Confirmar Importação de Backup</h3>
            <button class="btn btn-secondary btn-sm" onclick="window.ENEM_CLOSE_MODAL()">Cancelar</button>
          </div>
          <p style="font-size:13.5px; color:var(--text-secondary); margin-bottom:12px;">
            O arquivo de backup contém:
          </p>
          <ul style="margin-left:18px; margin-bottom:16px; font-size:13px; color:var(--text-primary); line-height:1.8;">
            <li><strong>${parsed.sessions.length}</strong> sessões de estudo</li>
            <li><strong>${parsed.simulados.length}</strong> simulados realizados</li>
            <li><strong>${(parsed.essays || []).length}</strong> redações</li>
            <li><strong>${(parsed.errors || []).length}</strong> registros no caderno de erros</li>
            <li><strong>${(parsed.revisions || []).length}</strong> revisões</li>
          </ul>
          <p style="font-size:13px; color:#fcd34d; margin-bottom:16px;">
            Como você deseja importar estes dados? Nenhum registro atual será apagado sem sua escolha explícita.
          </p>
          <div style="display:flex; justify-content:flex-end; gap:10px; flex-wrap:wrap;">
            <button class="btn btn-secondary" onclick="window.ENEM_CLOSE_MODAL()">Cancelar</button>
            <button class="btn btn-blue" id="btnImportMerge">Mesclar com Dados Atuais</button>
            <button class="btn btn-primary" id="btnImportReplace">Substituir Dados Atuais</button>
          </div>
        `);

        document.getElementById('btnImportReplace').onclick = async () => {
          const base = createInitialState();
          appState = { ...base, ...parsed };
          await savePersistedState();
          closeModal();
          showToast('Backup restaurado (substituição completa)!');
          renderCurrentView();
        };

        document.getElementById('btnImportMerge').onclick = async () => {
          const mergeById = (arrA, arrB) => {
            const map = new Map();
            (arrA || []).forEach((x) => map.set(x.id, x));
            (arrB || []).forEach((x) => map.set(x.id, x));
            return Array.from(map.values());
          };
          appState.sessions = mergeById(appState.sessions, parsed.sessions);
          appState.weeklyPlans = mergeById(appState.weeklyPlans, parsed.weeklyPlans);
          appState.simulados = mergeById(appState.simulados, parsed.simulados);
          appState.scheduledSimulados = mergeById(appState.scheduledSimulados, parsed.scheduledSimulados);
          appState.essays = mergeById(appState.essays, parsed.essays);
          appState.errors = mergeById(appState.errors, parsed.errors);
          appState.revisions = mergeById(appState.revisions, parsed.revisions);
          appState.xpLedger = mergeById(appState.xpLedger, parsed.xpLedger);
          appState.unlockedAchievements = mergeById(appState.unlockedAchievements, parsed.unlockedAchievements);
          await savePersistedState();
          closeModal();
          showToast('Backup mesclado com sucesso!');
          renderCurrentView();
        };
      } catch (err) {
        showToast('Erro ao ler o arquivo JSON.');
      }
    };
    reader.readAsText(file);
    inputEl.value = '';
  };

  window.ENEM_EXPORT_CSV = (kind) => {
    let rows = [];
    let filename = `enem-2027-${kind}.csv`;
    if (kind === 'sessions') {
      rows.push(['Data', 'Disciplina', 'Tipo', 'Duracao_Min', 'Questoes', 'Acertos', 'Erros', 'Conteudo', 'Observacoes']);
      appState.sessions.forEach((s) => {
        rows.push([s.data, getDisciplineObj(s.disciplina).nome, s.tipo, s.duracaoMin, s.questoes, s.acertos, s.erros, s.conteudo, s.observacoes]);
      });
    } else if (kind === 'simulados') {
      rows.push(['Data', 'Nome', 'Origem', 'Tipo', 'Aplicacao', 'Dia', 'Questoes_Totais', 'Acertos_Totais', 'Tempo_Min', 'Nota_Redacao']);
      appState.simulados.forEach((s) => {
        rows.push([s.data, s.nome, s.origem, s.tipoProva, s.aplicacao, s.diaProva, s.questoesTotais, s.acertosTotais, s.tempoMin, s.notaRedacao || '']);
      });
    } else if (kind === 'essays') {
      rows.push(['Data', 'Tema', 'Eixo', 'C1', 'C2', 'C3', 'C4', 'C5', 'Nota_Total', 'Pontos_Melhorar']);
      appState.essays.forEach((e) => {
        rows.push([e.data, e.tema, e.eixo, e.c1, e.c2, e.c3, e.c4, e.c5, e.notaTotal, e.pontosMelhorar]);
      });
    } else if (kind === 'errors') {
      rows.push(['Data', 'Disciplina', 'Conteudo', 'Motivo', 'Origem', 'Observacoes']);
      appState.errors.forEach((e) => {
        rows.push([e.data, getDisciplineObj(e.disciplina).nome, e.conteudo, e.motivo, e.origem, e.observacoes]);
      });
    }

    const csvText = '\uFEFF' + rows.map((r) => r.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(';')).join('\n');
    const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Arquivo CSV exportado: ${filename}`);
  };

  window.ENEM_RESET_COLORS = async () => {
    appState.settings.coresDisciplinas = getDefaultColors();
    await savePersistedState();
    showToast('Cores padrão das disciplinas restauradas.');
    renderCurrentView();
  };

  window.ENEM_OPEN_RESET_DATA_MODAL = () => {
    openModal(`
      <div class="card-header">
        <h3 class="card-title" style="color:#fca5a5;">Zerar Dados Locais da Plataforma</h3>
        <button class="btn btn-secondary btn-sm" onclick="window.ENEM_CLOSE_MODAL()">Cancelar</button>
      </div>
      <p style="font-size:13.5px; color:var(--text-secondary); margin-bottom:14px;">
        Recomendamos exportar um <strong>Backup Completo (.JSON)</strong> antes de prosseguir. Para confirmar a exclusão permanente dos registros deste navegador, digite <strong>CONFIRMAR</strong> abaixo:
      </p>
      <input type="text" id="confirmResetInput" placeholder="Digite CONFIRMAR" style="margin-bottom:14px;" />
      <div style="display:flex; justify-content:flex-end; gap:10px;">
        <button class="btn btn-secondary" onclick="window.ENEM_CLOSE_MODAL()">Cancelar</button>
        <button class="btn btn-danger" onclick="window.ENEM_EXECUTE_FULL_RESET()">Apagar Tudo</button>
      </div>
    `);
  };

  window.ENEM_EXECUTE_FULL_RESET = async () => {
    const val = document.getElementById('confirmResetInput')?.value.trim();
    if (val !== 'CONFIRMAR') {
      showToast('Digite exatamente CONFIRMAR para prosseguir.');
      return;
    }
    appState = createInitialState();
    await savePersistedState();
    closeModal();
    showToast('Todos os registros locais foram reiniciados.');
    renderCurrentView();
  };

  function bindSettingsFormEvents() {
    const form = document.getElementById('settingsForm');
    if (!form) return;
    form.onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      appState.settings.metasDesempenho = {
        linguagens: Number(fd.get('meta_linguagens')) || 40,
        humanas: Number(fd.get('meta_humanas')) || 40,
        matematica: Number(fd.get('meta_matematica')) || 35,
        natureza: Number(fd.get('meta_natureza')) || 35,
        redacao: Number(fd.get('meta_redacao')) || 960
      };
      [0, 1, 2, 3, 4, 5, 6].forEach((dow) => {
        appState.settings.metasHorasSemanais[dow] = Number(fd.get(`hora_dow_${dow}`)) || 0;
      });
      appState.settings.mensagemCategoria = fd.get('mensagemCategoria');
      appState.settings.alertasSonoros = fd.get('alertasSonoros') === 'true';
      appState.settings.cronometroOficialMinutos = {
        dia1: Number(fd.get('crono_dia1')) || 330,
        dia2: Number(fd.get('crono_dia2')) || 300
      };
      CAT.DISCIPLINAS.forEach((d) => {
        const c = fd.get(`cor_${d.id}`);
        if (c) appState.settings.coresDisciplinas[d.id] = c;
      });

      await savePersistedState();
      showToast('Configurações salvas com sucesso!');
      renderCurrentView();
    };
  }

  // --------------------------------------------------------------------------
  // 17. ROTEADOR PRINCIPAL E INICIALIZAÇÃO
  // --------------------------------------------------------------------------
  function renderCurrentView() {
    updateHeaderAndSidebarChrome();
    const container = document.getElementById('appContent');
    if (!container) return;

    switch (currentView) {
      case 'dashboard':
        container.innerHTML = renderDashboardView();
        break;
      case 'planejamento':
        container.innerHTML = renderPlanejamentoView();
        break;
      case 'produtividade':
        container.innerHTML = renderProdutividadeView();
        bindSessionFormEvents();
        break;
      case 'simulados':
        container.innerHTML = renderSimuladosView();
        bindSimuladoFormEvents();
        break;
      case 'redacoes':
        container.innerHTML = renderRedacoesView();
        bindEssayFormEvents();
        break;
      case 'revisoes':
        container.innerHTML = renderRevisoesView();
        bindErrorFormEvents();
        break;
      case 'conquistas':
        container.innerHTML = renderConquistasView();
        break;
      case 'relatorios':
        container.innerHTML = renderRelatoriosView();
        break;
      case 'configuracoes':
        container.innerHTML = renderConfiguracoesView();
        bindSettingsFormEvents();
        break;
      default:
        container.innerHTML = renderDashboardView();
    }
  }

  async function initApp() {
    // Registra Service Worker para funcionamento offline e instalação PWA
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./service-worker.js').catch(() => {});
    }

    // Menu lateral e botão mobile
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.addEventListener('click', () => window.ENEM_NAV(btn.dataset.view));
    });

    const mobileBtn = document.getElementById('mobileMenuBtn');
    if (mobileBtn) {
      mobileBtn.addEventListener('click', () => {
        document.getElementById('sidebar')?.classList.toggle('open');
      });
    }

    await loadPersistedState();
    evaluateAchievementsAndWeeklyXP();
    updateTopbarTimersAndAlerts();
    renderCurrentView();
  }

  document.addEventListener('DOMContentLoaded', initApp);
})();
