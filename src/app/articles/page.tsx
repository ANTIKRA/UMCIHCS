import {Articles,type Article} from "@/presentation/components/articles";
import {apiOrigin} from "@/config/backend";
export const metadata={title:"Articles & Insights"};
export default async function Page(){let initialItems:Article[]|null=null;try{const response=await fetch(`${apiOrigin}/api/public/articles`,{cache:"no-store",signal:AbortSignal.timeout(8000)});if(response.ok){const data=await response.json();if(Array.isArray(data.items))initialItems=data.items}}catch{}return <section className="container section"><h1 className="articles-page-title">Articles &amp; Insights</h1><p>Research, perspectives and developments shaping Uganda’s medical cannabis and industrial hemp sector.</p><Articles initialItems={initialItems}/></section>}
