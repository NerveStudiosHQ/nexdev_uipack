import React, { useState, useRef, useEffect, useLayoutEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { ISelect } from '../../../../typings';
import { Control, useController } from 'react-hook-form';
import { FormValues } from '../../InputDialog';
import LibIcon from '../../../../components/LibIcon';
import CheckMark from '../../../../components/CheckMark';
import { useLocales } from '../../../../providers/LocaleProvider';

interface Props { row: ISelect; index: number; control: Control<FormValues>; }

const SelectField: React.FC<Props> = (props) => {
  const { locale } = useLocales();
  const ctrl = useController({ name: `test.${props.index}.value`, control: props.control, rules: { required: props.row.required } });
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const ref = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number; width: number; maxHeight: number; placement: 'bottom' | 'top' }>({ left: 0, top: 0, width: 0, maxHeight: 260, placement: 'bottom' });

  const updatePos = useCallback(() => {
    if (!btnRef.current) return;
    const r = btnRef.current.getBoundingClientRect();
    const margin = 8;
    const spaceBelow = window.innerHeight - r.bottom - margin;
    const spaceAbove = r.top - margin;
    const preferTop = spaceBelow < 180 && spaceAbove > spaceBelow;
    const maxHeight = Math.min(300, Math.max(120, preferTop ? spaceAbove : spaceBelow));
    const top = preferTop ? Math.max(margin, r.top - 4 - maxHeight) : r.bottom + 4;
    const left = Math.min(Math.max(margin, r.left), window.innerWidth - r.width - margin);
    setPos({ left, top, width: r.width, maxHeight, placement: preferTop ? 'top' : 'bottom' });
  }, []);

  useLayoutEffect(() => { if (open) updatePos(); }, [open, updatePos]);
  useEffect(() => {
    if (!open) return;
    const h = () => updatePos();
    window.addEventListener('resize', h);
    window.addEventListener('scroll', h, true);
    return () => { window.removeEventListener('resize', h); window.removeEventListener('scroll', h, true); };
  }, [open, updatePos]);

  useEffect(() => {
    const h = (e: MouseEvent) => {
      const t = e.target as Node;
      if (ref.current && !ref.current.contains(t) && popRef.current && !popRef.current.contains(t)) setOpen(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const filtered = props.row.searchable ? props.row.options.filter((o) => (o.label || o.value).toLowerCase().includes(search.toLowerCase())) : props.row.options;
  const isMulti = props.row.type === 'multi-select';
  const selVals: string[] = isMulti ? (ctrl.field.value || []) : [];

  const toggle = (val: string) => {
    if (isMulti) { const c = [...selVals]; const i = c.indexOf(val); if (i >= 0) c.splice(i, 1); else if (!props.row.maxSelectedValues || c.length < props.row.maxSelectedValues) c.push(val); ctrl.field.onChange(c); }
    else { ctrl.field.onChange(val); setOpen(false); }
  };

  return (
    <div ref={ref} className="relative">
      <label className="ox-label">{props.row.label}{props.row.required && <span className="text-ox-bright/70 ml-1">*</span>}</label>
      {props.row.description && <p className="text-[13px] text-ox-text mb-1.5">{props.row.description}</p>}
      <button ref={btnRef} type="button" className="ox-input flex items-center justify-between text-left" onClick={() => !props.row.disabled && setOpen(!open)} disabled={props.row.disabled}>
        <div className="flex items-center gap-2 min-w-0 flex-1">
          {props.row.icon && <span className="text-ox-dim flex-shrink-0"><LibIcon icon={props.row.icon} fixedWidth /></span>}
          <span className={`truncate ${(isMulti ? selVals.length === 0 : !ctrl.field.value) ? 'text-ox-dim' : 'text-ox-bright'}`}>
            {isMulti ? selVals.length > 0 ? selVals.map((v) => props.row.options.find((o) => o.value === v)?.label || v).join(', ') : props.row.placeholder || locale.ui.select
              : props.row.options.find((o) => o.value === ctrl.field.value)?.label || ctrl.field.value || props.row.placeholder || locale.ui.select}
          </span>
        </div>
        <LibIcon icon="chevron-down" className={`text-ox-dim transition-transform duration-150 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && createPortal(
        <div ref={popRef} className="ox-dropdown" style={{ position: 'fixed', left: pos.left, top: pos.top, width: pos.width, maxHeight: pos.maxHeight, display: 'flex', flexDirection: 'column' }}>
          {props.row.searchable && <div className="p-2 border-b border-ox-border flex-shrink-0"><input type="text" className="ox-input text-[13px]" placeholder={locale.ui.search} value={search} onChange={(e) => setSearch(e.target.value)} autoFocus /></div>}
          <div className="overflow-y-auto flex-1">
            {filtered.map((o) => (
              <div key={o.value} className={`ox-option ${isMulti ? selVals.includes(o.value) ? 'selected' : '' : ctrl.field.value === o.value ? 'selected' : ''}`} onClick={() => toggle(o.value)}>
                {isMulti && <span className={`inline-flex items-center justify-center w-3.5 h-3.5 mr-2 align-middle rounded-[3px] border ${selVals.includes(o.value) ? 'bg-accent border-accent' : 'border-[#373a40]'}`}>{selVals.includes(o.value) ? <CheckMark size={10} strokeWidth={4.5} /> : null}</span>}
                {o.label || o.value}
              </div>
            ))}
          </div>
          {props.row.clearable && (ctrl.field.value || selVals.length > 0) && <div className="ox-option text-ox-dim border-t border-ox-border text-center flex-shrink-0" onClick={() => { ctrl.field.onChange(isMulti ? [] : null); setOpen(false); }}>{locale.ui.clear}</div>}
        </div>,
        document.body
      )}
    </div>
  );
};

export default SelectField;
