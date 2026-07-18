import { ICheckbox } from '../../../../typings/dialog';
import { UseFormRegisterReturn } from 'react-hook-form';
import CheckMark from '../../../../components/CheckMark';

interface Props { row: ICheckbox; index: number; register: UseFormRegisterReturn; }

// The native input stays in the DOM (react-hook-form registration, keyboard
// toggling, required validation) but is visually hidden; the styled box next
// to it renders the real check icon via peer-checked state.
const CheckboxField: React.FC<Props> = ({ register, row }) => (
  <label className={`flex items-center gap-2.5 group ${row.disabled ? 'cursor-not-allowed opacity-40' : 'cursor-pointer'}`}>
    <input {...register} type="checkbox" defaultChecked={row.checked} disabled={row.disabled} required={row.required} className="peer sr-only" />
    <span className="flex items-center justify-center w-[18px] h-[18px] rounded-[5px] border border-[#373a40] bg-ox-card transition-all duration-150 flex-shrink-0 peer-checked:bg-accent peer-checked:border-accent peer-focus-visible:border-accent [&>svg]:opacity-0 peer-checked:[&>svg]:opacity-100">
      <CheckMark size={13} />
    </span>
    <span className="text-[14px] font-medium text-ox-text group-hover:text-ox-bright transition-colors">{row.label}</span>
  </label>
);

export default CheckboxField;
