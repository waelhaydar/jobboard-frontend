"use client";

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Users,
  CheckCircle,
  Calendar,
  ArrowRight,
  CalendarDays,
  Target,
  Briefcase,
  Search,
  BarChart3,
  Download,
  Building,
} from 'lucide-react';
import EmployerPageHero from '../../../components/EmployerPageHero';
import type { InterviewRecord } from '@/types/interview';
import type { ApplicationStatus } from '@prisma/client';

interface Job {
  id: string;
  title: string;
  description: string;
  location: string;
  slug: string;
}

interface Candidate {
  id: number;
  name: string | null;
  email: string | null;
  mobileNumber: string | null;
}

interface Application {
  id: number;
  status: ApplicationStatus;
  extractedName: string | null;
  extractedEmail: string | null;
  extractedPhone: string | null;
  extractedSkills: string | null;
  score: number | null;
  jobId: string;
  job: {
    title: string;
  };
  candidate: Candidate | null;
  interview?: InterviewRecord | null;
  createdAt: Date | string;
}

interface Employer {
  id: number;
  companyName: string;
}

interface EmployerApplicationsPageProps {
  employer: Employer;
  jobs: Job[];
  applications: Application[];
}

const formatDate = (value: string | Date | null | undefined) => {
  if (!value) return null;
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(date);
};

const encodeJobTitle = (title: string) => encodeURIComponent(title);

