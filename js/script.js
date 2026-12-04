document.addEventListener("DOMContentLoaded", function () {
    let ativos = [
      {
        codigo: "PAT-001",
        hardware: "Ryzen 7 5700X, 32GB RAM, RTX 3060 12GB, NVMe 1TB",
        software: "Windows 11 Pro, Adobe Illustrator, Photoshop, Blender",
        localizacao: "Lab. Design 01",
        perfil: "Design Gráfico",
        status: "Operante",
        tempCpu: 54,
        usoCpu: 32,
        saudeDisco: 98,
        manutencoes: [
          { data: "15/10/2026", tipo: "Preventiva", descricao: "Limpeza de filtros de poeira e atualização de drivers GPU." }
        ]
      },
      {
        codigo: "PAT-002",
        hardware: "Core i5-12400, 16GB RAM, Vídeo Integrado, SSD 512GB",
        software: "Ubuntu 22.04, VS Code, Docker, Python 3.11, Node.js",
        localizacao: "Lab. Desenvolvimento 02",
        perfil: "Desenvolvimento",
        status: "Operante",
        tempCpu: 62,
        usoCpu: 48,
        saudeDisco: 91,
        manutencoes: [
          { data: "02/09/2026", tipo: "Upgrade", descricao: "Expansão de memória RAM de 8GB para 16GB DDR4." }
        ]
      },
      {
        codigo: "PAT-003",
        hardware: "Core i7-10700, 16GB RAM, GTX 1660 Super, SSD 480GB",
        software: "Windows 10 Pro, Figma, CorelDRAW, Photoshop",
        localizacao: "Lab. Design 01",
        perfil: "Design Gráfico",
        status: "Manutenção",
        tempCpu: 87,
        usoCpu: 79,
        saudeDisco: 72,
        manutencoes: [
          { data: "20/11/2026", tipo: "Corretiva", descricao: "Identificado superaquecimento em renderização; aguardando troca de pasta térmica." }
        ]
      },
      {
        codigo: "PAT-004",
        hardware: "Core i3-9100, 8GB RAM, HD 500GB",
        software: "Windows 10, Pacote Office, Sistema Acadêmico",
        localizacao: "Secretaria Acadêmica",
        perfil: "Uso Básico",
        status: "Não Operante",
        tempCpu: 0,
        usoCpu: 0,
        saudeDisco: 35,
        manutencoes: [
          { data: "28/11/2026", tipo: "Corretiva", descricao: "Falha de boot por setores defeituosos no HD mecânico." }
        ]
      }
    ];
  
    const tabelaBody = document.getElementById("tabelaInventario");
    const inputBusca = document.getElementById("inputBusca");
    const selectPerfil = document.getElementById("selectPerfil");
    const selectStatus = document.getElementById("selectStatus");
  
    function atualizarKPIs() {
      document.getElementById("kpiTotal").textContent = ativos.length;
      document.getElementById("kpiDesign").textContent = ativos.filter(a => a.perfil === "Design Gráfico").length;
      document.getElementById("kpiDev").textContent = ativos.filter(a => a.perfil === "Desenvolvimento").length;
      document.getElementById("kpiAlerta").textContent = ativos.filter(a => a.status !== "Operante" || a.tempCpu > 80 || a.saudeDisco < 60).length;
    }
  
    function gerarAnaliseIA(ativo) {
      let risco = "Baixo";
      let recomendacao = "Operação estável. Manter cronograma padrão de manutenção preventiva semestral.";
  
      if (ativo.status === "Não Operante" || ativo.saudeDisco < 50) {
        risco = "Crítico";
        recomendacao = "Substituir unidade de armazenamento imediatamente (recomenda-se SSD SATA/NVMe) e reinstalar imagem padrão do laboratório.";
      } else if (ativo.tempCpu > 80) {
        risco = "Alto (Térmico)";
        recomendacao = "Temperatura de CPU acima de 80°C indica obstrução de fluxo de ar ou pasta térmica ressecada. Executar limpeza preventiva em até 48h.";
      } else if (ativo.saudeDisco < 75) {
        risco = "Moderado";
        recomendacao = "Desgaste detectado no disco (" + ativo.saudeDisco + "%). Realizar backup preventivo dos dados locais e monitorar semanalmente.";
      }
  
      const atendeDesign = ativo.perfil === "Design Gráfico"
        ? "SIM — Possui GPU dedicada e memória adequadas para suíte gráfica e modelagem."
        : "PARCIAL / NÃO — Recomendado apenas para edição leve; falta aceleração gráfica dedicada.";
  
      const atendeDev = (ativo.perfil === "Desenvolvimento" || ativo.perfil === "Design Gráfico")
        ? "SIM — Suporta IDEs modernas, compilação e containers locais com fluidez."
        : "NÃO — Limitação de RAM/processamento para ambientes de desenvolvimento pesados.";
  
      return { risco, recomendacao, atendeDesign, atendeDev };
    }
  
    function renderizarTabela() {
      const termo = inputBusca.value.toLowerCase();
      const perfilFiltro = selectPerfil.value;
      const statusFiltro = selectStatus.value;
  
      const filtrados = ativos.filter(ativo => {
        const bateTexto =
          ativo.codigo.toLowerCase().includes(termo) ||
          ativo.hardware.toLowerCase().includes(termo) ||
          ativo.software.toLowerCase().includes(termo) ||
          ativo.localizacao.toLowerCase().includes(termo);
        const batePerfil = perfilFiltro === "todos" || ativo.perfil === perfilFiltro;
        const bateStatus = statusFiltro === "todos" || ativo.status === statusFiltro;
  
        return bateTexto && batePerfil && bateStatus;
      });
  
      tabelaBody.innerHTML = "";
  
      if (filtrados.length === 0) {
        tabelaBody.innerHTML = `
          <tr>
            <td colspan="7" class="text-center py-4 text-muted">Nenhum patrimônio encontrado com os filtros atuais.</td>
          </tr>
        `;
        return;
      }
  
      filtrados.forEach(ativo => {
        const badgeClass =
          ativo.status === "Operante" ? "badge-operante" :
          ativo.status === "Manutenção" ? "badge-manutencao" : "badge-inoperante";
  
        const telemetriaTexto = ativo.status === "Não Operante"
          ? `<span class="text-danger fw-bold">Offline | Disco: ${ativo.saudeDisco}%</span>`
          : `CPU: <strong>${ativo.tempCpu}°C</strong> (${ativo.usoCpu}%)<br>Disco: <strong>${ativo.saudeDisco}%</strong>`;
  
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td class="fw-bold">${ativo.codigo}</td>
          <td>
            <div>${ativo.hardware}</div>
            <small class="text-muted">${ativo.software}</small>
          </td>
          <td>${ativo.localizacao}</td>
          <td><span class="fw-bold" style="color: var(--text-heading);">${ativo.perfil}</span></td>
          <td>${telemetriaTexto}</td>
          <td><span class="${badgeClass}">${ativo.status}</span></td>
          <td class="text-center">
            <div class="btn-group-vertical btn-group-sm w-100" role="group">
              <button type="button" class="btn kyvora-btn btn-ia mb-1" data-codigo="${ativo.codigo}">
                Diagnóstico IA & Perfil
              </button>
              <button type="button" class="btn kyvora-btn-outline btn-manut mb-1" data-codigo="${ativo.codigo}">
                Manutenções (${ativo.manutencoes.length})
              </button>
              <button type="button" class="btn btn-outline-secondary btn-status" data-codigo="${ativo.codigo}">
                Alterar Status
              </button>
            </div>
          </td>
        `;
        tabelaBody.appendChild(tr);
      });
  
      document.querySelectorAll(".btn-ia").forEach(btn => {
        btn.addEventListener("click", () => abrirModalIA(btn.getAttribute("data-codigo")));
      });
  
      document.querySelectorAll(".btn-manut").forEach(btn => {
        btn.addEventListener("click", () => abrirModalManutencao(btn.getAttribute("data-codigo")));
      });
  
      document.querySelectorAll(".btn-status").forEach(btn => {
        btn.addEventListener("click", () => alternarStatus(btn.getAttribute("data-codigo")));
      });
    }
  
    function alternarStatus(codigo) {
      const ativo = ativos.find(a => a.codigo === codigo);
      if (!ativo) return;
  
      const ordem = ["Operante", "Manutenção", "Não Operante"];
      const proximoIndice = (ordem.indexOf(ativo.status) + 1) % ordem.length;
      ativo.status = ordem[proximoIndice];
  
      if (ativo.status === "Operante" && ativo.tempCpu === 0) {
        ativo.tempCpu = 52;
        ativo.usoCpu = 25;
      }
  
      atualizarKPIs();
      renderizarTabela();
    }
  
    function abrirModalIA(codigo) {
      const ativo = ativos.find(a => a.codigo === codigo);
      if (!ativo) return;
  
      const analise = gerarAnaliseIA(ativo);
  
      document.getElementById("iaTitulo").textContent = `Análise Inteligente & Capacidade — ${ativo.codigo}`;
      document.getElementById("iaCorpo").innerHTML = `
        <div class="row g-3 mb-3">
          <div class="col-md-6">
            <div class="p-3 border rounded h-100">
              <h6 class="fw-bold" style="color: var(--text-heading);">Especificações do Ativo</h6>
              <p class="small mb-1"><strong>Local:</strong> ${ativo.localizacao}</p>
              <p class="small mb-1"><strong>Hardware:</strong> ${ativo.hardware}</p>
              <p class="small mb-0"><strong>Software:</strong> ${ativo.software}</p>
            </div>
          </div>
          <div class="col-md-6">
            <div class="p-3 border rounded h-100">
              <h6 class="fw-bold" style="color: var(--text-heading);">Telemetria em Tempo Real</h6>
              <p class="small mb-1"><strong>Temperatura CPU:</strong> ${ativo.tempCpu}°C</p>
              <p class="small mb-1"><strong>Carga de Processamento:</strong> ${ativo.usoCpu}%</p>
              <p class="small mb-0"><strong>Saúde do Armazenamento:</strong> ${ativo.saudeDisco}%</p>
            </div>
          </div>
        </div>
  
        <div class="ia-box mb-3">
          <h6 class="fw-bold mb-1" style="color: var(--text-heading);">
            Plano de Ação Preventivo (IA) — Nível de Risco: ${analise.risco}
          </h6>
          <p class="small mb-0">${analise.recomendacao}</p>
        </div>
  
        <div class="p-3 border rounded">
          <h6 class="fw-bold mb-2" style="color: var(--text-heading);">Avaliação de Capacidade por Perfil de Usuário</h6>
          <p class="small mb-2"><strong>Profissionais de Design Gráfico:</strong> ${analise.atendeDesign}</p>
          <p class="small mb-0"><strong>Desenvolvimento de Software:</strong> ${analise.atendeDev}</p>
        </div>
      `;
  
      new bootstrap.Modal(document.getElementById("modalDiagnosticoIA")).show();
    }
  
    function abrirModalManutencao(codigo) {
      const ativo = ativos.find(a => a.codigo === codigo);
      if (!ativo) return;
  
      document.getElementById("manutencaoTitulo").textContent = `Manutenções — ${ativo.codigo} (${ativo.localizacao})`;
      document.getElementById("manutencaoCodigoAtivo").value = ativo.codigo;
  
      renderizarListaManutencoes(ativo);
      new bootstrap.Modal(document.getElementById("modalManutencao")).show();
    }
  
    function renderizarListaManutencoes(ativo) {
      const container = document.getElementById("listaManutencoes");
      if (ativo.manutencoes.length === 0) {
        container.innerHTML = `<p class="text-muted small">Nenhuma manutenção registrada para este patrimônio.</p>`;
        return;
      }
  
      container.innerHTML = ativo.manutencoes.map(m => `
        <div class="manutencao-item">
          <div class="d-flex justify-content-between">
            <strong class="small" style="color: var(--text-heading);">${m.tipo}</strong>
            <span class="text-muted small">${m.data}</span>
          </div>
          <p class="small mb-0 mt-1">${m.descricao}</p>
        </div>
      `).join("");
    }
  
    document.getElementById("formNovaManutencao").addEventListener("submit", function (e) {
      e.preventDefault();
      const codigo = document.getElementById("manutencaoCodigoAtivo").value;
      const ativo = ativos.find(a => a.codigo === codigo);
      if (!ativo) return;
  
      const hoje = new Date().toLocaleDateString("pt-BR");
      const tipo = document.getElementById("tipoManutencao").value;
      const descricao = document.getElementById("descManutencao").value.trim();
  
      ativo.manutencoes.unshift({ data: hoje, tipo, descricao });
      this.reset();
  
      renderizarListaManutencoes(ativo);
      renderizarTabela();
    });
  
    document.getElementById("formNovoAtivo").addEventListener("submit", function (e) {
      e.preventDefault();
  
      const novo = {
        codigo: document.getElementById("novoCodigo").value.trim().toUpperCase(),
        hardware: document.getElementById("novoHardware").value.trim(),
        software: document.getElementById("novoSoftware").value.trim(),
        localizacao: document.getElementById("novaLocalizacao").value.trim(),
        perfil: document.getElementById("novoPerfil").value,
        status: document.getElementById("novoStatus").value,
        tempCpu: 49,
        usoCpu: 22,
        saudeDisco: 100,
        manutencoes: [
          {
            data: new Date().toLocaleDateString("pt-BR"),
            tipo: "Preventiva",
            descricao: "Entrada inicial no inventário Kyvora e validação de telemetria."
          }
        ]
      };
  
      ativos.unshift(novo);
      atualizarKPIs();
      renderizarTabela();
      this.reset();
  
      bootstrap.Modal.getInstance(document.getElementById("modalNovoAtivo")).hide();
    });
  
    document.getElementById("btnSimularTelemetria").addEventListener("click", function () {
      ativos.forEach(ativo => {
        if (ativo.status !== "Não Operante") {
          ativo.tempCpu = Math.floor(Math.random() * (89 - 45 + 1)) + 45;
          ativo.usoCpu = Math.floor(Math.random() * (92 - 15 + 1)) + 15;
          if (ativo.saudeDisco > 40) {
            ativo.saudeDisco -= Math.floor(Math.random() * 3);
          }
        }
      });
      atualizarKPIs();
      renderizarTabela();
    });
  
    document.getElementById("btnLimparFiltros").addEventListener("click", function () {
      inputBusca.value = "";
      selectPerfil.value = "todos";
      selectStatus.value = "todos";
      renderizarTabela();
    });
  
    document.getElementById("btnExportar").addEventListener("click", function () {
      window.print();
    });
  
    inputBusca.addEventListener("input", renderizarTabela);
    selectPerfil.addEventListener("change", renderizarTabela);
    selectStatus.addEventListener("change", renderizarTabela);
  
    atualizarKPIs();
    renderizarTabela();
  });
