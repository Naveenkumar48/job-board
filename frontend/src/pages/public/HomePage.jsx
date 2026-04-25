import { Link } from 'react-router-dom';
import { useJobs } from '../../hooks/useJobs';
import JobCardSkeleton from './JobCardSkeleton';

function HomePage() {
  const { data, isLoading } = useJobs({ status: 'open', page: 1, limit: 6 });

  return (
    <div className="min-h-[80vh]">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary to-secondary text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Find Your Dream Job Today</h1>
          <p className="text-xl mb-8 max-w-2xl mx-auto opacity-90">
            Connect with top companies and discover opportunities that match your skills.
          </p>
          <Link
            to="/jobs"
            className="inline-block bg-white text-primary font-medium px-8 py-3 rounded-lg hover:bg-gray-100 transition-colors"
          >
            Browse Jobs
          </Link>
        </div>
      </section>

      {/* Featured Jobs */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-2xl font-bold text-gray-900 mb-8">Latest Job Openings</h2>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1,2,3,4,5,6].map(i => <JobCardSkeleton key={i} />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {data?.jobs?.map(job => (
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
                  <div>
                    <h3 className="font-semibold text-gray-900">{job.title}</h3>
                    <p className="text-sm text-gray-600">{job.company_name}</p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded-full">{job.job_type}</span>
                  <span className="text-xs bg-gray-50 text-gray-600 px-2 py-1 rounded-full">{job.location}</span>
                  {job.salary_min && (
                    <span className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded-full">
                      ${job.salary_min.toLocaleString()} - ${job.salary_max?.toLocaleString()}
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}

        <div className="text-center mt-10">
          <Link to="/jobs" className="btn-primary">
            View All Jobs
          </Link>
        </div>
      </section>
    </div>
  );
}

export default HomePage;
