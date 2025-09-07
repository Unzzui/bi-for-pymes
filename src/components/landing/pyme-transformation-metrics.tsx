'use client';

import React, { useEffect, useState } from 'react';
import { AnimatedCircularProgressBar } from '@/components/magicui/animated-circular-progress-bar';
import { BlurFade } from '@/components/magicui/blur-fade';
import { NumberTicker } from '@/components/magicui/number-ticker';

const metricsData = [
  {
    label: 'Ventas',
    before: 35,
    after: 92,
    color: 'hsl(var(--primary))'
  },
  {
    label: 'Inventario',
    before: 28,
    after: 89,
    color: 'hsl(var(--primary))'
  },
  {
    label: 'Clientes',
    before: 42,
    after: 94,
    color: 'hsl(var(--primary))'
  },
  {
    label: 'Finanzas',
    before: 31,
    after: 96,
    color: 'hsl(var(--primary))'
  },
  {
    label: 'Reportes',
    before: 25,
    after: 91,
    color: 'hsl(var(--primary))'
  }
];

interface PymeTransformationMetricsProps {
  className?: string;
}

export function PymeTransformationMetrics({ className }: PymeTransformationMetricsProps) {
  const [animationStep, setAnimationStep] = useState<'before' | 'after'>('before');
  const [currentValues, setCurrentValues] = useState(metricsData.map(m => m.before));

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimationStep('after');
      setCurrentValues(metricsData.map(m => m.after));
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className={`w-full relative ${className || ''}`}>
      {/* Header with transformation indicator */}
      <BlurFade delay={0.25} inView>
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 bg-white/10 dark:bg-slate-800/50 backdrop-blur-sm rounded-full px-6 py-3 border border-white/20">
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              Transformación PYME
            </span>
            <div className="flex items-center gap-1">
              <span className="text-xs bg-primary/20 text-primary px-2 py-1 rounded-full font-medium">
                +{Math.round(metricsData.reduce((acc, m) => acc + (m.after - m.before), 0) / metricsData.length)}% promedio
              </span>
            </div>
          </div>
        </div>
      </BlurFade>

      {/* Animated Progress Circles Grid */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-6 mb-8">
        {metricsData.map((metric, index) => (
          <BlurFade key={metric.label} delay={0.25 * (index + 2)} inView>
            <div className="text-center">
              {/* Progress Circle */}
              <div className="relative mb-4">
                <AnimatedCircularProgressBar
                  value={currentValues[index]}
                  gaugePrimaryColor={metric.color}
                  gaugeSecondaryColor="rgba(0, 0, 0, 0.1)"
                  className="size-24 mx-auto text-lg"
                />
              </div>
              
              {/* Label and improvement indicator */}
              <div className="space-y-1">
                <h4 className="font-medium text-slate-900 dark:text-slate-100 text-sm">
                  {metric.label}
                </h4>
                <div className="flex items-center justify-center gap-2 text-xs">
                  <span className="text-slate-500 line-through">
                    {metric.before}%
                  </span>
                  <span className="text-emerald-600 font-semibold">
                    →{metric.after}%
                  </span>
                </div>
                <div className="text-xs text-primary font-medium">
                  +{metric.after - metric.before}% mejora
                </div>
              </div>
            </div>
          </BlurFade>
        ))}
      </div>

      {/* Impact Stats */}
      <BlurFade delay={0.25 * 8} inView>
        <div className="grid grid-cols-3 gap-6 bg-white/10 dark:bg-slate-800/30 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
          <div className="text-center">
            <div className="text-2xl font-bold text-foreground flex items-center justify-center mb-2">
              <NumberTicker value={10} className="text-2xl font-bold" />
              <span className="text-primary">K+</span>
            </div>
            <div className="text-sm text-muted-foreground">PYMEs transformadas</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-foreground flex items-center justify-center mb-2">
              <NumberTicker value={5} className="text-2xl font-bold" />
              <span className="text-primary">min</span>
            </div>
            <div className="text-sm text-muted-foreground">Setup promedio</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-foreground flex items-center justify-center mb-2">
              <span className="text-primary">$</span>
              <NumberTicker value={45} className="text-2xl font-bold" />
              <span className="text-primary">K</span>
            </div>
            <div className="text-sm text-muted-foreground">Ahorro anual</div>
          </div>
        </div>
      </BlurFade>

      {/* Transformation timeline */}
      <BlurFade delay={0.25 * 9} inView>
        <div className="mt-8 flex items-center justify-center gap-4">
          <div className="flex items-center gap-2 text-sm">
            <div className="w-4 h-4 rounded bg-slate-400"></div>
            <span className="text-slate-600 dark:text-slate-400">Excel caótico</span>
          </div>
          <div className="flex-1 h-px bg-gradient-to-r from-slate-400 via-primary to-emerald-500"></div>
          <div className="flex items-center gap-2 text-sm">
            <div className="w-4 h-4 rounded bg-primary"></div>
            <span className="text-slate-900 dark:text-slate-100 font-medium">Dashboard profesional</span>
          </div>
        </div>
      </BlurFade>
    </div>
  );
}