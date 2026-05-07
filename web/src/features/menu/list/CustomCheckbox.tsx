const CustomCheckbox: React.FC<{ checked: boolean }> = ({ checked }) => (
  <div
    className="w-[18px] h-[18px] rounded-[5px] flex items-center justify-center transition-all duration-150 border"
    style={
      checked
        ? {
            background:
              'linear-gradient(135deg, var(--accent-start) 0%, var(--accent-mid) 50%, var(--accent-end) 100%)',
            borderColor: 'rgba(255,255,255,0.5)',
            boxShadow: '0 0 8px rgba(var(--accent-mid-rgb), var(--accent-glow))',
          }
        : {
            background: 'rgba(255,255,255,0.04)',
            borderColor: 'rgba(255,255,255,0.18)',
          }
    }
  >
    {checked && (
      <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
        <path d="M2.5 6L5 8.5L9.5 3.5" stroke="#0b1024" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )}
  </div>
);

export default CustomCheckbox;
