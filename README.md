# Part 5 SMS Playground

> **Learning playground – fictional data – not for operational use.**
> This is not a product, is not for operators, and is not for sale. It is not legal or regulatory advice. Always read the linked regulations and FAA guidance.

**Live site:** https://armstrma.github.io/part5-sms-playground/

A hands-on sandbox for learning how a 14 CFR Part 5 Safety Management System (SMS) works day to day. LetsDefend gives you a practice SIEM; this gives you a practice SMS. You work in **Sierra Pass Air Charter**, a fictional Part 135 on-demand operator with two King Air 350s and a Bell 407 at a fictional airport. Guided scenarios drop events into an inbox, and you work each one through the SMS. Every decision is scored, and the feedback cites the Part 5 section behind it.

## What's inside

| Area | What you can do |
| --- | --- |
| **Roles** | Switch between Pilot, Mechanic, Safety Manager, Director of Operations (process owner) and Accountable Executive to see each person's view and permissions. |
| **Safety Policy** | Policy statement, objectives, resources, reporting policy, unacceptable behavior, code of ethics, ERP, accountabilities, org chart. The AE signs and reviews the policy. |
| **Safety Risk Management** | Named, confidential or anonymous hazard reports; triage; hazard register and company risk profile; a 6-step SRM workflow (describe, initial risk, controls, residual risk, acceptance, monitor); a configurable 5×5 risk matrix (defaults to AC 120-92D Table 3-1); acceptance authority by risk level; interface notifications (§ 5.57); management of change that locks implementation until risk is accepted. |
| **Safety Assurance** | SPIs with targets, alert levels and charts; checklist-driven audits and SMS evaluations (finding vs observation); investigations; CAPA (Open → Implemented → Effectiveness check → Closed); AE management review. |
| **Safety Promotion** | Training matrix with expiry, and bulletins with read-and-acknowledge. |
| **Audit trail** | Append-only, SHA-256 hash-chained log of every change. Verification flags edited, deleted or reordered entries, and buttons let you tamper with it to watch the chain break. Exportable as JSON. |
| **Scenarios** | 7 guided challenges (below), scored with Part 5-cited feedback. Completing one writes its records into the SMS. |
| **Declaration readiness** | Live gap assessment of each Part 5 requirement against the demo's records, with evidence links and fix hints. The seed data has deliberate gaps for you to close. |
| **Learn** | Plain-language glossary, Part 5 section summaries, module→regulation map, sources and the platforms modeled. |

### Scenarios

1. **Confidential report: unstable approach at night.** Confidentiality, hazard vs outcome, risk rating, controls, acceptance authority, closing the loop.
2. **Water in the fuel.** Containment, § 5.57 interface notification, investigation scope, CAPA, record retention.
3. **New mountain destination.** Management of change, § 5.53 system analysis, assessing before implementing.
4. **SPI target missed.** Interpreting an exceedance, the AE's review role, feeding assurance back into SRM.
5. **Internal evaluation finding.** Finding vs observation, systemic root cause, evidence-based CAPA closure.
6. **Declaration readiness check.** The § 5.9 deadline, declaration contents and signer (AC 120-92D), honest gap closure.
7. **Anonymous report of pressure to fly short on rest.** Anonymous reports, policy elements, non-compliance investigation, communication.

## Module → Part 5 map

