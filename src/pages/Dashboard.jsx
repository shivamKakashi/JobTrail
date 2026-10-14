// src/pages/Dashboard.jsx
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { fetchStats, fetchApplications } from '../api/applications';
import { setFilters } from '../store/applicationsSlice';
import { useAuth } from '../context/AuthContext';

import PageBanner from '../components/common/PageBanner';
import StatCard from '../components/common/StatCard';
import WeeklyChart from '../components/dashboard/WeeklyChart';
import UpcomingInterviews from '../components/dashboard/UpcomingInterviews';
import RecentApplications from '../components/dashboard/RecentApplications';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [stats, setStats] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchStats(), fetchApplications()])
      .then(([statsData, appsData]) => {
        setStats(statsData);
        setApplications(appsData);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="p-8 text-slate-500">Loading dashboard...</div>;
  }

  // Dynamically derive upcoming interviews from all applications
  const upcomingInterviews = applications.flatMap((app) =>
    (app.interviews || []).map((iv) => ({
      ...iv,
      company: app.company,
      appId: app.id,
    }))
  );

  // Dynamically calculate counts from live applications (or fallback to stats.counts)
  const dynamicCounts = {
    Applied: applications.filter((a) => a.status === 'Applied').length || stats?.counts?.Applied || 0,
    Interview: applications.filter((a) => a.status === 'Interview').length || stats?.counts?.Interviewing || 0,
    Offer: applications.filter((a) => a.status === 'Offer').length || stats?.counts?.Offers || 0,
    Rejected: applications.filter((a) => a.status === 'Rejected').length || stats?.counts?.Rejected || 0,
  };

  // Clicking a KPI card filters the Applications list by that status!
  const handleCardClick = (statusKey) => {
    dispatch(setFilters({ status: statusKey, page: 1 }));
    navigate('/applications');
  };

  const firstName = user?.name ? `, ${user.name.split(' ')[0]}` : '';

  return (
    <div className="space-y-6">
      {/* 1. Reusable Hero Banner */}
      {/* <PageBanner
        title={`Good morning${firstName}`}
        subtitle="Here is your job search progress this week"
        actionLabel="Add application"
        actionTo="/applications/new"
      /> */}

      {/* 2. Reusable KPI Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Object.entries(dynamicCounts).map(([status, count]) => (
          <StatCard
            key={status}
            label={status}
            count={count}
            onClick={() => handleCardClick(status)}
          />
        ))}
      </div>

      {/* 3. Reusable Weekly Bar Chart & Upcoming Interviews */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <WeeklyChart
            title="Applications per week"
            badgeText="Last 8 Weeks"
            data={stats?.weekly || []}
          />
        </div>
        <div>
          <UpcomingInterviews
            title="Upcoming interviews"
            interviews={upcomingInterviews}
            limit={4}
          />
        </div>
      </div>

      {/* 4. Reusable Recent Applications Table */}
      <RecentApplications
        title="Recent applications"
        applications={applications}
        limit={4}
        viewAllLink="/applications"
      />
    </div>
  );
};

export default Dashboard;