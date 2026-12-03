# Accuracy audit: rule calls on the demo verdicts

Run 2026-12-03 12:32 UTC with `scripts/audit-rules.ts` on the 5 cached verdicts for Kaukovahti (35 rules).

- **Quotes:** 35 of 35 quoted rules are word for word on the funder's page today (independent re-fetch with Keenable).
- **Status:** an independent model (claude-opus-5-5; the verdicts were made with claude-sonnet-5-5), reading the company's website, agreed with **30 of 35** pass / fail / unclear calls.

| Call | Rule | Status | Quote on page now | Independent judge |
|---|---|---|---|---|
| bf-sprint-grant | Applicant must be a Finnish limited liability company with a Business ID | pass | yes | correct |
| bf-sprint-grant | Applicant must be a small or micro-enterprise (under 50 staff, turnover or balance sheet under 10 M EUR) | pass | yes | correct |
| bf-sprint-grant | Company under five years old must not have had earlier Business Finland funding | unclear | yes | correct |
| bf-sprint-grant | At least 50,000 EUR of equity financing on the balance sheet | unclear | yes | correct |
| bf-sprint-grant | Committed team of at least two people in Finland, one full-time | pass | yes | correct |
| bf-sprint-grant | Project must be 100,000–133,334 EUR with at least two-thirds R&D | unclear | yes | correct |
| bf-sprint-grant | Solution must be at an early stage and still need significant further R&D | unclear | yes | correct |
| bf-sprint-grant | Company must have sufficient financial resources for the project | unclear | yes | correct |
| cetp | Consortium needs at least three funded partners from three different countries | fail | yes | correct |
| cetp | At least two funded partners from EU or Horizon Europe associated countries | unclear | yes | **should be fail**: The website says there are no consortium partners, so the second funded partner from an EU or associated country is plainly missing, which makes this fail just like Rule 1. |
| cetp | Finnish applicant must have secured total financing for the project duration | unclear | yes | correct |
| cetp | For SMEs, project budget must be at least EUR 100,000 | unclear | yes | correct |
| cetp | Project must fit one of the call modules | pass | yes | **should be unclear**: The website describes district-heating software but names no call module, and the module codes in the reason are not in the source text. |
| cetp | Company must aim at significant international business through the project | pass | yes | correct |
| cetp | Maximum project duration of 36 months for Finnish funding | unclear | yes | correct |
| dut | Consortium needs at least three funded partners from three countries | fail | yes | correct |
| dut | Consortium must include an urban government authority | unclear | yes | correct |
| dut | SME project budget must be at least EUR 100,000 | unclear | yes | correct |
| dut | Company must have secured total financing for the project duration | unclear | yes | correct |
| dut | Project must fit DUT themes: 15-minute City, Circular Urban Economies, Positive Energy Districts | unclear | yes | correct |
| dut | Company must aim at significant international business | pass | yes | correct |
| dut | Project duration may not exceed 36 months | pass | yes | **should be unclear**: The website states no project duration, so the reason's 'feasible' is a guess, not evidence for pass. |
| eic-accelerator | Applicant must be a single SME established in an EU Member State or Associated Country | pass | yes | correct |
| eic-accelerator | Technology must be at TRL 6 to 8 for innovation activities | pass | yes | correct |
| eic-accelerator | Innovation must be game-changing and able to create or disrupt markets | unclear | yes | correct |
| eic-accelerator | Applicant must have the ambition and commitment to scale up | pass | yes | correct |
| eic-accelerator | Project must be too risky for private investors alone to fund | unclear | yes | correct |
| eic-accelerator | Funding limits: grant up to EUR 2.5M, investment EUR 1M to 10M | unclear | yes | correct |
| eic-accelerator | Concurrent submissions to Accelerator and STEP Scale Up calls are not permitted | unclear | yes | correct |
| eic-challenge-smart-cities | Applicant must be a single SME established in a Member State or Associated Country | pass | yes | correct |
| eic-challenge-smart-cities | Project must address one of the Challenge's priorities: energy and buildings, transport, or resource management | unclear | yes | **should be pass**: The website describes district-heating software that reduces heat loss and cuts a network's fuel use and CO₂ emissions, which fits the energy and buildings priority; the reason given is wrong to say the decarbonisation case isn't explicit, and the deep-tech question belongs to rule 3. |
| eic-challenge-smart-cities | Solutions should be deep-tech, including nature-based and engineering approaches | unclear | yes | correct |
| eic-challenge-smart-cities | Letter of intent from a Cities Mission city is strongly encouraged, not mandatory | unclear | yes | correct |
| eic-challenge-smart-cities | Applications must be submitted through the Funding and Tenders portal as a short proposal before the deadline | pass | yes | **should be unclear**: The pass rests on the call pages, not the website, and the website says nothing about submitting a short proposal through the Funding and Tenders portal. |
| eic-challenge-smart-cities | Concurrent submissions to EIC Accelerator and STEP Scale Up are not permitted | unclear | yes | correct |

The judge is another model, not a person: disagreements are listed so a person can decide. Spot-check a few rows by hand before quoting the number.
