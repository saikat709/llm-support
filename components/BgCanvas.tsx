"use client";
import { useEffect, useRef } from "react";

export default function BgCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let W = window.innerWidth;
    let H = window.innerHeight;
    let nodes: any[] = [];
    const mouse = { x: -9999, y: -9999 };
    const TEAL = "0,229,192";

    function resize() {
      if (!canvas) return;
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
    }

    function initNodes() {
      nodes = [];
      const count = Math.floor((W * H) / 14000);
      for (let i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * W,
          y: Math.random() * H,
          vx: (Math.random() - 0.5) * 0.35,
          vy: (Math.random() - 0.5) * 0.35,
          r: Math.random() * 1.8 + 0.8,
        });
      }
    }

    function draw() {
      if (!ctx) return;
      ctx.clearRect(0, 0, W, H);
      // subtle radial glow at top-left
      const grad = ctx.createRadialGradient(W * 0.12, H * 0.22, 0, W * 0.12, H * 0.22, W * 0.45);
      grad.addColorStop(0, "rgba(0,229,192,0.06)");
      grad.addColorStop(1, "transparent");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // connections
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 140) {
            const alpha = (1 - dist / 140) * 0.18;
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.strokeStyle = `rgba(${TEAL},${alpha})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
        // mouse connections
        const mx = nodes[i].x - mouse.x;
        const my = nodes[i].y - mouse.y;
        const md = Math.sqrt(mx * mx + my * my);
        if (md < 180) {
          const alpha = (1 - md / 180) * 0.35;
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(${TEAL},${alpha})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      // dots
      nodes.forEach((n) => {
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${TEAL},0.55)`;
        ctx.fill();

        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > W) n.vx *= -1;
        if (n.y < 0 || n.y > H) n.vy *= -1;
      });

      requestAnimationFrame(draw);
    }

    function onResize() {
      resize();
      initNodes();
    }

    window.addEventListener("resize", onResize);
    document.addEventListener("mousemove", (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    });
    resize();
    initNodes();
    draw();
    return () => {
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      id="bg-canvas"
      className="fixed inset-0 z-0 pointer-events-none w-full h-full"
    />
  );
}
