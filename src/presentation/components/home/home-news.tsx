"use client";
import { useState } from "react";
import Image from "next/image";
import { Arrow } from "../ui/arrow";
const videoId = "4XIAWrl4CEI";
export function HomeNews() {
  const [playing, setPlaying] = useState(false);
  const [thumbnailFailed, setThumbnailFailed] = useState(false);
  return <section className="home-news" aria-labelledby="home-news-heading"><div className="container">
    <div className="home-news-heading"><h2 id="home-news-heading">News &amp; Updates</h2><p>Latest developments, announcements and activities from the cooperative and across the sector.</p></div>
    <article className="home-news-item">
      <div className="home-news-media">
        {playing ? <iframe src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1`} title="UMCIHCS First General Meeting" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/> : <button type="button" className="home-news-play" onClick={()=>setPlaying(true)} aria-label="Play UMCIHCS First General Meeting">
          <Image src={thumbnailFailed?"/images/umcihcs-event-panel.jpeg":`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`} alt="" fill unoptimized sizes="(max-width:760px) 100vw, 40vw" onError={()=>setThumbnailFailed(true)}/>
          <span className="home-news-play-icon" aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l12-7z"/></svg></span>
        </button>}
      </div>
      <div className="home-news-copy"><p className="home-label">Cooperative News</p><h3>UMCIHCS First General Meeting</h3><p>Stakeholders convene to discuss the cooperative’s priorities and strategic direction.</p>{!playing&&<button type="button" className="home-inline-link home-news-link" onClick={()=>setPlaying(true)}>Watch video <Arrow/></button>}<a className="home-news-external" href={`https://www.youtube.com/watch?v=${videoId}`} target="_blank" rel="noopener noreferrer">Watch on YouTube <Arrow diagonal/></a></div>
    </article>
  </div></section>;
}
