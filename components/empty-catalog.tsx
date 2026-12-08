import { Sparkles } from 'lucide-react';
export function EmptyCatalog({title='A fresh fit is on its way'}:{title?:string}){return <div className="empty-catalog"><div className="empty-icon"><Sparkles size={25}/></div><h3>{title}</h3><p>Our collection is being prepared. Check back soon to discover your next favourite look.</p></div>}
