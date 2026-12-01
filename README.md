<div align="center">

# 🚦 Observatório de Segurança Viária

### Dados para compreender os riscos nas rodovias federais

Painel interativo para explorar ocorrências, acompanhar indicadores e consultar o histórico das rodovias brasileiras.

**[📊 Acessar o painel](https://fabianacrr.github.io/segurancaviaria/)** · **[🛣️ Consultar a BR-232 em Pernambuco](https://fabianacrr.github.io/segurancaviaria/?vista=rodovia&uf=PE&br=232&ano=all&km=all)**

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![GitHub Pages](https://img.shields.io/badge/GitHub_Pages-222222?style=flat-square&logo=github&logoColor=white)

</div>

---

## Sobre o projeto

O **Observatório de Segurança Viária** transforma dados da Polícia Rodoviária Federal em visualizações para explorar acidentes e suas consequências nas rodovias federais. O painel reúne consultas anuais de **2007 a 2025**, análise histórica e uma visão por rodovia.

## O que você encontra

- **Indicadores de acidentes e vítimas:** totais de ocorrências, mortes, feridos graves e feridos leves.
- **Análises visuais:** principais causas, tipo de pista, evolução mensal e distribuição por horário.
- **Mapa de calor:** cruzamento entre dia da semana e horário das ocorrências.
- **Panorama histórico:** comparação de indicadores em um intervalo de anos.
- **Minha Rodovia:** filtros por estado, BR, ano e faixas de quilometragem.
- **Guia preventivo da viagem:** orientações e referências para consultar antes de viajar.
- **Exportação:** resumo anual em CSV e opção de impressão ou PDF pelo navegador.

## Como explorar

1. **Escolha uma visão:** consulta anual, panorama histórico ou Minha Rodovia.
2. **Ajuste os filtros:** selecione o período e, na consulta por rodovia, o estado, a BR e a faixa de quilômetros.
3. **Explore os gráficos:** consulte os valores ao passar o cursor ou navegar pelos elementos interativos.
4. **Compartilhe a consulta:** na visão por rodovia, o endereço registra os filtros selecionados.

> **Experimente:** [abra a BR-232 em Pernambuco](https://fabianacrr.github.io/segurancaviaria/?vista=rodovia&uf=PE&br=232&ano=all&km=all), com todos os anos e toda a extensão disponível no estado.

## Tecnologias

| Recurso | Tecnologia |
| --- | --- |
| Estrutura e apresentação | HTML5 e CSS3 |
| Interatividade e filtros | JavaScript |
| Gráficos | SVG |
| Publicação | GitHub Pages |

O projeto funciona sem instalar dependências e carrega os dados de rodovias somente para o estado selecionado.

## Organização do código

```text
index.html       Estrutura da página
css/             Estilos do painel, rodovias e guia preventivo
js/              Navegação, gráficos, consultas e exportações
data/annual.js   Indicadores anuais de 2007 a 2025
data/roads.js    Catálogo de estados e metadados das rodovias
data/roads/      Bases de 2021 a 2025, separadas por estado
```

Os arquivos têm responsabilidades separadas. O formato das bases está documentado em [data/README.md](data/README.md).

## Executar localmente

```bash
git clone https://github.com/fabianacrr/segurancaviaria.git
cd segurancaviaria
```

Abra o arquivo **`index.html`** em um navegador.

## Fonte dos dados

**Polícia Rodoviária Federal (PRF)**, conforme as bases anuais identificadas no painel. Os resultados devem ser interpretados de acordo com o período, os filtros e a cobertura dos dados apresentados.

---

<div align="center">

**[Explore o Observatório de Segurança Viária →](https://fabianacrr.github.io/segurancaviaria/)**

</div>
