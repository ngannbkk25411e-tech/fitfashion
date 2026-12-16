import { Sparkles } from 'lucide-react';
export function EmptyCatalog({title='No styles in this category'}:{title?:string}){return <div className="empty-catalog"><div className="empty-icon"><Sparkles size={25}/></div><h3>{title}</h3><p>Choose another category or browse all styles.</p></div>}
