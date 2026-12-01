import Image from "next/image";
import { existsSync } from "node:fs";
import { join } from "node:path";
const partners = [
 ["Ministry of Health","ministry-of-health"],
 ["Ministry of Internal Affairs","ministry-of-internal-affairs"],
 ["Uganda Police Force","uganda-police-force"],
 ["Ministry of Agriculture, Animal Industry and Fisheries","ministry-of-agriculture"],
 ["Ministry of Trade, Industry and Cooperatives","ministry-of-trade"],
 ["Industrial Hemp Uganda","industrial-hemp"],
];
export function Partners(){const entries=partners.map(([name,file])=>({name,src:["png","jpeg","jpg","webp","svg"].map(ext=>`/images/partners/${file}.${ext}`).find(path=>existsSync(join(process.cwd(),"public",path.slice(1))))}));return <section className="home-partners" aria-labelledby="home-partners-title"><div className="container"><h2 id="home-partners-title">Our partners</h2></div><div className="home-partners-window" tabIndex={0} aria-label="Partner organisations; focus to pause scrolling"><div className="home-partners-track">{[0,1].map(copy=><ul key={copy} aria-hidden={copy===1?true:undefined}>{entries.map(({name,src})=><li key={name}>{src&&<Image src={src} alt="" width={100} height={76} unoptimized/>}<span>{name}</span></li>)}</ul>)}</div></div></section>}
