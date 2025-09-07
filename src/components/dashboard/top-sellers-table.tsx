"use client"

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

interface TopSeller {
  id: string
  name: string
  sales: number
  target: number
  percentage: number
  trend: 'up' | 'down' | 'stable'
}

interface TopSellersTableProps {
  title?: string
  data: TopSeller[]
  className?: string
}

export function TopSellersTable({ 
  title = "Top Vendedores",
  data,
  className 
}: TopSellersTableProps) {
  
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
      minimumFractionDigits: 0,
    }).format(amount)
  }

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase()
  }

  const getTrendBadge = (trend: string, percentage: number) => {
    const variants = {
      up: 'default',
      down: 'destructive', 
      stable: 'secondary'
    } as const
    
    const symbols = {
      up: '↗',
      down: '↘',
      stable: '→'
    }

    return (
      <Badge variant={variants[trend as keyof typeof variants]} className="text-xs">
        {symbols[trend as keyof typeof symbols]} {percentage}%
      </Badge>
    )
  }

  return (
    <Card className={`h-full flex flex-col ${className}`}>
      <CardContent className="flex-1 p-0 overflow-auto">
        {/* Título integrado */}
        <div className="px-3 py-2 border-b bg-muted/20">
          <h3 className="text-lg font-semibold">{title}</h3>
        </div>
        
        <Table className="mt-0">
          <TableHeader>
            <TableRow>
              <TableHead className="text-xs px-3 py-2">#</TableHead>
              <TableHead className="text-xs px-3 py-2">Vendedor</TableHead>
              <TableHead className="text-xs px-3 py-2 text-right">Ventas</TableHead>
              <TableHead className="text-xs px-3 py-2 text-center">Estado</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((seller, index) => (
              <TableRow key={seller.id}>
                <TableCell className="px-3 py-2">
                  <span className="text-xs font-medium text-muted-foreground">
                    #{index + 1}
                  </span>
                </TableCell>
                <TableCell className="px-3 py-2">
                  <div className="flex items-center gap-2">
                    <Avatar className="h-6 w-6">
                      <AvatarFallback className="text-xs">
                        {getInitials(seller.name)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-xs font-medium">{seller.name}</span>
                  </div>
                </TableCell>
                <TableCell className="px-3 py-2 text-right">
                  <div className="text-xs font-mono">
                    {formatCurrency(seller.sales)}
                  </div>
                </TableCell>
                <TableCell className="px-3 py-2 text-center">
                  {getTrendBadge(seller.trend, seller.percentage)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}