import { Save, Bell, Shield, Palette, Users, CreditCard } from 'lucide-react';
import { PageContent } from '@/components/layout/page-container';
import { PageHeader, PageHeaderActions, PageHeaderAction } from '@/components/layout/page-header';
import { PageSection } from '@/components/layout/page-container';

export default function SettingsPage() {
  return (
    <PageContent>
      <PageHeader
        title="Settings"
        description="Manage your organization preferences and configuration"
      >
        <PageHeaderActions>
          <PageHeaderAction variant="primary">
            <Save className="h-4 w-4 mr-2" />
            Save Changes
          </PageHeaderAction>
        </PageHeaderActions>
      </PageHeader>

      <div className="mt-8 space-y-8">
        {/* General Settings */}
        <PageSection 
          title="General" 
          description="Basic organization settings and preferences"
        >
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Organization Name
                  </label>
                  <input
                    type="text"
                    defaultValue="Demo Organization"
                    className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm focus:border-primary focus:ring-primary sm:text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Time Zone
                  </label>
                  <select className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm focus:border-primary focus:ring-primary sm:text-sm">
                    <option>UTC-08:00 (Pacific Time)</option>
                    <option>UTC-05:00 (Eastern Time)</option>
                    <option>UTC+00:00 (UTC)</option>
                    <option>UTC+01:00 (Central European Time)</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Description
                </label>
                <textarea
                  rows={3}
                  defaultValue="A demo organization for showcasing DataQuality BI features and capabilities."
                  className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm focus:border-primary focus:ring-primary sm:text-sm"
                />
              </div>
            </div>
          </div>
        </PageSection>

        {/* Notifications */}
        <PageSection 
          title="Notifications" 
          description="Configure how you receive alerts and updates"
        >
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
            <div className="space-y-6">
              <div className="flex items-start">
                <div className="flex items-center h-5">
                  <input
                    id="email-alerts"
                    type="checkbox"
                    defaultChecked
                    className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                  />
                </div>
                <div className="ml-3 text-sm">
                  <label htmlFor="email-alerts" className="font-medium text-gray-700 dark:text-gray-300">
                    Email Alerts
                  </label>
                  <p className="text-gray-500 dark:text-gray-400">
                    Receive email notifications for critical data quality issues
                  </p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="flex items-center h-5">
                  <input
                    id="weekly-reports"
                    type="checkbox"
                    defaultChecked
                    className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                  />
                </div>
                <div className="ml-3 text-sm">
                  <label htmlFor="weekly-reports" className="font-medium text-gray-700 dark:text-gray-300">
                    Weekly Reports
                  </label>
                  <p className="text-gray-500 dark:text-gray-400">
                    Get weekly summaries of your data quality metrics
                  </p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="flex items-center h-5">
                  <input
                    id="slack-integration"
                    type="checkbox"
                    className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                  />
                </div>
                <div className="ml-3 text-sm">
                  <label htmlFor="slack-integration" className="font-medium text-gray-700 dark:text-gray-300">
                    Slack Integration
                  </label>
                  <p className="text-gray-500 dark:text-gray-400">
                    Send notifications to your Slack workspace
                  </p>
                </div>
              </div>
            </div>
          </div>
        </PageSection>

        {/* Security */}
        <PageSection 
          title="Security" 
          description="Manage security settings and access controls"
        >
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
            <div className="space-y-6">
              <div className="flex items-start">
                <div className="flex items-center h-5">
                  <input
                    id="two-factor"
                    type="checkbox"
                    defaultChecked
                    className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                  />
                </div>
                <div className="ml-3 text-sm">
                  <label htmlFor="two-factor" className="font-medium text-gray-700 dark:text-gray-300">
                    Two-Factor Authentication
                  </label>
                  <p className="text-gray-500 dark:text-gray-400">
                    Require 2FA for all team members
                  </p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="flex items-center h-5">
                  <input
                    id="sso-required"
                    type="checkbox"
                    className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                  />
                </div>
                <div className="ml-3 text-sm">
                  <label htmlFor="sso-required" className="font-medium text-gray-700 dark:text-gray-300">
                    Require SSO
                  </label>
                  <p className="text-gray-500 dark:text-gray-400">
                    Force all users to authenticate via Single Sign-On
                  </p>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Session Timeout
                </label>
                <select className="mt-1 block w-full max-w-xs rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm focus:border-primary focus:ring-primary sm:text-sm">
                  <option>30 minutes</option>
                  <option>1 hour</option>
                  <option>4 hours</option>
                  <option>8 hours</option>
                  <option>Never</option>
                </select>
              </div>
            </div>
          </div>
        </PageSection>

        {/* Data Quality Thresholds */}
        <PageSection 
          title="Data Quality Thresholds" 
          description="Configure quality score thresholds for alerts"
        >
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Critical Threshold
                  </label>
                  <div className="mt-1 relative rounded-md shadow-sm">
                    <input
                      type="number"
                      defaultValue={60}
                      min={0}
                      max={100}
                      className="block w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white pr-8 focus:border-red-500 focus:ring-red-500 sm:text-sm"
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                      <span className="text-gray-500 sm:text-sm">%</span>
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                    Scores below this trigger critical alerts
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Warning Threshold
                  </label>
                  <div className="mt-1 relative rounded-md shadow-sm">
                    <input
                      type="number"
                      defaultValue={80}
                      min={0}
                      max={100}
                      className="block w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white pr-8 focus:border-yellow-500 focus:ring-yellow-500 sm:text-sm"
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                      <span className="text-gray-500 sm:text-sm">%</span>
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                    Scores below this trigger warning alerts
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Good Threshold
                  </label>
                  <div className="mt-1 relative rounded-md shadow-sm">
                    <input
                      type="number"
                      defaultValue={90}
                      min={0}
                      max={100}
                      className="block w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white pr-8 focus:border-green-500 focus:ring-green-500 sm:text-sm"
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                      <span className="text-gray-500 sm:text-sm">%</span>
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                    Scores above this are considered good
                  </p>
                </div>
              </div>
            </div>
          </div>
        </PageSection>

        {/* API Access */}
        <PageSection 
          title="API Access" 
          description="Manage API keys and access tokens"
        >
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white">API Key</h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Use this key to authenticate API requests
                  </p>
                </div>
                <button className="px-3 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-sm font-medium">
                  Regenerate
                </button>
              </div>
              <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-md">
                <code className="text-sm text-gray-900 dark:text-gray-100 font-mono">
                  dq_12345abcdef67890ghijklmnop...
                </code>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Keep your API key secure and don't share it publicly.
              </p>
            </div>
          </div>
        </PageSection>
      </div>
    </PageContent>
  );
}