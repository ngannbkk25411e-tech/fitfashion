'use client';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { CartItem, CustomizationConfig } from '@/lib/types';
import type { Product } from '@/lib/products';
import { supabase } from '@/lib/supabase';

type Store = {
  cart: CartItem[];
  selectedCartKeys: string[] | null;
  setSelectedCartKeys: (keys: string[] | null) => void;
  removeCartItems: (items: Array<{ productId: string; size: string }>) => void;
  wishlist: string[];
  tryOnItems: Product[];
  collectedVouchers: string[];
  addToCart:(id:string,size?:string)=>void;
  addCustomToCart:(customization:CustomizationConfig,size:string,pricing:{basePrice:number;customizationFee:number;customizationLabel:string;unitPrice:number})=>void;
  removeFromCart:(id:string,size:string)=>void;
  updateQuantity:(id:string,size:string,qty:number)=>void;
  clearCart:()=>void;
  toggleWishlist:(id:string)=>void;
  addToTryOn:(product:Product)=>void;
  removeFromTryOn:(id:string)=>void;
  clearTryOn:()=>void;
  collectVoucher:(id:string)=>Promise<void>;
  cartCount:number;
  wishlistCount:number;
};
const StoreContext=createContext<Store|null>(null);
export function StoreProvider({children}:{children:React.ReactNode}){
 const [cart,setCart]=useState<CartItem[]>([]);
 const [selectedCartKeys,setSelectedCartKeys]=useState<string[]|null>(null);
 const [wishlist,setWishlist]=useState<string[]>([]);
 const [tryOnItems,setTryOnItems]=useState<Product[]>([]);
 const [collectedVouchers,setCollectedVouchers]=useState<string[]>([]);
 const [authUserId,setAuthUserId]=useState<string|null>(null);
 const [ready,setReady]=useState(false);

 useEffect(()=>{
   try {
     const storedCart = JSON.parse(localStorage.getItem('ff-cart') || '[]');
     const storedSelection = JSON.parse(localStorage.getItem('ff-selected-cart') || 'null');
     const storedWishlist = JSON.parse(localStorage.getItem('ff-wishlist') || '[]');
     const storedTryOnItems = JSON.parse(localStorage.getItem('ff-try-on') || '[]');
     if (Array.isArray(storedCart)) setCart(storedCart);
     if (Array.isArray(storedSelection) && storedSelection.every((key) => typeof key === 'string')) setSelectedCartKeys(storedSelection);
     if (Array.isArray(storedWishlist)) setWishlist(storedWishlist);
     if (Array.isArray(storedTryOnItems)) {
       const latestItem = storedTryOnItems.slice(-1).find((item): item is Product =>
         Boolean(item && typeof item.id === 'string' && typeof item.slug === 'string' && typeof item.name === 'string' && typeof item.image === 'string')
       );
       setTryOnItems(latestItem ? [latestItem] : []);
     }
   } catch {
     // Keep an empty local store if previously saved data is malformed.
   }
   setReady(true);
 },[]);

 useEffect(() => {
   if (!supabase) {
     setAuthUserId(null);
     return;
   }
   let active = true;
   const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
     if (active) setAuthUserId(session?.user?.id ?? null);
   });
   void supabase.auth.getSession().then(({ data }) => {
     if (active) setAuthUserId(data.session?.user?.id ?? null);
   });
   return () => {
     active = false;
     subscription.unsubscribe();
   };
 }, []);

 useEffect(() => {
   let active = true;
   setCollectedVouchers([]);
   if (!supabase || !authUserId) return () => { active = false; };
   void supabase.from('user_vouchers').select('voucher_id').eq('user_id', authUserId).then(({ data }) => {
     if (active) setCollectedVouchers((data ?? []).map((row) => row.voucher_id));
   });
   return () => { active = false; };
 }, [authUserId]);

 useEffect(()=>{
   if(ready){
     localStorage.setItem('ff-cart',JSON.stringify(cart));
     if (selectedCartKeys === null) localStorage.removeItem('ff-selected-cart');
     else localStorage.setItem('ff-selected-cart', JSON.stringify(selectedCartKeys));
     localStorage.setItem('ff-wishlist',JSON.stringify(wishlist));
     localStorage.setItem('ff-try-on',JSON.stringify(tryOnItems.slice(0,1)));
   }
 },[cart,selectedCartKeys,wishlist,tryOnItems,collectedVouchers,ready]);

 const value=useMemo<Store>(()=>({
   cart,
   selectedCartKeys,
   setSelectedCartKeys,
   removeCartItems:(items)=>setCart(old=>old.filter(item=>!items.some(selected=>selected.productId===item.productId&&selected.size===item.size))),
   wishlist,
   tryOnItems: tryOnItems.slice(0,1),
   collectedVouchers,
   addToCart:(id,size='One size')=>setCart(old=>{
     const found=old.find(x=>x.productId===id&&x.size===size);
     return found?old.map(x=>x===found?{...x,quantity:x.quantity+1}:x):[...old,{productId:id,size,quantity:1}];
   }),
   addCustomToCart:(customization,size,pricing)=>setCart(old=>[
     ...old,
     {
       productId:'custom-'+customization.modelType+'-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),
       size,
       quantity:1,
       unitPrice:pricing.unitPrice,
       basePrice:pricing.basePrice,
       customizationFee:pricing.customizationFee,
       customizationLabel:pricing.customizationLabel,
       displayName:customization.modelType === 'shirt' ? 'Customised Shirt' : 'Customised Pants',
       customization
     }
   ]),
   removeFromCart:(id,size)=>setCart(old=>old.filter(x=>!(x.productId===id&&x.size===size))),
   updateQuantity:(id,size,qty)=>setCart(old=>old.map(x=>x.productId===id&&x.size===size?{...x,quantity:Math.max(1,qty)}:x)),
   clearCart:()=>{setCart([]);setSelectedCartKeys(null);},
   toggleWishlist:id=>setWishlist(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]),
   // The fitting room is intentionally a single-item session. Selecting a new product replaces the old one.
   addToTryOn:product=>setTryOnItems([product]),
   removeFromTryOn:id=>setTryOnItems(old=>old.filter(x=>x.id!==id)),
   clearTryOn:()=>setTryOnItems([]),
   collectVoucher:async id=>{
     if (!supabase) throw new Error('Account services are unavailable.');
     const { data: { session }, error: sessionError } = await supabase.auth.getSession();
     if (sessionError) throw sessionError;
     const userId = session?.user?.id;
     if (!userId) throw new Error('Sign in to save vouchers to your account.');
     const { error } = await supabase.from('user_vouchers').insert({ user_id: userId, voucher_id: id });
     if (error && error.code !== '23505') throw error;
     setAuthUserId(userId);
     setCollectedVouchers(old=>old.includes(id)?old:[...old,id]);
   },
   cartCount:cart.reduce((n,x)=>n+x.quantity,0),
   wishlistCount:wishlist.length
 }),[cart,selectedCartKeys,wishlist,tryOnItems,collectedVouchers,authUserId]);

 return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}
export function useStore(){const value=useContext(StoreContext);if(!value)throw new Error('useStore must be used inside StoreProvider');return value;}
