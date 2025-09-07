'use client';

import React, { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface SphereParticlesBackgroundProps {
  className?: string;
  particleCount?: number;
  sphereRadius?: number;
  particleColor?: string;
  animationSpeed?: number;
}

interface Particle {
  x: number;
  y: number;
  z: number;
  originalX: number;
  originalY: number;
  originalZ: number;
  size: number;
  opacity: number;
}

export function SphereParticlesBackground({
  className,
  particleCount = 300,
  sphereRadius = 200,
  particleColor = '#c1121f',
  animationSpeed = 0.01
}: SphereParticlesBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const particlesRef = useRef<Particle[]>([]);
  const timeRef = useRef(0);

  // Initialize particles in a sphere formation
  const initializeParticles = () => {
    const particles: Particle[] = [];
    
    for (let i = 0; i < particleCount; i++) {
      // Generate points on sphere surface using spherical coordinates
      const phi = Math.acos(-1 + (2 * i) / particleCount);
      const theta = Math.sqrt(particleCount * Math.PI) * phi;
      
      const x = Math.cos(theta) * Math.sin(phi) * sphereRadius;
      const y = Math.sin(theta) * Math.sin(phi) * sphereRadius;
      const z = Math.cos(phi) * sphereRadius;
      
      particles.push({
        x,
        y,
        z,
        originalX: x,
        originalY: y,
        originalZ: z,
        size: Math.random() * 3 + 1,
        opacity: Math.random() * 0.5 + 0.3
      });
    }
    
    particlesRef.current = particles;
  };

  // Convert 3D coordinates to 2D screen coordinates
  const project3DTo2D = (x: number, y: number, z: number) => {
    const distance = 400;
    const centerX = dimensions.width / 2;
    const centerY = dimensions.height / 2;
    
    const scale = distance / (distance + z);
    return {
      x: centerX + x * scale,
      y: centerY + y * scale,
      scale
    };
  };

  // Animation loop
  const animate = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = 'rgba(0, 0, 0, 0)';
    ctx.clearRect(0, 0, dimensions.width, dimensions.height);
    
    timeRef.current += animationSpeed;

    // Rotate and draw particles
    particlesRef.current.forEach((particle, index) => {
      // Rotate particle around Y axis
      const rotationY = timeRef.current;
      const rotationX = timeRef.current * 0.7;
      
      // Apply rotation matrices
      const cosY = Math.cos(rotationY);
      const sinY = Math.sin(rotationY);
      const cosX = Math.cos(rotationX);
      const sinX = Math.sin(rotationX);
      
      // Rotate around Y axis
      let x = particle.originalX * cosY - particle.originalZ * sinY;
      let z = particle.originalX * sinY + particle.originalZ * cosY;
      let y = particle.originalY;
      
      // Rotate around X axis
      const newY = y * cosX - z * sinX;
      z = y * sinX + z * cosX;
      y = newY;
      
      // Update particle position
      particle.x = x;
      particle.y = y;
      particle.z = z;
      
      // Project to 2D
      const projected = project3DTo2D(x, y, z);
      
      // Calculate opacity based on z-position
      const depthOpacity = (z + sphereRadius) / (2 * sphereRadius);
      const finalOpacity = particle.opacity * depthOpacity;
      
      // Draw particle
      ctx.fillStyle = `${particleColor}${Math.floor(finalOpacity * 255).toString(16).padStart(2, '0')}`;
      ctx.beginPath();
      ctx.arc(projected.x, projected.y, particle.size * projected.scale, 0, Math.PI * 2);
      ctx.fill();
      
      // Add subtle glow effect
      if (finalOpacity > 0.4) {
        ctx.shadowColor = particleColor;
        ctx.shadowBlur = particle.size * 2;
        ctx.fillStyle = `${particleColor}30`;
        ctx.beginPath();
        ctx.arc(projected.x, projected.y, particle.size * projected.scale * 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    });

    animationRef.current = requestAnimationFrame(animate);
  };

  // Handle resize
  useEffect(() => {
    const updateDimensions = () => {
      if (canvasRef.current) {
        const { width, height } = canvasRef.current.getBoundingClientRect();
        setDimensions({ width, height });
        canvasRef.current.width = width;
        canvasRef.current.height = height;
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  // Initialize and start animation
  useEffect(() => {
    if (dimensions.width && dimensions.height) {
      initializeParticles();
      animate();
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [dimensions, particleCount, sphereRadius, animationSpeed]);

  return (
    <canvas
      ref={canvasRef}
      className={cn(
        'absolute inset-0 w-full h-full pointer-events-none',
        className
      )}
      style={{ zIndex: 0 }}
    />
  );
}