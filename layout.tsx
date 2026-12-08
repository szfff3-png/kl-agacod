import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'KL AGACOD | Kuala Lumpur Cake Delivery', description: '蛋糕订购、吉隆坡配送、货到付款' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="zh-CN"><body>{children}</body></html>; }
