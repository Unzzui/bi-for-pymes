"use client"

import * as React from "react"
import {
  Activity,
  BarChart3,
  Building2,
  Database,
  FileText,
  Home,
  Settings,
  Users,
  Zap,
  TrendingUp,
  Shield,
  AlertCircle
} from "lucide-react"

import { NavMain } from "@/components/navigation/nav-main"
import { NavSecondary } from "@/components/navigation/nav-secondary"
import { NavUser } from "@/components/navigation/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
  organization: any;
  user: any;
}

export function AppSidebar({ organization, user, ...props }: AppSidebarProps) {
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

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                <Building2 className="size-4" />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">
                  {organization.name}
                </span>
                <span className="truncate text-xs">DataQuality BI</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      
      <SidebarContent>
        <NavMain items={navMain} />
        <NavSecondary items={navSecondary} className="mt-auto" />
      </SidebarContent>
      
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
    </Sidebar>
  )
}