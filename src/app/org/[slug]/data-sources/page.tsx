import Link from 'next/link';
import { Plus, Database, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { PageContent } from '@/components/layout/page-container';
import { PageHeader, PageHeaderActions, PageHeaderAction } from '@/components/layout/page-header';

// Mock data - replace with actual data fetching
const mockDataSources = [
  {
    id: '1',
    name: 'Customer Database',
    type: 'PostgreSQL',
    status: 'connected',
    qualityScore: 95,
    lastSync: '2 minutes ago',
    recordCount: '2.3M',
    issues: 2,
  },
  {
    id: '2',
    name: 'Sales Pipeline',
    type: 'Salesforce',
    status: 'connected',
    qualityScore: 82,
    lastSync: '15 minutes ago',
    recordCount: '45K',
    issues: 8,
  },
  {
    id: '3',
    name: 'Marketing Data',
    type: 'HubSpot',
    status: 'syncing',
    qualityScore: 76,
    lastSync: '1 hour ago',
    recordCount: '128K',
    issues: 15,
  },
  {
    id: '4',
    name: 'Support Tickets',
    type: 'Zendesk',
    status: 'error',
    qualityScore: 68,
    lastSync: '3 hours ago',
    recordCount: '89K',
    issues: 23,
  },
  {
    id: '5',
    name: 'E-commerce Orders',
    type: 'Shopify',
    status: 'connected',
    qualityScore: 91,
    lastSync: '5 minutes ago',
    recordCount: '567K',
    issues: 3,
  },
];

function DataSourceCard({ source }: { source: typeof mockDataSources[0] }) {
  const statusConfig = {
    connected: {
      icon: CheckCircle,
      color: 'text-green-500',
      bg: 'bg-green-100 dark:bg-green-900',
      text: 'text-green-800 dark:text-green-200',
      label: 'Connected',
    },
    syncing: {
      icon: Clock,
      color: 'text-yellow-500',
      bg: 'bg-yellow-100 dark:bg-yellow-900',
      text: 'text-yellow-800 dark:text-yellow-200',
      label: 'Syncing',
    },
    error: {
      icon: AlertCircle,
      color: 'text-red-500',
      bg: 'bg-red-100 dark:bg-red-900',
      text: 'text-red-800 dark:text-red-200',
      label: 'Error',
    },
  };

  const status = statusConfig[source.status];
  const StatusIcon = status.icon;

  const qualityColor = 
    source.qualityScore >= 90 ? 'text-green-600 dark:text-green-400' :
    source.qualityScore >= 80 ? 'text-blue-600 dark:text-blue-400' :
    source.qualityScore >= 70 ? 'text-yellow-600 dark:text-yellow-400' :
    'text-red-600 dark:text-red-400';

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-3">
          <div className="bg-gray-100 dark:bg-gray-700 p-2 rounded-lg">
            <Database className="h-6 w-6 text-gray-600 dark:text-gray-300" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              {source.name}
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {source.type}
            </p>
          </div>
        </div>
        
        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${status.bg} ${status.text}`}>
          <StatusIcon className={`h-3 w-3 mr-1 ${status.color}`} />
          {status.label}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4">
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400">Quality Score</p>
          <p className={`text-lg font-semibold ${qualityColor}`}>
            {source.qualityScore}%
          </p>
        </div>
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400">Records</p>
          <p className="text-lg font-semibold text-gray-900 dark:text-white">
            {source.recordCount}
          </p>
        </div>
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400">Issues</p>
          <p className="text-lg font-semibold text-gray-900 dark:text-white">
            {source.issues}
          </p>
        </div>
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400">Last Sync</p>
          <p className="text-lg font-semibold text-gray-900 dark:text-white">
            {source.lastSync}
          </p>
        </div>
      </div>

      <div className="mt-4 flex space-x-3">
        <Link
          href={`data-sources/${source.id}`}
          className="flex-1 text-center px-3 py-2 bg-primary text-white rounded-md hover:bg-primary/90 transition-colors text-sm font-medium"
        >
          View Details
        </Link>
        <button className="px-3 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-sm font-medium">
          Configure
        </button>
      </div>
    </div>
  );
}

export default function DataSourcesPage() {
  return (
    <PageContent>
      <PageHeader
        title="Data Sources"
        description="Manage and monitor your connected data sources"
      >
        <PageHeaderActions>
          <PageHeaderAction variant="outline">
            Sync All
          </PageHeaderAction>
          <Link href="data-sources/new">
            <PageHeaderAction variant="primary">
              <Plus className="h-4 w-4 mr-2" />
              Add Data Source
            </PageHeaderAction>
          </Link>
        </PageHeaderActions>
      </PageHeader>

      {/* Stats */}
      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="bg-white dark:bg-gray-800 overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Database className="h-6 w-6 text-gray-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                    Total Sources
                  </dt>
                  <dd className="text-lg font-medium text-gray-900 dark:text-white">
                    {mockDataSources.length}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <CheckCircle className="h-6 w-6 text-green-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                    Connected
                  </dt>
                  <dd className="text-lg font-medium text-gray-900 dark:text-white">
                    {mockDataSources.filter(s => s.status === 'connected').length}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <AlertCircle className="h-6 w-6 text-red-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                    Issues
                  </dt>
                  <dd className="text-lg font-medium text-gray-900 dark:text-white">
                    {mockDataSources.reduce((sum, source) => sum + source.issues, 0)}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Database className="h-6 w-6 text-blue-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                    Avg Quality
                  </dt>
                  <dd className="text-lg font-medium text-gray-900 dark:text-white">
                    {Math.round(mockDataSources.reduce((sum, source) => sum + source.qualityScore, 0) / mockDataSources.length)}%
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Data Sources Grid */}
      <div className="mt-8 grid gap-6 sm:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
        {mockDataSources.map((source) => (
          <DataSourceCard key={source.id} source={source} />
        ))}
      </div>

      {/* Empty state if no sources */}
      {mockDataSources.length === 0 && (
        <div className="mt-8 text-center py-12">
          <Database className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">
            No data sources
          </h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Get started by connecting your first data source.
          </p>
          <div className="mt-6">
            <Link href="data-sources/new">
              <button className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary">
                <Plus className="h-4 w-4 mr-2" />
                Add Data Source
              </button>
            </Link>
          </div>
        </div>
      )}
    </PageContent>
  );
}