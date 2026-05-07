import React from 'react';
import { useNuiEvent } from '../../hooks/useNuiEvent';
import { useLocales } from '../../providers/LocaleProvider';
import { fetchNui } from '../../utils/fetchNui';
import type { InputProps } from '../../typings';
import { OptionValue } from '../../typings';
import InputField from './components/fields/input';
import CheckboxField from './components/fields/checkbox';
import SelectField from './components/fields/select';
import NumberField from './components/fields/number';
import SliderField from './components/fields/slider';
import { useFieldArray, useForm } from 'react-hook-form';
import ColorField from './components/fields/color';
import DateField from './components/fields/date';
import TextareaField from './components/fields/textarea';
import TimeField from './components/fields/time';
import dayjs from 'dayjs';
import { AnimatePresence, motion } from 'framer-motion';

export type FormValues = { test: { value: any }[] };

const InputDialog: React.FC = () => {
  const [fields, setFields] = React.useState<InputProps>({ heading: '', rows: [{ type: 'input', label: '' }] });
  const [visible, setVisible] = React.useState(false);
  const { locale } = useLocales();
  const form = useForm<{ test: { value: any }[] }>({});
  const fieldForm = useFieldArray({ control: form.control, name: 'test' });

  useNuiEvent<InputProps>('openDialog', (data) => {
    setFields(data); setVisible(true);
    const values = data.rows.map((row) => {
      if (row.type === 'checkbox') return { value: row.checked ?? false };
      if (row.type === 'date' || row.type === 'date-range' || row.type === 'time') {
        if (row.default === true) return { value: new Date().getTime() };
        if (Array.isArray(row.default)) return { value: row.default.map((d) => new Date(d).getTime()) };
        return { value: row.default ? new Date(row.default).getTime() : null };
      }
      return { value: row.default ?? null };
    });
    fieldForm.replace(values);
    data.rows.forEach((row) => {
      if (row.type === 'select' || row.type === 'multi-select')
        row.options = row.options.map((o) => (!o.label ? { ...o, label: o.value } : o)) as Array<OptionValue>;
    });
  });

  useNuiEvent('closeInputDialog', async () => await handleClose(true));

  const handleClose = async (dontPost?: boolean) => {
    setVisible(false); await new Promise((r) => setTimeout(r, 200)); form.reset(); fieldForm.remove();
    if (dontPost) return; fetchNui('inputData');
  };

  const onSubmit = form.handleSubmit(async (data) => {
    setVisible(false); const values: any[] = [];
    for (let i = 0; i < fields.rows.length; i++) { const row = fields.rows[i]; if ((row.type === 'date' || row.type === 'date-range') && row.returnString) { if (!data.test[i]) continue; data.test[i].value = dayjs(data.test[i].value).format(row.format || 'DD/MM/YYYY'); } }
    Object.values(data.test).forEach((obj: { value: any }) => values.push(obj.value));
    await new Promise((r) => setTimeout(r, 200)); form.reset(); fieldForm.remove(); fetchNui('inputData', values);
  });

  const sz = fields.options?.size === 'xs' ? 300 : fields.options?.size === 'lg' ? 440 : fields.options?.size === 'xl' ? 520 : 360;

  return (
    <AnimatePresence>
      {visible && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-40 glass-scrim"
            onClick={() => fields.options?.allowCancel !== false && handleClose()}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28, mass: 0.8 }}
            className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
          >
            <div
              className="glass-surface relative w-full rounded-ox-lg flex flex-col items-stretch gap-4 px-6 py-5 pointer-events-auto overflow-hidden"
              style={{ maxWidth: sz, maxHeight: 'calc(100vh - 32px)' }}
            >
              {/* Top accent stripe */}
              <div
                className="absolute top-0 left-0 right-0 h-[2px]"
                style={{
                  background:
                    'linear-gradient(90deg, transparent 0%, var(--accent-mid) 30%, var(--accent-end) 70%, transparent 100%)',
                  boxShadow: '0 0 12px rgba(var(--accent-mid-rgb), 0.55)',
                }}
              />

              {/* Title — centered */}
              <h2 className="font-display text-[18px] font-semibold text-white leading-tight tracking-tight text-center">
                {fields.heading}
              </h2>

              <form onSubmit={onSubmit} className="flex flex-col gap-4">
                {/* Form fields — left-aligned with their labels */}
                <div className="flex flex-col gap-3 max-h-[50vh] overflow-y-auto">
                  {fieldForm.fields.map((item, index) => {
                    const row = fields.rows[index];
                    if (!row) return null;
                    return (
                      <React.Fragment key={item.id}>
                        {row.type === 'input' && <InputField register={form.register(`test.${index}.value`, { required: row.required })} row={row} index={index} />}
                        {row.type === 'checkbox' && <CheckboxField register={form.register(`test.${index}.value`, { required: row.required })} row={row} index={index} />}
                        {(row.type === 'select' || row.type === 'multi-select') && <SelectField row={row} index={index} control={form.control} />}
                        {row.type === 'number' && <NumberField control={form.control} row={row} index={index} />}
                        {row.type === 'slider' && <SliderField control={form.control} row={row} index={index} />}
                        {row.type === 'color' && <ColorField control={form.control} row={row} index={index} />}
                        {row.type === 'time' && <TimeField control={form.control} row={row} index={index} />}
                        {row.type === 'date' || row.type === 'date-range' ? <DateField control={form.control} row={row} index={index} /> : null}
                        {row.type === 'textarea' && <TextareaField register={form.register(`test.${index}.value`, { required: row.required })} row={row} index={index} />}
                      </React.Fragment>
                    );
                  })}
                </div>

                {/* Buttons — centered */}
                <div className="flex justify-center gap-2.5">
                  <button
                    type="button"
                    className="ox-btn"
                    onClick={() => handleClose()}
                    disabled={fields.options?.allowCancel === false}
                    style={{ opacity: fields.options?.allowCancel === false ? 0.3 : 1 }}
                  >
                    {locale.ui.cancel}
                  </button>
                  <button type="submit" className="ox-btn-primary">
                    {locale.ui.confirm}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default InputDialog;
