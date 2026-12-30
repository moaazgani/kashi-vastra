import type { ButtonHTMLAttributes } from 'react'

export type ButtonVariant = 'primary' | 'outline' | 'text'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-[#94651f] text-white hover:bg-[#795218] focus-visible:ring-[#f2e1ba]',
  outline:
    'border border-[#94651f] bg-[#fffaf0] text-[#94651f] hover:bg-[#f2e1ba] focus-visible:ring-[#f2e1ba]',
  text: 'bg-transparent text-[#94651f] hover:bg-[#f2e1ba] focus-visible:ring-[#f2e1ba]',
}

export default function Button({
  variant = 'primary',
  className = '',
  ...props
}: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center rounded-md px-4 py-2 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-60 ${variantClasses[variant]} ${className}`}
      {...props}
    />
  )
}