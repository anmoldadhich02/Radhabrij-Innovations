document.addEventListener("DOMContentLoaded", () => {
  // 1) Stats Counter animation
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

  const statCards = document.querySelectorAll(".stat-card");
  let animated = false;

  const animateStats = () => {
    if (animated) return;
    animated = true;

    statCards.forEach((card, i) => {
      const target = parseFloat(card.dataset.target) || 0;
      const suffix = card.dataset.suffix || "";
      const decimals = parseInt(card.dataset.decimals, 10) || 0;
      const valueEl = card.querySelector(".stat-value");
      if (!valueEl) return;

      const duration = 1500 + i * 80;
      const startOffset = 480 + i * 90;

      setTimeout(() => {
        const startTime = performance.now();

        const tick = (now) => {
          const elapsed = now - startTime;
          const progress = Math.min(elapsed / duration, 1);
          const eased = easeOutCubic(progress);
          const current = eased * target;

          valueEl.textContent = current.toFixed(decimals) + suffix;

          if (progress < 1) {
            requestAnimationFrame(tick);
          } else {
            valueEl.textContent = target.toFixed(decimals) + suffix;
          }
        };

        requestAnimationFrame(tick);
      }, startOffset);
    });
  };

  const footer = document.querySelector(".stats-footer");
  if (footer && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateStats();
            observer.disconnect();
          }
        });
      },
      { threshold: 0.25 }
    );
    observer.observe(footer);
  } else {
    animateStats();
  }

  // 2) Smooth scrolling & Active link updates
  const videoNavLinks = document.querySelectorAll(".video-hero-viewport .nav-link, .mobile-nav-link");

  const updateActiveNav = (targetId) => {
    videoNavLinks.forEach((link) => {
      const href = link.getAttribute("href");
      if (href === "#" + targetId || (targetId === "main" && href === "#home")) {
        link.classList.add("active");
      } else {
        link.classList.remove("active");
      }
    });
  };

  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            updateActiveNav(entry.target.id);
          }
        });
      },
      { rootMargin: "-15% 0px -65% 0px", threshold: 0 }
    );

    ["home", "capabilities", "products", "explore", "contact"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) sectionObserver.observe(el);
    });
  }

  // 3) Mobile Menu Toggle & Overlay
  const burger = document.querySelector(".mobile-burger");
  const overlay = document.getElementById("mobile-menu-overlay");

  const openMobileMenu = () => {
    if (!overlay || !burger) return;
    burger.setAttribute("aria-expanded", "true");
    overlay.removeAttribute("hidden");
    document.body.classList.add("menu-open");
  };

  const closeMobileMenu = () => {
    if (!overlay || !burger) return;
    burger.setAttribute("aria-expanded", "false");
    overlay.setAttribute("hidden", "");
    document.body.classList.remove("menu-open");
  };

  if (burger && overlay) {
    burger.addEventListener("click", () => {
      const isExpanded = burger.getAttribute("aria-expanded") === "true";
      if (isExpanded) {
        closeMobileMenu();
      } else {
        openMobileMenu();
      }
    });

    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) {
        closeMobileMenu();
      }
    });

    document.querySelectorAll(".mobile-nav-link, .mobile-sign-in").forEach((l) => {
      l.addEventListener("click", () => {
        closeMobileMenu();
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && burger.getAttribute("aria-expanded") === "true") {
        closeMobileMenu();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 720 && burger.getAttribute("aria-expanded") === "true") {
        closeMobileMenu();
      }
    });
  }

  // 4) Master Web Animations Timeline for Capabilities Section
  const initCapabilitiesAnimation = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const capSection = document.getElementById("capabilities");
    if (!capSection) return;

    let hasRun = false;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasRun) {
            hasRun = true;
            runCapabilitiesTimeline(capSection);
            observer.disconnect();
          }
        });
      },
      { threshold: 0.15 }
    );

    observer.observe(capSection);

    function runCapabilitiesTimeline(section) {
      const strip = section.querySelector(".cap-strip");
      const rule = section.querySelector(".cap-strip-rule");
      const headline = section.querySelector(".cap-headline");
      const amberWord = section.querySelector(".cap-amber");
      const lede = section.querySelector(".cap-lede");
      const cards = section.querySelectorAll(".cap-card");
      const radar = section.querySelector(".radar-svg");
      const chart = section.querySelector(".chart-svg");
      const report = section.querySelector(".report-svg");

      // Strip items rise
      if (strip) {
        strip.animate(
          [
            { opacity: 0, transform: "translateY(16px)" },
            { opacity: 1, transform: "translateY(0)" }
          ],
          { duration: 650, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "forwards" }
        );
      }

      // Rule after 01 draws
      if (rule) {
        rule.animate(
          [
            { transform: "scaleX(0)", opacity: 0 },
            { transform: "scaleX(1)", opacity: 1 }
          ],
          { duration: 600, delay: 180, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "forwards" }
        );
      }

      // Headline rises inside fixed mask
      if (headline) {
        headline.animate(
          [
            { opacity: 0, transform: "translateY(100%)" },
            { opacity: 1, transform: "translateY(0)" }
          ],
          { duration: 800, delay: 120, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "forwards" }
        );
      }

      // "Clarity" fades up and glows
      if (amberWord) {
        amberWord.animate(
          [
            { opacity: 0, filter: "drop-shadow(0 0 0 rgba(233,147,30,0))" },
            { opacity: 1, filter: "drop-shadow(0 0 20px rgba(233,147,30,0.45))" }
          ],
          { duration: 900, delay: 240, easing: "ease-out", fill: "forwards" }
        );
      }

      // Lede settles
      if (lede) {
        lede.animate(
          [
            { opacity: 0, transform: "translateY(14px)" },
            { opacity: 1, transform: "translateY(0)" }
          ],
          { duration: 750, delay: 280, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "forwards" }
        );
      }

      // Cards rise in reading order
      cards.forEach((card, index) => {
        card.animate(
          [
            { opacity: 0, transform: "translateY(36px)" },
            { opacity: 1, transform: "translateY(0)" }
          ],
          { duration: 800, delay: 380 + index * 140, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "forwards" }
        );
      });

      // Radar pops in from 72%
      if (radar) {
        radar.animate(
          [
            { opacity: 0, transform: "scale(0.72)" },
            { opacity: 1, transform: "scale(1.04)" },
            { opacity: 1, transform: "scale(1)" }
          ],
          { duration: 900, delay: 520, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)", fill: "forwards" }
        );
      }

      // Chart wipes up
      if (chart) {
        chart.animate(
          [
            { clipPath: "inset(100% 0 0 0)", opacity: 0 },
            { clipPath: "inset(0% 0 0 0)", opacity: 1 }
          ],
          { duration: 850, delay: 660, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "forwards" }
        );
      }

      // Report sheets wipe in from the left
      if (report) {
        report.animate(
          [
            { clipPath: "inset(0 100% 0 0)", opacity: 0 },
            { clipPath: "inset(0 0% 0 0)", opacity: 1 }
          ],
          { duration: 850, delay: 800, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "forwards" }
        );
      }
    }
  };

  initCapabilitiesAnimation();


  // =========================================================================
  // HARDWARE-ACCELERATED WEBGL HERO VIDEO RECOLORING SHADER
  // Transforms lavender/purple/pink/white into near-black charcoal, warm amber,
  // bronze, and glowing gold while preserving wave geometry, motion & grain.
  // =========================================================================
  const initHeroShader = () => {
    const canvas = document.querySelector(".hero-webgl-canvas");
    const video = document.querySelector(".bg-video");
    const heroViewport = document.querySelector(".video-hero-viewport");
    if (!canvas || !video || !heroViewport) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      powerPreference: "high-performance",
      preserveDrawingBuffer: false
    });

    if (!gl) {
      console.warn("WebGL not available, falling back to CSS filter.");
      return;
    }

    const vsSource = [
      "attribute vec2 a_pos;",
      "varying vec2 v_uv;",
      "void main() {",
      "  v_uv = vec2(a_pos.x * 0.5 + 0.5, 0.5 - a_pos.y * 0.5);",
      "  gl_Position = vec4(a_pos, 0.0, 1.0);",
      "}"
    ].join("\n");

    const fsSource = [
      "precision mediump float;",
      "uniform sampler2D u_video;",
      "uniform vec2 u_resolution;",
      "uniform vec2 u_video_res;",
      "uniform float u_time;",
      "varying vec2 v_uv;",
      "",
      "vec3 rgb2hsl(vec3 c) {",
      "  float maxVal = max(c.r, max(c.g, c.b));",
      "  float minVal = min(c.r, min(c.g, c.b));",
      "  float delta = maxVal - minVal;",
      "  float h = 0.0;",
      "  float s = 0.0;",
      "  float l = (maxVal + minVal) * 0.5;",
      "  if (delta > 0.0001) {",
      "    s = l > 0.5 ? delta / (2.0 - maxVal - minVal) : delta / (maxVal + minVal);",
      "    if (maxVal == c.r) {",
      "      h = (c.g - c.b) / delta + (c.g < c.b ? 6.0 : 0.0);",
      "    } else if (maxVal == c.g) {",
      "      h = (c.b - c.r) / delta + 2.0;",
      "    } else {",
      "      h = (c.r - c.g) / delta + 4.0;",
      "    }",
      "    h /= 6.0;",
      "  }",
      "  return vec3(h, s, l);",
      "}",
      "",
      "float hash(vec2 p) {",
      "  p = fract(p * vec2(123.34, 456.21));",
      "  p += dot(p, p + 45.32);",
      "  return fract(p.x * p.y);",
      "}",
      "",
      "void main() {",
      "  vec2 st = v_uv;",
      "  float screenAspect = u_resolution.x / u_resolution.y;",
      "  float videoAspect = u_video_res.x / u_video_res.y;",
      "  vec2 uv = st;",
      "  if (screenAspect > videoAspect) {",
      "    float scale = screenAspect / videoAspect;",
      "    uv.y = (st.y - 0.5) / scale + 0.5;",
      "  } else {",
      "    float scale = videoAspect / screenAspect;",
      "    uv.x = (st.x - 0.5) / scale + 0.5;",
      "  }",
      "  uv = clamp(uv, 0.001, 0.999);",
      "",
      "  vec4 texColor = texture2D(u_video, uv);",
      "  vec3 col = texColor.rgb;",
      "  vec3 hsl = rgb2hsl(col);",
      "",
      "  vec3 c_deep_charcoal = vec3(0.027, 0.027, 0.027); // #070707",
      "  vec3 c_warm_black    = vec3(0.051, 0.051, 0.051); // #0D0D0D",
      "  vec3 c_bronze        = vec3(0.722, 0.420, 0.071); // #B86B12",
      "  vec3 c_amber         = vec3(0.961, 0.651, 0.137); // #F5A623",
      "  vec3 c_warm_gold     = vec3(1.000, 0.835, 0.502); // #FFD580",
      "  vec3 c_bright_gold   = vec3(1.000, 0.940, 0.760);",
      "",
      "  float lum = hsl.z;",
      "  float sat = hsl.y;",
      "  float isLavender = smoothstep(0.55, 0.65, hsl.x) * (1.0 - smoothstep(0.85, 0.92, hsl.x));",
      "  float isPink = smoothstep(0.85, 0.93, hsl.x) + (1.0 - smoothstep(0.0, 0.12, hsl.x));",
      "  isPink = clamp(isPink, 0.0, 1.0);",
      "",
      "  vec3 mappedColor = c_deep_charcoal;",
      "  if (lum < 0.18) {",
      "    mappedColor = mix(c_deep_charcoal, c_warm_black, lum / 0.18);",
      "  } else if (lum < 0.52) {",
      "    float t = (lum - 0.18) / 0.34;",
      "    vec3 darkLayer = mix(c_warm_black, c_bronze * 0.65, isPink);",
      "    mappedColor = mix(darkLayer, c_bronze, t);",
      "  } else if (lum < 0.82) {",
      "    float t = (lum - 0.52) / 0.30;",
      "    vec3 midLayer = mix(c_bronze, c_amber, isPink * 0.8 + 0.2);",
      "    mappedColor = mix(midLayer, c_warm_gold, t * 0.7);",
      "  } else {",
      "    float t = (lum - 0.82) / 0.18;",
      "    mappedColor = mix(c_warm_gold, c_bright_gold, t);",
      "  }",
      "",
      "  mappedColor = mix(mappedColor, mix(c_deep_charcoal, c_bronze * 0.3, lum), isLavender * 0.7);",
      "  float noise = hash(gl_FragCoord.xy + fract(u_time * 12.0));",
      "  mappedColor += (noise - 0.5) * 0.022;",
      "  float bottomFade = smoothstep(0.70, 0.98, st.y);",
      "  mappedColor = mix(mappedColor, c_deep_charcoal, bottomFade);",
      "  gl_FragColor = vec4(mappedColor, 1.0);",
      "}"
    ].join("\n");

    const compileShader = (type, source) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error("Shader compile error:", gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vs = compileShader(gl.VERTEX_SHADER, vsSource);
    const fs = compileShader(gl.FRAGMENT_SHADER, fsSource);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error("Program link error:", gl.getProgramInfoLog(program));
      return;
    }

    gl.useProgram(program);

    const quadBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
      -1, -1,
       1, -1,
      -1,  1,
      -1,  1,
       1, -1,
       1,  1,
    ]), gl.STATIC_DRAW);

    const aPos = gl.getAttribLocation(program, "a_pos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uVideo = gl.getUniformLocation(program, "u_video");
    const uResolution = gl.getUniformLocation(program, "u_resolution");
    const uVideoRes = gl.getUniformLocation(program, "u_video_res");
    const uTime = gl.getUniformLocation(program, "u_time");

    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([7, 7, 7, 255]));

    let startTime = performance.now();
    let animFrameId = null;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = canvas.clientWidth * dpr;
      const height = canvas.clientHeight * dpr;
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
    };

    window.addEventListener("resize", resize, { passive: true });
    resize();

    let textureLoaded = false;

    const render = (now) => {
      resize();

      if (video.readyState >= 2) {
        try {
          gl.bindTexture(gl.TEXTURE_2D, texture);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
          if (!textureLoaded) {
            textureLoaded = true;
            heroViewport.classList.add("has-webgl");
          }
        } catch (e) {
          console.warn("Cannot upload video to WebGL texture:", e);
          return;
        }
      }

      gl.useProgram(program);
      gl.uniform1i(uVideo, 0);
      gl.uniform2f(uResolution, canvas.width, canvas.height);
      gl.uniform2f(uVideoRes, video.videoWidth || 1920, video.videoHeight || 1080);
      gl.uniform1f(uTime, (now - startTime) * 0.001);

      gl.drawArrays(gl.TRIANGLES, 0, 6);

      animFrameId = requestAnimationFrame(render);
    };

    video.addEventListener("play", () => {
      if (!animFrameId) {
        animFrameId = requestAnimationFrame(render);
      }
    });

    if (!video.paused && video.readyState >= 2) {
      animFrameId = requestAnimationFrame(render);
    } else {
      video.play().catch(() => {});
      animFrameId = requestAnimationFrame(render);
    }
  };

  initHeroShader();

});
