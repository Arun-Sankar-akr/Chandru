import { useRef } from "react";
import { Orn } from "./Reveal.jsx";
import HeroBackground from "./HeroBackground.jsx";
import bride from "../assets/bride.jpg";
import groom from "../assets/groom.jpg";
import { wedding } from "../config.js";
import "./hero.css";

// Two arched photo windows (bride | groom) that drift gently with the mouse.
// `open` starts the entrance animation.
export default function Hero({ open }) {
  const ref = useRef(null);
  const d = (s) => ({ "--d": s });

  const move = (e) => {
    if (e.pointerType !== "mouse" || !ref.current) return;
    ref.current.style.setProperty("--px", ((e.clientX / innerWidth - 0.5) * 2).toFixed(3));
    ref.current.style.setProperty("--py", ((e.clientY / innerHeight - 0.5) * 2).toFixed(3));
  };
  const leave = () => {
    ref.current?.style.setProperty("--px", 0);
    ref.current?.style.setProperty("--py", 0);
  };

  return (
    <header ref={ref} className={"hx" + (open ? " go" : "")} onPointerMove={move} onPointerLeave={leave}>
      <HeroBackground />
      <div className="hx-in">
        <figure className="hx-arch l hx-z" style={d(".5s")}>
          <span className="hx-frame"><img src={bride} alt={wedding.bride} /></span>
        </figure>

        <div className="hx-mid">
          <div className="hx-top">
            <p className="ta hx-z" style={d(".3s")}>திருமண அழைப்பிதழ்</p>
            <p className="lbl hx-z" style={d(".45s")}>Together with their families</p>
          </div>
          <div className="hx-rest">
          <i className="hx-heart hx-z" style={d("1s")} aria-hidden="true">♥</i>
          <h1 className="hx-names">
            <span className="hx-z" style={d("1.1s")}>{wedding.brideShort}</span>
            <em className="hx-z" style={d("1.25s")}>&amp;</em>
            <span className="hx-z" style={d("1.4s")}>{wedding.groomShort}</span>
          </h1>
          <div className="hx-z" style={d("1.6s")}><Orn /></div>
          <p className="hx-date hx-z" style={d("1.75s")}>{wedding.dateText}</p>
          <p className="sub hx-z" style={d("1.9s")}>request the pleasure of your presence at their wedding</p>
          <a className="hx-cue hx-z" style={d("2.2s")} href="#couple" aria-label="Scroll to the invitation">
            <span>Scroll</span><i />
          </a>
          </div>
        </div>

        <figure className="hx-arch r hx-z" style={d(".7s")}>
          <span className="hx-frame"><img src={groom} alt={wedding.groom} /></span>
        </figure>
      </div>
    </header>
  );
}