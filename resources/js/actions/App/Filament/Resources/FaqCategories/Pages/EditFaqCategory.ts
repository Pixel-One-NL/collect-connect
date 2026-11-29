import { queryParams, type RouteQueryOptions, type RouteDefinition, applyUrlDefaults } from './../../../../../../wayfinder'
/**
* @see \App\Filament\Resources\FaqCategories\Pages\EditFaqCategory::__invoke
* @see app/Filament/Resources/FaqCategories/Pages/EditFaqCategory.php:7
* @route '/dashboard/faq-categories/{record}/edit'
*/
const EditFaqCategory = (args: { record: string | number } | [record: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: EditFaqCategory.url(args, options),
    method: 'get',
})

EditFaqCategory.definition = {
    methods: ["get","head"],
    url: '/dashboard/faq-categories/{record}/edit',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Filament\Resources\FaqCategories\Pages\EditFaqCategory::__invoke
* @see app/Filament/Resources/FaqCategories/Pages/EditFaqCategory.php:7
* @route '/dashboard/faq-categories/{record}/edit'
*/
EditFaqCategory.url = (args: { record: string | number } | [record: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { record: args }
    }

    if (Array.isArray(args)) {
        args = {
            record: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        record: args.record,
    }

    return EditFaqCategory.definition.url
            .replace('{record}', parsedArgs.record.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Filament\Resources\FaqCategories\Pages\EditFaqCategory::__invoke
* @see app/Filament/Resources/FaqCategories/Pages/EditFaqCategory.php:7
* @route '/dashboard/faq-categories/{record}/edit'
*/
EditFaqCategory.get = (args: { record: string | number } | [record: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: EditFaqCategory.url(args, options),
    method: 'get',
})

/**
* @see \App\Filament\Resources\FaqCategories\Pages\EditFaqCategory::__invoke
* @see app/Filament/Resources/FaqCategories/Pages/EditFaqCategory.php:7
* @route '/dashboard/faq-categories/{record}/edit'
*/
EditFaqCategory.head = (args: { record: string | number } | [record: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: EditFaqCategory.url(args, options),
    method: 'head',
})

export default EditFaqCategory