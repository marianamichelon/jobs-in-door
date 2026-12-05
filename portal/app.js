(() => {
  'use strict';

  // =========================================================================
  // Perfil padrão (pré-carregado com os dados da Mariana)
  // =========================================================================
  const DEFAULT_PROFILE = {
    nome: 'Mariana Michelon',
    localizacao: 'Jaú, SP (100% Remoto / Home Office)',
    email: 'mariana_michelon94@hotmail.com',
    linkedin: 'https://www.linkedin.com/in/mariana-michelon/',
    github: 'https://github.com/marianamichelon',
    idioma: 'Português (Brasil)',
    modalidade: '100% Remoto — Freelancer, PJ ou Demandas Sob Demanda',
    disponibilidade: 'Dias úteis após as 18h00 (BRT) e finais de semana período integral/flexível',
    nota_minima: 60,
    webhook_url: window.N8N_WEBHOOK_URL || 'http://localhost:5678/webhook/buscar-vagas',
    cargos: [
      'Desenvolvimento de Dashboards HTML e SQL',
      'Portais de Dados e BI',
      'Automação de Processos com n8n e IA Generativa',
      'Consultoria de Negócios e Tecnologia',
      'Desenvolvimento Web e Mobile (Flutter / Java)'
    ].join(', '),
    palavras_chave: [
      'Freelancer',
      'Remoto',
      'Dashboard',
      'HTML',
      'SQL',
      'Portal de Dados',
      'BI',
      'Automação',
      'n8n',
      'IA Generativa',
      'Consultoria de Negócios',
      'Flutter',
      'Java',
      'Sob Demanda'
    ].join(', '),
    palavras_excluir:
      'Estágio (obs.: presencial, híbrido e horário comercial são preferências não obrigatórias — trazer como alerta em Pontos de atenção)',
    formacoes: [
      '• Bacharelado em Ciência de Dados — UNIVESP (Em andamento)',
      '• Técnico em Desenvolvimento de Sistemas — ETEC (Em andamento)',
      '• Especialização / Curso em Inteligência Artificial Generativa — SENAI (Em andamento)'
    ].join('\n'),
    experiencias: [
      '• Consultora de Negócios & Desenvolvedora de Soluções (Atual): Criação e manutenção de dashboards gerenciais em HTML conectados ao banco de dados dos clientes via consultas SQL; portais de dados para suporte à decisão; mapeamento de processos, diagnóstico de negócios e ponte negócio-tecnologia.',
      '• Projetos Independentes & Empreendedorismo Digital: Estruturação de e-commerce e branding (Positano, Simplim); desenvolvimento de aplicações focadas em UI/UX e impacto social/segurança (plataforma de serviços voltada para mulheres).'
    ].join('\n'),
    stack: [
      'Dados & BI: Dashboards em HTML integrados via consultas SQL, Portais de Dados, Análise Exploratória, Modelagem e Visualização de Dados.',
      'IA & Automação: IA Generativa, Engenharia de Prompt, Google AI Studio, Automação de Fluxos e Integrações (n8n).',
      'Dev & Infra: HTML, CSS, JavaScript, SQL, Java, Flutter, Docker, Google Cloud Platform (GCP).',
      'Design & Negócios: UI/UX, Prototipação (Figma/Stitch), Branding, Consultoria Empresarial, Levantamento de Requisitos.'
    ].join('\n')
  };

  // Vagas de exemplo exibidas SOMENTE enquanto o Firebase não estiver conectado
  const todayISO = getLocalISODate(0);
  const yesterdayISO = getLocalISODate(-1);
  const DEMO_JOBS = [
    {
      id: 'demo_99freelas_1',
      titulo: 'Criação de Dashboard Gerencial em HTML conectado ao Banco SQL',
      empresa: 'Cliente PME — Setor Comercial (Exemplo)',
      local: 'Brasil (Remoto)',
      modalidade: 'Freelancer / Projeto Fechado',
      fonte: '99Freelas',
      link: 'https://www.99freelas.com.br/projects',
      score_match: 95,
      motivo_match:
        'Aderência direta à sua experiência prática criando dashboards em HTML ligados via SQL ao banco do cliente, com escopo fechado e execução assíncrona.',
      pontos_atencao: 'Vaga de demonstração local. Conecte o Firebase + n8n para receber vagas reais diariamente.',
      data_coleta: todayISO,
      criado_em: new Date().toISOString(),
      status: 'novo'
    },
    {
      id: 'demo_linkedin_2',
      titulo: 'Especialista em Automação n8n & Agentes de IA Generativa (Sob Demanda)',
      empresa: 'Agência Digital Remota (Exemplo)',
      local: 'Remoto — Brasil',
      modalidade: 'PJ / Banco de Horas',
      fonte: 'LinkedIn',
      link: 'https://www.linkedin.com/jobs/',
      score_match: 89,
      motivo_match:
        'Combina diretamente com sua stack em n8n, integrações de APIs e IA Generativa, aceitando entregas flexíveis fora do horário comercial.',
      pontos_atencao: 'Confirmar se reuniões de alinhamento podem ocorrer após as 18h.',
      data_coleta: todayISO,
      criado_em: new Date().toISOString(),
      status: 'interesse'
    },
    {
      id: 'demo_gupy_3',
      titulo: 'Consultoria de Dados e Prototipação de Portal Web (Remoto)',
      empresa: 'Consultoria Tech (Exemplo)',
      local: 'Remoto — Brasil',
      modalidade: 'Contrato PJ',
      fonte: 'Gupy',
      link: 'https://portal.gupy.io/',
      score_match: 74,
      motivo_match:
        'Forte sinergia com seu perfil híbrido de consultoria de negócios, levantamento de requisitos e entrega de portais de dados.',
      pontos_atencao: 'Verificar carga horária semanal exigida pela contratante.',
      data_coleta: yesterdayISO,
      criado_em: new Date(Date.now() - 86400000).toISOString(),
      status: 'visto'
    }
  ];

  // =========================================================================
  // Estado global
  // =========================================================================
  const STORAGE_JOBS_KEY = 'radar_vagas_demo_jobs_v1';
  const STORAGE_PROFILE_KEY = 'radar_vagas_profile_v1';

  let db = null;
  let useFirebase = false;
  let allJobs = [];
  let currentProfile = { ...DEFAULT_PROFILE };
  let activeStatusFilter = 'todas';

  // =========================================================================
  // Inicialização
  // =========================================================================
  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    setupPdfWorker();
    initFirebaseIfConfigured();
    bindUIEvents();
    loadProfile();
    loadJobs();
    listenSearchProgress();
  });

  function initTheme() {
    const saved = localStorage.getItem('radar_theme_v1') || 'light';
    applyTheme(saved);
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('radar_theme_v1', theme);
    const icon = document.getElementById('themeIcon');
    if (icon) {
      icon.innerHTML =
        theme === 'dark'
          ? '<circle cx="12" cy="12" r="5"></circle><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"></path>'
          : '<path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z"></path>';
    }
  }

  function setupPdfWorker() {
    if (window.pdfjsLib) {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc =
        'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    }
  }

  function isFirebaseConfigured() {
    const cfg = window.FIREBASE_CONFIG;
    return (
      cfg &&
      cfg.apiKey &&
      cfg.projectId &&
      !String(cfg.apiKey).includes('COLE_AQUI') &&
      !String(cfg.projectId).includes('COLE_AQUI')
    );
  }

  function initFirebaseIfConfigured() {
    const connBadge = document.getElementById('connBadge');
    const connText = document.getElementById('connText');
    const demoBanner = document.getElementById('demoBanner');

    if (isFirebaseConfigured() && window.firebase) {
      try {
        if (!window.firebase.apps.length) {
          window.firebase.initializeApp(window.FIREBASE_CONFIG);
        }
        db = window.firebase.firestore();
        useFirebase = true;
        connBadge.classList.add('connected');
        connText.textContent = `Firebase: ${window.FIREBASE_CONFIG.projectId}`;
        demoBanner.classList.remove('visible');
      } catch (err) {
        console.error('Erro ao iniciar Firebase:', err);
        useFirebase = false;
        demoBanner.classList.add('visible');
        showToast('Erro ao conectar no Firebase. Usando modo local.');
      }
    } else {
      useFirebase = false;
      demoBanner.classList.add('visible');
    }
  }

  // =========================================================================
  // Eventos da Interface
  // =========================================================================
  function bindUIEvents() {
    // Abas
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
        document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(`tab-${btn.dataset.tab}`).classList.add('active');
      });
    });

    // Cards de estatística (atalho de filtro por status)
    document.querySelectorAll('.stat-card').forEach((card) => {
      card.addEventListener('click', () => {
        activeStatusFilter = card.dataset.statusFilter;
        document.getElementById('statusSelect').value = activeStatusFilter;
        highlightActiveStatCard();
        renderJobs();
      });
    });

    // Filtros
    document.getElementById('searchInput').addEventListener('input', renderJobs);
    document.getElementById('statusSelect').addEventListener('change', (e) => {
      activeStatusFilter = e.target.value;
      highlightActiveStatCard();
      renderJobs();
    });
    document.getElementById('sourceSelect').addEventListener('change', renderJobs);
    document.getElementById('sortSelect').addEventListener('change', renderJobs);

    // Salvar perfil
    document.getElementById('profileForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      await saveProfile();
    });

    // Restaurar perfil padrão
    document.getElementById('btnResetProfile').addEventListener('click', () => {
      currentProfile = { ...DEFAULT_PROFILE };
      fillProfileForm(currentProfile);
      showToast('Campos restaurados para o perfil padrão. Clique em Salvar para gravar.');
    });

    // Upload de currículo PDF
    document.getElementById('pdfUpload').addEventListener('change', handlePdfUpload);

    // Disparar busca manual no n8n
    document.getElementById('btnTriggerSearch').addEventListener('click', triggerN8nSearch);

    // Alternar tema claro/escuro
    const themeBtn = document.getElementById('btnThemeToggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        const cur = document.documentElement.getAttribute('data-theme') || 'light';
        applyTheme(cur === 'dark' ? 'light' : 'dark');
      });
    }

    // Fechar barra de progresso
    document.getElementById('btnCloseProgress').addEventListener('click', () => {
      document.getElementById('progressPanel').classList.remove('visible');
    });
  }

  function highlightActiveStatCard() {
    document.querySelectorAll('.stat-card').forEach((card) => {
      card.classList.toggle('active-filter', card.dataset.statusFilter === activeStatusFilter);
    });
  }

  // =========================================================================
  // Dados: Vagas (Firestore em tempo real ou LocalStorage)
  // =========================================================================
  function loadJobs() {
    if (useFirebase && db) {
      db.collection('vagas').onSnapshot(
        (snapshot) => {
          allJobs = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data()
          }));
          updateStats();
          renderJobs();
        },
        (err) => {
          console.error('Erro ao ler vagas do Firestore:', err);
          showToast('Não foi possível ler a coleção "vagas" no Firestore. Verifique as regras.');
        }
      );
    } else {
      const saved = localStorage.getItem(STORAGE_JOBS_KEY);
      if (saved) {
        try {
          allJobs = JSON.parse(saved);
        } catch {
          allJobs = [...DEMO_JOBS];
        }
      } else {
        allJobs = [...DEMO_JOBS];
        localStorage.setItem(STORAGE_JOBS_KEY, JSON.stringify(allJobs));
      }
      updateStats();
      renderJobs();
    }
  }

  async function updateJobStatus(jobId, newStatus) {
    if (useFirebase && db) {
      try {
        await db.collection('vagas').doc(jobId).update({
          status: newStatus,
          atualizado_em: new Date().toISOString()
        });
        showToast(`Status atualizado para "${formatStatusLabel(newStatus)}".`);
      } catch (err) {
        console.error('Erro ao atualizar status:', err);
        showToast('Erro ao atualizar status no Firebase.');
      }
    } else {
      allJobs = allJobs.map((j) =>
        j.id === jobId ? { ...j, status: newStatus, atualizado_em: new Date().toISOString() } : j
      );
      localStorage.setItem(STORAGE_JOBS_KEY, JSON.stringify(allJobs));
      updateStats();
      renderJobs();
      showToast(`Status atualizado para "${formatStatusLabel(newStatus)}" (modo local).`);
    }
  }

  // =========================================================================
  // Renderização das Vagas agrupadas por Data
  // =========================================================================
  function normalizeDateKey(val) {
    if (!val) return todayISO;
    if (typeof val === 'string') return val.slice(0, 10);
    if (typeof val === 'object') {
      if (typeof val.toDate === 'function') {
        const d = val.toDate();
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      }
      if (val.seconds) {
        const d = new Date(val.seconds * 1000);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      }
    }
    return String(val).slice(0, 10) || todayISO;
  }

  function updateStats() {
    const counts = { total: allJobs.length, novo: 0, interesse: 0, visto: 0, descartado: 0 };
    allJobs.forEach((j) => {
      const st = String(j.status || 'novo').toLowerCase();
      if (counts[st] !== undefined) counts[st]++;
    });
    document.getElementById('statTotal').textContent = counts.total;
    document.getElementById('statNovo').textContent = counts.novo;
    document.getElementById('statInteresse').textContent = counts.interesse;
    document.getElementById('statVisto').textContent = counts.visto;
    document.getElementById('statDescartado').textContent = counts.descartado;
  }

  function renderJobs() {
    const container = document.getElementById('jobsContainer');
    const query = document.getElementById('searchInput').value.trim().toLowerCase();
    const sourceFilter = document.getElementById('sourceSelect').value;
    const sortBy = document.getElementById('sortSelect').value;

    let filtered = allJobs.filter((job) => {
      const status = String(job.status || 'novo').toLowerCase();
      if (activeStatusFilter !== 'todas' && status !== activeStatusFilter) return false;
      if (sourceFilter !== 'todas' && String(job.fonte || '') !== sourceFilter) return false;
      if (query) {
        const hay = [
          job.titulo,
          job.empresa,
          job.local,
          job.modalidade,
          job.fonte,
          job.motivo_match,
          job.pontos_atencao
        ]
          .filter(Boolean)
          .map((v) => String(v))
          .join(' ')
          .toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    const summaryEl = document.getElementById('resultsSummary');
    if (summaryEl) {
      summaryEl.textContent =
        allJobs.length > 0
          ? `Exibindo ${filtered.length} de ${allJobs.length} ${allJobs.length === 1 ? 'vaga' : 'vagas'}`
          : '';
    }

    if (!filtered.length) {
      container.innerHTML = `
        <div class="empty-state">
          <h3>Nenhuma vaga encontrada com esses filtros</h3>
          <p>Ajuste os filtros acima ou clique em <strong>Buscar vagas agora</strong> para disparar uma nova coleta.</p>
        </div>
      `;
      return;
    }

    // Agrupar sempre por data_coleta (YYYY-MM-DD)
    const groups = {};
    filtered.forEach((job) => {
      const dateKey = normalizeDateKey(job.data_coleta);
      if (!groups[dateKey]) groups[dateKey] = [];
      groups[dateKey].push(job);
    });

    const sortedDates = Object.keys(groups).sort((a, b) => b.localeCompare(a));

    container.innerHTML = sortedDates
      .map((dateKey) => {
        const list = groups[dateKey].sort((a, b) => {
          if (sortBy === 'match_desc') return (b.score_match || 0) - (a.score_match || 0);
          return (b.score_match || 0) - (a.score_match || 0);
        });

        const cardsHtml = list.map(renderJobCard).join('');
        return `
          <div class="date-group">
            <div class="date-header">
              <div class="date-title">
                <svg class="ico" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"></rect><path d="M16 2v4M8 2v4M3 10h18"></path></svg>
                <span>${formatFriendlyDate(dateKey)}</span>
              </div>
              <div class="date-line"></div>
              <span class="date-count">${list.length} ${list.length === 1 ? 'vaga' : 'vagas'}</span>
            </div>
            <div class="jobs-list">${cardsHtml}</div>
          </div>
        `;
      })
      .join('');

    // Bind botões de status
    container.querySelectorAll('.status-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        updateJobStatus(btn.dataset.jobId, btn.dataset.status);
      });
    });
  }

  function renderJobCard(job) {
    const status = String(job.status || 'novo').toLowerCase();
    const score = Number(job.score_match || 0);
    const matchClass = score >= 80 ? 'match-high' : score >= 65 ? 'match-mid' : 'match-low';
    const safeLink = sanitizeUrl(job.link);

    return `
      <article class="job-card" data-status="${escapeHtml(status)}">
        <div class="job-top">
          <div class="job-title-wrap">
            <h3>${escapeHtml(job.titulo || 'Vaga sem título')}</h3>
            <div class="job-meta">
              <span class="job-company">${escapeHtml(job.empresa || 'Empresa / Cliente não informado')}</span>
              ${job.fonte ? `<span class="pill pill-source">${escapeHtml(job.fonte)}</span>` : ''}
              ${job.modalidade ? `<span class="pill">${escapeHtml(job.modalidade)}</span>` : ''}
              ${
                job.local
                  ? `<span style="display:inline-flex;align-items:center;gap:4px;"><svg class="ico" style="width:13px;height:13px;" viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>${escapeHtml(job.local)}</span>`
                  : ''
              }
            </div>
          </div>
          <div class="match-badge ${matchClass}">${score}% Match</div>
        </div>

        <div class="ai-box">
          <span class="ai-label">Análise IA:</span>${escapeHtml(
            job.motivo_match || 'Sem análise registrada.'
          )}
        </div>
        ${
          job.pontos_atencao
            ? `<div class="ai-alert-box">
                <svg class="ico" viewBox="0 0 24 24"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
                <span><strong>Pontos de atenção:</strong> ${escapeHtml(job.pontos_atencao)}</span>
              </div>`
            : ''
        }

        <div class="job-actions">
          <div class="status-buttons">
            ${renderStatusBtn(job.id, 'novo', 'Novo', status)}
            ${renderStatusBtn(job.id, 'interesse', 'Interesse', status)}
            ${renderStatusBtn(job.id, 'visto', 'Visto', status)}
            ${renderStatusBtn(job.id, 'descartado', 'Descartado', status)}
          </div>
          ${
            safeLink
              ? `<a class="btn btn-sm" href="${escapeHtml(safeLink)}" target="_blank" rel="noopener noreferrer">
                  <span>Ver vaga</span>
                  <svg class="ico" style="width:13px;height:13px;" viewBox="0 0 24 24"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
                </a>`
              : ''
          }
        </div>
      </article>
    `;
  }

  function renderStatusBtn(jobId, statusKey, label, currentStatus) {
    const activeClass = currentStatus === statusKey ? `active-${statusKey}` : '';
    return `<button class="status-btn ${activeClass}" type="button" data-job-id="${escapeHtml(
      jobId
    )}" data-status="${statusKey}">${label}</button>`;
  }

  // =========================================================================
  // Dados: Perfil & Upload de PDF
  // =========================================================================
  async function loadProfile() {
    if (useFirebase && db) {
      try {
        const doc = await db.collection('config').doc('perfil').get();
        if (doc.exists) {
          currentProfile = { ...DEFAULT_PROFILE, ...doc.data() };
        } else {
          // Primeira vez no Firebase: já grava o perfil padrão automaticamente
          currentProfile = { ...DEFAULT_PROFILE };
          await db.collection('config').doc('perfil').set({
            ...currentProfile,
            atualizado_em: new Date().toISOString()
          });
        }
      } catch (err) {
        console.error('Erro ao ler perfil do Firestore:', err);
      }
    } else {
      const saved = localStorage.getItem(STORAGE_PROFILE_KEY);
      if (saved) {
        try {
          currentProfile = { ...DEFAULT_PROFILE, ...JSON.parse(saved) };
        } catch {
          currentProfile = { ...DEFAULT_PROFILE };
        }
      }
    }
    fillProfileForm(currentProfile);
  }

  function fillProfileForm(p) {
    document.getElementById('profNome').value = p.nome || '';
    document.getElementById('profLocal').value = p.localizacao || '';
    document.getElementById('profEmail').value = p.email || '';
    document.getElementById('profLinkedIn').value = p.linkedin || '';
    document.getElementById('profGitHub').value = p.github || '';
    document.getElementById('profIdioma').value = p.idioma || '';
    document.getElementById('profModalidade').value = p.modalidade || '';
    document.getElementById('profDisponibilidade').value = p.disponibilidade || '';
    document.getElementById('profNotaMinima').value = p.nota_minima ?? 60;
    document.getElementById('profWebhook').value = p.webhook_url || window.N8N_WEBHOOK_URL || '';
    document.getElementById('profCargos').value = p.cargos || '';
    document.getElementById('profKeywords').value = p.palavras_chave || '';
    document.getElementById('profExcluir').value = p.palavras_excluir || '';
    document.getElementById('profFormacoes').value = p.formacoes || '';
    document.getElementById('profExperiencias').value = p.experiencias || '';
    document.getElementById('profStack').value = p.stack || '';
  }

  function readProfileForm() {
    return {
      nome: document.getElementById('profNome').value.trim(),
      localizacao: document.getElementById('profLocal').value.trim(),
      email: document.getElementById('profEmail').value.trim(),
      linkedin: document.getElementById('profLinkedIn').value.trim(),
      github: document.getElementById('profGitHub').value.trim(),
      idioma: document.getElementById('profIdioma').value.trim(),
      modalidade: document.getElementById('profModalidade').value.trim(),
      disponibilidade: document.getElementById('profDisponibilidade').value.trim(),
      nota_minima: Number(document.getElementById('profNotaMinima').value) || 60,
      webhook_url: document.getElementById('profWebhook').value.trim(),
      cargos: document.getElementById('profCargos').value.trim(),
      palavras_chave: document.getElementById('profKeywords').value.trim(),
      palavras_excluir: document.getElementById('profExcluir').value.trim(),
      formacoes: document.getElementById('profFormacoes').value.trim(),
      experiencias: document.getElementById('profExperiencias').value.trim(),
      stack: document.getElementById('profStack').value.trim(),
      atualizado_em: new Date().toISOString()
    };
  }

  async function saveProfile() {
    const btn = document.getElementById('btnSaveProfile');
    btn.disabled = true;
    currentProfile = readProfileForm();

    try {
      if (useFirebase && db) {
        await db.collection('config').doc('perfil').set(currentProfile, { merge: true });
        showToast('Perfil salvo no Firebase! O n8n já usará essas informações na próxima busca.');
      } else {
        localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(currentProfile));
        showToast('Perfil salvo localmente. Conecte o Firebase para sincronizar com o n8n.');
      }
    } catch (err) {
      console.error('Erro ao salvar perfil:', err);
      showToast('Erro ao salvar perfil no Firebase.');
    } finally {
      btn.disabled = false;
    }
  }

  async function handlePdfUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    if (!window.pdfjsLib) {
      showToast('Biblioteca de leitura de PDF não carregou (verifique conexão com a internet).');
      return;
    }

    showToast('Lendo currículo PDF...');
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      let fullText = '';
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const pageText = content.items.map((item) => item.str).join(' ');
        fullText += pageText + '\n\n';
      }
      const expField = document.getElementById('profExperiencias');
      const cleaned = fullText.trim();
      if (cleaned) {
        expField.value = expField.value
          ? `${expField.value}\n\n--- Extraído do PDF (${file.name}) ---\n${cleaned}`
          : cleaned;
        showToast('Texto do PDF extraído! Revise os campos e clique em Salvar.');
      } else {
        showToast('O PDF não contém texto selecionável (pode ser imagem escaneada).');
      }
    } catch (err) {
      console.error('Erro ao ler PDF:', err);
      showToast('Não foi possível ler este arquivo PDF.');
    } finally {
      event.target.value = '';
    }
  }

  // =========================================================================
  // Disparo Manual do Agente no n8n
  // =========================================================================
  async function triggerN8nSearch() {
    const webhookUrl =
      (currentProfile && currentProfile.webhook_url) ||
      document.getElementById('profWebhook').value.trim() ||
      window.N8N_WEBHOOK_URL;

    if (!webhookUrl) {
      showToast('Configure a URL do Webhook do n8n na aba Meu Perfil.');
      return;
    }

    const btn = document.getElementById('btnTriggerSearch');
    const originalBtnHtml = btn.innerHTML;
    btn.disabled = true;
    btn.textContent = 'Buscando vagas...';

    const initialStatus = {
      id_doc: 'status_busca',
      estado: 'rodando',
      etapa: 'Iniciando agente no n8n...',
      progresso: 0,
      coletadas: 0,
      novas: 0,
      aprovadas: 0,
      atualizado_em: new Date().toISOString()
    };
    displayedProgress = 0;
    renderSearchProgress(initialStatus, true);
    if (useFirebase && db) {
      db.collection('config').doc('status_busca').set(initialStatus, { merge: true }).catch(() => {});
    }

    try {
      // Usa text/plain para evitar bloqueio de CORS preflight quando aberto via file://
      const res = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
        body: JSON.stringify({ origem: 'portal_html', disparado_em: new Date().toISOString() })
      });
      if (res.status === 404) {
        const errSt = {
          ...initialStatus,
          estado: 'erro',
          etapa: 'Webhook 404: ative o fluxo "Agente de Vagas" (Active/Publish) no n8n.',
          progresso: 100
        };
        renderSearchProgress(errSt, true);
        showToast(errSt.etapa);
        return;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      showToast('Agente disparado! Acompanhe o progresso na barra acima.');
    } catch (err) {
      console.error('Erro ao chamar webhook n8n:', err);
      const errSt = {
        ...initialStatus,
        estado: 'erro',
        etapa: `Sem conexão com ${webhookUrl}. Confirme se o n8n está aberto e o fluxo ativo.`,
        progresso: 100
      };
      renderSearchProgress(errSt, true);
      showToast(errSt.etapa);
    } finally {
      btn.disabled = false;
      btn.innerHTML = originalBtnHtml;
    }
  }

  // =========================================================================
  // Barra de Progresso em Tempo Real (Firestore: config/status_busca)
  // =========================================================================
  function listenSearchProgress() {
    if (!useFirebase || !db) return;
    db.collection('config')
      .doc('status_busca')
      .onSnapshot(
        (doc) => {
          if (!doc.exists) return;
          const data = doc.data();
          if (!data) return;
          // Exibe automaticamente se estiver rodando ou atualizado nos últimos 15 minutos
          const updatedAt = data.atualizado_em ? new Date(data.atualizado_em).getTime() : 0;
          const isRecent = Date.now() - updatedAt < 15 * 60 * 1000;
          if (data.estado === 'rodando' || isRecent) {
            renderSearchProgress(data, true);
          }
        },
        (err) => console.warn('Erro ao acompanhar status_busca:', err)
      );
  }

  let progressWatchdog = null;
  let progressGlideTimer = null;
  let progressPollTimer = null;
  let displayedProgress = 0;

  function renderSearchProgress(data, forceShow = false) {
    const panel = document.getElementById('progressPanel');
    const textEl = document.getElementById('progressText');
    const pctEl = document.getElementById('progressPercent');
    const timeEl = document.getElementById('progressTime');
    const fillEl = document.getElementById('progressFill');
    const metaEl = document.getElementById('progressMeta');
    if (!panel) return;

    if (forceShow) panel.classList.add('visible');
    panel.classList.remove('done', 'error');
    if (data.estado === 'concluido') panel.classList.add('done');
    if (data.estado === 'erro') panel.classList.add('error');

    const rawPct = Math.max(0, Math.min(100, Number(data.progresso) || 0));
    textEl.textContent = data.etapa || 'Processando...';

    if (data.atualizado_em) {
      const d = new Date(data.atualizado_em);
      if (!isNaN(d.getTime())) {
        timeEl.textContent = `• ${d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`;
      }
    }

    const chips = [];
    if (Number(data.coletadas) > 0) chips.push(`Coletadas: ${data.coletadas}`);
    if (Number(data.novas) > 0) chips.push(`Novas (não repetidas): ${data.novas}`);
    if (data.estado === 'concluido') chips.push(`Aprovadas pela IA: ${Number(data.aprovadas) || 0}`);
    if (data.estado === 'erro') chips.push('Verifique a aba Executions no n8n para detalhes completos.');
    metaEl.innerHTML = chips.map((c) => `<span>${escapeHtml(c)}</span>`).join('');

    // Controle de preenchimento fluido 0% -> 100%
    clearInterval(progressGlideTimer);
    clearInterval(progressPollTimer);
    clearTimeout(progressWatchdog);

    const applyVisualPct = (val) => {
      const rounded = Math.round(val);
      fillEl.style.width = `${val.toFixed(1)}%`;
      pctEl.textContent = data.estado === 'erro' ? 'Erro' : `${rounded}%`;
    };

    if (data.estado === 'concluido' || data.estado === 'erro') {
      displayedProgress = 100;
      applyVisualPct(100);
      return;
    }

    // Se começou do zero, zera visualmente; senão só avança para frente
    if (rawPct === 0) {
      displayedProgress = 0;
    } else if (rawPct > displayedProgress) {
      displayedProgress = rawPct;
    }
    applyVisualPct(displayedProgress);

    // Teto suave da etapa atual enquanto aguarda o próximo marco real do n8n
    const stageCeiling = rawPct < 30 ? 28 : rawPct < 65 ? 62 : 95;
    const stepPerTick = rawPct >= 65 ? 0.5 : 0.7;

    progressGlideTimer = setInterval(() => {
      if (displayedProgress < stageCeiling) {
        displayedProgress = Math.min(stageCeiling, displayedProgress + stepPerTick);
        applyVisualPct(displayedProgress);
      }
    }, 250);

    // Polling de segurança a cada 3s enquanto estiver rodando (caso WebSocket do Firestore oscile)
    if (useFirebase && db) {
      progressPollTimer = setInterval(async () => {
        try {
          const snap = await db.collection('config').doc('status_busca').get({ source: 'server' });
          if (snap.exists) {
            const latest = snap.data();
            if (latest && latest.atualizado_em !== data.atualizado_em) {
              renderSearchProgress(latest, true);
            }
          }
        } catch {}
      }, 3000);
    }

    // Watchdog: se ficar "rodando" sem atualizar por 3 minutos, avisa na barra
    progressWatchdog = setTimeout(() => {
      clearInterval(progressGlideTimer);
      clearInterval(progressPollTimer);
      panel.classList.add('error');
      textEl.textContent = 'A busca está demorando mais que o normal ou parou no n8n.';
      pctEl.textContent = 'Atenção';
      metaEl.innerHTML = '<span>Abra a aba Executions no n8n para ver se algum nó travou.</span>';
    }, 3 * 60 * 1000);
  }

  // =========================================================================
  // Utilitários
  // =========================================================================
  function getLocalISODate(offsetDays = 0) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function formatFriendlyDate(isoDate) {
    if (isoDate === getLocalISODate(0)) return `Hoje (${formatBRDate(isoDate)})`;
    if (isoDate === getLocalISODate(-1)) return `Ontem (${formatBRDate(isoDate)})`;
    return formatBRDate(isoDate);
  }

  function formatBRDate(isoDate) {
    const [y, m, d] = isoDate.split('-');
    return d && m && y ? `${d}/${m}/${y}` : isoDate;
  }

  function formatStatusLabel(st) {
    const map = { novo: 'Novo', interesse: 'Interesse', visto: 'Visto', descartado: 'Descartado' };
    return map[st] || st;
  }

  function sanitizeUrl(url) {
    if (!url) return '';
    try {
      const parsed = new URL(url);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') return parsed.href;
    } catch {
      return '';
    }
    return '';
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  let toastTimer = null;
  function showToast(message) {
    const el = document.getElementById('toast');
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 4200);
  }
})();
