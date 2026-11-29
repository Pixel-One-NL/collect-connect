import { queryParams, type RouteQueryOptions, type RouteDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\SitemapController::child
* @see app/Http/Controllers/SitemapController.php:38
* @route '/sitemaps/{type}/{page}.xml'
*/
export const child = (args: { type: string | number, page: string | number } | [type: string | number, page: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: child.url(args, options),
    method: 'get',
})

child.definition = {
    methods: ["get","head"],
    url: '/sitemaps/{type}/{page}.xml',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\SitemapController::child
* @see app/Http/Controllers/SitemapController.php:38
* @route '/sitemaps/{type}/{page}.xml'
*/
child.url = (args: { type: string | number, page: string | number } | [type: string | number, page: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            type: args[0],
            page: args[1],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        type: args.type,
        page: args.page,
    }

    return child.definition.url
            .replace('{type}', parsedArgs.type.toString())
            .replace('{page}', parsedArgs.page.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SitemapController::child
* @see app/Http/Controllers/SitemapController.php:38
* @route '/sitemaps/{type}/{page}.xml'
*/
child.get = (args: { type: string | number, page: string | number } | [type: string | number, page: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: child.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\SitemapController::child
* @see app/Http/Controllers/SitemapController.php:38
* @route '/sitemaps/{type}/{page}.xml'
*/
child.head = (args: { type: string | number, page: string | number } | [type: string | number, page: string | number ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: child.url(args, options),
    method: 'head',
})

const sitemap = {
    child: Object.assign(child, child),
}

export default sitemap