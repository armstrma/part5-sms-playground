import type { Spi } from './types';

export type SpiState = 'On target' | 'Off target' | 'Alert' | 'No data';

/** Classifies the latest value against target and alert level, respecting direction. */
export function spiStatus(spi: Spi): SpiState {
  const last = spi.data[spi.data.length - 1];
  if (!last) return 'No data';
  const v = last.value;
  const atOrBeyondAlert = spi.direction === 'lower' ? v >= spi.alert : v <= spi.alert;
  const missesTarget = spi.direction === 'lower' ? v > spi.target : v < spi.target;
  if (atOrBeyondAlert && missesTarget) return 'Alert';
  if (missesTarget) return 'Off target';
  return 'On target';
}

/** Number of consecutive most-recent months missing the target. */
export function monthsOffTarget(spi: Spi): number {
  let n = 0;
  for (let i = spi.data.length - 1; i >= 0; i--) {
    const v = spi.data[i].value;
    const miss = spi.direction === 'lower' ? v > spi.target : v < spi.target;
    if (!miss) break;
    n++;
  }
  return n;
}
