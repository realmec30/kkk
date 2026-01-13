"use client";

import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
}

export default function ParticleWave() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: 0, y: 0 });
  const particlesRef = useRef<Particle[]>([]);
  const animationRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set canvas size
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    // Track mouse
    const handleMouse = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener("mousemove", handleMouse);

    // Initialize particles
    const particleCount = 800;
    const particles: Particle[] = [];
    
    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2,
        life: Math.random() * 100,
        maxLife: 100 + Math.random() * 100,
        size: 1 + Math.random() * 2,
      });
    }
    particlesRef.current = particles;

    // Flow field parameters
    const noiseScale = 0.003;
    let time = 0;

    // Simple noise function
    const noise = (x: number, y: number, t: number): number => {
      return Math.sin(x * 1.5 + t) * Math.cos(y * 1.5 + t * 0.7) * 
             Math.sin((x + y) * 0.5 + t * 0.5);
    };

    // Animation loop
    const animate = () => {
      ctx.fillStyle = "rgba(127, 0, 0, 0.05)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      time += 0.01;
      const mouse = mouseRef.current;

      particles.forEach((p) => {
        // Flow field influence
        const angle = noise(p.x * noiseScale, p.y * noiseScale, time) * Math.PI * 2;
        
        // Mouse attraction/repulsion
        const dx = mouse.x - p.x;
        const dy = mouse.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const mouseInfluence = Math.max(0, 200 - dist) / 200;
        
        // Update velocity
        p.vx += Math.cos(angle) * 0.1;
        p.vy += Math.sin(angle) * 0.1;
        
        // Mouse effect - particles swirl around mouse
        if (dist > 50) {
          p.vx += (dx / dist) * mouseInfluence * 0.5;
          p.vy += (dy / dist) * mouseInfluence * 0.5;
        } else {
          // Repel when too close
          p.vx -= (dx / dist) * 0.3;
          p.vy -= (dy / dist) * 0.3;
        }
        
        // Apply friction
        p.vx *= 0.98;
        p.vy *= 0.98;
        
        // Limit velocity
        const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
        if (speed > 4) {
          p.vx = (p.vx / speed) * 4;
          p.vy = (p.vy / speed) * 4;
        }
        
        // Update position
        p.x += p.vx;
        p.y += p.vy;
        
        // Update life
        p.life += 1;
        
        // Reset particle if off screen or dead
        if (
          p.x < 0 || p.x > canvas.width ||
          p.y < 0 || p.y > canvas.height ||
          p.life > p.maxLife
        ) {
          p.x = Math.random() * canvas.width;
          p.y = Math.random() * canvas.height;
          p.vx = (Math.random() - 0.5) * 2;
          p.vy = (Math.random() - 0.5) * 2;
          p.life = 0;
          p.maxLife = 100 + Math.random() * 100;
        }
        
        // Draw particle as dash/stroke
        const lifeRatio = 1 - p.life / p.maxLife;
        const alpha = lifeRatio * 0.8;
        
        // Gold color with varying opacity
        ctx.strokeStyle = `rgba(255, 215, 0, ${alpha})`;
        ctx.lineWidth = p.size;
        ctx.lineCap = "round";
        
        // Draw as a short line in direction of velocity
        const len = 8 + speed * 2;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(
          p.x - (p.vx / speed) * len || p.x,
          p.y - (p.vy / speed) * len || p.y
        );
        ctx.stroke();
      });

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMouse);
      cancelAnimationFrame(animationRef.current);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-0 pointer-events-none"
      style={{ 
        background: "transparent",
        willChange: "transform"
      }}
    />
  );
}
