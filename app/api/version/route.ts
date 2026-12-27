export const dynamic = 'force-static';
/** Lets an open page notice that a newer version of the app is online. */
export const GET = () => Response.json({ build: process.env.NEXT_PUBLIC_BUILD });
