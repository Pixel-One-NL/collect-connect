import { Slider as BaseSlider } from '@base-ui/react/slider';

import { cn } from '@/lib/cn';

export type RangeSliderProps = {
    value: [number, number];
    onValueChange: (value: [number, number]) => void;
    onValueCommitted?: (value: [number, number]) => void;
    min: number;
    max: number;
    step?: number;
    'aria-label'?: string;
    /** Accessible names for the two thumbs. */
    thumbLabels?: [string, string];
    /** Spoken value of a thumb when the slider's own number means nothing to people. */
    formatThumb?: (value: number) => string;
    className?: string;
};

const thumbClasses =
    'size-4 rounded-full border-2 border-primary bg-surface outline-none transition-shadow duration-(--duration-fast) ' +
    'has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-primary/20 data-dragging:ring-4 data-dragging:ring-primary/20';

/** Two-thumb range slider, e.g. price per piece. */
export default function RangeSlider({ value, onValueChange, onValueCommitted, min, max, step = 1, thumbLabels = ['Minimum', 'Maximum'], formatThumb, className, ...props }: RangeSliderProps) {
    return (
        <BaseSlider.Root
            value={value}
            onValueChange={(next) => onValueChange(next as [number, number])}
            onValueCommitted={(next) => onValueCommitted?.(next as [number, number])}
            min={min}
            max={max}
            step={step}
            className={cn('w-full', className)}
            {...props}
        >
            <BaseSlider.Control className="flex h-5 w-full touch-none items-center select-none">
                <BaseSlider.Track className="h-1 w-full rounded-full bg-line">
                    <BaseSlider.Indicator className="rounded-full bg-primary" />
                    <BaseSlider.Thumb index={0} getAriaValueText={formatThumb && ((_, current) => formatThumb(current))} aria-label={thumbLabels[0]} className={thumbClasses} />
                    <BaseSlider.Thumb index={1} getAriaValueText={formatThumb && ((_, current) => formatThumb(current))} aria-label={thumbLabels[1]} className={thumbClasses} />
                </BaseSlider.Track>
            </BaseSlider.Control>
        </BaseSlider.Root>
    );
}
