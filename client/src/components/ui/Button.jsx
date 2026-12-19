import Spinner from './Spinner';

const variants = {
  primary: 'bg-indigo-600 text-white hover:bg-indigo-700 focus-visible:outline-indigo-600',
  secondary: 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 focus-visible:outline-slate-400',
  danger: 'bg-red-600 text-white hover:bg-red-700 focus-visible:outline-red-600',
};

export default function Button({
  as: Component = 'button',
  variant = 'primary',
  loading = false,
  disabled = false,
  className = '',
  children,
  type,
  ...props
}) {
  // `type` and `disabled` only make sense on a real <button>, not on a <Link>.
  const buttonProps =
    Component === 'button' ? { type: type ?? 'button', disabled: disabled || loading } : {};

  return (
    <Component
      {...buttonProps}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${className}`}
      {...props}
    >
      {loading && <Spinner className="h-4 w-4" />}
      {children}
    </Component>
  );
}