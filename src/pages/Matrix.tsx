import { useSms } from '../components/store';
import MatrixGrid from '../components/MatrixGrid';
import { Card, Page, RiskBadge, RoleNote } from '../components/ui';
import { ACCEPTANCE_POLICY, defaultMatrix, type LevelDef, type RiskLevel } from '../lib/risk';
import { ROLE_LABELS, updateMatrix } from '../lib/store';
import { SOURCES } from '../lib/regs';

const CYCLE: Record<RiskLevel, RiskLevel> = { Low: 'Medium', Medium: 'High', High: 'Low' };

export default function MatrixPage() {
  const { state, apply } = useSms();
  const m = state.matrix;
  const isSM = state.role === 'safety';

  const editDef = (axis: 'likelihood' | 'severity', value: number, field: keyof LevelDef, v: string) => {
    const next = { ...m, [axis]: m[axis].map((d) => (d.value === value ? { ...d, [field]: v } : d)) };
    apply((s) => ({ ...s, matrix: next }));
  };
  const commit = (what: string) => apply((s) => updateMatrix(s, s.matrix, what));

  return (
    <Page
      title="Risk matrix"
      cites={['5.55', '5.23', 'AC']}
      intro={<>§ 5.55(b) requires a defined process for assessing risk that lets you decide what is acceptable. The default grid below reproduces <strong>Table 3-1, Sample Risk Matrix</strong> from <a href={SOURCES.acPdf.url} target="_blank" rel="noreferrer">AC 120-92D</a>. The AC says each organization should define severity and likelihood criteria that fit its operation (para 3.4.5.3.1) and not over-engineer the tool. The definitions here are <em>examples</em> for the fictional operator; the Safety Manager can edit them.</>}
      actions={isSM ? <button className="btn" onClick={() => apply((s) => updateMatrix(s, defaultMatrix(), 'Risk matrix reset to AC 120-92D Table 3-1 sample'))}>Reset to AC sample</button> : undefined}
    >
      {!isSM && <RoleNote>Switch to Safety Manager to edit definitions or cell levels.</RoleNote>}
      <Card title="5×5 likelihood × severity">
        <MatrixGrid matrix={m} onCellClick={isSM ? (l, s) => apply((st) => updateMatrix(st, { ...st.matrix, cells: { ...st.matrix.cells, [`${l}-${s}`]: CYCLE[st.matrix.cells[`${l}-${s}`]] } }, `Matrix cell L${l}/S${s} changed`)) : undefined} />
        {isSM && <p className="muted">Click a cell to cycle Low → Medium → High. Changes are audit-logged.</p>}
      </Card>
      <div className="grid2">
        {(['likelihood', 'severity'] as const).map((axis) => (
          <Card key={axis} title={axis === 'likelihood' ? 'Likelihood definitions' : 'Severity definitions'}>
            <table>
              <tbody>
                {m[axis].map((d) => (
                  <tr key={d.value}>
                    <td><strong>{d.value}</strong></td>
                    <td>{isSM ? <input value={d.name} onChange={(e) => editDef(axis, d.value, 'name', e.target.value)} onBlur={() => commit(`${axis} level ${d.value} name edited`)} /> : d.name}</td>
                    <td>{isSM ? <textarea rows={2} value={d.description} onChange={(e) => editDef(axis, d.value, 'description', e.target.value)} onBlur={() => commit(`${axis} level ${d.value} definition edited`)} /> : d.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        ))}
      </div>
      <Card title="Risk acceptance authority (Sierra Pass policy, fictional)">
        <p className="muted">§ 5.23(b) requires identifying the management levels that can accept risk. AC 120-92D para 3.4.5.3.3 gives examples (e.g., Chief Pilot or DO for medium/high-risk dispatch decisions; the AE for large-scale decisions). This is one example policy.</p>
        <table>
          <thead><tr><th>Residual risk</th><th>Policy</th><th>Who can accept</th></tr></thead>
          <tbody>
            {(['High', 'Medium', 'Low'] as RiskLevel[]).map((l) => (
              <tr key={l}>
                <td><RiskBadge level={l} /></td>
                <td>{ACCEPTANCE_POLICY[l].text}</td>
                <td>{ACCEPTANCE_POLICY[l].roles.length ? ACCEPTANCE_POLICY[l].roles.map((r) => ROLE_LABELS[r]).join(', ') : 'Nobody'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </Page>
  );
}
