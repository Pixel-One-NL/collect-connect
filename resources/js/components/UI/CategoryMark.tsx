import { cn } from '@/lib/cn';

/**
 * Small brick in the colour of a part category group. The brick shape keeps it apart
 * from the round and square swatches of LEGO colours; always show it next to the group's name.
 */
export default function CategoryMark({ color, size = 'h-3.5 w-[1.09375rem]', className }: { color?: string | null; size?: string; className?: string }) {
    return (
        <svg viewBox="0 0 20 16" aria-hidden="true" className={cn(size, 'shrink-0 text-line-strong', className)} style={color ? { color } : undefined}>
            <path fill="currentColor" d="M3 1a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v3h4V1a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v3h1.5A1.5 1.5 0 0 1 20 5.5v9a1.5 1.5 0 0 1-1.5 1.5h-17A1.5 1.5 0 0 1 0 14.5v-9A1.5 1.5 0 0 1 1.5 4H3z" />
        </svg>
    );
}
