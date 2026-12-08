// Plain-language explanations. Where a term is defined in § 5.3 we paraphrase that definition.
export interface Term {
  term: string;
  plain: string;
  cite: string[]; // Part 5 sections, or 'AC'
  where?: string; // app route
}

export const GLOSSARY: Term[] = [
  { term: 'Safety Management System (SMS)', plain: 'A formal, top-down, organization-wide way of managing safety risk and checking that your risk controls work. Four parts: policy, risk management, assurance, promotion.', cite: ['5.3', '5.5'] },
  { term: 'Hazard', plain: 'A condition or object that could foreseeably cause or contribute to an incident or accident. Write it as something you can control, not as the bad outcome.', cite: ['5.3', '5.53'], where: 'hazards' },
  { term: 'Risk', plain: 'The combination of how bad the potential effect of a hazard could be (severity) and how likely it is (likelihood).', cite: ['5.3', '5.55'], where: 'matrix' },
  { term: 'Risk control', plain: 'Anything that reduces or eliminates the effects of a hazard: a procedure change, equipment, training, a limitation.', cite: ['5.3', '5.55'] },
  { term: 'Initial vs residual risk', plain: 'Initial risk is rated before new controls; residual risk is what remains with the controls applied. Part 5 wants you to judge whether residual risk is acceptable before you implement.', cite: ['5.55'], where: 'hazards' },
  { term: 'Risk acceptance', plain: 'A named level of management formally agreeing the residual risk is acceptable. Part 5 requires you to define who can accept which level of risk.', cite: ['5.23', '5.55'], where: 'matrix' },
  { term: 'Safety Risk Management (SRM)', plain: 'Describe the system, identify hazards, analyze and assess the risk, and control it. Triggered by new systems, changes, new procedures, and problems found by assurance.', cite: ['5.3', '5.51', '5.53', '5.55'] },
  { term: 'System analysis', plain: 'Looking at a system\u2019s function and purpose, operating environment, processes, people/equipment/facilities, and interfaces before identifying hazards.', cite: ['5.53'], where: 'moc' },
  { term: 'Management of change (MOC)', plain: 'Running SRM before a change goes live: new aircraft, destinations, procedures, vendors, software.', cite: ['5.51', '5.55'], where: 'moc' },
  { term: 'Safety assurance', plain: 'Processes that check your risk controls work and that you meet your safety objectives, by collecting, analyzing and assessing data.', cite: ['5.3', '5.71', '5.73'] },
  { term: 'Safety objective', plain: 'A measurable safety goal or desired outcome, set in the safety policy.', cite: ['5.3', '5.21'], where: 'policy' },
  { term: 'Safety performance indicator (SPI) and target', plain: 'A metric you track to see how you are doing against a safety objective, with a target value and often an alert level. (Industry term; Part 5 talks about monitoring and measuring safety performance.)', cite: ['5.71', '5.73'], where: 'spis' },
  { term: 'Safety performance', plain: 'What you actually achieved against your safety objectives.', cite: ['5.3', '5.73'] },
  { term: 'Internal audit / evaluation', plain: 'Audits check operational processes and compliance; evaluations check whether the SMS itself is working.', cite: ['5.71'], where: 'audits' },
  { term: 'Finding vs observation', plain: 'A finding is a nonconformance with a requirement or your own procedure and needs a corrective action. An observation is worth noting but does not need managing as a nonconformance. (Industry audit terms.)', cite: ['5.71', '5.75'], where: 'audits' },
  { term: 'CAPA (corrective and preventive action)', plain: 'A tracked action with an owner, due date and effectiveness check that fixes a deficiency (corrective) or prevents one (preventive).', cite: ['5.75'], where: 'capa' },
  { term: 'Continuous improvement', plain: 'Fixing the safety performance deficiencies your assessments uncover.', cite: ['5.75'] },
  { term: 'Confidential reporting system', plain: 'A way for employees to report hazards, concerns and events, and suggest fixes, without fear of reprisal.', cite: ['5.71', '5.21'], where: 'report' },
  { term: 'Just culture / unacceptable behavior', plain: 'Honest errors are learned from; reckless or deliberate acts can lead to discipline. Part 5 requires a policy that defines the line.', cite: ['5.21'], where: 'policy' },
  { term: 'Accountable executive (AE)', plain: 'The one person with final authority over operations, control of money and people, and ultimate responsibility for safety. Signs the policy and reviews safety performance.', cite: ['5.25'], where: 'org' },
  { term: 'Emergency response plan (ERP)', plain: 'How you move from normal to emergency operations: who is in charge, who does what, and how you coordinate with other organizations.', cite: ['5.21', '5.27'], where: 'policy' },
  { term: 'Interfacing persons', plain: 'Outside parties that contribute to your safety (FBO, fuel vendor, airport, contract maintenance). Tell them about hazards they can address.', cite: ['5.57'] },
  { term: 'Safety promotion', plain: 'Training and communication that make the SMS work.', cite: ['5.3', '5.91', '5.93'], where: 'promotion' },
  { term: 'Declaration of compliance', plain: 'The document an existing Part 135 operator submits to the FAA by May 28, 2027, stating it has developed and implemented a Part 5 SMS. Signed by the AE or another senior manager.', cite: ['5.9', 'AC'], where: 'readiness' },
  { term: 'FRAT vs SRM risk assessment', plain: 'A Flight Risk Assessment Tool checks if conditions are OK for one flight. The § 5.55 risk assessment judges whether a process or system\u2019s risk is acceptable. AC 120-92D says not to confuse them.', cite: ['5.55', 'AC'] },
  { term: 'Tamper-evident audit trail', plain: 'Each record change is chained to the previous one with a cryptographic hash, so any later edit or deletion shows up as a break. Not a Part 5 term, but it makes § 5.97 records defensible.', cite: ['5.97'], where: 'trail' },
];
