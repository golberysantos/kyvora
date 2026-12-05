JavaScript
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("patrimonioForm");
  const alertContainer = document.getElementById("alertContainer");

  const inputImagem = document.getElementById("imagemPatrimonio");
  const imagemPreview = document.getElementById("imagemPreview");
  const previewPlaceholder = document.getElementById("previewPlaceholder");
  const btnRemoverImagem = document.getElementById("btnRemoverImagem");
  const btnLimpar = document.getElementById("btnLimpar");

  const resumoSection = document.getElementById("resumoSection");
  const resumoConteudo = document.getElementById("resumoConteudo");
  const resumoDataHora = document.getElementById("resumoDataHora");

  const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
  let imagemDataUrl = "";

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

  function resetarPreviewImagem() {
    imagemDataUrl = "";
    inputImagem.value = "";
    imagemPreview.src = "";
    imagemPreview.classList.add("d-none");
    btnRemoverImagem.classList.add("d-none");
    previewPlaceholder.classList.remove("d-none");
  }

  // Pré-visualização e validação da imagem do patrimônio
  inputImagem.addEventListener("change", (event) => {
    limparAlerta();
    const arquivo = event.target.files && event.target.files[0];

    if (!arquivo) {
      resetarPreviewImagem();
      return;
    }

    if (!arquivo.type.startsWith("image/")) {
      resetarPreviewImagem();
      mostrarAlerta("danger", "Selecione um arquivo de imagem válido (JPG, PNG, WEBP).");
      return;
    }

    if (arquivo.size > MAX_FILE_SIZE_BYTES) {
      resetarPreviewImagem();
      mostrarAlerta("warning", "A imagem excede o limite máximo de 5 MB.");
      return;
    }

    const leitor = new FileReader();
    leitor.onload = (e) => {
      imagemDataUrl = e.target.result;
      imagemPreview.src = imagemDataUrl;
      imagemPreview.classList.remove("d-none");
      btnRemoverImagem.classList.remove("d-none");
      previewPlaceholder.classList.add("d-none");
    };
    leitor.readAsDataURL(arquivo);
  });

  btnRemoverImagem.addEventListener("click", () => {
    resetarPreviewImagem();
  });

  btnLimpar.addEventListener("click", () => {
    form.classList.remove("was-validated");
    resetarPreviewImagem();
    limparAlerta();
  });

  function escaparHtml(texto) {
    const div = document.createElement("div");
    div.textContent = texto;
    return div.innerHTML;
  }

  function renderizarResumo(dados) {
    const agora = new Date().toLocaleString("pt-BR");
    resumoDataHora.textContent = `Registrado em: ${agora}`;

    const imagemHtml = dados.imagemDataUrl
      ? `<img src="${dados.imagemDataUrl}" alt="Imagem do patrimônio ${escaparHtml(dados.codigoPatrimonio)}" class="img-fluid rounded border" style="max-height: 180px;" />`
      : `<span class="text-muted small">Nenhuma imagem anexada</span>`;

    resumoConteudo.innerHTML = `
      <div class="col-12 col-md-6">
        <div class="vt-resumo-item">
          <span class="vt-resumo-label">Responsável / Identificação</span>
          <div class="vt-resumo-valor">
            <strong>${escaparHtml(dados.usuarioNome)}</strong><br />
            Matrícula/ID: ${escaparHtml(dados.usuarioMatricula)}<br />
            Setor: ${escaparHtml(dados.usuarioSetor)}
          </div>
        </div>
      </div>

      <div class="col-12 col-md-6">
        <div class="vt-resumo-item">
          <span class="vt-resumo-label">Patrimônio e Especificação</span>
          <div class="vt-resumo-valor">
            <strong>${escaparHtml(dados.codigoPatrimonio)}</strong> (${escaparHtml(dados.categoriaPatrimonio)})<br />
            Especificação: ${escaparHtml(dados.especificacaoTecnica)}
          </div>
        </div>
      </div>

      <div class="col-12 col-md-6">
        <div class="vt-resumo-item">
          <span class="vt-resumo-label">Descrição do Patrimônio</span>
          <div class="vt-resumo-valor">${escaparHtml(dados.descricaoPatrimonio)}</div>
        </div>
      </div>

      <div class="col-12 col-md-6">
        <div class="vt-resumo-item">
          <span class="vt-resumo-label">Condição e Problemas</span>
          <div class="vt-resumo-valor">
            <strong>Condição:</strong> ${escaparHtml(dados.statusConservacao)}<br />
            ${escaparHtml(dados.descricaoProblemas || "Nenhum problema relatado.")}
          </div>
        </div>
      </div>

      <div class="col-12">
        <div class="vt-resumo-item">
          <span class="vt-resumo-label">Imagem do Patrimônio</span>
          <div class="mt-2">${imagemHtml}</div>
        </div>
      </div>
    `;

    resumoSection.classList.remove("d-none");
    resumoSection.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    limparAlerta();

    if (!form.checkValidity()) {
      event.stopPropagation();
      form.classList.add("was-validated");
      mostrarAlerta("danger", "Preencha todos os campos obrigatórios destacados antes de salvar.");
      return;
    }

    form.classList.add("was-validated");

    const dadosPatrimonio = {
      usuarioNome: document.getElementById("usuarioNome").value.trim(),
      usuarioMatricula: document.getElementById("usuarioMatricula").value.trim(),
      usuarioSetor: document.getElementById("usuarioSetor").value.trim(),
      codigoPatrimonio: document.getElementById("codigoPatrimonio").value.trim(),
      categoriaPatrimonio: document.getElementById("categoriaPatrimonio").value,
      especificacaoTecnica: document.getElementById("especificacaoTecnica").value.trim(),
      descricaoPatrimonio: document.getElementById("descricaoPatrimonio").value.trim(),
      statusConservacao: document.getElementById("statusConservacao").value,
      descricaoProblemas: document.getElementById("descricaoProblemas").value.trim(),
      imagemDataUrl
    };

    renderizarResumo(dadosPatrimonio);
    mostrarAlerta("success", `Patrimônio <strong>${escaparHtml(dadosPatrimonio.codigoPatrimonio)}</strong> salvo com sucesso no Visual Tec.`);
  });
});