export default function EmployerApplicationsPage({
  employer,
  jobs,
  applications,
}: EmployerApplicationsPageProps) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'shortlisted' | 'interviews'>('all');

  const overallStats = useMemo(() => {
    const total = applications.length;
    const shortlisted = applications.filter((app) => app.status === 'ACCEPTED' || app.status === 'HIRED').length;
    const pending = applications.filter((app) => app.status === 'PENDING').length;
    const withInterviews = applications.filter((app) => Boolean(app.interview)).length;

    return {
      total,
      shortlisted,
      pending,
      withInterviews,
    };
  }, [applications]);

  const jobSummaries = useMemo(() => {
    return jobs.map((job) => {
      const jobApplications = applications.filter((app) => app.jobId === job.id);
      const total = jobApplications.length;
      const shortlisted = jobApplications.filter((app) => app.status === 'ACCEPTED' || app.status === 'HIRED').length;
      const pending = jobApplications.filter((app) => app.status === 'PENDING').length;
      const interviews = jobApplications.filter((app) => Boolean(app.interview)).length;
      const lastApplicationDate = jobApplications.reduce<string | null>((latest, app) => {
        const createdAt = typeof app.createdAt === 'string' ? app.createdAt : app.createdAt.toISOString();
        if (!latest || createdAt > latest) {
          return createdAt;
        }
        return latest;
      }, null);

      return {
        job,
        total,
        shortlisted,
        pending,
        interviews,
        lastApplicationDate,
      };
    });
  }, [jobs, applications]);

  const filteredSummaries = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return jobSummaries.filter((summary) => {
      const matchesSearch =
        normalizedSearch.length === 0 ||
        summary.job.title.toLowerCase().includes(normalizedSearch) ||
        summary.job.location.toLowerCase().includes(normalizedSearch);

      let matchesStatus = true;
      if (statusFilter === 'pending') {
        matchesStatus = summary.pending > 0;
      } else if (statusFilter === 'shortlisted') {
        matchesStatus = summary.shortlisted > 0;
      } else if (statusFilter === 'interviews') {
        matchesStatus = summary.interviews > 0;
      }

      return matchesSearch && matchesStatus;
    });
  }, [jobSummaries, searchTerm, statusFilter]);

  const emptyState = jobs.length === 0;

  return (
    <div className="space-y-10">
      <EmployerPageHero
        title={
          <span>
            Welcome back,{' '}
            <span className="gradient-text">
              {employer?.companyName || 'Company'}
            </span>
          </span>
        }
        subtitle="Manage your job postings and review applications"
        actions={
          <>
            <button className="btn btn-outline btn-md">
              <Download className="w-4 h-4" />
              Export
            </button>
            <Link href="/employer/create-job" className="btn btn-primary btn-md">
              <Building className="w-4 h-4" />
              Post New Job
            </Link>
          </>
        }
        bottomSlot={
          <div className="flex border-b border-border">
            <Link
              href="/employer"
              className="px-4 py-2 font-medium border-b-2 border-transparent text-muted-foreground hover:text-foreground transition-colors"
            >
              <BarChart3 className="w-4 h-4 inline mr-2" />
              Overview
            </Link>
            <span className="px-4 py-2 font-medium border-b-2 border-primary text-primary flex items-center gap-2 cursor-default select-none">
              <Users className="w-4 h-4" />
              Applications
              {overallStats.total > 0 && (
                <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
                  {overallStats.total}
                </span>
              )}
            </span>
          </div>
        }
      />

      {!emptyState && (
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="card p-4">
            <p className="text-sm text-muted-foreground">Applications</p>
            <p className="text-3xl font-semibold text-foreground">{overallStats.total}</p>
          </div>
          <div className="card p-4">
            <p className="text-sm text-muted-foreground">Shortlisted</p>
            <p className="text-3xl font-semibold text-green-600">{overallStats.shortlisted}</p>
          </div>
          <div className="card p-4">
            <p className="text-sm text-muted-foreground">Pending Review</p>
            <p className="text-3xl font-semibold text-amber-500">{overallStats.pending}</p>
          </div>
          <div className="card p-4">
            <p className="text-sm text-muted-foreground">Interviews Scheduled</p>
            <p className="text-3xl font-semibold text-primary">{overallStats.withInterviews}</p>
          </div>
        </section>
      )}

      {emptyState ? (
        <div className="card p-12 text-center space-y-4">
          <Users className="w-12 h-12 text-muted-foreground mx-auto" />
          <h2 className="text-xl font-semibold text-foreground">No job postings yet</h2>
          <p className="text-muted-foreground">
            Post a role to start receiving high-quality applications with PhoenixHired.
          </p>
          <Link href="/employer/create-job" className="btn btn-primary btn-md inline-flex items-center gap-2">
            <Briefcase className="h-4 w-4" />
            Create Your First Job
          </Link>
        </div>
      ) : (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-foreground">Job pipelines</h3>
              <p className="text-sm text-muted-foreground">
                Track submissions, shortlist progress, and interview momentum per role.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search by title or location"
                  className="input pl-4 pr-10 w-64"
                />
                <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              </div>
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value as typeof statusFilter)}
                className="input w-44"
              >
                <option value="all">All status</option>
                <option value="pending">Pending review</option>
                <option value="shortlisted">Shortlisted</option>
                <option value="interviews">Interviews scheduled</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {filteredSummaries.length === 0 && (
              <div className="card p-8 text-center text-muted-foreground">
                No roles match your filters. Try adjusting your search or reset the filters.
              </div>
            )}
            {filteredSummaries.map((summary) => (
              <div key={summary.job.id} className="card p-6 shadow-sm">
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div>
                    <p className="text-sm uppercase tracking-wide text-muted-foreground">
                      {summary.job.location}
                    </p>
                    <h4 className="text-2xl font-semibold text-foreground">{summary.job.title}</h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      {summary.total} applications · {summary.shortlisted} shortlisted
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => router.push(`/employer/${encodeJobTitle(summary.job.title)}`)}
                    className="btn btn-outline btn-sm inline-flex items-center gap-2"
                  >
                    View applicants
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-lg border border-border/60 p-3">
                    <p className="text-xs uppercase tracking-wide text-muted-foreground flex items-center gap-2">
                      <Users className="h-3.5 w-3.5" />
                      Pending review
                    </p>
                    <p className="text-lg font-semibold text-foreground">{summary.pending}</p>
                  </div>
                  <div className="rounded-lg border border-border/60 p-3">
                    <p className="text-xs uppercase tracking-wide text-muted-foreground flex items-center gap-2">
                      <CheckCircle className="h-3.5 w-3.5 text-green-500" />
                      Shortlisted
                    </p>
                    <p className="text-lg font-semibold text-green-600">{summary.shortlisted}</p>
                  </div>
                  <div className="rounded-lg border border-border/60 p-3">
                    <p className="text-xs uppercase tracking-wide text-muted-foreground flex items-center gap-2">
                      <Target className="h-3.5 w-3.5 text-primary" />
                      Interviews
                    </p>
                    <p className="text-lg font-semibold text-primary">{summary.interviews}</p>
                  </div>
                  <div className="rounded-lg border border-border/60 p-3">
                    <p className="text-xs uppercase tracking-wide text-muted-foreground flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5" />
                      Last application
                    </p>
                    <p className="text-lg font-semibold text-foreground">
                      {formatDate(summary.lastApplicationDate) ?? 'No submissions yet'}
                    </p>
                  </div>
                </div>

                {summary.interviews > 0 && (
                  <div className="mt-4 flex items-center gap-3 rounded-lg border border-primary/30 bg-primary/5 p-3 text-sm text-muted-foreground">
                    <CalendarDays className="h-4 w-4 text-primary" />
                    <span>
                      {summary.interviews} interview
                      {summary.interviews === 1 ? '' : 's'} scheduled. Dive into the role to join or reschedule.
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
