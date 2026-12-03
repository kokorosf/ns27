# Accuracy audit: rule calls on the demo verdicts

Run 2026-12-03 12:39 UTC with `scripts/audit-rules.ts` on the 5 cached verdicts for Kaukovahti (33 rules).

- **Quotes:** 33 of 33 quoted rules are word for word on the funder's page today (independent re-fetch with Keenable).
- **Status:** an independent model (claude-opus-5-5; the verdicts were made with claude-sonnet-5-5), reading the company's website, agreed with **31 of 33** pass / fail / unclear calls.

| Call | Rule | Status | Quote on page now | Independent judge |
|---|---|---|---|---|
| bf-sprint-grant | Small company: under 50 staff and turnover or balance sheet up to EUR 10 million | pass | yes | correct |
| bf-sprint-grant | At least EUR 50,000 of equity financing on the balance sheet | unclear | yes | correct |
| bf-sprint-grant | Companies 5+ years old need an innovation-based significant change of direction | pass | yes | correct |
| bf-sprint-grant | Applicant must be a Finnish limited liability company with a Business ID | pass | yes | correct |
| bf-sprint-grant | Committed team of two in Finland, at least one full-time | pass | yes | correct |
| bf-sprint-grant | Young company must not have received earlier Business Finland funding | unclear | yes | correct |
| bf-sprint-grant | Project must be early-stage, needing significant further R&D afterwards | unclear | yes | correct |
| bf-sprint-grant | Project cost EUR 100,000–133,334, with at least two-thirds R&D | unclear | yes | correct |
| cetp | Consortium needs three funded partners from three different countries | fail | yes | correct |
| cetp | At least two funded partners from EU or Horizon Europe associated countries | unclear | yes | **should be fail**: The site says outright that there are no consortium partners, so the second EU or associated-country partner is plainly missing, which is a fail and not unclear. |
| cetp | SME project budget must be at least EUR 100,000 | unclear | yes | correct |
| cetp | Company must have secured total financing for the project duration | unclear | yes | correct |
| cetp | Company needs capability for an ambitious R&D project and international business aims | pass | yes | correct |
| cetp | Project must fit a CETP call module topic | pass | yes | correct |
| cetp | Research organisations need at least two Finnish export-oriented companies in the consortium | unclear | yes | correct |
| dut | Consortium needs at least three funded partners from three countries | fail | yes | correct |
| dut | Consortium must include at least one urban government authority | unclear | yes | correct |
| dut | Finnish company must fulfil Business Finland R&D funding criteria and have capabilities for an ambitious project | unclear | yes | correct |
| dut | Company must have secured total financing for the project duration | unclear | yes | correct |
| dut | SME project budget must be at least EUR 100,000 | unclear | yes | correct |
| dut | Project must aim at significant international business | pass | yes | correct |
| dut | Project must fit one of the DUT transition pathways | unclear | yes | correct |
| eic-accelerator | Applicant must be a single SME established in a Member State or Associated Country | pass | yes | correct |
| eic-accelerator | Technology maturity of TRL 6-8 for innovation activities | pass | yes | correct |
| eic-accelerator | Innovation must create new markets or disrupt existing ones | unclear | yes | correct |
| eic-accelerator | Must have ambition to scale up | pass | yes | correct |
| eic-accelerator | Risk too high for private investors alone | unclear | yes | correct |
| eic-accelerator | Grant-only support is available once during Horizon Europe (2021-2027) | unclear | yes | correct |
| eic-challenge-smart-cities | Applicant must be a single SME established in a Member State or Associated Country | pass | yes | correct |
| eic-challenge-smart-cities | Project must address one of the challenge priorities (energy and buildings, transport, resources) | unclear | yes | **should be pass**: The website describes machine-learning failure forecasting and heat-loss reduction for district-heating networks that cuts fuel use and CO2 emissions, which plainly falls under the Energy and Buildings priority. |
| eic-challenge-smart-cities | Letter of intent from a Cities Mission city is strongly encouraged | unclear | yes | correct |
| eic-challenge-smart-cities | Company must be a start-up or SME (up to 499 employees for small mid-caps) | pass | yes | correct |
| eic-challenge-smart-cities | Not a concurrent submitter to Accelerator or STEP Scale Up calls | unclear | yes | correct |

The judge is another model, not a person: disagreements are listed so a person can decide. Spot-check a few rows by hand before quoting the number.
