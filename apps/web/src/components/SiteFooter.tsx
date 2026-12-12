import type { CSSProperties } from "react";
import { REPOSITORY_URL } from "../config";
import { useReveal } from "../hooks/useReveal";
import { FitText } from "./FitText";
import "./SiteFooter.css";

/** The credits roll, then the cabinet's kick plate with the name across it. */
export function SiteFooter() {
  const ref = useReveal<HTMLElement>();
  return (
    <footer className="credits" ref={ref}>
      <div className="credits__roll">
        <h2 className="credits__title" data-reveal>
          Credits
        </h2>

        <div className="credits__groups">
          <div className="credits__group" data-reveal>
            <h3>Made by</h3>
            <ul>
              <li>
                <a className="link" href="https://grld.dev" target="_blank" rel="noreferrer">
                  Gérald Leban
                </a>
              </li>
              <li>
                <a className="link" href="https://clembs.com" target="_blank" rel="noreferrer">
                  Clément Voisin
                </a>
              </li>
            </ul>
          </div>
          <div className="credits__group" data-reveal style={{ "--i": 1 } as CSSProperties}>
            <h3>Data</h3>
            <p>
              Public tournament results from{" "}
              <a className="link" href="https://www.start.gg" target="_blank" rel="noreferrer">
                start.gg
              </a>
              . Player recaps cover Super Smash Bros. Melee, Brawl and Ultimate, both Rivals of Aether, Tekken 8, Street Fighter 6 and 2XKO; organiser
              recaps count every game you ran.
            </p>
          </div>
          <div className="credits__group" data-reveal style={{ "--i": 2 } as CSSProperties}>
            <h3>Character art</h3>
            <ul>
              <li>
                Super Smash Bros. © Nintendo, via{" "}
                <a className="link" href="https://www.start.gg" target="_blank" rel="noreferrer">
                  start.gg
                </a>
              </li>
              <li>
                Rivals of Aether © Aether Studios, via{" "}
                <a className="link" href="https://rivalsofaether.com" target="_blank" rel="noreferrer">
                  rivalsofaether.com
                </a>
              </li>
              <li>
                Rivals of Aether II © Offbrand Games, via{" "}
                <a className="link" href="https://dragdown.wiki/wiki/RoA2" target="_blank" rel="noreferrer">
                  Dragdown
                </a>
              </li>
              <li>
                Tekken 8 © Bandai Namco Entertainment, via{" "}
                <a className="link" href="https://tekkenwarehouse.com/tekken8/" target="_blank" rel="noreferrer">
                  Tekken Warehouse
                </a>
              </li>
              <li>
                Street Fighter 6 © Capcom, via{" "}
                <a className="link" href="https://www.streetfighter.com/6/character" target="_blank" rel="noreferrer">
                  streetfighter.com
                </a>
              </li>
              <li>
                2XKO © Riot Games, via the{" "}
                <a className="link" href="https://wiki.play2xko.com" target="_blank" rel="noreferrer">
                  2XKO Wiki
                </a>
              </li>
            </ul>
          </div>
          <div className="credits__group" data-reveal style={{ "--i": 3 } as CSSProperties}>
            <h3>Video</h3>
            <p>
              Made with{" "}
              <a className="link" href="https://www.remotion.dev" target="_blank" rel="noreferrer">
                Remotion
              </a>
              .
            </p>
          </div>
          <div className="credits__group" data-reveal style={{ "--i": 4 } as CSSProperties}>
            <h3>Project</h3>
            <ul>
              <li>
                <a className="link" href={REPOSITORY_URL} target="_blank" rel="noreferrer">
                  Source on GitHub
                </a>
              </li>
              <li>
                <a className="link" href={`${REPOSITORY_URL}/issues`} target="_blank" rel="noreferrer">
                  Report a wrong number
                </a>
              </li>
              <li>
                <a className="link" href={`${REPOSITORY_URL}/blob/main/CHANGELOG.md`} target="_blank" rel="noreferrer">
                  Changelog
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="credits__legal">
        </div>
      </div>

      <div className="credits__plate">
        <FitText className="credits__name">StartRecap</FitText>
      </div>
    </footer>
  );
}
