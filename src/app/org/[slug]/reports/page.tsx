import Link from 'next/link';
import { Plus, FileText, Download, Calendar, Filter } from 'lucide-react';
import { PageContent } from '@/components/layout/page-container';
import { PageHeader, PageHeaderActions, PageHeaderAction } from '@/components/layout/page-header';

// Mock data - replace with actual data fetching
const mockReports = [
  {
    id: '1',
    name: 'Weekly Data Quality Summary',
    description: 'Comprehensive overview of data quality metrics across all sources',
    type: 'scheduled',
    schedule: 'Weekly',
    lastGenerated: '2024-01-15',
    status: 'completed',
    size: '2.3 MB',
  },
  {
    id: '2',
    name: 'Customer Database Analysis',
    description: 'Detailed analysis of customer data completeness and accuracy',
    type: 'custom',
    schedule: null,
    lastGenerated: '2024-01-14',
    status: 'completed',
    size: '1.8 MB',
  },
  {
    id: '3',
    name: 'Sales Pipeline Quality Check',
    description: 'Quality assessment of sales data and lead information',
    type: 'scheduled',
    schedule: 'Daily',
    lastGenerated: '2024-01-15',
    status: 'generating',
    size: null,
  },
  {
    id: '4',
    name: 'Marketing Data Validation',
    description: 'Validation report for marketing campaign data',
    type: 'custom',
    schedule: null,
    lastGenerated: '2024-01-13',
    status: 'failed',
    size: null,
  },
  {
    id: '5',
    name: 'Monthly Executive Summary',
    description: 'High-level summary for executive stakeholders',
    type: 'scheduled',
    schedule: 'Monthly',
    lastGenerated: '2024-01-01',
    status: 'completed',
    size: '856 KB',
  },
];

function ReportCard({ report }: { report: typeof mockReports[0] }) {
  const statusConfig = {
    completed: {
      color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
      label: 'Completed',
    },
    generating: {
      color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
      label: 'Generating',
    },
    failed: {
      color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
      label: 'Failed',
    },
  };

  const typeConfig = {
    scheduled: {
      color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
      label: 'Scheduled',
    },
    custom: {
      color: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
      label: 'Custom',
    },
  };

  const status = statusConfig[report.status];
  const type = typeConfig[report.type];

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-3">
          <div className="bg-gray-100 dark:bg-gray-700 p-2 rounded-lg">
            <FileText className="h-6 w-6 text-gray-600 dark:text-gray-300" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              {report.name}
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {report.description}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${type.color}`}>
          {type.label}
        </span>
        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${status.color}`}>
          {status.label}
        </span>
        {report.schedule && (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200">
            {report.schedule}
          </span>
        )}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
        <div>
          <p className="text-gray-500 dark:text-gray-400">Last Generated</p>
          <p className="font-medium text-gray-900 dark:text-white">
            {new Date(report.lastGenerated).toLocaleDateString()}
          </p>
        </div>
        <div>
          <p className="text-gray-500 dark:text-gray-400">Size</p>
          <p className="font-medium text-gray-900 dark:text-white">
            {report.size || 'N/A'}
          </p>
        </div>
      </div>

      <div className="mt-4 flex space-x-3">
        <Link
          href={`reports/${report.id}`}
          className="flex-1 text-center px-3 py-2 bg-primary text-white rounded-md hover:bg-primary/90 transition-colors text-sm font-medium"
        >
          View Report
        </Link>
        {report.status === 'completed' && (
          <button className="px-3 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-sm font-medium flex items-center">
            <Download className="h-4 w-4 mr-1" />
            Download
          </button>
        )}
        <button className="px-3 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-sm font-medium">
          Configure
        </button>
      </div>
    </div>
  );
}

export default function ReportsPage() {
  const completedReports = mockReports.filter(r => r.status === 'completed').length;
  const scheduledReports = mockReports.filter(r => r.type === 'scheduled').length;
  const totalSize = mockReports
    .filter(r => r.size)
    .reduce((total, r) => {
      const sizeNum = parseFloat(r.size!);
      const unit = r.size!.includes('MB') ? 1 : 0.001;
      return total + (sizeNum * unit);
    }, 0);

  return (
    <PageContent>
      <PageHeader
        title="Reports"
        description="Generate and manage data quality reports"
      >
        <PageHeaderActions>
          <PageHeaderAction variant="outline">
            <Filter className="h-4 w-4 mr-2" />
            Filter
          </PageHeaderAction>
          <PageHeaderAction variant="outline">
            <Calendar className="h-4 w-4 mr-2" />
            Schedule
          </PageHeaderAction>
          <Link href="reports/new">
            <PageHeaderAction variant="primary">
              <Plus className="h-4 w-4 mr-2" />
              Create Report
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
                <FileText className="h-6 w-6 text-gray-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                    Total Reports
                  </dt>
                  <dd className="text-lg font-medium text-gray-900 dark:text-white">
                    {mockReports.length}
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
                <Calendar className="h-6 w-6 text-blue-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                    Scheduled
                  </dt>
                  <dd className="text-lg font-medium text-gray-900 dark:text-white">
                    {scheduledReports}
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
                <Download className="h-6 w-6 text-green-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                    Completed
                  </dt>
                  <dd className="text-lg font-medium text-gray-900 dark:text-white">
                    {completedReports}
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
                <FileText className="h-6 w-6 text-purple-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                    Total Size
                  </dt>
                  <dd className="text-lg font-medium text-gray-900 dark:text-white">
                    {totalSize.toFixed(1)} MB
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reports Grid */}
      <div className="mt-8 grid gap-6 sm:grid-cols-1 lg:grid-cols-2">
        {mockReports.map((report) => (
          <ReportCard key={report.id} report={report} />
        ))}
      </div>

      {/* Empty state if no reports */}
      {mockReports.length === 0 && (
        <div className="mt-8 text-center py-12">
          <FileText className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">
            No reports generated
          </h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Create your first data quality report to get started.
          </p>
          <div className="mt-6">
            <Link href="reports/new">
              <button className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary">
                <Plus className="h-4 w-4 mr-2" />
                Create Report
              </button>
            </Link>
          </div>
        </div>
      )}
    </PageContent>
  );
}