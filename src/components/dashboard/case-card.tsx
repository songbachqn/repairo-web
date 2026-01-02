import Link from 'next/link'
import { CalendarIcon, AlertCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

interface CaseCardProps {
    id: string
    category: string
    subcategory: string
    description: string
    status: string
    createdAt: string
    urgency?: string
}

export function CaseCard({
    id,
    category,
    subcategory,
    description,
    status,
    createdAt,
    urgency,
}: CaseCardProps) {
    const date = new Date(createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    })

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                    {category} / {subcategory}
                </CardTitle>
                <Badge variant={status === 'complete' ? 'default' : 'secondary'}>
                    {status}
                </Badge>
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold truncate">
                    {description || 'No description provided'}
                </div>
                <div className="mt-4 flex items-center space-x-4 text-sm text-muted-foreground">
                    <div className="flex items-center">
                        <CalendarIcon className="mr-1 h-3 w-3" />
                        {date}
                    </div>
                    {urgency && (
                        <div className="flex items-center text-red-500">
                            <AlertCircle className="mr-1 h-3 w-3" />
                            {urgency} Priority
                        </div>
                    )}
                </div>
                <div className="mt-4">
                    <Link href={`/cases/${id}`}>
                        <Button variant="outline" className="w-full">
                            View Details
                        </Button>
                    </Link>
                </div>
            </CardContent>
        </Card>
    )
}
