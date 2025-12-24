import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
    return {
        rules: [
            {
                userAgent: '*',
                allow: '/',
                disallow: [
                    '/api/',
                    '/dashboard/',
                    '/profile/',
                    '/reset-password/',
                    '/_next/',
                    '/admin/',
                ],
            },
            {
                userAgent: 'Googlebot',
                allow: '/',
                disallow: [
                    '/api/',
                    '/dashboard/',
                    '/profile/',
                    '/reset-password/',
                    '/admin/',
                ],
            },
        ],
        sitemap: 'https://apnisec.com/sitemap.xml',
    }
}