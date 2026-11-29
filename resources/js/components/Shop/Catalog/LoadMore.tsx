import Button from '@/components/UI/Button';
import Progress from '@/components/UI/Progress';
import { formatNumber } from '@/lib/format';

/** "24 van 13.613 onderdelen" progress plus the "Laad meer" button. */
export default function LoadMore({ shown, total, noun, loading, onLoad }: { shown: number; total: number; noun: string; loading: boolean; onLoad?: () => void }) {
    return (
        <div className="mx-auto mt-8 flex w-full max-w-xs flex-col items-center gap-3">
            <Progress value={shown} max={Math.max(total, 1)} label={`${formatNumber(shown)} van ${formatNumber(total)} ${noun}`} className="w-full text-center" />
            {onLoad && shown < total && (
                <Button variant="secondary" size="lg" loading={loading} onClick={onLoad} className="w-full">
                    Laad meer {noun}
                </Button>
            )}
        </div>
    );
}
