'use client';
import Link from 'next/link';
import { useStore } from '@/components/store-provider';
export default function Wishlist(){const {wishlist,toggleWishlist}=useStore();return <div className="page-shell"><div className="page-intro"><span className="eyebrow">SAVED FOR LATER</span><h1>Your <i>wishlist.</i></h1></div>{wishlist.length===0?<div className="empty-state"><h2>A little space for your favourites.</h2><p>Save the pieces you love and find them here later.</p><Link href="/shop" className="button button-dark">Explore the shop</Link></div>:<div className="saved-list">{wishlist.map(id=><div key={id} className="saved-item"><span>{id}</span><button className="remove-link" onClick={()=>toggleWishlist(id)}>Remove</button></div>)}</div>}</div>}
