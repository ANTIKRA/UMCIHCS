"use client";
import { useState } from "react";
import Image from "next/image";
const videoId = "4XIAWrl4CEI";
export function HomeNews() {
 const [playing, setPlaying] = useState(false);
 const [thumbnailFailed, setThumbnailFailed] = useState(false);
 return <section className="home-news" aria-labelledby="home-news-heading"><div className="container"><div className="home-news-heading"><h2 id="home-news-heading">News &amp; Updates</h2></div><div className="home-news-list"><article className="home-news-row"><div className="home-news-media">{playing ? <iframe src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1`} title="Inaugural General Meeting" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/> : <button type="button" className="home-news-play" onClick={() => setPlaying(true)} aria-label="Play Inaugural General Meeting video"><Image src={thumbnailFailed ? "/images/umcihcs-event-panel.jpeg" : `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`} alt="" fill unoptimized sizes="(max-width:760px) 38vw, 180px" onError={() => setThumbnailFailed(true)}/><span className="home-news-play-icon" aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l12-7z"/></svg></span></button>}</div><div className="home-news-copy"><h3>Inaugural General Meeting</h3><p>Members come together to shape the cooperative’s direction and priorities.</p><a href={`https://www.youtube.com/watch?v=${videoId}`} target="_blank" rel="noopener noreferrer" className="home-news-external">Watch on YouTube</a></div></article></div></div></section>;
}
