const preventiveSources = {
  general:
    "https://www.gov.br/prf/pt-br/seguranca-viaria/orientacoes-de-viagem",
  distance:
    "https://www.gov.br/prf/pt-br/noticias/estaduais/pernambuco/2026/abril/prf-inicia-operacao-dia-do-trabalho-nas-rodovias-federais-de-pernambuco",
  overtaking:
    "https://www.gov.br/prf/pt-br/noticias/nacionais/2024/dezembro/rodovida-prf-inicia-operacao-natal-2024-voltada-para-coibir-ultrapassagens-indevidas",
};
const preventiveRules = {
  "Colisão traseira": [
    "Distância e atenção",
    "Mantenha espaço suficiente do veículo à frente, observe o trânsito e respeite a velocidade sinalizada.",
    "distance",
  ],
  Engavetamento: [
    "Distância e atenção",
    "Aumente a distância entre veículos e mantenha atenção às reduções de velocidade.",
    "distance",
  ],
  "Saída de leito carroçável": [
    "Velocidade e condições da via",
    "Observe os limites de velocidade, a sinalização e as condições meteorológicas antes de viajar.",
    "general",
  ],
  "Colisão transversal": [
    "Atenção nas interseções",
    "Respeite a sinalização e os limites de velocidade, especialmente ao atravessar áreas urbanas.",
    "distance",
  ],
  "Colisão frontal": [
    "Ultrapassagem responsável",
    "Ultrapasse somente onde permitido, com visibilidade e condições suficientes; na dúvida, não ultrapasse.",
    "overtaking",
  ],
  "Colisão lateral sentido oposto": [
    "Ultrapassagem responsável",
    "Respeite a sinalização de ultrapassagem e mantenha distância dos demais veículos.",
    "overtaking",
  ],
  "Colisão lateral mesmo sentido": [
    "Mudanças de faixa",
    "Confira os retrovisores e sinalize antecipadamente as manobras; mantenha distância.",
    "overtaking",
  ],
  "Colisão lateral": [
    "Manobras e distância",
    "Observe os retrovisores, sinalize as manobras e mantenha distância segura.",
    "overtaking",
  ],
  Capotamento: [
    "Velocidade e revisão",
    "Respeite os limites sinalizados e confira pneus e condições do veículo antes da viagem.",
    "general",
  ],
  Tombamento: [
    "Velocidade e revisão",
    "Respeite a sinalização e verifique as condições do veículo antes de viajar.",
    "general",
  ],
  "Atropelamento de Pedestre": [
    "Atenção em áreas urbanas",
    "Observe a sinalização e respeite os limites de velocidade, especialmente nas travessias urbanas.",
    "distance",
  ],
  "Atropelamento de Animal": [
    "Atenção à via",
    "Observe a sinalização e mantenha velocidade compatível com as condições da via.",
    "general",
  ],
  "Colisão com objeto": [
    "Atenção e velocidade",
    "Mantenha atenção na rodovia, distância de segurança e velocidade compatível com as condições.",
    "distance",
  ],
};
function preventiveGuide(types, total, label, segment, period) {
  const top = types.filter((x) => x[1] > 0).slice(0, 3);
  const checklist = [
    "Conferir pneus, freios e iluminação",
    "Consultar previsão do tempo e condições da via",
    "Planejar paradas e descansar antes de dirigir",
    "Conferir documentação e equipamentos obrigatórios",
    "Garantir cinto de segurança para todos os ocupantes",
  ];
  return `<section class="preventive"><div class="preventive-head"><div class="eyebrow">INFORMAÇÃO APLICADA À PREVENÇÃO</div><h2>Guia preventivo da viagem</h2><p>${esc(label)} · ${esc(segment)} · ${esc(period)}</p><p>Cuidados educativos selecionados a partir dos três tipos de acidente mais registrados nesta consulta.</p></div>${!total ? "<p>Sem registros para personalizar o guia. Consulte as orientações gerais abaixo.</p>" : total < 30 ? '<p class="roadHint">Poucos registros: interprete os destaques com cautela.</p>' : ""}<div class="preventive-grid">${top
    .map(([name, n], i) => {
      let r = preventiveRules[name];
      return `<article><small>TIPO DE ACIDENTE ${i + 1}</small><h3>${esc(name)}</h3><strong>${fmt(n)} <span>registros${total >= 30 ? " · " + ((100 * n) / total).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + "% do recorte" : ""}</span></strong>${r ? `<h4>${r[0]}</h4><p>${r[1]}</p><a href="${preventiveSources[r[2]]}" target="_blank" rel="noopener">Orientação oficial da PRF</a>` : '<p>Não há orientação específica cadastrada para esta categoria. Consulte as recomendações gerais da PRF.</p><a href="' + preventiveSources.general + '" target="_blank" rel="noopener">Orientações gerais</a>'}</article>`;
    })
    .join(
      "",
    )}</div><div class="preventive-check"><h3>Antes de viajar</h3><p id="preventiveProgress" aria-live="polite">0 de 5 cuidados conferidos</p>${checklist.map((t) => `<label><input type="checkbox" class="preventive-item" onchange="document.getElementById('preventiveProgress').textContent=document.querySelectorAll('.preventive-item:checked').length+' de 5 cuidados conferidos'"> ${t}</label>`).join("")}<p><a href="${preventiveSources.general}" target="_blank" rel="noopener">Ver orientações de viagem da PRF</a> · Emergência em rodovia federal: <strong>191</strong></p></div><p class="roadHint">As orientações são educativas e associadas aos tipos registrados, não às causas comprovadas de cada acidente. Frequência histórica não estima risco nem prevê condições atuais. Consulte antes de dirigir.</p></section>`;
}
