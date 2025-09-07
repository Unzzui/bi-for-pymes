'use client';

import { useState, useEffect } from 'react';
import { CheckCircle, AlertTriangle, XCircle, Clock } from 'lucide-react';
import { DataQualityScore as DataQualityScoreType } from '@/types';
import { cn } from '@/lib/utils';

export interface DataQualityScoreProps {
  scores: DataQualityScoreType[];
  loading?: boolean;
  className?: string;
  showDetails?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function DataQualityScore({ 
  scores, 
  loading = false, 
  className,
  showDetails = true,
  size = 'md'
}: DataQualityScoreProps) {
  const [animatedScores, setAnimatedScores] = useState<Record<string, number>>({});
  const [mounted, setMounted] = useState(false);

  // Calculate overall score
  const overallScore = scores.length > 0 
    ? Math.round(scores.reduce((sum, score) => sum + score.value, 0) / scores.length)
    : 0;

  // Animate score changes
  useEffect(() => {
    if (loading) return;

    const newAnimatedScores: Record<string, number> = {};
    scores.forEach(score => {
      const currentValue = animatedScores[score.metric] || 0;
      const targetValue = score.value;
      
      if (currentValue !== targetValue) {
        // Simple animation - in a real app you might use a more sophisticated animation library
        let currentAnimated = currentValue;
        const increment = (targetValue - currentValue) / 20;
        
        const animate = () => {
          currentAnimated += increment;
          if (Math.abs(currentAnimated - targetValue) < 1) {
            currentAnimated = targetValue;
          }
          
          setAnimatedScores(prev => ({
            ...prev,
            [score.metric]: Math.round(currentAnimated)
          }));
          
          if (currentAnimated !== targetValue) {
            requestAnimationFrame(animate);
          }
        };
        
        requestAnimationFrame(animate);
      } else {
        newAnimatedScores[score.metric] = targetValue;
      }
    });
  }, [scores, loading]);

  // Handle hydration mismatch for date formatting
  useEffect(() => {
    setMounted(true);
  }, []);

  const getStatusIcon = (status: DataQualityScoreType['status']) => {
    switch (status) {
      case 'excellent':
      case 'good':
        return <CheckCircle className="w-4 h-4 text-[hsl(var(--quality-excellent))]" />;
      case 'fair':
        return <AlertTriangle className="w-4 h-4 text-[hsl(var(--quality-fair))]" />;
      case 'poor':
      case 'critical':
        return <XCircle className="w-4 h-4 text-[hsl(var(--quality-critical))]" />;
      default:
        return <Clock className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getStatusColor = (status: DataQualityScoreType['status']) => {
    switch (status) {
      case 'excellent':
        return 'text-[hsl(var(--quality-excellent))] bg-[hsl(var(--quality-excellent))]/10';
      case 'good':
        return 'text-[hsl(var(--quality-good))] bg-[hsl(var(--quality-good))]/10';
      case 'fair':
        return 'text-[hsl(var(--quality-fair))] bg-[hsl(var(--quality-fair))]/10';
      case 'poor':
        return 'text-[hsl(var(--quality-poor))] bg-[hsl(var(--quality-poor))]/10';
      case 'critical':
        return 'text-[hsl(var(--quality-critical))] bg-[hsl(var(--quality-critical))]/10';
      default:
        return 'text-muted-foreground bg-muted';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-[hsl(var(--quality-excellent))]';
    if (score >= 80) return 'text-[hsl(var(--quality-good))]';
    if (score >= 70) return 'text-[hsl(var(--quality-fair))]';
    if (score >= 60) return 'text-[hsl(var(--quality-poor))]';
    return 'text-[hsl(var(--quality-critical))]';
  };

  const sizeClasses = {
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8'
  };

  const titleClasses = {
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-xl'
  };

  const scoreClasses = {
    sm: 'text-2xl',
    md: 'text-3xl',
    lg: 'text-4xl'
  };

  if (loading) {
    return (
      <div className={cn(
        "bg-card rounded-lg border border-border animate-pulse",
        sizeClasses[size],
        className
      )}>
        <div className="flex items-center justify-between mb-4">
          <div className="h-6 bg-muted rounded w-40"></div>
          <div className="h-8 bg-muted rounded w-16"></div>
        </div>
        <div className="space-y-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="flex items-center justify-between">
              <div className="h-4 bg-muted rounded w-24"></div>
              <div className="flex items-center gap-3">
                <div className="h-4 bg-muted rounded w-12"></div>
                <div className="h-4 bg-muted rounded w-16"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={cn(
      "bg-card rounded-lg border border-border",
      sizeClasses[size],
      className
    )}>
      {/* Overall Score Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className={cn(
          "font-semibold text-card-foreground",
          titleClasses[size]
        )}>
          Puntaje de Calidad de Datos
        </h3>
        <div className="text-right">
          <div className={cn(
            "font-bold",
            scoreClasses[size],
            getScoreColor(overallScore)
          )}>
            {overallScore}%
          </div>
          <p className="text-sm text-muted-foreground">General</p>
        </div>
      </div>

      {/* Individual Scores */}
      {showDetails && (
        <div className="space-y-4">
          {scores.map((score) => {
            const animatedValue = animatedScores[score.metric] ?? score.value;
            
            return (
              <div key={score.metric} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {getStatusIcon(score.status)}
                  <span className="text-sm font-medium text-card-foreground capitalize">
                    {score.metric.replace(/([A-Z])/g, ' $1').trim()}
                  </span>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className={cn(
                      "text-lg font-semibold",
                      getScoreColor(animatedValue)
                    )}>
                      {animatedValue}%
                    </span>
                  </div>
                  <span className={cn(
                    "inline-flex items-center px-2 py-1 rounded-full text-xs font-medium capitalize",
                    getStatusColor(score.status)
                  )}>
                    {score.status}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Last Updated */}
      <div className="mt-6 pt-4 border-t border-border">
        <p className="text-xs text-muted-foreground">
          Última actualización: {mounted ? new Date(scores[0]?.lastUpdated || new Date()).toLocaleString() : '--'}
        </p>
      </div>
    </div>
  );
}