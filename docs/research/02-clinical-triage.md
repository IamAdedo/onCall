# Clinical Triage Research

Date: 2026-12-20.

## 1. What the evidence says

- **WHO IMCI** (Integrated Management of Childhood Illness) is the long-standing gold
  standard for syndromic triage by frontline workers in low-resource settings: a
  colour-coded (red/yellow/green) decision tree ending in classifications such as
  "refer urgently" or "treat and reassess".
- **Electronic clinical decision algorithms (eCDAs)** derived from IMCI (eIMCI, REC,
  Bangladesh digital IMCI) are studied in low-resource settings and show that
  digitised, guideline-driven triage can improve guideline adherence - provided the
  tool is usable by frontline staff and does not degrade their skills.
- **Emergency Triage, Assessment and Treatment (ETAT)** and the WHO IMCI chart booklet
  inform red-flag lists (convulsions, inability to drink, severe dehydration, high
  fever in infants, respiratory distress, bleeding).
- Tropical-disease-specific guidance for malaria, dengue, typhoid and TB is
  nationally (NMEP/NTBLCP) and internationally (WHO) published; dengue in particular
  needs warning-sign tracking (bleeding, abdominal pain, persistent vomiting).

## 2. Design principles adopted

1. **Red-flag-first.** Any danger sign answered positively escalates immediately,
   regardless of later answers. This is an invariant testable in code.
2. **Decision support, not diagnosis.** Outputs are urgency classifications and
   recommended next steps ("refer now", "see clinician within 4 h", "self-care +
   follow-up"), never a disease diagnosis to the patient.
3. **Versioned templates.** Clinical content is data (JSON), not code. Templates are
   authored, reviewed by a medical lead, published immutably, and every session pins
   the exact version it used. No clinic can edit a published version.
4. **Offline safety.** Triage must work fully offline on the clinic device; red-flag
   outcomes always offer "refer/emergency" instructions without needing the server.
5. **Clinician in the loop.** A human clinician reviews every escalated case; the
   system routes, it does not close cases.
6. **Locale-aware content.** Questions and advice exist in English + Hausa, Yoruba,
   Igbo, Nigerian Pidgin; translations are reviewed by clinicians who speak the
   language, and audio versions are planned for low-literacy users.

## 3. Template model (initial proposal)

```
TriageTemplate { id, name, version, status(draft|published|retired),
                  entryNodeId, nodes[], outcomes[], redFlagNodeIds[], metadata }
Node   { id, type(question|info|measurement|outcome), promptKey,
         answerType(boolean|single|multi|integer|decimal|duration|photo),
         options[], next{default, byAnswer}, redFlagIf[], validates{} }
Outcome { id, urgency(emergency|urgent|semi_urgent|routine|self_care),
          adviceKey, referralRequired, autoActions[] }
```

Validation rules (linted, and tested):
- No unreachable nodes; no cycles without a bound; every path terminates in an outcome.
- Every red-flag answer can reach an emergency outcome without further questions
  (or with a short mandatory confirmation path).
- Every node has at least one prompt translation for each enabled language.
- Outcome urgency is monotonic: adding a dangerous answer can never lower urgency.

## 4. Initial clinical templates

| Template | Population | Basis |
| --- | --- | --- |
| General adult febrile illness | ≥ 12 y | WHO + national malaria/fever guidance; screen malaria, dengue warning signs, typhoid, sepsis red flags |
| Under-5 child illness | 0–5 y | IMCI algorithm structure (cough/diarrhoea/fever/ear/malnutrition/immunisation) |
| TB screening | all | Symptom screen (cough ≥ 2 weeks, weight loss, night sweats) + sputum referral |
| Pregnancy danger signs | pregnant | Red-flag list; referral to antenatal care |

Templates are content, so this table can grow without code changes.

## 5. Clinical governance

- A medical lead (licensed clinician) owns template content and signs off each version.
- Audit: who changed what template when, and which sessions ran on which version.
- Adverse-event reporting: severity scale (near miss → harm) with a review process.
- Liability positioning: consent screens state that the service supports, but does not
  replace, in-person care; emergency numbers are always shown.

## 6. Sources consulted

- WHO IMCI page and chart booklet (who.int; IMCI 2022 chart booklet via knowledgehub.health.gov.za)
- Keitel et al., *Electronic clinical decision algorithms for febrile children in
  low-resource settings* (Clin Microbiol Infect, 2018)
- Mawji et al., *Smart triage: rapid pediatric triage in LMICs* (PMC, 2022)
- PATH IMNCI booklet; WHO ETAT principles

## 7. Open items

- [ ] Identify the medical lead / clinical advisor and their sign-off process.
- [ ] Decide whether to base the under-5 template on IMCI charts verbatim or a simplified subset.
- [ ] Confirm local malaria/dengue testing availability assumptions (RDT vs microscopy).
