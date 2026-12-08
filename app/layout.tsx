import type { Metadata } from 'next';
import './globals.css';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { StoreProvider } from '@/components/store-provider';
export const metadata: Metadata = { title: 'Fitfashion | Find Your Fit, Meet Your Style', description: 'Discover a style that feels like you with Fitfashion.' };
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body><StoreProvider><SiteHeader/><main>{children}</main><SiteFooter/></StoreProvider></body></html>}
