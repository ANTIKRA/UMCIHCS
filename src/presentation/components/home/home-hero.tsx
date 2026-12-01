"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Arrow } from "../ui/arrow";
const slides = [
 { title: "Uniting stakeholders.", accent: "Building responsibly.", description: "Bringing people, knowledge and enterprise together around the responsible development of medical cannabis and industrial hemp in Uganda.", image: "cooperative-group.jpg", alt: "Cooperative stakeholders gathered together", href: "/about", link: "Discover UMCIHCS" },
 { title: "Advancing knowledge.", accent: "Driving innovation.", description: "Supporting research and collaboration for informed industry development.", image: "uganda-hemp-landscape.webp", alt: "Agricultural landscape", href: "/focus-areas/research", link: "Explore our work" },
 { title: "Advocacy and regulatory empowerment", accent: "", description: "Supporting dialogue, representation and responsible regulatory engagement.", image: "umcihcs-event-panel.jpeg", alt: "Stakeholders attending a cooperative panel discussion", href: "/focus-areas/advocacy", link: "Explore our work" },
 { title: "Member Empowerment", accent: "", description: "Creating access to knowledge, skills and meaningful opportunities.", image: "umcihcs-event-conversation.jpeg", alt: "Cooperative participants exchanging ideas", href: "/membership#benefits", link: "Explore membership benefits" },
 { title: "Enterprise and market development", accent: "", description: "Exploring value addition, enterprise development and market opportunities across the sector.", image: "uganda-hemp-landscape.webp", alt: "Agricultural landscape in Uganda", href: "/focus-areas/innovation", link: "Explore our work" },
];
function HeroPhoto({src,fallback,alt,first}:{src:string;fallback:string;alt:string;first:boolean}) {
 const [failed,setFailed] = useState<string | null>(null);
 return <Image src={failed===src?fallback:src} alt={alt} fill sizes="(max-width: 760px) 100vw, 75vw" loading="eager" fetchPriority={first?"high":"auto"} unoptimized onError={()=>setFailed(src)}/>;
}
export function HomeHero({ images = [] }: { images?: string[] }) {
 const [index,setIndex] = useState(0);
 const [playing,setPlaying] = useState(true);
 const [hover,setHover] = useState(false);
 const [focused,setFocused] = useState(false);
 useEffect(() => { if (!playing || hover || focused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return; const timer = window.setInterval(() => setIndex(i => (i+1)%slides.length), 8500); return () => window.clearInterval(timer); }, [playing,hover,focused,index]);

 const step = (delta:number) => setIndex(i => (i+delta+slides.length)%slides.length);
 return <section className="home-carousel" aria-roledescription="carousel" aria-label="Cooperative priorities" onMouseEnter={()=>setHover(true)} onMouseLeave={()=>setHover(false)} onFocusCapture={()=>setFocused(true)} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget))setFocused(false)}}>
  {slides.map((slide,i) => <div className={`home-slide${i===index ? " is-active" : ""}`} key={slide.title} role="group" aria-roledescription="slide" aria-label={`${i+1} of ${slides.length}`} aria-hidden={i!==index} inert={i!==index}>
   <div className="home-slide-photo"><HeroPhoto src={images[i] || `/images/${slide.image}`} fallback={`/images/${slide.image}`} alt={i===0?slide.alt:""} first={i===0}/></div>
   <div className="home-slide-shade"/>
   <div className="container home-slide-inner"><div className="home-slide-copy"><span className="home-slide-kicker">UGANDA · UMCIHCS</span><h1>{slide.title}{slide.accent && <em>{slide.accent}</em>}</h1><p>{slide.description}</p><div className="home-slide-actions"><Link className="home-primary" href="/membership">Become a member <Arrow/></Link><Link className="home-secondary" href={slide.href}>{slide.link} <Arrow/></Link></div></div></div>
  </div>)}
  <div className="container home-carousel-controls"><div className="home-dots">{slides.map((s,i)=><button key={s.title} type="button" aria-label={`Show slide ${i+1}: ${s.title}`} aria-current={i===index ? "true" : undefined} onClick={()=>setIndex(i)} />)}</div><div className="home-arrows"><button type="button" aria-label={playing?"Pause slideshow":"Play slideshow"} onClick={()=>setPlaying(p=>!p)}>{playing?"Ⅱ":"▶"}</button><button type="button" aria-label="Previous slide" onClick={()=>step(-1)}>←</button><button type="button" aria-label="Next slide" onClick={()=>step(1)}>→</button></div></div>
 </section>;
}
