import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useJobs } from '../../hooks/useJobs';
import JobCardSkeleton from './JobCardSkeleton';
import Pagination from '../../components/shared/Pagination';

const JOB_TYPES = ['full-time', 'part-time', 'contract', 'internship', 'remote'];
const EXPERIENCE_LEVELS = ['entry', 'mid', 'senior', 'lead'];

function JobListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    location: searchParams.get('location') || '',
    job_type: searchParams.get('job_type') || '',
    experience_level: searchParams.get('experience_level') || '',
    salary_min: searchParams.get('salary_min') || '',
    page: parseInt(searchParams.get('page') || '1'),
    limit: 12
  });

  // Debounce search
  const [searchInput, setSearchInput] = useState(filters.search);
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== filters.search) {
        setFilters(prev => ({ ...prev, search: searchInput, page: 1 }));
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Sync filters to URL
  useEffect(() => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value && key !== 'limit') params.set(key, value);
    });
    setSearchParams(params, { replace: true });
  }, [filters]);

  const { data, isLoading } = useJobs(filters);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
      page: key !== 'page' ? 1 : 1 // Reset page on filter change
    }));
  };

  const handlePageChange = (page) => {
    setFilters(prev => ({ ...prev, page }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Find Your Next Job</h1>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Filters Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 sticky top-8">
            <h3 className="font-semibold text-gray-900 mb-4">Filters</h3>

            {/* Search */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary focus:border-primary"
                placeholder="Job title or keyword"
              />
            </div>

            {/* Location */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
              <input
                type="text"
                value={filters.location}
                onChange={(e) => handleFilterChange('location', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary focus:border-primary"
                placeholder="City or remote"
              />
            </div>

            {/* Job Type */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Job Type</label>
              {JOB_TYPES.map(type => (
                <label key={type} className="flex items-center mb-2">
                  <input
                    type="checkbox"
                    checked={filters.job_type === type}
                    onChange={(e) => handleFilterChange('job_type', e.target.checked ? type : '')}
                    className="rounded border-gray-300 text-primary focus:ring-primary"
                  />
                  <span className="ml-2 text-sm text-gray-700 capitalize">{type}</span>
                </label>
              ))}
            </div>

            {/* Experience Level */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Experience</label>
              <select
                value={filters.experience_level}
                onChange={(e) => handleFilterChange('experience_level', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary focus:border-primary"
              >
                <option value="">All Levels</option>
                {EXPERIENCE_LEVELS.map(level => (
                  <option key={level} value={level} className="capitalize">{level}</option>
                ))}
              </select>
            </div>

            {/* Salary Min */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-1">Min Salary</label>
              <input
                type="number"
                value={filters.salary_min}
                onChange={(e) => handleFilterChange('salary_min', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary focus:border-primary"
                placeholder="e.g. 50000"
              />
            </div>

            {/* Clear Filters */}
            <button
              onClick={() => {
                setSearchInput('');
                setFilters({ search: '', location: '', job_type: '', experience_level: '', salary_min: '', page: 1, limit: 12 });
              }}
              className="w-full text-sm text-primary hover:text-secondary"
            >
              Clear All Filters
            </button>
          </div>
        </div>

        {/* Job Listings */}
        <div className="lg:col-span-3">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {[1,2,3,4,5,6].map(i => <JobCardSkeleton key={i} />)}
            </div>
          ) : data?.jobs?.length > 0 ? (
            <>
              <p className="text-sm text-gray-600 mb-4">Showing {data.jobs.length} of {data.total} jobs</p>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {data.jobs.map(job => (
                  <Link
                    key={job.id}
                    to={`/jobs/${job.id}`}
                    className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start gap-4">
                      {job.company_logo ? (
                        <img src={job.company_logo} alt={job.company_name} className="w-12 h-12 rounded-lg object-cover" />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold">
                          {job.company_name?.charAt(0)}
                        </div>
                      )}
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">{job.title}</h3>
                        <p className="text-sm text-gray-600">{job.company_name}</p>
                      </div>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <span className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded-full capitalize">{job.job_type}</span>
                      <span className="text-xs bg-gray-50 text-gray-600 px-2 py-1 rounded-full">{job.location}</span>
                      {job.salary_min && (
                        <span className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded-full">
                          ${job.salary_min.toLocaleString()}{job.salary_max ? ` - $${job.salary_max.toLocaleString()}` : '+'}
                        </span>
                      )}
                    </div>
                    {job.skills_required?.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1">
                        {job.skills_required.slice(0, 3).map(skill => (
                          <span key={skill} className="text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded">{skill}</span>
                        ))}
                        {job.skills_required.length > 3 && (
                          <span className="text-xs text-gray-500">+{job.skills_required.length - 3} more</span>
                        )}
                      </div>
                    )}
                  </Link>
                ))}
              </div>

              {/* Pagination */}
              <Pagination
                currentPage={data.page}
                totalPages={data.pages}
                onPageChange={handlePageChange}
              />
            </>
          ) : (
            <div className="text-center py-20">
              <p className="text-gray-500 text-lg">No jobs found matching your criteria.</p>
              <button
                onClick={() => {
                  setSearchInput('');
                  setFilters({ search: '', location: '', job_type: '', experience_level: '', salary_min: '', page: 1, limit: 12 });
                }}
                className="btn-primary mt-4"
              >
                Clear Filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default JobListPage;
