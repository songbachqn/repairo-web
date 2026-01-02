import { Badge } from '@/components/ui/badge'
import { AlertTriangle, AlertCircle, Info } from 'lucide-react'
import { cn } from '@/lib/utils'

interface SeverityBadgeProps {
    urgency: 'low' | 'medium' | 'high'
}

export function SeverityBadge({ urgency }: SeverityBadgeProps) {
    if (urgency === 'high') {
        return (
            <Badge variant="destructive" className="px-3 py-1 text-base uppercase tracking-wider flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" />
                High Urgency
            </Badge>
        )
    }

    if (urgency === 'medium') {
        return (
            <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200 px-3 py-1 text-base uppercase tracking-wider flex items-center gap-2">
                <AlertCircle className="h-4 w-4" />
                Medium Urgency
            </Badge>
        )
    }

    return (
        <Badge variant="outline" className="bg-green-100 text-green-800 hover:bg-green-200 px-3 py-1 text-base uppercase tracking-wider flex items-center gap-2 border-green-200">
            <Info className="h-4 w-4" />
            Low Urgency
        </Badge>
    )
}
