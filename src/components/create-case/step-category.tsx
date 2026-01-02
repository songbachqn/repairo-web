'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { categorySchema, type CategoryFormValues } from '@/lib/validations/case'
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Home, Car } from 'lucide-react'

const SUBCATEGORIES = {
    home: ['Plumbing', 'Heating', 'Roof', 'Electrical', 'Mold/Moisture', 'Other'],
    vehicle: ['Engine/Noise', 'Brakes', 'Tires', 'Battery', 'Warning Lights', 'Other'],
}

interface StepCategoryProps {
    defaultValues?: Partial<CategoryFormValues>
    onNext: (data: CategoryFormValues) => void
}

export function StepCategory({ defaultValues, onNext }: StepCategoryProps) {
    const form = useForm<CategoryFormValues>({
        resolver: zodResolver(categorySchema),
        defaultValues: defaultValues || {
            category: undefined,
            subcategory: undefined,
        },
    })

    const category = form.watch('category')

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onNext)} className="space-y-6">
                <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                        <FormItem className="space-y-3">
                            <FormLabel>What needs repair?</FormLabel>
                            <FormControl>
                                <RadioGroup
                                    onValueChange={field.onChange}
                                    defaultValue={field.value}
                                    className="grid grid-cols-2 gap-4"
                                >
                                    <div>
                                        <RadioGroupItem
                                            value="home"
                                            id="home"
                                            className="peer sr-only"
                                        />
                                        <FormLabel
                                            htmlFor="home"
                                            className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                                        >
                                            <Home className="mb-3 h-6 w-6" />
                                            Home
                                        </FormLabel>
                                    </div>
                                    <div>
                                        <RadioGroupItem
                                            value="vehicle"
                                            id="vehicle"
                                            className="peer sr-only"
                                        />
                                        <FormLabel
                                            htmlFor="vehicle"
                                            className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                                        >
                                            <Car className="mb-3 h-6 w-6" />
                                            Vehicle
                                        </FormLabel>
                                    </div>
                                </RadioGroup>
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                {category && (
                    <FormField
                        control={form.control}
                        name="subcategory"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Specific Issue Category</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select a specific problem type" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {SUBCATEGORIES[category].map((sub) => (
                                            <SelectItem key={sub} value={sub}>
                                                {sub}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                )}

                <div className="flex justify-end">
                    <Button type="submit" disabled={!category}>Next Step</Button>
                </div>
            </form>
        </Form>
    )
}
