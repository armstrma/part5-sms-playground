import type { MatrixConfig } from '../lib/risk';
import type { RiskRating } from '../lib/types';

interface Props {
  matrix: MatrixConfig;
  value?: RiskRating;
  marks?: { rating: RiskRating; label: string }[];
  onPick?: (r: RiskRating) => void;
  onCellClick?: (l: number, s: number) => void;
  compact?: boolean;
}

export default function MatrixGrid({ matrix, value, marks = [], onPick, onCellClick, compact }: Props) {
  return (
    <table className={`matrix ${compact ? 'compact' : ''}`}>
      <thead>
        <tr>
          <th className="corner">Likelihood ↓ / Severity →</th>
          {matrix.severity.map((s) => (
            <th key={s.value} title={s.description}>{s.name}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {matrix.likelihood.map((l) => (
          <tr key={l.value}>
            <th title={l.description}>{l.name}</th>
            {matrix.severity.map((s) => {
              const lvl = matrix.cells[`${l.value}-${s.value}`];
              const selected = value && value.likelihood === l.value && value.severity === s.value;
              const here = marks.filter((m) => m.rating.likelihood === l.value && m.rating.severity === s.value);
              const clickable = !!onPick || !!onCellClick;
              return (
                <td
                  key={s.value}
                  className={`cell risk-${lvl.toLowerCase()} ${selected ? 'picked' : ''} ${clickable ? 'clickable' : ''}`}
                  onClick={() => {
                    if (onPick) onPick({ likelihood: l.value as RiskRating['likelihood'], severity: s.value as RiskRating['severity'] });
                    if (onCellClick) onCellClick(l.value, s.value);
                  }}
                  title={`${l.name} × ${s.name} = ${lvl}`}
                >
                  <span>{lvl}</span>
                  {here.map((m) => <em key={m.label} className="mark">{m.label}</em>)}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
