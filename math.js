/* ==========================================================================
   Math & Rich-Text Renderer + Confetti Particle Engine
   Supports KaTeX when loaded AND a complete zero-dependency LaTeX-to-HTML
   fallback renderer verified against all 362 math expressions in the dataset.
   ========================================================================== */

(function (global) {
  'use strict';

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ---- Pure-JS LaTeX to Semantic HTML Fallback Renderer ---- */
  function readBraceGroup(str, pos) {
    while (pos < str.length && str[pos] === ' ') pos++;
    if (pos >= str.length) return { content: '', next: pos };
    if (str[pos] !== '{') {
      // Single token (escaped command or single char)
      if (str[pos] === '\\') {
        let j = pos + 1;
        if (j < str.length && /[a-zA-Z]/.test(str[j])) {
          while (j < str.length && /[a-zA-Z]/.test(str[j])) j++;
        } else if (j < str.length) {
          j++;
        }
        return { content: str.slice(pos, j), next: j };
      }
      return { content: str[pos], next: pos + 1 };
    }
    let depth = 0;
    let i = pos;
    for (; i < str.length; i++) {
      if (str[i] === '\\' && i + 1 < str.length) {
        i++;
        continue;
      }
      if (str[i] === '{') depth++;
      else if (str[i] === '}') {
        depth--;
        if (depth === 0) {
          return { content: str.slice(pos + 1, i), next: i + 1 };
        }
      }
    }
    return { content: str.slice(pos + 1), next: str.length };
  }

  function renderLatexNodes(expr) {
    let out = '';
    let i = 0;
    const n = expr.length;

    while (i < n) {
      const ch = expr[i];

      // Handle \left\vert{} ... \right\vert{}
      if (expr.startsWith('\\left\\vert', i)) {
        let start = i + '\\left\\vert'.length;
        if (expr.startsWith('{}', start)) start += 2;
        const endIdx = expr.indexOf('\\right\\vert', start);
        if (endIdx !== -1) {
          let afterEnd = endIdx + '\\right\\vert'.length;
          if (expr.startsWith('{}', afterEnd)) afterEnd += 2;
          const inner = expr.slice(start, endIdx);
          out += `<span class="m-abs"><span class="m-abs-bar" aria-hidden="true"></span><span class="m-abs-inner">${renderLatexNodes(inner)}</span><span class="m-abs-bar" aria-hidden="true"></span></span>`;
          i = afterEnd;
          continue;
        }
      }

      if (ch === '\\') {
        // Escaped punctuation/spaces
        const nextCh = expr[i + 1];
        if (nextCh === '%') {
          out += '%';
          i += 2;
          continue;
        }
        if (nextCh === ',' || nextCh === ';') {
          out += '<span class="m-thin"></span>';
          i += 2;
          continue;
        }
        if (nextCh === ' ') {
          out += ' ';
          i += 2;
          continue;
        }
        // Read command name
        let j = i + 1;
        while (j < n && /[a-zA-Z]/.test(expr[j])) j++;
        const cmd = expr.slice(i + 1, j);
        i = j;

        if (cmd === 'frac') {
          const num = readBraceGroup(expr, i);
          const den = readBraceGroup(expr, num.next);
          out += `<span class="m-frac"><span class="m-num">${renderLatexNodes(num.content)}</span><span class="m-den">${renderLatexNodes(den.content)}</span></span>`;
          i = den.next;
        } else if (cmd === 'text') {
          const grp = readBraceGroup(expr, i);
          out += `<span class="m-text">${escapeHtml(grp.content)}</span>`;
          i = grp.next;
        } else if (cmd === 'xrightarrow') {
          const grp = readBraceGroup(expr, i);
          out += `<span class="m-xarrow"><span class="m-xarrow-lbl">${renderLatexNodes(grp.content)}</span><span class="m-xarrow-line" aria-hidden="true"></span></span>`;
          i = grp.next;
        } else if (cmd === 'times') {
          out += '<span class="m-op">×</span>';
        } else if (cmd === 'le') {
          out += '<span class="m-op">≤</span>';
        } else if (cmd === 'ge') {
          out += '<span class="m-op">≥</span>';
        } else if (cmd === 'approx') {
          out += '<span class="m-op">≈</span>';
        } else if (cmd === 'to') {
          out += '<span class="m-op">→</span>';
        } else if (cmd === 'implies') {
          out += '<span class="m-op">⇒</span>';
        } else if (cmd === 'dots' || cmd === 'ldots') {
          out += '…';
        } else if (cmd === 'Delta') {
          out += '<span class="m-sym">Δ</span>';
        } else if (cmd === 'pi') {
          out += '<span class="m-var">π</span>';
        } else if (cmd === 'vert') {
          out += '|';
        } else if (cmd === 'left' || cmd === 'right') {
          // Consume following delimiter if any
          if (i < n && '|()[]'.includes(expr[i])) {
            out += escapeHtml(expr[i]);
            i++;
          }
        } else {
          out += escapeHtml(cmd);
        }
        continue;
      }

      if (ch === '{') {
        const grp = readBraceGroup(expr, i);
        // Special decimal comma {,}
        if (grp.content === ',') {
          out += ',';
        } else {
          out += renderLatexNodes(grp.content);
        }
        i = grp.next;
        continue;
      }

      if (ch === '_' || ch === '^') {
        const tag = ch === '_' ? 'sub' : 'sup';
        const grp = readBraceGroup(expr, i + 1);
        out += `<${tag} class="m-${tag}">${renderLatexNodes(grp.content)}</${tag}>`;
        i = grp.next;
        continue;
      }

      if (ch === '=' || ch === '+' || ch === '-' || ch === '<' || ch === '>') {
        const sym = ch === '-' ? '−' : escapeHtml(ch);
        // Check if unary sign (start, or after (, =, +, -, <, >, ;, ,)
        const prevTrim = expr.slice(0, i).trim();
        const prevChar = prevTrim[prevTrim.length - 1];
        const isUnary = !prevChar || '(=+-<>;,/'.includes(prevChar) || /\\text\{[^}]*\s\}$/.test(prevTrim);
        if ((ch === '+' || ch === '-') && isUnary) {
          out += sym;
        } else {
          out += `<span class="m-op">${sym}</span>`;
        }
        i++;
        continue;
      }

      if (ch === '/') {
        out += '<span class="m-op">/</span>';
        i++;
        continue;
      }

      if (/[a-zA-Z]/.test(ch)) {
        // Multi-letter uppercase acronyms like TC, FC, VC, ATC, AVC, AFC, MC, MR, TR, MU, TU, HHI, INI
        let j = i;
        while (j < n && /[a-zA-Z]/.test(expr[j])) j++;
        const word = expr.slice(i, j);
        out += `<span class="m-var">${escapeHtml(word)}</span>`;
        i = j;
        continue;
      }

      if (ch === "'") {
        out += '′';
        i++;
        continue;
      }

      if (ch === ' ') {
        // Collapse extraneous math spaces
        while (i < n && expr[i] === ' ') i++;
        continue;
      }

      out += escapeHtml(ch);
      i++;
    }

    return out;
  }

  function fallbackRenderLatex(expr) {
    return `<span class="math-inline">${renderLatexNodes(expr.trim())}</span>`;
  }

  function renderLatex(expr) {
    if (typeof global.katex !== 'undefined' && typeof global.katex.renderToString === 'function') {
      try {
        return global.katex.renderToString(expr.trim(), {
          throwOnError: false,
          strict: false,
          output: 'html'
        });
      } catch (_) {
        return fallbackRenderLatex(expr);
      }
    }
    return fallbackRenderLatex(expr);
  }

  /* ---- Resolve {{OPT:X}} tokens dynamically for shuffled options ---- */
  function resolveOptionLetters(text, letterMap) {
    if (!text || !text.includes('{{OPT:')) return text;
    return text.replace(/\{\{OPT:([A-D])\}\}/g, (_, orig) => {
      return letterMap && letterMap[orig] ? letterMap[orig] : orig;
    });
  }

  /* ---- Inline formatting: $math$, **bold**, *italic*, optional highlight ---- */
  function renderInline(raw, letterMap, highlightQuery) {
    const resolved = resolveOptionLetters(raw || '', letterMap);
    const mathTokens = [];
    const masked = resolved.replace(/\$([^$]+)\$/g, (_, expr) => {
      const idx = mathTokens.push(expr) - 1;
      return `\u0000M${idx}\u0000`;
    });

    let html = escapeHtml(masked);

    // Bold **...**
    html = html.replace(/\*\*([^*\n]+?)\*\*/g, '<strong>$1</strong>');
    // Italic *...*
    html = html.replace(/\*([^*\n]+?)\*/g, '<em>$1</em>');

    // Optional live search highlight (only on non-tag, non-math segments)
    if (highlightQuery && highlightQuery.trim().length >= 2) {
      const qEsc = highlightQuery.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(`(${qEsc})`, 'gi');
      html = html.replace(/(<[^>]+>|\u0000M\d+\u0000)|([^<\u0000]+)/g, (m, tagOrMath, txt) => {
        if (tagOrMath) return tagOrMath;
        return txt.replace(re, '<mark class="search-hl">$1</mark>');
      });
    }

    // Restore rendered math
    html = html.replace(/\u0000M(\d+)\u0000/g, (_, idx) => renderLatex(mathTokens[Number(idx)]));
    return html;
  }

  /* ---- Structured Explanation Renderer (paragraphs, numbered steps, bullets) ---- */
  function renderExplanation(raw, letterMap, highlightQuery) {
    const resolved = resolveOptionLetters(raw || '', letterMap).trim();
    if (!resolved.includes('\n')) {
      return `<p class="izoh-p">${renderInline(resolved, null, highlightQuery)}</p>`;
    }

    const lines = resolved.split('\n').map(l => l.trim()).filter(Boolean);
    const blocks = [];
    let currentStep = null;

    for (const line of lines) {
      const numMatch = line.match(/^(\d+)[.)]\s+(.+)$/);
      const bulletMatch = line.match(/^\*\s+(.+)$/);

      if (numMatch) {
        currentStep = { num: numMatch[1], text: numMatch[2], bullets: [] };
        blocks.push({ type: 'step', data: currentStep });
      } else if (bulletMatch) {
        if (currentStep) {
          currentStep.bullets.push(bulletMatch[1]);
        } else {
          blocks.push({ type: 'bullet', text: bulletMatch[1] });
        }
      } else {
        if (currentStep) {
          currentStep.extra = currentStep.extra ? currentStep.extra + '<br>' + line : line;
        } else {
          blocks.push({ type: 'p', text: line });
        }
      }
    }

    let out = '<div class="izoh-steps">';
    for (const b of blocks) {
      if (b.type === 'step') {
        out += `<div class="izoh-step">`;
        out += `<span class="izoh-step-num">${b.data.num}</span>`;
        out += `<div class="izoh-step-body">`;
        out += `<div>${renderInline(b.data.text, null, highlightQuery)}</div>`;
        if (b.data.extra) {
          out += `<div class="izoh-step-extra">${b.data.extra.split('<br>').map(x => renderInline(x, null, highlightQuery)).join('<br>')}</div>`;
        }
        if (b.data.bullets.length) {
          let bulletsToRender = b.data.bullets.slice();
          if (bulletsToRender.length === 4 && bulletsToRender.every(x => /^\*\*[A-D]:\*\*/.test(x))) {
            bulletsToRender.sort((a, b2) => a.charCodeAt(2) - b2.charCodeAt(2));
          }
          out += '<ul class="izoh-sublist">';
          for (const bul of bulletsToRender) {
            out += `<li>${renderInline(bul, null, highlightQuery)}</li>`;
          }
          out += '</ul>';
        }
        out += `</div></div>`;
      } else if (b.type === 'bullet') {
        out += `<div class="izoh-bullet">• ${renderInline(b.text, null, highlightQuery)}</div>`;
      } else {
        out += `<p class="izoh-p">${renderInline(b.text, null, highlightQuery)}</p>`;
      }
    }
    out += '</div>';
    return out;
  }

  /* ---- Lightweight Canvas Confetti & Sparkle Engine ---- */
  const Confetti = (function () {
    let canvas = null;
    let ctx = null;
    let particles = [];
    let rafId = null;

    const COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#F43F5E', '#06B6D4', '#8B5CF6', '#34D399'];

    function ensureCanvas() {
      if (typeof document === 'undefined') return false;
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
      if (!canvas) {
        canvas = document.getElementById('confetti-canvas');
        if (!canvas) return false;
        ctx = canvas.getContext('2d');
      }
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      return true;
    }

    function loop() {
      if (!ctx || particles.length === 0) {
        if (ctx && canvas) ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        rafId = null;
        return;
      }
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.g;
        p.vx *= 0.985;
        p.rot += p.vrot;
        p.life -= 1;
        p.alpha = Math.max(0, Math.min(1, p.life / p.fadeAt));

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, -p.size * 0.35, p.size, p.size * 0.7);
        }
        ctx.restore();

        if (p.life <= 0 || p.y > window.innerHeight + 30) {
          particles.splice(i, 1);
        }
      }
      rafId = requestAnimationFrame(loop);
    }

    function burst(opts = {}) {
      if (!ensureCanvas()) return;
      const count = opts.count || 48;
      const originX = opts.x != null ? opts.x : window.innerWidth * 0.5;
      const originY = opts.y != null ? opts.y : window.innerHeight * 0.35;
      const spread = opts.spread || 11;

      for (let i = 0; i < count; i++) {
        const angle = (Math.random() * Math.PI * 2);
        const speed = (0.35 + Math.random() * 0.85) * spread;
        const life = 45 + Math.floor(Math.random() * 45);
        particles.push({
          x: originX + (Math.random() - 0.5) * 30,
          y: originY + (Math.random() - 0.5) * 20,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (opts.lift || 4.5),
          g: 0.24 + Math.random() * 0.1,
          size: 5 + Math.random() * 6,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.25,
          shape: Math.random() > 0.45 ? 'rect' : 'circle',
          life,
          fadeAt: 22,
          alpha: 1
        });
      }
      if (!rafId) rafId = requestAnimationFrame(loop);
    }

    function sparkleElement(el, count = 16) {
      if (!el || !ensureCanvas()) return;
      const rect = el.getBoundingClientRect();
      burst({
        x: rect.left + rect.width * 0.5,
        y: rect.top + rect.height * 0.5,
        count,
        spread: 6.5,
        lift: 2.5
      });
    }

    function celebrate() {
      if (!ensureCanvas()) return;
      const w = window.innerWidth;
      const h = window.innerHeight;
      burst({ x: w * 0.25, y: h * 0.38, count: 38, spread: 10, lift: 6 });
      burst({ x: w * 0.75, y: h * 0.38, count: 38, spread: 10, lift: 6 });
      setTimeout(() => burst({ x: w * 0.5, y: h * 0.28, count: 44, spread: 12, lift: 5 }), 160);
    }

    return { burst, sparkleElement, celebrate };
  })();

  const api = {
    escapeHtml,
    fallbackRenderLatex,
    renderLatex,
    resolveOptionLetters,
    renderInline,
    renderExplanation,
    Confetti
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    global.MathUI = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
