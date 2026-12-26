"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import Link from "next/link";

import {
  ArrowDown,
  ArrowRight,
  Heart,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  Users,
  Radio,
  Sparkles,
  Plus,
  LogIn,
} from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

export default function Home() {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;

    if (!root) return;

    let resizeTimer;
    let authCheckActive = true;

    /* =========================================================
       AUTH SESSION ROUTING
       Already-authenticated users should return to dashboard
       when they open the public landing route.
    ========================================================= */

    fetch("/api/auth/session", {
      cache: "no-store",
      headers: {
        Accept: "application/json",
      },
    })
      .then((response) => {
        if (!response.ok) return null;
        return response.json();
      })
      .then((session) => {
        if (authCheckActive && session?.user?.id) {
          window.location.replace("/dashboard");
        }
      })
      .catch(() => {
        // Public landing page should still work if session lookup fails.
      });

    /* =========================================================
       MOBILE VIEWPORT HEIGHT
       Chrome URL BAR SAFE
    ========================================================= */

    const setViewportHeight = () => {
      const viewportHeight =
        window.visualViewport?.height || window.innerHeight;

      root.style.setProperty(
        "--sync-vh",
        `${viewportHeight}px`
      );
    };

    setViewportHeight();

    /* =========================================================
       LENIS
    ========================================================= */

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      smoothTouch: false,
      touchMultiplier: 1,
    });

    const raf = (time) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    /* =========================================================
       GSAP CONTEXT
    ========================================================= */

    const ctx = gsap.context(() => {
      /* =======================================================
         MASTER TIMELINE

         One sticky viewport.
         Five cinematic scenes.
      ======================================================= */

      const tl = gsap.timeline({
        defaults: {
          ease: "power3.out",
        },

        scrollTrigger: {
          trigger: ".sync-experience",
          start: "top top",
          end: "bottom bottom",
          scrub: 0.85,
          invalidateOnRefresh: true,
        },
      });

      /* =======================================================
         INITIAL STATES
      ======================================================= */

      gsap.set(
        [
          ".scene-two",
          ".scene-three",
          ".scene-four",
          ".scene-five",
        ],
        {
          autoAlpha: 0,
        }
      );

      gsap.set(".scene-one", {
        autoAlpha: 1,
      });

      gsap.set(
        [
          ".distance-eyebrow",
          ".distance-title",
          ".person-a",
          ".person-b",
          ".distance-number",
          ".distance-bottom",
          ".connect-label",
          ".connect-title",
          ".connect-user-a",
          ".connect-user-b",
          ".connect-beam",
          ".connect-core",
          ".connect-status",
          ".player-label",
          ".music-card",
          ".listener-status",
          ".sync-label",
          ".sync-time",
          ".sync-ring",
          ".same-copy",
          ".synced-word",
          ".final-copy",
          ".start-button",
        ],
        {
          autoAlpha: 0,
        }
      );

      gsap.set(".hero-copy", {
        autoAlpha: 1,
      });

      gsap.set(".hero-orbit", {
        scale: 1,
        rotation: 0,
        autoAlpha: 1,
      });

      /* =======================================================
         SCENE 01
         HERO
      ======================================================= */

      tl.to(".hero-main", {
        scale: 0.72,
        y: -100,
        duration: 1,
        ease: "power3.inOut",
      })

        .to(
          ".hero-copy",
          {
            autoAlpha: 0,
            y: -35,
            duration: 0.5,
          },
          "<"
        )

        .to(
          ".hero-scroll",
          {
            autoAlpha: 0,
            y: -20,
            duration: 0.5,
          },
          "<"
        )

        .to(
          ".hero-orbit",
          {
            scale: 1.8,
            rotation: 180,
            autoAlpha: 0,
            duration: 1,
          },
          "<"
        );

      /* =======================================================
         SCENE 02
         DISTANCE
      ======================================================= */

      tl.to(".scene-two", {
        autoAlpha: 1,
        duration: 0.45,
      })

        .fromTo(
          ".distance-eyebrow",
          {
            y: 35,
            autoAlpha: 0,
          },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.45,
          }
        )

        .fromTo(
          ".distance-title",
          {
            y: 70,
            scale: 0.94,
            autoAlpha: 0,
          },
          {
            y: 0,
            scale: 1,
            autoAlpha: 1,
            duration: 0.75,
          },
          "-=0.2"
        )

        .fromTo(
          ".person-a",
          {
            x: -70,
            scale: 0.7,
            autoAlpha: 0,
          },
          {
            x: 0,
            scale: 1,
            autoAlpha: 1,
            duration: 0.65,
            ease: "back.out(1.5)",
          },
          "-=0.25"
        )

        .fromTo(
          ".person-b",
          {
            x: 70,
            scale: 0.7,
            autoAlpha: 0,
          },
          {
            x: 0,
            scale: 1,
            autoAlpha: 1,
            duration: 0.65,
            ease: "back.out(1.5)",
          },
          "<"
        )

        .fromTo(
          ".distance-line-progress",
          {
            scaleX: 0,
          },
          {
            scaleX: 1,
            duration: 0.9,
            ease: "power2.inOut",
          },
          "-=0.2"
        )

        .fromTo(
          ".distance-number",
          {
            y: 15,
            scale: 0.6,
            autoAlpha: 0,
          },
          {
            y: 0,
            scale: 1,
            autoAlpha: 1,
            duration: 0.55,
            ease: "back.out(1.7)",
          },
          "-=0.45"
        )

        .fromTo(
          ".distance-bottom",
          {
            y: 20,
            autoAlpha: 0,
          },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.45,
          },
          "-=0.2"
        )

        .to(
          ".scene-two",
          {
            autoAlpha: 0,
            duration: 0.45,
          },
          "+=0.25"
        );

      /* =======================================================
         SCENE 03
         CONNECT
      ======================================================= */

      tl.to(".scene-three", {
        autoAlpha: 1,
        duration: 0.4,
      })

        .fromTo(
          ".connect-label",
          {
            y: 25,
            autoAlpha: 0,
          },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.45,
          }
        )

        .fromTo(
          ".connect-title",
          {
            y: 60,
            scale: 0.94,
            autoAlpha: 0,
          },
          {
            y: 0,
            scale: 1,
            autoAlpha: 1,
            duration: 0.7,
          },
          "-=0.2"
        )

        .fromTo(
          ".connect-user-a",
          {
            x: -90,
            scale: 0.6,
            autoAlpha: 0,
          },
          {
            x: 0,
            scale: 1,
            autoAlpha: 1,
            duration: 0.65,
            ease: "back.out(1.6)",
          },
          "-=0.2"
        )

        .fromTo(
          ".connect-user-b",
          {
            x: 90,
            scale: 0.6,
            autoAlpha: 0,
          },
          {
            x: 0,
            scale: 1,
            autoAlpha: 1,
            duration: 0.65,
            ease: "back.out(1.6)",
          },
          "<"
        )

        .fromTo(
          ".connect-beam",
          {
            scaleX: 0,
          },
          {
            scaleX: 1,
            duration: 0.8,
            ease: "power3.inOut",
          },
          "-=0.25"
        )

        .fromTo(
          ".connect-core",
          {
            scale: 0,
            autoAlpha: 0,
          },
          {
            scale: 1,
            autoAlpha: 1,
            duration: 0.65,
            ease: "back.out(2)",
          },
          "-=0.3"
        )

        .to(".connect-core", {
          scale: 1.25,
          duration: 0.35,
        })

        .to(".connect-core", {
          scale: 1,
          duration: 0.35,
        })

        .fromTo(
          ".connect-status",
          {
            y: 18,
            autoAlpha: 0,
          },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.45,
          },
          "-=0.2"
        )

        .to(
          ".scene-three",
          {
            autoAlpha: 0,
            duration: 0.45,
          },
          "+=0.25"
        );

      /* =======================================================
         SCENE 04
         MUSIC
      ======================================================= */

      tl.to(".scene-four", {
        autoAlpha: 1,
        duration: 0.4,
      })

        .fromTo(
          ".player-label",
          {
            y: 25,
            autoAlpha: 0,
          },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.45,
          }
        )

        .fromTo(
          ".music-card",
          {
            y: 110,
            scale: 0.8,
            rotateX: 18,
            autoAlpha: 0,
          },
          {
            y: 0,
            scale: 1,
            rotateX: 0,
            autoAlpha: 1,
            duration: 0.9,
            ease: "power3.out",
          },
          "-=0.15"
        )

        .fromTo(
          ".cover-art",
          {
            scale: 0.65,
            rotate: -18,
          },
          {
            scale: 1,
            rotate: 0,
            duration: 0.75,
            ease: "back.out(1.5)",
          },
          "-=0.6"
        )

        .fromTo(
          ".music-meta > *",
          {
            y: 18,
            autoAlpha: 0,
          },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.4,
            stagger: 0.07,
          },
          "-=0.6"
        )

        .fromTo(
          ".listener-status",
          {
            y: 15,
            autoAlpha: 0,
          },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.4,
          },
          "-=0.15"
        )

        .to(".cover-art", {
          rotation: 360,
          duration: 1.3,
          ease: "none",
        })

        .to(
          ".scene-four",
          {
            autoAlpha: 0,
            duration: 0.45,
          },
          "+=0.2"
        );

      /* =======================================================
         SCENE 05
         THE MOMENT
      ======================================================= */

      tl.to(".scene-five", {
        autoAlpha: 1,
        duration: 0.4,
      })

        .fromTo(
          ".sync-label",
          {
            y: 25,
            autoAlpha: 0,
          },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.45,
          }
        )

        .fromTo(
          ".sync-time",
          {
            scale: 2.1,
            filter: "blur(16px)",
            autoAlpha: 0,
          },
          {
            scale: 1,
            filter: "blur(0px)",
            autoAlpha: 1,
            duration: 0.9,
            ease: "power3.out",
          },
          "-=0.1"
        )

        .fromTo(
          ".sync-ring.one",
          {
            scale: 0,
            autoAlpha: 0,
          },
          {
            scale: 1,
            autoAlpha: 1,
            duration: 0.8,
          },
          "-=0.65"
        )

        .fromTo(
          ".sync-ring.two",
          {
            scale: 0,
            autoAlpha: 0,
          },
          {
            scale: 1,
            autoAlpha: 1,
            duration: 0.8,
          },
          "-=0.7"
        )

        .fromTo(
          ".same-copy",
          {
            y: 20,
            autoAlpha: 0,
          },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.45,
          },
          "-=0.2"
        )

        .to(".sync-time", {
          scale: 0.74,
          duration: 0.45,
        })

        .fromTo(
          ".synced-word",
          {
            y: 35,
            scale: 1.8,
            autoAlpha: 0,
          },
          {
            y: 0,
            scale: 1,
            autoAlpha: 1,
            duration: 0.85,
            ease: "power4.out",
          }
        )

        .fromTo(
          ".final-copy",
          {
            y: 20,
            autoAlpha: 0,
          },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.45,
          },
          "-=0.3"
        )

        .fromTo(
          ".start-button",
          {
            y: 20,
            scale: 0.82,
            autoAlpha: 0,
          },
          {
            y: 0,
            scale: 1,
            autoAlpha: 1,
            duration: 0.55,
            ease: "back.out(1.7)",
          },
          "-=0.15"
        );

      /* =======================================================
         AMBIENT CAMERA
      ======================================================= */

      tl.to(
        ".ambient-one",
        {
          xPercent: 35,
          yPercent: -25,
          scale: 1.5,
          duration: 2,
        },
        0
      );

      tl.to(
        ".ambient-two",
        {
          xPercent: -35,
          yPercent: 25,
          scale: 1.35,
          duration: 2,
        },
        0
      );

      /* =======================================================
         SCROLL PROGRESS
      ======================================================= */

      gsap.to(".scroll-progress", {
        scaleX: 1,
        transformOrigin: "left center",
        ease: "none",

        scrollTrigger: {
          trigger: ".sync-experience",
          start: "top top",
          end: "bottom bottom",
          scrub: true,
          invalidateOnRefresh: true,
        },
      });

      /* =======================================================
         MOBILE VIEWPORT FIX
      ======================================================= */

      const refreshViewport = () => {
        clearTimeout(resizeTimer);

        setViewportHeight();

        resizeTimer = setTimeout(() => {
          setViewportHeight();

          ScrollTrigger.refresh();

          lenis.resize?.();
        }, 120);
      };

      const orientationHandler = () => {
        setTimeout(() => {
          setViewportHeight();
          ScrollTrigger.refresh();
          lenis.resize?.();
        }, 350);
      };

      window.addEventListener(
        "resize",
        refreshViewport,
        { passive: true }
      );

      window.addEventListener(
        "orientationchange",
        orientationHandler,
        { passive: true }
      );

      if (window.visualViewport) {
        window.visualViewport.addEventListener(
          "resize",
          refreshViewport,
          { passive: true }
        );
      }

      /* =======================================================
         INITIAL REFRESH
      ======================================================= */

      requestAnimationFrame(() => {
        setViewportHeight();

        requestAnimationFrame(() => {
          ScrollTrigger.refresh();
        });
      });

      /* =======================================================
         CLEANUP
      ======================================================= */

      return () => {
        clearTimeout(resizeTimer);

        window.removeEventListener(
          "resize",
          refreshViewport
        );

        window.removeEventListener(
          "orientationchange",
          orientationHandler
        );

        if (window.visualViewport) {
          window.visualViewport.removeEventListener(
            "resize",
            refreshViewport
          );
        }
      };
    }, root);

    /* =========================================================
       FINAL CLEANUP
    ========================================================= */

    return () => {
      authCheckActive = false;
      clearTimeout(resizeTimer);

      gsap.ticker.remove(raf);

      lenis.destroy();

      ctx.revert();
    };
  }, []);

  return (
    <main
      ref={rootRef}
      className="syncly-page"
    >
      {/* TOP PROGRESS */}
      <div className="scroll-progress" />

      {/* =====================================================
          MASTER SCROLL AREA
      ===================================================== */}

      <div className="sync-experience">

        {/* ===================================================
            STICKY VIEWPORT
        =================================================== */}

        <div className="sticky-stage">

          {/* =================================================
              BACKGROUND
          ================================================= */}

          <div className="ambient">

            <div className="ambient-one" />

            <div className="ambient-two" />

            <div className="ambient-grid" />

            <div className="noise" />

          </div>

          {/* =================================================
              HEADER
          ================================================= */}

          <header className="topbar">

            <div className="brand">

              <span className="brand-mark">
                <span />
                <span />
              </span>

              <span className="brand-name">
                syncly
              </span>

            </div>

            <div className="top-status">

              <span className="status-dot" />

              LIVE EXPERIENCE

            </div>

          </header>

          {/* =================================================
              SCENE 01
          ================================================= */}

          <section className="scene scene-one">

            <div className="hero-orbit">

              <div className="orbit orbit-a" />

              <div className="orbit orbit-b" />

              <div className="orbit-point point-a" />

              <div className="orbit-point point-b" />

            </div>

            <div className="hero-content">

              <div className="hero-copy">

                <span className="hero-label">
                  MUSIC WITHOUT DISTANCE
                </span>

                <h1 className="hero-main">

                  ONE SONG.
                  <br />

                  <span>
                    TWO PLACES.
                  </span>

                </h1>

                <p className="hero-description">

                  A shared listening room for
                  <br />
                  people who aren&apos;t in the same place.

                </p>

                {/* =========================================
                    HERO ACTIONS
                ========================================= */}

                <div className="hero-actions">

                  <Link
                    href="/room/create"
                    className="hero-button hero-button-primary"
                  >
                    <span className="button-icon">
                      <Plus size={16} />
                    </span>

                    <span>CREATE A ROOM</span>

                    <ArrowRight
                      size={16}
                      className="button-arrow"
                    />
                  </Link>

                  <Link
                    href="/room/join"
                    className="hero-button hero-button-secondary"
                  >
                    <span className="button-icon">
                      <LogIn size={16} />
                    </span>

                    <span>JOIN A ROOM</span>

                    <ArrowRight
                      size={16}
                      className="button-arrow"
                    />
                  </Link>

                </div>

              </div>

              <div className="hero-scroll">

                <span>
                  SCROLL TO EXPERIENCE
                </span>

                <ArrowDown size={15} />

              </div>

            </div>

          </section>

          {/* =================================================
              SCENE 02
          ================================================= */}

          <section className="scene scene-two">

            <div className="scene-container distance-container">

              <span className="scene-label distance-eyebrow">
                01 — THE DISTANCE
              </span>

              <h2 className="distance-title">

                Miles apart.
                <br />

                <span>
                  Still listening.
                </span>

              </h2>

              <div className="distance-world">

                <div className="person person-a">

                  <div className="person-avatar">
                    A
                  </div>

                  <div className="person-info">

                    <span>
                      LISTENER A
                    </span>

                    <strong>
                      Bihar
                    </strong>

                  </div>

                </div>

                <div className="distance-track">

                  <div className="distance-line">

                    <div className="distance-line-progress" />

                  </div>

                  <div className="distance-number">

                    <strong>
                      1,137
                    </strong>

                    <span>
                      KM APART
                    </span>

                  </div>

                </div>

                <div className="person person-b">

                  <div className="person-avatar">
                    B
                  </div>

                  <div className="person-info">

                    <span>
                      LISTENER B
                    </span>

                    <strong>
                      Delhi
                    </strong>

                  </div>

                </div>

              </div>

              <div className="distance-bottom">

                <span className="tiny-dot" />

                <p>

                  Different places.
                  <br />

                  <strong>
                    One listening session.
                  </strong>

                </p>

              </div>

            </div>

          </section>

          {/* =================================================
              SCENE 03
          ================================================= */}

          <section className="scene scene-three">

            <div className="scene-container connect-container">

              <span className="scene-label connect-label">
                02 — CONNECT
              </span>

              <h2 className="connect-title">

                What if distance
                <br />

                <span>
                  didn&apos;t matter?
                </span>

              </h2>

              <div className="connection-system">

                <div className="connect-user connect-user-a">

                  <div className="connect-avatar">
                    A
                  </div>

                </div>

                <div className="connect-beam">

                  <span className="beam-pulse" />

                </div>

                <div className="connect-core">

                  <Radio size={18} />

                  <span>
                    SYNC
                  </span>

                </div>

                <div className="connect-beam reverse">

                  <span className="beam-pulse" />

                </div>

                <div className="connect-user connect-user-b">

                  <div className="connect-avatar">
                    B
                  </div>

                </div>

              </div>

              <div className="connect-status">

                <span />

                CONNECTION ESTABLISHED

              </div>

            </div>

          </section>

          {/* =================================================
              SCENE 04
          ================================================= */}

          <section className="scene scene-four">

            <div className="scene-container player-container">

              <span className="scene-label player-label">
                03 — LISTEN TOGETHER
              </span>

              <div className="music-card">

                <div className="cover-art">

                  <div className="cover-circle">

                    <span>
                      SYNC
                    </span>

                    <strong>
                      ∞
                    </strong>

                  </div>

                  <div className="cover-shine" />

                </div>

                <div className="music-meta">

                  <div className="playing-row">

                    <span>
                      NOW PLAYING
                    </span>

                    <Heart size={15} />

                  </div>

                  <h2>
                    Midnight Memories
                  </h2>

                  <p>
                    Syncly Sessions — 01
                  </p>

                  <div className="player-progress">

                    <div className="player-progress-fill" />

                  </div>

                  <div className="player-time">

                    <span>
                      01:42
                    </span>

                    <span>
                      03:48
                    </span>

                  </div>

                  <div className="player-controls">

                    <SkipBack size={17} />

                    <button type="button">

                      <Play
                        size={18}
                        fill="currentColor"
                      />

                    </button>

                    <SkipForward size={17} />

                    <Volume2
                      size={16}
                      className="volume-icon"
                    />

                  </div>

                </div>

              </div>

              <div className="listener-status">

                <div className="mini-avatar avatar-a">
                  A
                </div>

                <div className="mini-avatar avatar-b">
                  B
                </div>

                <span>

                  <Users size={12} />

                  listening together

                </span>

              </div>

            </div>

          </section>

          {/* =================================================
              SCENE 05
          ================================================= */}

          <section className="scene scene-five">

            <div className="scene-container sync-container">

              <span className="scene-label sync-label">
                04 — THE MOMENT
              </span>

              <div className="sync-visual">

                <div className="sync-ring one" />

                <div className="sync-ring two" />

                <div className="sync-time">
                  03:21
                </div>

              </div>

              <p className="same-copy">

                SAME SECOND.
                <br />

                <span>
                  SAME SONG.
                </span>

              </p>

              <div className="final-divider">

                <span />

                <Sparkles size={14} />

                <span />

              </div>

              <h2 className="synced-word">
                SYNCED.
              </h2>

              <p className="final-copy">

                Wherever you are,
                <br />
                press play together.

              </p>

              <button
                type="button"
                className="start-button"
              >

                START A ROOM

                <ArrowRight size={17} />

              </button>

              <p className="final-note">

                PRIVATE ROOMS · REAL-TIME PLAYBACK · BUILT FOR TWO

              </p>

            </div>

          </section>

          {/* =================================================
              BOTTOM UI
          ================================================= */}

          <div className="scene-index">

            <span>
              01
            </span>

            <div />

            <span>
              05
            </span>

          </div>

          <div className="bottom-left">
            SCROLL / DISCOVER
          </div>

          <div className="bottom-brand">
            SYNC / TOGETHER
          </div>

        </div>

      </div>

    </main>
  );
} 