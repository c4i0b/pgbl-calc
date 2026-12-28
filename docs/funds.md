# Curated funds

The comparison ships five passive Selic/DI PGBL funds with CDI benchmark, zero performance fee and zero entry load. Values live in `src/config/funds.ts`. The interface links each fund to its ANBIMA transparency page. Funds are ordered from most to least attractive for the comparison.

| Fundo                          | Gestora                | Adm. all-in | Performance | Carregamento | Benchmark |
| ------------------------------ | ---------------------- | ----------: | ----------: | -----------: | --------- |
| BTG Pactual Tesouro Selic Prev | BTG Pactual Asset      |       0,00% |          0% |           0% | CDI       |
| MIO Vinci DI                   | Vinci Asset Allocation |       0,25% |          0% |           0% | CDI       |
| Trend Pós-Fixado XP Seg Prev   | XP Asset               |       0,28% |          0% |           0% | CDI       |
| Itaú Index Simples Selic Prev  | Itaú Asset             |       0,30% |          0% |           0% | CDI       |
| Brasilprev RT Clássico VIII    | Brasilprev · BB Asset  |       0,30% |          0% |           0% | CDI       |

## Rules

- Fees are all-in administration fees. Do not add custody or management components when the source already reports an all-in rate.
- MIO uses the maximum 0,25% fee in the model, although the current global fee is about 0,212%. The fund invests in LFT and public-bond repo and has a smaller asset base than the other options.
- Trend all-in is about 0,28% a.a., composed of 0,25% global fee plus about 0,03% master custody applied to the master allocation and minor sleeves. The current regulation lists a fixed monthly custody minimum instead of a percentage at the fund layer.
- Itaú all-in is 0,30% from the PGBL fact sheet and FICFI sheet (administration 0,04%, custody 0,03%, structuring 0,10%, management 0,13%). The ANBIMA transparency page has blank fee data for this CNPJ.
- Brasilprev VIII all-in is 0,30% with no custody, performance fee or entry load. Its ANBIMA category is Crédito Livre, but the current portfolio is 100% public bonds through Brasilprev Top TPF.
- Curated Selic and DI funds assume gross yield of 100% of CDI before fees.
- Review names, fees and ANBIMA links before each new tax year and whenever a manager changes a plan.
- A fund without a verifiable source must not enter the curated list.

## Removed and deferred candidates

- Brasilprev RT Clássico IV was replaced by Brasilprev RT Clássico VIII (same role, lower all-in fee).
- Bradesco RF-A PGBL/VGBL was removed: it is an active fund with a broader credit and leverage mandate rather than a passive Selic/DI comparable, and its all-in custody documentation is less clear.
- Santander Advanced was not added because the linked individual plan has a 5% exit load for up to 60 months, which the current engine does not model, and a specific PGBL plan was not confirmed.
- NTN-B, IMA-B and equity funds are out of scope for the current engine, which models only CDI/Selic fixed-yield comparisons.

## ANBIMA links

- BTG Pactual Tesouro Selic Prev: https://data.anbima.com.br/fundos/transparencia-de-taxas-de-fundos/29078039000103
- MIO Vinci DI: https://data.anbima.com.br/fundos/transparencia-de-taxas-de-fundos/48701752000106
- Trend Pós-Fixado XP Seg Prev: https://data.anbima.com.br/fundos/transparencia-de-taxas-de-fundos/33784231000192
- Itaú Index Simples Selic Prev: https://data.anbima.com.br/fundos/transparencia-de-taxas-de-fundos/39401308000184
- Brasilprev RT Clássico VIII: https://data.anbima.com.br/fundos/transparencia-de-taxas-de-fundos/46729685000102

## Fee review

A fee review on 2026-12-27 confirmed the four initial ANBIMA URLs and all-in values, adjusting Trend to 0,28% and Bradesco to 0,58%. A second review on 2026-12-28 validated the replacement list: BTG at 0,00%, MIO at 0,25% maximum, Trend at 0,28%, Itaú at 0,30% and Brasilprev VIII at 0,30%. Plan conditions such as waiting periods, minimums and entry loads vary by Susep plan and are not part of the comparison.

## Custom fund

Users may add one custom PGBL fund with name, administration fee, performance fee, benchmark, gross yield percentage and entry load. Inputs are clamped by `makeCustomFund` before simulation. Custom funds are not persisted.
