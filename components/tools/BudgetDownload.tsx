'use client';

import { DIESEL } from '../../lib/data/diesel';
import { xlsx } from '../../lib/tools/files';
import { budgetSheet } from '../../lib/tools/paper';
import { save } from './PaperTool';

/** The worked budget on this page, as a sheet with working formulas. */
export default function BudgetDownload() {
  const make = () => budgetSheet({ finance: 38000, wage: 24000, insurance: 9500, admin: 8000, licences: 1500, tracking: 600, km: 12000, litres: 46, diesel: Math.round(DIESEL.current.inland.ppm50 * 100) / 100, tyres: 2.4, maintenance: 1.8 });
  return (
    <p>
      <button type="button" className="tool__btn" onClick={() => { const s = make(); save(xlsx(s.rows, s.widths, 'Budget'), 'truck-budget', 'xlsx'); }}>
        Download this budget in Excel
      </button>
    </p>
  );
}
