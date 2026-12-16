import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

export default function App() {
  const containerRef = useRef(null);

  useGSAP(
    () => {
      gsap.to(".stagger.social ", {
        y: 250,
        rotation: 360,
        borderRadius: "100%",
        stagger: 0.15,
        repeat: -1,
        yoyo: true,
      });
    },
    { scope: containerRef }
  );

  return (
    <div ref={containerRef}>
      <div className="stagger">
        <div className="social-links">
          <a
            href="https://www.linkedin.com/in/shwet-salvi-51269b32a/"
            target="_blank"
            rel="noopener noreferrer"
            title="LinkedIn"
          >
            <i className="fab fa-linkedin"></i>
          </a>
          <a
            href="https://github.com/shwetsalvi07-ops"
            target="_blank"
            rel="noopener noreferrer"
            title="GitHub"
          >
            <i className="fab fa-github"></i>
          </a>
          <a href="mailto:shwetsalvi07@gmail.com" title="Gmail">
            <i className="fas fa-envelope"></i>
          </a>
        </div>
      </div>
    </div>
  );
}