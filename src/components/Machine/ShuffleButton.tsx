import React from "react";
import clsx from "clsx";

interface ShuffleButtonProps {
  onClick: () => void;
  isLoading: boolean;
  compact?: boolean;
  className?: string;
}

const ShuffleButton: React.FC<ShuffleButtonProps> = ({
  onClick,
  isLoading,
  compact = false,
  className,
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={isLoading}
      className={clsx(
        "w-full rounded-[10px] bg-olive text-foreground font-black uppercase select-none cursor-pointer",
        "inline-flex items-center justify-center transition-all duration-120 ease-out",
        "hover:bg-olive-hover disabled:bg-olive-dark disabled:cursor-wait",
        compact
          ? "h-[43px] px-5 text-[15px] tracking-[0.05em] shadow-[0_5px_0_var(--color-olive-dark)] hover:translate-y-[1px] hover:shadow-[0_4px_0_var(--color-olive-dark)] active:translate-y-[3px] active:shadow-[0_2px_0_var(--color-olive-dark)] disabled:translate-y-[3px] disabled:shadow-[0_2px_0_var(--color-olive-dark)]"
          : "h-[54px] px-7 text-[20px] tracking-[0.06em] shadow-[0_7px_0_var(--color-olive-dark)] hover:translate-y-[2px] hover:shadow-[0_5px_0_var(--color-olive-dark)] active:translate-y-[4px] active:shadow-[0_3px_0_var(--color-olive-dark)] disabled:translate-y-[4px] disabled:shadow-[0_3px_0_var(--color-olive-dark)]",
        className
      )}
    >
      SHUFFLE
    </button>
  );
};

export default ShuffleButton;
