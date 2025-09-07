"use client"

import * as React from "react"
import { useState } from "react"
import {
  Activity,
  BarChart3,
  Building2,
  Database,
  FileText,
  Home,
  Settings,
  Users,
  Shield,
  AlertCircle,
  ChevronDown,
  ChevronRight,
} from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

// Dock imports removed - sidebar completely hides when collapsed
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  useSidebar,
} from "@/components/ui/sidebar"
import { NavUser } from "@/components/navigation/nav-user"
import { Button } from "@/components/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"

interface EnhancedSidebarProps extends React.ComponentProps<typeof Sidebar> {
  organization: any;
  user: any;
}

// Animation variants
const sidebarVariants = {
  expanded: {
    width: 256,
    transition: {
      type: "spring",
      stiffness: 300,
      damping: 30,
    }
  },
  collapsed: {
    width: 64,
    transition: {
      type: "spring", 
      stiffness: 300,
      damping: 30,
    }
  }
}

const contentVariants = {
  expanded: {
    opacity: 1,
    x: 0,
    transition: {
      delay: 0.1,
      duration: 0.2,
      staggerChildren: 0.05,
    }
  },
  collapsed: {
    opacity: 0,
    x: -20,
    transition: {
      duration: 0.15,
    }
  }
}

const itemVariants = {
  expanded: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.2 }
  },
  collapsed: {
    opacity: 0,
    scale: 0.8,
    transition: { duration: 0.15 }
  }
}

export function EnhancedSidebar({ organization, user, ...props }: EnhancedSidebarProps) {
  const { state, toggleSidebar } = useSidebar()
  const [openSection, setOpenSection] = useState<string | null>("main")
  
  const isCollapsed = state === "collapsed"

  const navMain = [
    {
      title: "Dashboard",
      url: `/org/${organization.slug}`,
      icon: Home,
      isActive: true,
    },
    {
      title: "Data Quality",
      url: `/org/${organization.slug}/quality`,
      icon: Shield,
    },
    {
      title: "Data Sources",
      url: `/org/${organization.slug}/data-sources`,
      icon: Database,
    },
    {
      title: "Analytics",
      url: `/org/${organization.slug}/analytics`,
      icon: BarChart3,
    },
    {
      title: "Reports",
      url: `/org/${organization.slug}/reports`,
      icon: FileText,
    },
    {
      title: "Alerts",
      url: `/org/${organization.slug}/alerts`,
      icon: AlertCircle,
    },
  ]

  const navSecondary = [
    {
      title: "Team",
      url: `/org/${organization.slug}/team`,
      icon: Users,
    },
    {
      title: "Settings",
      url: `/org/${organization.slug}/settings`,
      icon: Settings,
    },
  ]

  // When collapsed, return null to completely hide the sidebar
  if (isCollapsed) {
    return null;
  }

  return (
    <Sidebar {...props} className="border-r bg-background/95 backdrop-blur fixed top-0 left-0 z-40 h-screen w-64" collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <motion.div
              variants={contentVariants}
              animate="expanded"
              className="flex items-center gap-2 p-2"
            >
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Building2 className="size-4" />
              </div>
              <motion.div 
                variants={itemVariants}
                className="grid flex-1 text-left text-sm leading-tight"
              >
                <span className="truncate font-semibold">
                  {organization.name}
                </span>
                <span className="truncate text-xs text-muted-foreground">
                  DataQuality BI
                </span>
              </motion.div>
            </motion.div>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      
      <SidebarContent className="overflow-y-auto max-h-[calc(100vh-8rem)] scrollbar-thin scrollbar-thumb-border scrollbar-track-transparent">
        <motion.div
          variants={contentVariants}
          animate="expanded"
          className="space-y-2"
        >
          {/* Main Navigation */}
          <SidebarGroup>
            <Collapsible
              open={openSection === "main"}
              onOpenChange={(open) => setOpenSection(open ? "main" : null)}
            >
              <CollapsibleTrigger asChild>
                <SidebarGroupLabel className="flex items-center justify-between hover:bg-accent/50 rounded-md px-2 py-1 cursor-pointer group">
                  <span>Navigation</span>
                  <motion.div
                    animate={{ rotate: openSection === "main" ? 90 : 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ChevronRight className="size-4 text-muted-foreground group-hover:text-foreground" />
                  </motion.div>
                </SidebarGroupLabel>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <SidebarGroupContent>
                  <SidebarMenu>
                    <AnimatePresence>
                      {navMain.map((item, index) => (
                        <motion.div
                          key={item.title}
                          variants={itemVariants}
                          initial="collapsed"
                          animate="expanded"
                          exit="collapsed"
                          transition={{ delay: index * 0.05 }}
                        >
                          <SidebarMenuItem>
                            <SidebarMenuButton 
                              asChild 
                              isActive={item.isActive}
                              className="group relative overflow-hidden"
                            >
                              <a href={item.url}>
                                <motion.div
                                  whileHover={{ scale: 1.1 }}
                                  whileTap={{ scale: 0.95 }}
                                  transition={{ type: "spring", stiffness: 400 }}
                                >
                                  <item.icon className="size-4" />
                                </motion.div>
                                <span>{item.title}</span>
                                {item.isActive && (
                                  <motion.div
                                    className="absolute right-2 size-2 rounded-full bg-primary"
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ delay: 0.2 }}
                                  />
                                )}
                              </a>
                            </SidebarMenuButton>
                          </SidebarMenuItem>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </SidebarMenu>
                </SidebarGroupContent>
              </CollapsibleContent>
            </Collapsible>
          </SidebarGroup>

          {/* Secondary Navigation */}
          <SidebarGroup>
            <SidebarGroupLabel>Tools</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {navSecondary.map((item, index) => (
                  <motion.div
                    key={item.title}
                    variants={itemVariants}
                    initial="collapsed"
                    animate="expanded"
                    transition={{ delay: (index + navMain.length) * 0.05 }}
                  >
                    <SidebarMenuItem>
                      <SidebarMenuButton asChild className="group">
                        <a href={item.url}>
                          <motion.div
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            transition={{ type: "spring", stiffness: 400 }}
                          >
                            <item.icon className="size-4" />
                          </motion.div>
                          <span>{item.title}</span>
                        </a>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  </motion.div>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </motion.div>
      </SidebarContent>
      
      <SidebarFooter>
        <motion.div
          variants={itemVariants}
          initial="collapsed"
          animate="expanded"
          transition={{ delay: 0.3 }}
        >
          <NavUser user={user} />
        </motion.div>
      </SidebarFooter>
    </Sidebar>
  )
}