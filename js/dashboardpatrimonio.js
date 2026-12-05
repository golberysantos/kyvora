(function () {
  'use strict';

  // Dados de exemplo: substitua por fetch() na API do sistema.
  var DADOS = {
    producao:       { operantes: 42, naoOperantes: 6 },
    logistica:      { operantes: 28, naoOperantes: 9 },
    administrativo: { operantes: 35, naoOperantes: 3 }
  };
  var DIAS = ['Qui', 'Sex', 'Sáb', 'Dom', 'Seg', 'Ter', 'Qua'];
  var EVOLUCAO = [91, 89, 92, 94, 90, 88, 91];

  var css = getComputedStyle(document.documentElement);
  var COR_OK = css.getPropertyValue('--status-ok').trim();
  var COR_OFF = css.getPropertyValue('--status-off').trim();
  var COR_MARCA = css.getPropertyValue('--brand-primary').trim();
  var COR_LINK = css.getPropertyValue('--accent-link').trim();

  var el = function (id) { return document.getElementById(id); };
  var graficos = {};

  function totais(setor) {
    var chaves = setor === 'todos' ? Object.keys(DADOS) : [setor];
    return chaves.reduce(function (acc, k) {
      acc.operantes += DADOS[k].operantes;
      acc.naoOperantes += DADOS[k].naoOperantes;
      return acc;
    }, { operantes: 0, naoOperantes: 0 });
  }

  function atualizarCards(t) {
    var total = t.operantes + t.naoOperantes;
    el('kpiTotal').textContent = total;
    el('kpiOperantes').textContent = t.operantes;
    el('kpiNaoOperantes').textContent = t.naoOperantes;
    el('kpiDisponibilidade').textContent = (total ? Math.round(t.operantes / total * 100) : 0) + '%';
    el('ultimaAtualizacao').textContent = 'Atualizado às ' + new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  }

  function criarGraficos() {
    var t = totais('todos');
    var opcoes = { responsive: true, maintainAspectRatio: false };

    graficos.status = new Chart(el('graficoStatus'), {
      type: 'doughnut',
      data: { labels: ['Operantes', 'Não operantes'], datasets: [{ data: [t.operantes, t.naoOperantes], backgroundColor: [COR_OK, COR_OFF], borderWidth: 0 }] },
      options: Object.assign({ cutout: '65%', plugins: { legend: { position: 'bottom' } } }, opcoes)
    });

    var setores = Object.keys(DADOS);
    graficos.setor = new Chart(el('graficoSetor'), {
      type: 'bar',
      data: {
        labels: ['Produção', 'Logística', 'Administrativo'],
        datasets: [
          { label: 'Operantes', data: setores.map(function (k) { return DADOS[k].operantes; }), backgroundColor: COR_OK },
          { label: 'Não operantes', data: setores.map(function (k) { return DADOS[k].naoOperantes; }), backgroundColor: COR_OFF }
        ]
      },
      options: Object.assign({ scales: { y: { beginAtZero: true, ticks: { precision: 0 } } }, plugins: { legend: { position: 'bottom' } } }, opcoes)
    });

    graficos.evolucao = new Chart(el('graficoEvolucao'), {
      type: 'line',
      data: { labels: DIAS, datasets: [{ label: 'Disponibilidade (%)', data: EVOLUCAO, borderColor: COR_LINK, backgroundColor: 'rgba(29,99,184,.12)', fill: true, tension: .3, pointBackgroundColor: COR_MARCA }] },
      options: Object.assign({ scales: { y: { min: 80, max: 100 } }, plugins: { legend: { display: false } } }, opcoes)
    });
  }

  function aplicarFiltro(setor) {
    var t = totais(setor);
    atualizarCards(t);
    graficos.status.data.datasets[0].data = [t.operantes, t.naoOperantes];
    graficos.status.update();
  }

  document.addEventListener('DOMContentLoaded', function () {
    criarGraficos();
    atualizarCards(totais('todos'));
    el('filtroSetor').addEventListener('change', function (e) { aplicarFiltro(e.target.value); });
  });
})();