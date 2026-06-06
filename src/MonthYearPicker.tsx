import { useCallback } from "react";

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const MONTH_NAMES: Record<string,string> = {
  Jan:"January",Feb:"February",Mar:"March",Apr:"April",
  May:"May",Jun:"June",Jul:"July",Aug:"August",
  Sep:"September",Oct:"October",Nov:"November",Dec:"December",
};

function buildYears(): number[] {
  const cur = new Date().getFullYear();
  const out: number[] = [];
  for (let y = cur + 1; y >= 1970; y--) out.push(y);
  return out;
}
const YEARS = buildYears();

function parse(value: string): { month: string; year: string } {
  if (!value) return { month: "", year: "" };
  const parts = value.trim().split(/\s+/);
  if (parts.length === 2 && MONTHS.includes(parts[0]) && /^\d{4}$/.test(parts[1]))
    return { month: parts[0], year: parts[1] };
  if (parts.length === 1 && /^\d{4}$/.test(parts[0]))
    return { month: "", year: parts[0] };
  return { month: "", year: "" };
}

const selectCls =
  "w-full px-3 py-2 rounded-md border border-border bg-input-background " +
  "text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring/50 " +
  "appearance-none cursor-pointer";

interface MonthYearPickerProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  label: string;
  hideMonth?: boolean;
}

export function MonthYearPicker({ id, value, onChange, label, hideMonth = false }: MonthYearPickerProps) {
  const { month, year } = parse(value);

  const emit = useCallback(
    (m: string, y: string) => {
      if (!y) { onChange(""); return; }
      onChange(hideMonth || !m ? y : `${m} ${y}`);
    },
    [onChange, hideMonth]
  );

  const monthId = id ? `${id}-month` : undefined;
  const yearId  = id ? `${id}-year`  : undefined;

  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs font-medium text-muted-foreground" id={id ? `${id}-label` : undefined}>
        {label}
      </span>
      <div className={hideMonth ? "" : "grid grid-cols-2 gap-1.5"}>
        {!hideMonth && (
          <div className="relative">
            <select id={monthId} value={month} onChange={(e) => emit(e.target.value, year)}
              aria-label={`${label} — month`} className={selectCls}>
              <option value="">Month</option>
              {MONTHS.map((m) => <option key={m} value={m}>{MONTH_NAMES[m]}</option>)}
            </select>
            <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground text-xs" aria-hidden="true">▾</span>
          </div>
        )}
        <div className="relative">
          <select id={yearId} value={year} onChange={(e) => emit(month, e.target.value)}
            aria-label={`${label} — year`} className={selectCls}>
            <option value="">Year</option>
            {YEARS.map((y) => <option key={y} value={String(y)}>{y}</option>)}
          </select>
          <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground text-xs" aria-hidden="true">▾</span>
        </div>
      </div>
    </div>
  );
}
