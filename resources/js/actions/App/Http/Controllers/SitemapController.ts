import { queryParams, type RouteQueryOptions, type RouteDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\SitemapController::robots
* @see app/Http/Controllers/SitemapController.php:77
* @route '/robots.txt'
*/
export const robots = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: robots.url(options),
    method: 'get',
})

robots.definition = {
    methods: ["get","head"],
    url: '/robots.txt',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\SitemapController::robots
* @see app/Http/Controllers/SitemapController.php:77
* @route '/robots.txt'
*/
robots.url = (options?: RouteQueryOptions) => {
    return robots.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SitemapController::robots
* @see app/Http/Controllers/SitemapController.php:77
* @route '/robots.txt'
*/
robots.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: robots.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\SitemapController::robots
* @see app/Http/Controllers/SitemapController.php:77
* @route '/robots.txt'
*/
robots.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: robots.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\SitemapController::__invoke
* @see app/Http/Controllers/SitemapController.php:25
* @route '/sitemap.xml'
*/
const SitemapController = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: SitemapController.url(options),
    method: 'get',
})

SitemapController.definition = {
    methods: ["get","head"],
    url: '/sitemap.xml',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\SitemapController::__invoke
* @see app/Http/Controllers/SitemapController.php:25
* @route '/sitemap.xml'
*/
SitemapController.url = (options?: RouteQueryOptions) => {
    return SitemapController.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SitemapController::__invoke
* @see app/Http/Controllers/SitemapController.php:25
* @route '/sitemap.xml'
*/
SitemapController.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: SitemapController.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\SitemapController::__invoke
* @see app/Http/Controllers/SitemapController.php:25
* @route '/sitemap.xml'
*/
SitemapController.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: SitemapController.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\SitemapController::show
* @see app/Http/Controllers/SitemapController.php:42
* @route '/sitemaps/{type}/{page}.xml'
*/
export const show = (args: { type: string | number, page: string | number } | [type: string | number, page: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/sitemaps/{type}/{page}.xml',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\SitemapController::show
* @see app/Http/Controllers/SitemapController.php:42
* @route '/sitemaps/{type}/{page}.xml'
*/
show.url = (args: { type: string | number, page: string | number } | [type: string | number, page: string | number ], options?: RouteQueryOptions) => {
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

    return show.definition.url
            .replace('{type}', parsedArgs.type.toString())
            .replace('{page}', parsedArgs.page.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SitemapController::show
* @see app/Http/Controllers/SitemapController.php:42
* @route '/sitemaps/{type}/{page}.xml'
*/
show.get = (args: { type: string | number, page: string | number } | [type: string | number, page: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\SitemapController::show
* @see app/Http/Controllers/SitemapController.php:42
* @route '/sitemaps/{type}/{page}.xml'
*/
show.head = (args: { type: string | number, page: string | number } | [type: string | number, page: string | number ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

SitemapController.robots = robots
SitemapController.show = show

export default SitemapController