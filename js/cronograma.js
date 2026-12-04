document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("cronogramaForm");
    const alertContainer = document.getElementById("alertContainer");
    const listaCronograma = document.getElementById("listaCronograma");
    const btnLimparForm = document.getElementById("btnLimparForm");
    const btnLimparConcluidas = document.getElementById("btnLimparConcluidas");
    const filterButtons = document.querySelectorAll(".vt-filter-btn");
  
    const countTotal = document.getElementById("countTotal");
    const countCriticas = document.getElementById("countCriticas");
    const countConcluidas = document.getElementById("countConcluidas");
  
    const STORAGE_KEY = "visualTec_cronograma_tarefas_v1";
    let filtroAtual = "todas";
  
    // Peso de prioridade: Crítica sempre no topo quando pendente
    const PESO_PRIORIDADE = {
      Critica: 1,
      Alta: 2,
      Normal: 3,
      Baixa: 4
    };
  
    const LABEL_PRIORIDADE = {
      Critica: "Crítica",
      Alta: "Alta",
      Normal: "Normal",
      Baixa: "Baixa"
    };
  
    let tarefas = carregarTarefas();
  
    // Define data padrão de hoje no campo de data prevista se vazio
    const inputData = document.getElementById("dataPrevista");
    if (!inputData.value) {
      inputData.value = new Date().toISOString().split("T")[0];
    }
  
    function carregarTarefas() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) {
          return [
            {
              id: "seed-1",
              titulo: "Corrigir falha de autenticação no painel operacional",
              dataPrevista: new Date().toISOString().split("T")[0],
              prioridade: "Critica",
              responsavel: "Equipe Infra",
              observacao: "Bloqueia acesso de operadores no turno da manhã.",
              concluida: false
            },
            {
              id: "seed-2",
              titulo: "Revisar inventário trimestral de equipamentos",
              dataPrevista: new Date().toISOString().split("T")[0],
              prioridade: "Normal",
              responsavel: "Patrimônio",
              observacao: "Conferir etiquetas e atualizações.",
              concluida: false
            }
          ];
        }
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
      } catch (_) {
        return [];
      }
    }
  
    function salvarTarefas() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tarefas));
      } catch (_) {
        // Ignora erro de armazenamento local caso indisponível
      }
    }
  
    function mostrarAlerta(tipo, mensagem) {
      alertContainer.innerHTML = `
        <div class="alert alert-${tipo} alert-dismissible fade show" role="alert">
          ${mensagem}
          <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Fechar"></button>
        </div>
      `;
    }
  
    function limparAlerta() {
      alertContainer.innerHTML = "";
    }
  
    function escaparHtml(texto) {
      const div = document.createElement("div");
      div.textContent = texto;
      return div.innerHTML;
    }
  
    function formatarDataBr(dataIso) {
      if (!dataIso) return "Sem data";
      const partes = dataIso.split("-");
      if (partes.length !== 3) return dataIso;
      return `${partes[2]}/${partes[1]}/${partes[0]}`;
    }
  
    // Ordenação automática:
    // 1. Pendentes antes de concluídas
    // 2. Tarefas críticas no topo (Critica -> Alta -> Normal -> Baixa)
    // 3. Data prevista mais próxima primeiro
    function obterTarefasOrdenadas() {
      return [...tarefas].sort((a, b) => {
        if (a.concluida !== b.concluida) {
          return a.concluida ? 1 : -1;
        }
  
        const pesoA = PESO_PRIORIDADE[a.prioridade] || 99;
        const pesoB = PESO_PRIORIDADE[b.prioridade] || 99;
        if (pesoA !== pesoB) {
          return pesoA - pesoB;
        }
  
        if (a.dataPrevista !== b.dataPrevista) {
          return a.dataPrevista.localeCompare(b.dataPrevista);
        }
  
        return 0;
      });
    }
  
    function atualizarContadores() {
      const total = tarefas.length;
      const criticasPendentes = tarefas.filter((t) => t.prioridade === "Critica" && !t.concluida).length;
      const concluidas = tarefas.filter((t) => t.concluida).length;
  
      countTotal.textContent = total;
      countCriticas.textContent = criticasPendentes;
      countConcluidas.textContent = concluidas;
    }
  
    function filtrarTarefas(ordenadas) {
      switch (filtroAtual) {
        case "pendentes":
          return ordenadas.filter((t) => !t.concluida);
        case "criticas":
          return ordenadas.filter((t) => t.prioridade === "Critica");
        case "concluidas":
          return ordenadas.filter((t) => t.concluida);
        default:
          return ordenadas;
      }
    }
  
    function badgeClassePrioridade(prioridade) {
      switch (prioridade) {
        case "Critica":
          return "vt-badge-critica";
        case "Alta":
          return "vt-badge-alta";
        case "Baixa":
          return "vt-badge-baixa";
        default:
          return "vt-badge-normal";
      }
    }
  
    function renderizarCronograma() {
      atualizarContadores();
      const ordenadas = obterTarefasOrdenadas();
      const visiveis = filtrarTarefas(ordenadas);
  
      if (visiveis.length === 0) {
        listaCronograma.innerHTML = `
          <div class="vt-empty-state">
            Nenhuma atividade encontrada para o filtro selecionado.
          </div>
        `;
        return;
      }
  
      listaCronograma.innerHTML = visiveis
        .map((tarefa) => {
          const ehCriticaPendente = tarefa.prioridade === "Critica" && !tarefa.concluida;
          const classesItem = [
            "vt-task-item",
            ehCriticaPendente ? "is-critica" : "",
            tarefa.concluida ? "is-concluida" : ""
          ]
            .filter(Boolean)
            .join(" ");
  
          const labelPrioridade = LABEL_PRIORIDADE[tarefa.prioridade] || tarefa.prioridade;
          const badgePrioridade = badgeClassePrioridade(tarefa.prioridade);
  
          return `
            <article class="${classesItem}" data-id="${escaparHtml(tarefa.id)}">
              <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-start">
                <div class="form-check flex-grow-1 pe-md-3">
                  <input
                    class="form-check-input vt-check-concluir"
                    type="checkbox"
                    id="check-${escaparHtml(tarefa.id)}"
                    ${tarefa.concluida ? "checked" : ""}
                  />
                  <label class="form-check-label d-block" for="check-${escaparHtml(tarefa.id)}">
                    <span class="vt-task-title d-block mb-1">${escaparHtml(tarefa.titulo)}</span>
                    <small class="text-muted d-block">
                      <strong>Data:</strong> ${escaparHtml(formatarDataBr(tarefa.dataPrevista))}
                      ${tarefa.responsavel ? ` &bull; <strong>Responsável:</strong> ${escaparHtml(tarefa.responsavel)}` : ""}
                    </small>
                    ${
                      tarefa.observacao
                        ? `<p class="mb-0 mt-2 small text-secondary">${escaparHtml(tarefa.observacao)}</p>`
                        : ""
                    }
                  </label>
                </div>
  
                <div class="d-flex align-items-center mt-3 mt-md-0">
                  <span class="badge ${badgePrioridade} me-2">${escaparHtml(labelPrioridade)}</span>
                  <button
                    type="button"
                    class="btn btn-sm btn-outline-danger vt-btn-excluir"
                    title="Excluir tarefa"
                  >
                    Excluir
                  </button>
                </div>
              </div>
            </article>
          `;
        })
        .join("");
    }
  
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      limparAlerta();
  
      if (!form.checkValidity()) {
        event.stopPropagation();
        form.classList.add("was-validated");
        mostrarAlerta("danger", "Preencha os campos obrigatórios antes de adicionar a tarefa.");
        return;
      }
  
      const titulo = document.getElementById("tituloTarefa").value.trim();
      const dataPrevista = document.getElementById("dataPrevista").value;
      const prioridade = document.getElementById("prioridadeTarefa").value;
      const responsavel = document.getElementById("responsavelTarefa").value.trim();
      const observacao = document.getElementById("observacaoTarefa").value.trim();
  
      const novaTarefa = {
        id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        titulo,
        dataPrevista,
        prioridade,
        responsavel,
        observacao,
        concluida: false
      };
  
      tarefas.push(novaTarefa);
      salvarTarefas();
      renderizarCronograma();
  
      form.reset();
      form.classList.remove("was-validated");
      inputData.value = dataPrevista;
  
      mostrarAlerta(
        "success",
        prioridade === "Critica"
          ? "Tarefa <strong>Crítica</strong> adicionada e posicionada automaticamente no topo do cronograma."
          : "Tarefa adicionada ao cronograma com sucesso."
      );
    });
  
    btnLimparForm.addEventListener("click", () => {
      form.classList.remove("was-validated");
      limparAlerta();
      setTimeout(() => {
        if (!inputData.value) {
          inputData.value = new Date().toISOString().split("T")[0];
        }
      }, 0);
    });
  
    // Delegação de eventos para marcar conclusão ou excluir
    listaCronograma.addEventListener("change", (event) => {
      if (!event.target.classList.contains("vt-check-concluir")) return;
      const itemEl = event.target.closest(".vt-task-item");
      if (!itemEl) return;
  
      const id = itemEl.getAttribute("data-id");
      tarefas = tarefas.map((t) =>
        t.id === id ? { ...t, concluida: event.target.checked } : t
      );
  
      salvarTarefas();
      renderizarCronograma();
    });
  
    listaCronograma.addEventListener("click", (event) => {
      if (!event.target.classList.contains("vt-btn-excluir")) return;
      const itemEl = event.target.closest(".vt-task-item");
      if (!itemEl) return;
  
      const id = itemEl.getAttribute("data-id");
      tarefas = tarefas.filter((t) => t.id !== id);
  
      salvarTarefas();
      renderizarCronograma();
    });
  
    // Filtros da lista
    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        filterButtons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        filtroAtual = btn.getAttribute("data-filtro") || "todas";
        renderizarCronograma();
      });
    });
  
    // Remover tarefas concluídas
    btnLimparConcluidas.addEventListener("click", () => {
      const restantes = tarefas.filter((t) => !t.concluida);
      if (restantes.length === tarefas.length) {
        mostrarAlerta("info", "Não há tarefas concluídas para remover.");
        return;
      }
      tarefas = restantes;
      salvarTarefas();
      renderizarCronograma();
      mostrarAlerta("success", "Tarefas concluídas removidas do cronograma.");
    });
  
    renderizarCronograma();
  });
