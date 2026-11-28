import { cn } from '@/lib/utils';
import { type Paginated } from '@/types/plantops';
import { Link } from '@inertiajs/react';

export default function Pagination<T>({ paginator, noun }: { paginator: Paginated<T>; noun: string }) {
    if (paginator.total === 0) return null;

    return (
        <div className="flex flex-col items-center justify-between gap-3 text-sm sm:flex-row">
            <p className="text-muted-foreground">
                Showing {paginator.from}-{paginator.to} of {paginator.total} {noun}
            </p>
            {paginator.last_page > 1 && (
                <nav className="flex flex-wrap gap-1">
                    {paginator.links.map((link, i) =>
                        link.url ? (
                            <Link
                                key={i}
                                href={link.url}
                                preserveScroll
                                preserveState
                                className={cn(
                                    'rounded-md border px-3 py-1.5',
                                    link.active ? 'bg-primary text-primary-foreground border-primary' : 'hover:bg-accent',
                                )}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ) : (
                            <span
                                key={i}
                                className="text-muted-foreground rounded-md border px-3 py-1.5 opacity-50"
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ),
                    )}
                </nav>
            )}
        </div>
    );
}
