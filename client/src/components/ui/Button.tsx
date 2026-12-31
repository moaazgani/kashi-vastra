import type { ButtonHTMLAttributes } from 'react'

export type ButtonVariant = 'primary' | 'outline' | 'text'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'border-[var(--brown)] bg-[var(--brown)] text-[var(--ivory)] hover:border-[var(--warm)] hover:bg-[var(--warm)]',
  outline:
    'bg-transparent text-[var(--brown)] hover:bg-[var(--brown)] hover:text-[var(--ivory)]',
  text:
    'min-h-9 rounded-none border-0 border-b border-[var(--gold)] bg-transparent px-0 py-0 text-[var(--brown)]',
}

export default function Button({
  variant = 'primary',
  className = '',
  ...props
}: ButtonProps) {
  return (
    <button
      className={`inline-flex min-h-[49px] items-center justify-center gap-3 rounded-[2px] border border-[var(--brown)] px-[22px] py-0 text-sm font-semibold normal-case tracking-[0.025em] transition-[transform,background,color] duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-[var(--warm)] focus-visible:outline-offset-[3px] disabled:cursor-not-allowed disabled:opacity-60 ${variantClasses[variant]} ${className}`}
      {...props}
    />
  )
}