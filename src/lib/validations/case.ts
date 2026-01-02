import * as z from 'zod'

export const categorySchema = z.object({
    category: z.enum(['home', 'vehicle'], {
        message: 'Please select a category.',
    }),
    subcategory: z.string({
        message: 'Please select a subcategory.',
    }).min(1, 'Please select a subcategory.'),
})

export const detailsSchema = z.object({
    description: z.string().min(10, {
        message: 'Description must be at least 10 characters.',
    }),
    // Media validation will be handled separately or added here later
})

// Combined schema for final submission (if needed)
export const createCaseSchema = categorySchema.merge(detailsSchema)

export type CategoryFormValues = z.infer<typeof categorySchema>
export type DetailsFormValues = z.infer<typeof detailsSchema>
