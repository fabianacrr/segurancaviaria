# Bases da PRF

Os dados foram extraídos do HTML original sem alterar valores, categorias ou cobertura.

- `annual.js`: indicadores nacionais de 2007 a 2025, com métricas, causas, meses, horários e mapa de calor.
- `roads.js`: estados disponíveis, nomes dos tipos de acidente e estatísticas de cobertura.
- `roads/UF.js`: base por estado, carregada na primeira consulta e reutilizada nas seguintes.

## Consulta por rodovia

Cada arquivo atribui seus dados a `roadData.data.UF`. A estrutura é:

```text
UF → número da BR → ano → intervalo de km → indicadores
```

A chave do intervalo representa `km inicial / 10`: `23` corresponde a **km 230 até antes do km 240**. Chaves negativas são mantidas na base e excluídas da seleção de intervalos numéricos válidos pelo painel.

Cada intervalo contém um vetor compacto com estas posições:

| Posição | Conteúdo |
| --- | --- |
| 0–3 | Ocorrências, mortes, feridos graves e feridos leves |
| 4 | Ocorrências por horário: 00h–05h, 06h–11h, 12h–17h e 18h–23h |
| 5 | Ocorrências em dias úteis e fins de semana |
| 6 | Pista simples, dupla, múltipla e outros/não informado |
| 7 | Contagem por tipo de acidente; as chaves remetem a `roadData.types` |
| 8 | Registros sem valor para mortes, feridos graves e feridos leves |

Há uma linha por intervalo para facilitar revisão e comparação dos dados. Os arquivos usam scripts clássicos para permitir a abertura local de `index.html`, sem servidor ou etapa de build.
