import { existsSync } from "node:fs";
import { join } from "node:path";
import { MembershipCta } from "../ui/membership-cta";
import { Partners } from "./partners";
import Image from "next/image";
import Link from "next/link";
import { Arrow } from "../ui/arrow";
import { HomeHero } from "./home-hero";
import { focusAreas } from "@/content/focus-areas";
import { HomeNews } from "./home-news";
import "./home.css";
const workCards = [
 {title:"Research & Knowledge", description:"Promoting research, knowledge exchange and technical capacity for evidence-informed industry development.", file:"research-innovation.jpeg", fallback:"uganda-hemp-landscape.webp"},
 {title:"Innovation & Enterprise", description:"Supporting innovation, value addition, enterprise development and market linkages across the value chain.", file:"cooperative-programmes.jpeg", fallback:"uganda-hemp-landscape.webp"},
 {title:"Advocacy & Collaboration", description:"Facilitating collective representation, stakeholder partnerships and constructive regulatory engagement.", file:"training-capacity-programmes.jpeg", fallback:"umcihcs-event-panel.jpeg"},
];
const mandate = [{name:"Research",href:"/focus-areas/research"},{name:"Innovation",href:"/focus-areas/innovation"},{name:"Advocacy",href:"/focus-areas/advocacy"},{name:"Capacity building",href:"/membership"},{name:"Enterprise",href:"/focus-areas/innovation"}];
export function HomePage() { return <div className="home-redesign">
 <HomeHero images={["cooperative-group.jpg","research-innovation.jpeg","regulatory-support.jpeg","training-capacity-building.jpeg","market-access.jpeg"].map((file,i)=>{const path=i===0?`images/${file}`:`images/membership/${file}`;return existsSync(join(process.cwd(),"public",path))?`/${path}`:"";})}/>
 <section className="home-mandate" aria-label="Our mandate"><div className="container"><p className="home-label">Our mandate</p><div className="home-mandate-window"><div className="home-mandate-track"><ul className="home-mandate-links">{mandate.map(item=><li key={item.name}><Link href={item.href}>{item.name}</Link></li>)}</ul><ul className="home-mandate-links" aria-hidden="true">{mandate.map(item=><li key={item.name}><span>{item.name}</span></li>)}</ul></div></div></div></section>
 <section className="home-purpose"><div className="container home-purpose-grid"><article><h2>Mission</h2><p>To unite stakeholders and empower members through research, innovation, advocacy, capacity building and market linkages for the responsible development of Uganda’s medical cannabis and industrial hemp sector.</p></article><article><h2>Vision</h2><p>A thriving, inclusive, sustainable and globally competitive medical cannabis and industrial hemp industry that creates shared prosperity for Uganda.</p></article></div></section>
 <section className="container home-editorial"><div className="home-editorial-image"><Image src="/images/umcihcs-event-conversation.jpeg" alt="Cooperative stakeholders in conversation" fill sizes="(max-width:760px) 100vw, 45vw"/><span>Cooperation in practice</span></div><div className="home-editorial-copy"><p className="home-label">About the cooperative</p><h2>One cooperative.<br/><em>A shared purpose.</em></h2><p>The Uganda Medical Cannabis and Industrial Hemp Cooperative Society (UMCIHCS) is a member-driven organisation bringing together farmers, researchers, professionals, enterprises and institutions across Uganda’s medical cannabis and industrial hemp value chain.</p><p>We provide a collective platform for collaboration, knowledge exchange, representation and shared opportunities.</p><Link className="home-inline-link" href="/about">Discover UMCIHCS <Arrow diagonal/></Link></div></section>
 <section className="home-work"><div className="container"><div className="home-section-head"><div><p className="home-label">Our work</p><h2>Our focus areas</h2></div></div><div className="home-work-grid">{focusAreas.map((area,i)=>{const card=workCards[i];const file=`images/focus-areas/${card.file}`;const src=existsSync(join(process.cwd(),"public",file))?`/${file}`:`/images/${card.fallback}`;return <Link key={area.slug} href={`/focus-areas/${area.slug}`} className="home-work-item"><div className="home-work-photo"><Image src={src} alt="" fill sizes="(max-width:760px) 100vw, 33vw"/></div><div className="home-work-copy"><h3>{card.title}</h3><p>{card.description}</p><span className="home-inline-link">Learn more <Arrow/></span></div></Link>})}</div><div className="home-work-all"><Link className="home-inline-link" href="/focus-areas">Explore all our work <Arrow diagonal/></Link></div></div></section>
 <section className="container home-editorial home-community"><div className="home-editorial-copy"><p className="home-label">Membership</p><h2>Different expertise. <em>One cooperative.</em></h2><p>UMCIHCS welcomes people and organisations who can help build knowledge, responsible practice, enterprise and trusted partnerships around the sector.</p><div className="home-audience">{["Farmers & agricultural professionals","Researchers & technical experts","Enterprises & value-chain innovators","Institutions & development partners"].map(x=><div key={x}>{x}</div>)}</div><Link className="home-primary" href="/membership">Explore membership <Arrow/></Link></div><div className="home-editorial-image"><Image src="/images/umcihcs-event-participants-01.jpeg" alt="Participants at a cooperative event" fill sizes="(max-width:760px) 100vw, 45vw"/><span>People at the centre</span></div></section>
 <Partners/>
 <MembershipCta/>
 <HomeNews/>
 </div>; }
