# Curated funds

The comparison ships four retail PGBL funds with CDI benchmark, zero performance fee and zero entry load. Values live in `src/config/funds.ts`. The interface links each fund to its ANBIMA transparency page.

| Fundo                          | Gestora               | Adm. all-in | Performance | Carregamento | Benchmark |
| ------------------------------ | --------------------- | ----------: | ----------: | -----------: | --------- |
| BTG Pactual Tesouro Selic Prev | BTG Pactual Asset     |       0,00% |          0% |           0% | CDI       |
| Trend Pós-Fixado XP Seg Prev   | XP Asset              |       0,29% |          0% |           0% | CDI       |
| Brasilprev RT Clássico IV      | Brasilprev · BB Asset |       0,50% |          0% |           0% | CDI       |
| Bradesco RF-A PGBL/VGBL        | Bradesco Asset        |       0,58% |          0% |           0% | CDI       |

## Rules

- Fees are all-in administration fees. Do not add custody or management components when the source already reports an all-in rate.
- Bradesco all-in is 0,50% global plus up to 0,03% class custody and 0,05% master custody, totaling 0,58% a.a. The ANBIMA transparency page shows only the 0,50% global fee.
- Trend all-in is about 0,28% a.a., composed of 0,25% global fee plus about 0,03% master custody applied to the master allocation and minor sleeves. The current regulation lists a fixed monthly custody minimum instead of a percentage at the fund layer.
- Curated Selic and DI funds assume gross yield of 100% of CDI before fees.
- Review names, fees and ANBIMA links before each new tax year and whenever a manager changes a plan.
- A fund without a verifiable source must not enter the curated list.

## ANBIMA links

- BTG Pactual Tesouro Selic Prev: https://data.anbima.com.br/fundos/transparencia-de-taxas-de-fundos/29078039000103
- Trend Pós-Fixado XP Seg Prev: https://data.anbima.com.br/fundos/transparencia-de-taxas-de-fundos/33784231000192
- Brasilprev RT Clássico IV: https://data.anbima.com.br/fundos/transparencia-de-taxas-de-fundos/30641464000148
- Bradesco RF-A PGBL/VGBL: https://data.anbima.com.br/fundos/transparencia-de-taxas-de-fundos/14159055000153

## Fee review

A fee review on 2026-12-27 confirmed the four ANBIMA URLs and the all-in values. It changed Bradesco from 0,50% to 0,58% because custody is charged separately in its regulation. A second review with look-through custody data rounded Trend to 0,28% all-in. BTG has no custody and no global fee. Brasilprev charges 0,50% all-in with no custody. Plan conditions such as waiting periods, minimums and entry loads vary by Susep plan and are not part of the comparison.

## Custom fund

Users may add one custom PGBL fund with name, administration fee, performance fee, benchmark, gross yield percentage and entry load. Inputs are clamped by `makeCustomFund` before simulation. Custom funds are not persisted.
