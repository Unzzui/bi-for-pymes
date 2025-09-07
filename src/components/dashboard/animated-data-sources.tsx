"use client"

import { m, AnimatePresence } from "framer-motion"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Database, AlertCircle, CheckCircle2, Activity } from "lucide-react"

interface DataSource {
  name: string
  type: string
  status: 'connected' | 'error' | 'syncing'
  quality: number
  recordCount?: number
  errorCount?: number
}

interface AnimatedDataSourcesProps {
  dataSources: DataSource[]
  className?: string
}

export function AnimatedDataSources({ dataSources, className = "" }: AnimatedDataSourcesProps) {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.3,
        ease: "easeOut",
        staggerChildren: 0.05
      }
    }
  }

  const itemVariants = {
    hidden: { 
      opacity: 0
    },
    visible: { 
      opacity: 1,
      transition: {
        duration: 0.2,
        ease: "easeOut"
      }
    },
    exit: {
      opacity: 0,
      transition: { duration: 0.2 }
    }
  }

  const badgeVariants = {
    connected: {
      animate: {
        scale: 1,
      },
      transition: {
        duration: 0.2,
        ease: "easeOut"
      }
    },
    error: {
      animate: {
        scale: 1,
      },
      transition: {
        duration: 0.2,
        ease: "easeOut"
      }
    },
    syncing: {
      animate: {
        scale: 1,
      },
      transition: {
        duration: 0.2,
        ease: "easeOut"
      }
    }
  }

  const DataSourceItem = ({ source, index }: { source: DataSource; index: number }) => (
    <m.div
      variants={itemVariants}
      className="flex items-center justify-between p-4 border rounded-lg bg-card hover:bg-card/80 transition-colors duration-200"
    >
      <div className="flex items-center space-x-3">
        <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-muted/50">
          <Database className="h-5 w-5 text-muted-foreground" />
        </div>
        <div>
          <p className="font-medium">{source.name}</p>
          <p className="text-sm text-muted-foreground capitalize">{source.type}</p>
        </div>
      </div>
      <div className="flex items-center space-x-3">
        <Badge 
          variant={
            source.status === 'connected' ? 'outline' : 
            source.status === 'error' ? 'destructive' : 
            'secondary'
          }
          className={
            source.status === 'connected' ? 'text-green-600 border-green-600' : ''
          }
        >
          {source.status === 'connected' && <CheckCircle2 className="w-3 h-3 mr-1" />}
          {source.status === 'error' && <AlertCircle className="w-3 h-3 mr-1" />}
          {source.status === 'syncing' && <Activity className="w-3 h-3 mr-1" />}
          {source.status === 'connected' ? 'Connected' : 
           source.status === 'error' ? 'Error' : 'Syncing'}
        </Badge>
        <div className="text-right">
          <p className="font-medium">
            {source.status === 'error' ? 
              <span className="text-red-600">{source.errorCount || 0} errors</span> :
              `${source.quality}%`
            }
          </p>
          <p className="text-sm text-muted-foreground">
            {source.status === 'error' ? 
              <Button variant="outline" size="sm">Fix Issues</Button> :
              `${source.recordCount?.toLocaleString()} records`
            }
          </p>
        </div>
      </div>
    </m.div>
  )

  return (
    <m.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className={className}
    >
      <Card className="border-0 shadow-lg bg-gradient-to-br from-card to-card/80 backdrop-blur-sm">
        <CardHeader>
          <m.div variants={itemVariants}>
            <CardTitle>Fuentes de Datos</CardTitle>
            <CardDescription>
              Estado y métricas de calidad de todas las fuentes de datos
            </CardDescription>
          </m.div>
        </CardHeader>
        <CardContent>
          <m.div variants={itemVariants}>
            <Tabs defaultValue="active" className="w-full">
              <TabsList>
                <TabsTrigger value="active">
                  Activas ({dataSources.filter(ds => ds.status === 'connected').length})
                </TabsTrigger>
                <TabsTrigger value="all">
                  Todas ({dataSources.length})
                </TabsTrigger>
                <TabsTrigger value="issues">
                  Con Problemas ({dataSources.filter(ds => ds.status === 'error').length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="active" className="space-y-4">
                <div className="rounded-md border">
                  <div className="p-4 space-y-4">
                    <AnimatePresence mode="popLayout">
                      {dataSources
                        .filter(ds => ds.status === 'connected')
                        .slice(0, 5)
                        .map((source, index) => (
                          <DataSourceItem 
                            key={`${source.name}-${index}`} 
                            source={source} 
                            index={index} 
                          />
                        ))}
                    </AnimatePresence>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="all" className="space-y-4">
                <div className="rounded-md border">
                  <div className="p-4 space-y-4">
                    <AnimatePresence mode="popLayout">
                      {dataSources.slice(0, 8).map((source, index) => (
                        <DataSourceItem 
                          key={`${source.name}-${index}`} 
                          source={source} 
                          index={index} 
                        />
                      ))}
                    </AnimatePresence>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="issues" className="space-y-4">
                <div className="rounded-md border">
                  <div className="p-4 space-y-4">
                    <AnimatePresence mode="popLayout">
                      {dataSources
                        .filter(ds => ds.status === 'error')
                        .map((source, index) => (
                          <DataSourceItem 
                            key={`${source.name}-${index}`} 
                            source={source} 
                            index={index} 
                          />
                        ))}
                    </AnimatePresence>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </m.div>
        </CardContent>
      </Card>
    </m.div>
  )
}