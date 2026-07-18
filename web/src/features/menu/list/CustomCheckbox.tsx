import CheckMark from '../../../components/CheckMark';

const CustomCheckbox: React.FC<{ checked: boolean }> = ({ checked }) => (
  <div className={`w-[18px] h-[18px] rounded-[5px] flex items-center justify-center transition-all duration-150 ${checked ? 'bg-accent border-accent' : 'bg-ox-card border-[#373a40]'} border`}>
    {checked && <CheckMark size={13} />}
  </div>
);

export default CustomCheckbox;
