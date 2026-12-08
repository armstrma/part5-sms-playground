import { useState } from 'react';
import { useSms } from '../components/store';
import { Card, Page, RoleNote } from '../components/ui';
import { monthsOffTarget, spiStatus } from '../lib/spi';
import { patch, personName } from '../lib/store';
import type { Spi } from '../lib/types';

function Chart({ spi, w = 560, h = 200 }: { spi: Spi; w?: number; h?: number }) {
  const pad = { l: 36, r: 10, t: 10, b: 28 };
  const vals = spi.data.map((d) => d.value);
  const max = Math.max(...vals, spi.target, spi.alert) * 1.15 || 1;
  const min = Math.min(0, ...vals);
  const x = (i: number) => pad.l + (i * (w - pad.l - pad.r)) / Math.max(1, spi.data.length - 1);
  const y = (v: number) => pad.t + (1 - (v - min) / (max - min)) * (h - pad.t - pad.b);
  const path = spi.data.map((d, i) => `${i ? 'L' : 'M'}${x(i)},${y(d.value)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="chart" role="img" aria-label={`${spi.name} chart`}>
      <line x1={pad.l} x2={w - pad.r} y1={y(spi.target)} y2={y(spi.target)} className="target" />
      <text x={w - pad.r} y={y(spi.target) - 4} textAnchor="end" className="lbl target-l">target {spi.target}</text>
      <line x1={pad.l} x2={w - pad.r} y1={y(spi.alert)} y2={y(spi.alert)} className="alert" />
      <text x={w - pad.r} y={y(spi.alert) - 4} textAnchor="end" className="lbl alert-l">alert {spi.alert}</text>
      <path d={path} className="series" />
      {spi.data.map((d, i) => {
        const miss = spi.direction === 'lower' ? d.value > spi.target : d.value < spi.target;
        return (
          <g key={d.month}>
            <circle cx={x(i)} cy={y(d.value)} r={3.5} className={miss ? 'pt miss' : 'pt'}><title>{d.month}: {d.value}</title></circle>
            {(i % 2 === 0 || i === spi.data.length - 1) && <text x={x(i)} y={h - 8} textAnchor="middle" className="lbl">{d.month.slice(2)}</text>}
          </g>
        );
      })}
      <text x={4} y={pad.t + 8} className="lbl">{max.toFixed(1)}</text>
      <text x={4} y={h - pad.b} className="lbl">{min}</text>
    </svg>
  );
}

export function SpiSpark({ spi }: { spi: Spi }) {
  const st = spiStatus(spi);
  const last = spi.data[spi.data.length - 1];
  return (
    <div className="spark">
      <div><strong>{spi.name}</strong><br /><small className="muted">latest {last?.value} {spi.unit} · target {spi.direction === 'lower' ? '≤' : '≥'} {spi.target}</small></div>
      <span className={`badge spi-${st.replace(/ /g, '-').toLowerCase()}`}>{st}</span>
    </div>
  );
}

export default function Spis() {
  const { state, apply } = useSms();
  const isSM = state.role === 'safety';
  const [vals, setVals] = useState<Record<string, string>>({});
  return (
    <Page
      title="Safety performance indicators"
      cites={['5.71', '5.73', '5.21']}
      intro={<>Safety objectives (§ 5.21(a)(1)) are measured with SPIs. Part 5 requires collecting data to monitor safety performance (§ 5.71(a)), analyzing it (§ 5.71(b)), and assessing it against objectives, including reviews by the AE (§ 5.73(a)). A sustained miss can mean an ineffective control or a new hazard, which goes back into SRM (§ 5.73(b)). Targets and alert levels here are fictional examples.</>}
    >
      {!isSM && <RoleNote>Switch to Safety Manager to enter monthly values.</RoleNote>}
      <div className="grid2">
        {state.spis.map((s) => {
          const st = spiStatus(s);
          const off = monthsOffTarget(s);
          return (
            <Card key={s.id} title={`${s.id}: ${s.name}`} extra={<span className={`badge spi-${st.replace(/ /g, '-').toLowerCase()}`}>{st}</span>}>
              <Chart spi={s} />
              <p className="muted">Unit: {s.unit} · {s.direction === 'lower' ? 'lower is better' : 'higher is better'} · objective {s.objective} · owner {personName(state, s.owner)}</p>
              {off >= 2 && <p className="warn">Missed target {off} months running. Assess under § 5.73 and consider SRM. <a href="#/inbox/S4-spi-missed">Practice this scenario →</a></p>}
              {isSM && (
                <div className="inline-form">
                  <input type="number" step="0.1" placeholder="This month's value" value={vals[s.id] ?? ''} onChange={(e) => setVals({ ...vals, [s.id]: e.target.value })} />
                  <button className="btn" disabled={vals[s.id] === undefined || vals[s.id] === ''} onClick={() => {
                    const lastM = s.data[s.data.length - 1]?.month ?? '2026-01';
                    const [yy, mm] = lastM.split('-').map(Number);
                    const nd = new Date(yy, mm, 1);
                    const month = `${nd.getFullYear()}-${String(nd.getMonth() + 1).padStart(2, '0')}`;
                    apply((st2) => patch(st2, 'spis', s.id, { data: [...s.data, { month, value: Number(vals[s.id]) }] }, `${s.id}: ${month} value ${vals[s.id]} recorded`));
                    setVals({ ...vals, [s.id]: '' });
                  }}>Add next month</button>
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </Page>
  );
}
