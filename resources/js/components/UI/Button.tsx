import { Button as BaseButton } from '@base-ui/react/button';
import { Link } from '@inertiajs/react';
import { SpinnerGapIcon } from '@phosphor-icons/react/dist/csr/SpinnerGap';
import type { ComponentProps, ReactNode } from 'react';

import { cn } from '@/lib/cn';

export type ButtonVariant = 'primary' | 'outline' | 'success' | 'secondary' | 'quiet' | 'ghost' | 'dark' | 'danger' | 'link';
export type ButtonSize = 'sm' | 'md' | 'lg';

type CommonProps = {
    variant?: ButtonVariant;
    size?: ButtonSize;
    /** Square button for a single icon; give it an `aria-label`. */
    iconOnly?: boolean;
    loading?: boolean;
    className?: string;
    children?: ReactNode;
};

type AsButton = CommonProps & { as?: 'button' } & Omit<ComponentProps<'button'>, keyof CommonProps>;
type AsAnchor = CommonProps & { as: 'a'; href: string } & Omit<ComponentProps<'a'>, keyof CommonProps>;
type AsLink = CommonProps & { as: 'link' } & Omit<ComponentProps<typeof Link>, keyof CommonProps | 'as'>;

export type ButtonProps = AsButton | AsAnchor | AsLink;

const base =
    'inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md font-semibold select-none cursor-pointer ' +
    'transition-[background-color,border-color,color] duration-(--duration-fast) ' +
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ' +
    'disabled:cursor-not-allowed disabled:opacity-50 data-disabled:cursor-not-allowed data-disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50';

const variants: Record<ButtonVariant, string> = {
    primary: 'bg-primary text-white hover:bg-primary-hover',
    outline: 'border border-primary bg-surface text-primary hover:bg-primary hover:text-white',
    success: 'bg-success text-white',
    secondary: 'border border-line-strong bg-surface text-ink hover:border-ink',
    quiet: 'text-ink hover:bg-surface-soft',
    ghost: 'text-ink hover:bg-surface-soft',
    dark: 'bg-ink text-white hover:bg-ink-raised',
    danger: 'bg-danger text-white hover:brightness-95',
    link: 'h-auto! min-h-0! px-0! text-primary underline-offset-4 hover:underline',
};

const sizes: Record<ButtonSize, string> = {
    sm: 'h-8 px-3 text-body',
    md: 'h-9 px-4 text-body',
    lg: 'h-11 px-5 text-body-lg',
};

const iconSizes: Record<ButtonSize, string> = {
    sm: 'size-8',
    md: 'size-9',
    lg: 'size-11',
};

export function buttonClasses({
    variant = 'primary',
    size = 'md',
    iconOnly = false,
    className,
}: Pick<CommonProps, 'variant' | 'size' | 'iconOnly' | 'className'> = {}): string {
    return cn(base, variants[variant], iconOnly ? iconSizes[size] : sizes[size], className);
}

/**
 * Shared button. Renders a Base UI button by default, a plain anchor with `as="a"`,
 * or an Inertia `Link` with `as="link"`, all with the same styling.
 */
export default function Button(props: ButtonProps) {
    const { variant, size, iconOnly, loading = false, className, children } = props;
    const classes = buttonClasses({ variant, size, iconOnly, className });
    const content = (
        <>
            {loading && <SpinnerGapIcon size={16} className="animate-spin" aria-hidden="true" />}
            {children}
        </>
    );

    if (props.as === 'link') {
        const { as: _as, variant: _v, size: _s, iconOnly: _i, loading: _l, className: _c, children: _ch, ...rest } = props;
        return (
            <Link className={classes} {...rest}>
                {content}
            </Link>
        );
    }

    if (props.as === 'a') {
        const { as: _as, variant: _v, size: _s, iconOnly: _i, loading: _l, className: _c, children: _ch, ...rest } = props;
        return (
            <a className={classes} {...rest}>
                {content}
            </a>
        );
    }

    const { as: _as, variant: _v, size: _s, iconOnly: _i, loading: _l, className: _c, children: _ch, disabled, type = 'button', ...rest } = props;

    return (
        <BaseButton
            type={type}
            className={classes}
            disabled={disabled || loading}
            focusableWhenDisabled={loading}
            aria-busy={loading || undefined}
            {...rest}
        >
            {content}
        </BaseButton>
    );
}
