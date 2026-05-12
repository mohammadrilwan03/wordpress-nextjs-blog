# WordPress Next.js Frontend

This project is a Next.js frontend that reads blog posts from a WordPress REST API.

## Local run

1. Create a `.env.local` file from `.env.example`.
2. Set `NEXT_PUBLIC_WORDPRESS_API_URL` to your WordPress REST API URL.
3. Run `npm install`.
4. Run `npm run dev`.

## Vercel deploy

This repository can be deployed to Vercel because it is a Next.js app.

Important:
- Vercel will host only this frontend.
- Your WordPress backend is not hosted by Vercel in this setup.
- If you use an `ngrok-free.dev` URL, your site can break when the tunnel stops or the URL changes.

### Vercel environment variable

Add this variable in the Vercel project settings:

- `NEXT_PUBLIC_WORDPRESS_API_URL`

Example value:

`https://your-wordpress-domain.com/Project/wp-json/wp/v2`

## Recommended production setup

For production, host WordPress on a real server:
- Hostinger / cPanel hosting
- VPS
- Managed WordPress hosting

Then point `NEXT_PUBLIC_WORDPRESS_API_URL` to that WordPress site instead of ngrok.
