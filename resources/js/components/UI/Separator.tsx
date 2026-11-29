import { Separator as BaseSeparator } from '@base-ui/react/separator';

import { cn } from '@/lib/cn';

export default function Separator({ orientation = 'horizontal', className }: { orientation?: 'horizontal' | 'vertical'; className?: string }) {
    return <BaseSeparator orientation={orientation} className={cn('bg-line', orientation === 'horizontal' ? 'h-px w-full' : 'h-full w-px', className)} />;
}
