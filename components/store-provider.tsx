'use client';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { CartItem } from '@/lib/types';
type Store = { cart: CartItem[]; wishlist: string[]; addToCart:(id:string,size?:string)=>void; removeFromCart:(id:string,size:string)=>void; updateQuantity:(id:string,size:string,qty:number)=>void; toggleWishlist:(id:string)=>void; cartCount:number; wishlistCount:number };
const StoreContext=createContext<Store|null>(null);
export function StoreProvider({children}:{children:React.ReactNode}){
 const [cart,setCart]=useState<CartItem[]>([]); const [wishlist,setWishlist]=useState<string[]>([]); const [ready,setReady]=useState(false);
 useEffect(()=>{try{setCart(JSON.parse(localStorage.getItem('ff-cart')||'[]'));setWishlist(JSON.parse(localStorage.getItem('ff-wishlist')||'[]'));}catch{}setReady(true)},[]);
 useEffect(()=>{if(ready){localStorage.setItem('ff-cart',JSON.stringify(cart));localStorage.setItem('ff-wishlist',JSON.stringify(wishlist));}},[cart,wishlist,ready]);
 const value=useMemo<Store>(()=>({cart,wishlist,addToCart:(id,size='One size')=>setCart(old=>{const found=old.find(x=>x.productId===id&&x.size===size);return found?old.map(x=>x===found?{...x,quantity:x.quantity+1}:x):[...old,{productId:id,size,quantity:1}]}),removeFromCart:(id,size)=>setCart(old=>old.filter(x=>!(x.productId===id&&x.size===size))),updateQuantity:(id,size,qty)=>setCart(old=>old.map(x=>x.productId===id&&x.size===size?{...x,quantity:Math.max(1,qty)}:x)),toggleWishlist:id=>setWishlist(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]),cartCount:cart.reduce((n,x)=>n+x.quantity,0),wishlistCount:wishlist.length}),[cart,wishlist]);
 return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}
export function useStore(){const value=useContext(StoreContext);if(!value)throw new Error('useStore must be used inside StoreProvider');return value;}
