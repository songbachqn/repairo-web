'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { detailsSchema, type DetailsFormValues } from '@/lib/validations/case'
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'

interface StepDetailsProps {
    defaultValues?: Partial<DetailsFormValues>
    onBack: () => void
    onNext: (data: DetailsFormValues) => void
    loading?: boolean
}

export function StepDetails({ defaultValues, onBack, onNext, loading }: StepDetailsProps) {
    const form = useForm<DetailsFormValues>({
        resolver: zodResolver(detailsSchema),
        defaultValues: defaultValues || {
            description: '',
        },
    })

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onNext)} className="space-y-6">
                <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Description of the problem</FormLabel>
                            <FormControl>
                                <Textarea
                                    placeholder="Describe what is happening, when it started, and any symptoms..."
                                    className="min-h-[150px]"
                                    {...field}
                                />
                            </FormControl>
                            <FormDescription>
                                Be as descriptive as possible to help the AI diagnose the issue.
                            </FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                {/* Placeholder for Media Upload Component - to be implemented in next slice */}
                <div className="rounded-md border border-dashed p-6 text-center text-muted-foreground">
                    <p>Media Upload (Photo/Video) will go here</p>
                </div>

                <div className="flex justify-between">
                    <Button type="button" variant="outline" onClick={onBack} disabled={loading}>
                        Back
                    </Button>
                    <Button type="submit" disabled={loading}>
                        {loading ? 'Creating Case...' : 'Next Step'}
                    </Button>
                </div>
            </form>
        </Form>
    )
}
