import { ArrowUpRight } from 'lucide-react';
import './Button.css';

/**
 * Luxury editorial CTA button supporting <button> and <a> tags
 * with animated arrow movement and gold transition states.
 */
export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  href,
  target,
  rel,
  showArrow = true,
  icon: Icon = null,
  className = '',
  type = 'button',
  ...props
}) {
  const classes = `tp-btn tp-btn--${variant} tp-btn--${size} ${className}`.trim();

  const content = (
    <>
      {Icon && <Icon className="tp-btn__lead-icon" size={16} aria-hidden="true" />}
      <span className="tp-btn__label">{children}</span>
      {showArrow && (
        <ArrowUpRight className="tp-btn__arrow" size={16} aria-hidden="true" />
      )}
    </>
  );

  if (href) {
    return (
      <a
        href={href}
        target={target}
        rel={target === '_blank' ? rel || 'noopener noreferrer' : rel}
        className={classes}
        {...props}
      >
        {content}
      </a>
    );
  }

  return (
    <button type={type} className={classes} {...props}>
      {content}
    </button>
  );
}
