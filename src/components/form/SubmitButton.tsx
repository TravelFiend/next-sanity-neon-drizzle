import conditionalClasses from '@/lib/utils/conditionalClasses';

type SubmitButtonProps = {
  buttonText?: {
    normal: string;
    pending: string;
  };
  isPending: boolean;
  className?: string;
  disabled?: boolean;
};

const SubmitButton = ({
  buttonText,
  isPending,
  className,
  disabled = false
}: SubmitButtonProps) => {
  const normalText = buttonText ? buttonText.normal : 'Submit';
  const pendingText = buttonText ? buttonText.pending : 'Submitting...';

  return (
    <button
      type="submit"
      disabled={disabled}
      className={conditionalClasses(
        'rounded-lg border border-accent-dark p-4 text-primary-light active:bg-secondary-dark active:text-white',
        disabled ? '' : 'bg-secondary-dark',
        className
      )}
    >
      {isPending ? pendingText : normalText}
    </button>
  );
};

export default SubmitButton;