| Module | 14 CFR Part 5 |
| --- | --- |
| Safety policy & objectives | [§ 5.21](https://www.ecfr.gov/current/title-14/chapter-I/subchapter-A/part-5/subpart-B/section-5.21), [§ 5.95](https://www.ecfr.gov/current/title-14/chapter-I/subchapter-A/part-5/subpart-F/section-5.95) |
| Emergency response plan | [§ 5.21(a)(6)](https://www.ecfr.gov/current/title-14/chapter-I/subchapter-A/part-5/subpart-B/section-5.21), [§ 5.27](https://www.ecfr.gov/current/title-14/chapter-I/subchapter-A/part-5/subpart-B/section-5.27) |
| Organization, accountability, risk acceptance levels | [§ 5.23](https://www.ecfr.gov/current/title-14/chapter-I/subchapter-A/part-5/subpart-B/section-5.23), [§ 5.25](https://www.ecfr.gov/current/title-14/chapter-I/subchapter-A/part-5/subpart-B/section-5.25) |
| Management of change (SRM triggers) | [§ 5.51](https://www.ecfr.gov/current/title-14/chapter-I/subchapter-A/part-5/subpart-C/section-5.51) |
| System analysis & hazard identification | [§ 5.53](https://www.ecfr.gov/current/title-14/chapter-I/subchapter-A/part-5/subpart-C/section-5.53) |
| Risk matrix, risk assessment, controls, acceptance | [§ 5.55](https://www.ecfr.gov/current/title-14/chapter-I/subchapter-A/part-5/subpart-C/section-5.55) |
| Interface notifications | [§ 5.57](https://www.ecfr.gov/current/title-14/chapter-I/subchapter-A/part-5/subpart-C/section-5.57) |
| Hazard reporting, SPIs, audits, evaluations, investigations | [§ 5.71](https://www.ecfr.gov/current/title-14/chapter-I/subchapter-A/part-5/subpart-D/section-5.71) |
| SPI assessment, management review | [§ 5.73](https://www.ecfr.gov/current/title-14/chapter-I/subchapter-A/part-5/subpart-D/section-5.73) |
| CAPA | [§ 5.75](https://www.ecfr.gov/current/title-14/chapter-I/subchapter-A/part-5/subpart-D/section-5.75) |
| Training | [§ 5.91](https://www.ecfr.gov/current/title-14/chapter-I/subchapter-A/part-5/subpart-E/section-5.91) |
| Safety communications | [§ 5.93](https://www.ecfr.gov/current/title-14/chapter-I/subchapter-A/part-5/subpart-E/section-5.93) |
| Records & audit trail | [§ 5.97](https://www.ecfr.gov/current/title-14/chapter-I/subchapter-A/part-5/subpart-F/section-5.97) |
| Declaration readiness | [§ 5.9](https://www.ecfr.gov/current/title-14/chapter-I/subchapter-A/part-5/subpart-A/section-5.9) (deadline May 28, 2027) |

## Sources

- [14 CFR Part 5, Safety Management Systems (eCFR)](https://www.ecfr.gov/current/title-14/chapter-I/subchapter-A/part-5)
- [14 CFR § 5.9](https://www.ecfr.gov/current/title-14/chapter-I/subchapter-A/part-5/subpart-A/section-5.9): existing Part 135 / § 91.147 operators implement and declare no later than May 28, 2027
- [AC 120-92D, Safety Management Systems for Aviation Service Providers](https://www.faa.gov/regulations_policies/advisory_circulars/index.cfm/go/document.information/documentID/1042733) ([PDF](https://www.faa.gov/documentLibrary/media/Advisory_Circular/AC_120-92D_FAA_Web.pdf)), 5/21/2024. Table 3-1 is the sample risk matrix; para 3.2.5.3 covers the declaration of compliance.
- [Safety Management Systems final rule, 89 FR 33068 (Apr. 26, 2024)](https://www.federalregister.gov/documents/2024/04/26/2024-08669/safety-management-systems)
- [FAA Safety Management System overview](https://www.faa.gov/about/initiatives/sms)
- [FAA Part 5 SMS gap analysis tool](https://www.faa.gov/faa-aviation-safety-outreach/just-in-time/gap-tool-all-org-except-individual.pdf)
- [FAA SMS Voluntary Program, "Simple As 1-2-3!"](https://www.faa.gov/media/95216)

Regulation summaries in the app are paraphrases. The risk-level definitions, SPI targets, review intervals and acceptance policy are examples for the fictional operator, not FAA values.

### Platforms the structure is modeled on

Module structure and terminology were mirrored from public product pages. No branding or content was copied, and inclusion is not an endorsement.

- [ARGUS PRISM SMS](https://www.argus.aero/safety/prism-sms) and its [framework mapping](https://safetymaterials.argus.aero/wp-content/uploads/2025/09/How-PRISM-SMS-Aligns-with-the-12-Elements-of-SMS-2023-2.pdf): reporting tool with an SRA workflow, risk matrix tool, company risk profile, internal evaluation program.
- [Baldwin SMS (Baldwin Safety & Compliance / Portside)](https://portside.co/products/baldwin-safety-management-system/): named or anonymous reporting, hazard log linked to reports, investigations and audits, SPIs, audit manager, required-read bulletins.
- [VectorSMS](https://vectorsafetysms.com/): anonymous hazard reports, role-based access, assurance workflows.
- [VOCUS SMS (Polaris Aero)](https://www.polarisaero.com/wp-content/uploads/VOCUS-SMS-Brochure-V2.pdf): hazard register, corrective action plan, read-and-acknowledge, risk control approval authority.
- [Ideagen Q-Pulse](https://www.ideagenacademy.com/catalog/view/curriculum/id/1060/name/Q-Pulse): occurrences, audits that raise non-conformances or observations, staged CA/PA.
- [Wyvern](https://www.wyvernltd.com/): context on third-party charter safety standards, which are voluntary and do not replace Part 5.

## Run it locally

Requires Node 20.19+ (CI uses Node 24).

```bash
npm install
npm run dev        # http://localhost:5173/part5-sms-playground/
npm test           # unit tests (risk scoring, hash chain, scenario scoring) + UI smoke test
npm run lint
npm run build      # outputs dist/
BASE_PATH=/ npm run build && npx vite preview   # preview at the root path
```

All data lives in your browser's `localStorage`. There is no backend, and nothing leaves your machine. **Reset demo** (top bar) restores the seed data.

## How deploys work

- **Merge to `main` → live.** [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) runs on every push to `main`. It lints, tests and builds, then publishes `dist/` with `actions/configure-pages`, `actions/upload-pages-artifact` and `actions/deploy-pages`. Pages is set to deploy from GitHub Actions.
- **Pull requests:** [`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs lint, tests and build on every PR into `main`.
- The Vite `base` is `/part5-sms-playground/` (overridable with `BASE_PATH`) so assets resolve under the Pages subpath. Routing is hash-based (`#/hazards`), so deep links work on Pages without a 404 fallback.

## Project layout

```
src/
  lib/        risk.ts (matrix + acceptance), auditChain.ts + sha256.ts, scoring.ts,
              readiness.ts, spi.ts, store.ts (state + audit-logged mutations), regs.ts (citations)
  data/       seed.ts (fictional operator), scenarios.ts, glossary.ts, platforms.ts
  pages/      one file per module
  components/ shared UI, store context, matrix grid
```
