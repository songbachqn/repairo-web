import { Skeleton } from '@/components/ui/skeleton'

export function TriageSkeleton() {
    return (
        <div className="space-y-6">
            <div className="flex flex-col items-center space-y-4 py-6">
                <Skeleton className="h-8 w-32 rounded-full" />
                <Skeleton className="h-4 w-64" />
            </div>
            <Skeleton className="h-24 w-full rounded-lg" />
            <div className="grid gap-6 md:grid-cols-2">
                <Skeleton className="h-48 rounded-lg" />
                <Skeleton className="h-48 rounded-lg" />
            </div>
        </div>
    )
}
