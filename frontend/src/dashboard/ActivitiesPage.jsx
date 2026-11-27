import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from './DashboardLayout';
import Toast from '../components/Toast';
import { useToast } from '../hooks/useToast';
import api, { getImageUrl } from '../utils/api';

const LIMIT = 12;

const formatDate = (date) => {
  if (!date) return 'Date not specified';

  const value = String(date).slice(0, 10);
  const [year, month, day] = value.split('-');

  const parsed = new Date(Number(year), Number(month) - 1, Number(day));

  return parsed.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const formatTime = (time) => {
  if (!time) return null;

  const [hours, minutes] = String(time).split(':');
  const date = new Date();

  date.setHours(Number(hours), Number(minutes), 0, 0);

  return date.toLocaleTimeString('en-GB', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
};

const StatCard = ({ title, value, description, icon, iconBg }) => (
  <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <h3 className="text-3xl font-bold text-slate-800 mt-2">{value}</h3>
        <p className="text-xs text-slate-400 mt-1">{description}</p>
      </div>

      <div
        className={`w-12 h-12 rounded-xl flex items-center justify-center ${iconBg}`}
      >
        {icon}
      </div>
    </div>
  </div>
);

const ActivitiesPage = () => {
  const { toasts, error: showError, success: showSuccess } = useToast();

  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]);

  const [stats, setStats] = useState({
    total: 0,
    published: 0,
    drafts: 0,
  });

  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [deletingId, setDeletingId] = useState(null);
  const [eventToDelete, setEventToDelete] = useState(null);

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('newest');

  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const totalPages = Math.max(1, Math.ceil(total / LIMIT));

  // ============================================
  // FETCH EVENTS
  // ============================================

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    setPageError('');

    try {
      const params = {
        limit: LIMIT,
        offset: (page - 1) * LIMIT,
        sort,
      };

      if (search.trim()) params.search = search.trim();
      if (status) params.status = status;
      if (category) params.category = category;

      const response = await api.get('/activities/admin/events', {
        params,
      });

      if (!response.data.success) {
        throw new Error(
          response.data.message || 'Unable to retrieve activities.',
        );
      }

      setEvents(response.data.events || []);
      setTotal(Number(response.data.total) || 0);
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.message ||
        'Unable to load activities.';

      setPageError(message);
      setEvents([]);
      setTotal(0);
      showError(message);
    } finally {
      setLoading(false);
    }
  }, [page, search, status, category, sort, showError]);

  // ============================================
  // FETCH DASHBOARD STATISTICS
  // ============================================

  const fetchStats = useCallback(async () => {
    try {
      const [allResponse, publishedResponse, draftResponse] = await Promise.all(
        [
          api.get('/activities/admin/events', {
            params: { limit: 1, offset: 0 },
          }),
          api.get('/activities/admin/events', {
            params: { status: 'published', limit: 1, offset: 0 },
          }),
          api.get('/activities/admin/events', {
            params: { status: 'draft', limit: 1, offset: 0 },
          }),
        ],
      );

      setStats({
        total: Number(allResponse.data.total) || 0,
        published: Number(publishedResponse.data.total) || 0,
        drafts: Number(draftResponse.data.total) || 0,
      });
    } catch (err) {
      console.error('Unable to retrieve activity statistics:', err);
    }
  }, []);

  // ============================================
  // FETCH CATEGORIES
  // ============================================

  const fetchCategories = useCallback(async () => {
    try {
      const response = await api.get('/activities/categories');

      if (response.data.success) {
        setCategories(response.data.categories || []);
      }
    } catch (err) {
      console.error('Unable to retrieve activity categories:', err);
    }
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  useEffect(() => {
    fetchStats();
    fetchCategories();
  }, [fetchStats, fetchCategories]);

  // ============================================
  // DELETE EVENT
  // ============================================

 const handleDeleteEvent = async () => {
   if (!eventToDelete) return;

   const event = eventToDelete;

   setDeletingId(event.id);

   try {
     const response = await api.delete(`/activities/admin/events/${event.id}`);

     if (!response.data.success) {
       throw new Error(response.data.message || 'Unable to delete this event.');
     }

     showSuccess(response.data.message || 'Event deleted successfully.');

     setEventToDelete(null);

     await fetchStats();

     // Move to the previous page if this was the last event.
     if (events.length === 1 && page > 1) {
       setPage((current) => Math.max(1, current - 1));
     } else {
       await fetchEvents();
     }
   } catch (err) {
     const message =
       err.response?.data?.message ||
       err.message ||
       'Unable to delete this event.';

     showError(message);
   } finally {
     setDeletingId(null);
   }
 };
  // ============================================
  // FILTER HANDLERS
  // ============================================

  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleStatusChange = (value) => {
    setStatus(value);
    setPage(1);
  };

  const handleCategoryChange = (value) => {
    setCategory(value);
    setPage(1);
  };

  const handleSortChange = (value) => {
    setSort(value);
    setPage(1);
  };

  const resetFilters = () => {
    setSearch('');
    setStatus('');
    setCategory('');
    setSort('newest');
    setPage(1);
  };

  const hasFilters = search || status || category || sort !== 'newest';

  // ============================================
  // RENDER
  // ============================================

  return (
    <DashboardLayout>
      <Toast toasts={toasts} />

      {/* DELETE CONFIRMATION MODAL */}

      {eventToDelete && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
          onClick={() => {
            if (deletingId === null) {
              setEventToDelete(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-event-title"
            aria-describedby="delete-event-description"
            className="w-full max-w-md rounded-2xl bg-white shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* MODAL HEADER */}

            <div className="flex items-center gap-4 p-6 border-b border-slate-100">
              <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                <svg
                  className="w-6 h-6"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M12 9v4m0 4h.01" />
                  <path d="M10.3 3.9 1.8 18.5A2 2 0 0 0 3.5 21h17a2 2 0 0 0 1.7-2.5L13.7 3.9a2 2 0 0 0-3.4 0Z" />
                </svg>
              </div>

              <div>
                <h2
                  id="delete-event-title"
                  className="text-lg font-bold text-slate-800"
                >
                  Delete Event
                </h2>

                <p className="text-sm text-slate-500 mt-1">
                  Confirm this action before proceeding.
                </p>
              </div>
            </div>

            {/* MODAL BODY */}

            <div className="p-6">
              <p
                id="delete-event-description"
                className="text-sm text-slate-600 leading-relaxed"
              >
                Are you sure you want to permanently delete{' '}
                <span className="font-semibold text-slate-800">
                  {eventToDelete.title}
                </span>
                ?
              </p>

              <div className="mt-4 p-4 rounded-lg bg-red-50 border border-red-100">
                <p className="text-sm text-red-700">
                  This action will also delete all photographs associated with
                  this event. This action cannot be undone.
                </p>
              </div>

              {/* MODAL ACTIONS */}

              <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setEventToDelete(null)}
                  disabled={deletingId !== null}
                  className="px-5 py-2.5 rounded-lg border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50 transition disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleDeleteEvent}
                  disabled={deletingId !== null}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-red-600 text-white text-sm font-semibold hover:bg-red-700 transition disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {deletingId !== null ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    'Yes, Delete Event'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-6">
        {/* PAGE HEADER */}

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-green-700 mb-1">
              Content Management
            </p>

            <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">
              Event & Activities
            </h1>

            <p className="text-sm text-slate-500 mt-2">
              Manage events, activities and their photographs.
            </p>
          </div>

          <Link
            to="/dashboard/activities/new"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg text-white font-semibold text-sm shadow-sm transition hover:opacity-90"
            style={{ backgroundColor: '#2b9348' }}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-5 h-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
            Create Event
          </Link>
        </div>

        {/* STATISTICS */}

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          <StatCard
            title="Total Events"
            value={stats.total}
            description="All registered events"
            iconBg="bg-green-50 text-green-700"
            icon={
              <svg
                className="w-6 h-6"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <rect x="3" y="4" width="18" height="17" rx="2" />
                <path d="M16 2v4M8 2v4M3 10h18" />
              </svg>
            }
          />

          <StatCard
            title="Published Events"
            value={stats.published}
            description="Visible to the public"
            iconBg="bg-blue-50 text-blue-700"
            icon={
              <svg
                className="w-6 h-6"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M20 6L9 17l-5-5" />
                <circle cx="12" cy="12" r="10" />
              </svg>
            }
          />

          <StatCard
            title="Draft Events"
            value={stats.drafts}
            description="Not yet published"
            iconBg="bg-amber-50 text-amber-700"
            icon={
              <svg
                className="w-6 h-6"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <path d="M14 2v6h6M8 13h8M8 17h8" />
              </svg>
            }
          />
        </div>

        {/* EVENTS SECTION */}

        <div className="bg-white rounded-xl border border-slate-100 shadow-sm">
          {/* SECTION HEADER */}

          <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Manage Events
              </h2>

              <p className="text-sm text-slate-500 mt-1">
                Browse and manage your registered activities.
              </p>
            </div>

            <Link
              to="/dashboard/activities/categories"
              className="text-sm font-semibold text-green-700 hover:text-green-800"
            >
              Manage Categories →
            </Link>
          </div>

          {/* FILTERS */}

          <div className="p-5 border-b border-slate-100">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
              {/* SEARCH */}

              <div className="relative xl:col-span-2">
                <svg
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.35-4.35" />
                </svg>

                <input
                  type="search"
                  value={search}
                  onChange={(e) => handleSearch(e.target.value)}
                  placeholder="Search title, description or location..."
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-green-100 focus:border-green-500"
                />
              </div>

              {/* STATUS */}

              <select
                value={status}
                onChange={(e) => handleStatusChange(e.target.value)}
                className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-600 outline-none focus:ring-2 focus:ring-green-100 focus:border-green-500"
              >
                <option value="">All Statuses</option>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>

              {/* CATEGORY */}

              <select
                value={category}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-600 outline-none focus:ring-2 focus:ring-green-100 focus:border-green-500"
              >
                <option value="">All Categories</option>

                {categories.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 mt-4">
              <div className="flex items-center gap-2">
                <label
                  htmlFor="activity-sort"
                  className="text-sm text-slate-500"
                >
                  Sort:
                </label>

                <select
                  id="activity-sort"
                  value={sort}
                  onChange={(e) => handleSortChange(e.target.value)}
                  className="px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 outline-none focus:border-green-500"
                >
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                </select>
              </div>

              {hasFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-sm font-medium text-red-600 hover:text-red-700"
                >
                  Reset filters
                </button>
              )}
            </div>
          </div>

          {/* EVENT COUNT */}

          <div className="px-5 py-3 bg-slate-50 border-b border-slate-100">
            <p className="text-sm text-slate-500">
              Showing{' '}
              <span className="font-semibold text-slate-700">
                {events.length}
              </span>{' '}
              of <span className="font-semibold text-slate-700">{total}</span>{' '}
              events
            </p>
          </div>

          {/* LOADING */}

          {loading && (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="w-10 h-10 border-4 border-green-100 border-t-green-600 rounded-full animate-spin" />

              <p className="text-sm text-slate-500 mt-4">
                Loading activities...
              </p>
            </div>
          )}

          {/* ERROR */}

          {!loading && pageError && (
            <div className="flex flex-col items-center justify-center text-center py-16 px-5">
              <div className="w-14 h-14 rounded-full bg-red-50 text-red-500 flex items-center justify-center mb-4">
                <svg
                  className="w-7 h-7"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 8v4m0 4h.01" />
                </svg>
              </div>

              <h3 className="text-lg font-semibold text-slate-800">
                Unable to load activities
              </h3>

              <p className="text-sm text-slate-500 mt-2 max-w-md">
                {pageError}
              </p>

              <button
                type="button"
                onClick={() => {
                  fetchEvents();
                  fetchStats();
                }}
                className="mt-5 px-5 py-2.5 rounded-lg text-white text-sm font-semibold"
                style={{ backgroundColor: '#2b9348' }}
              >
                Try Again
              </button>
            </div>
          )}

          {/* EMPTY STATE */}

          {!loading && !pageError && events.length === 0 && (
            <div className="flex flex-col items-center justify-center text-center py-20 px-5">
              <div className="w-16 h-16 rounded-full bg-green-50 text-green-600 flex items-center justify-center mb-4">
                <svg
                  className="w-8 h-8"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                >
                  <rect x="3" y="4" width="18" height="17" rx="2" />
                  <path d="M16 2v4M8 2v4M3 10h18" />
                  <path d="M12 14v4m-2-2h4" />
                </svg>
              </div>

              <h3 className="text-lg font-bold text-slate-800">
                {hasFilters ? 'No matching activities' : 'No activities yet'}
              </h3>

              <p className="text-sm text-slate-500 mt-2 max-w-sm">
                {hasFilters
                  ? 'Try changing your search or filters to find activities.'
                  : 'Create your first event to start documenting CoReCe activities.'}
              </p>

              {hasFilters ? (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-5 text-sm font-semibold text-green-700 hover:text-green-800"
                >
                  Clear filters
                </button>
              ) : (
                <Link
                  to="/dashboard/activities/new"
                  className="mt-5 px-5 py-2.5 rounded-lg text-white text-sm font-semibold"
                  style={{ backgroundColor: '#2b9348' }}
                >
                  Create First Event
                </Link>
              )}
            </div>
          )}

          {/* EVENT CARDS */}

          {!loading && !pageError && events.length > 0 && (
            <div className="p-5 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {events.map((event) => {
                const cover = getImageUrl(event.cover_image_url);
                const isDeleting = deletingId === event.id;

                return (
                  <div
                    key={event.id}
                    className="border border-slate-100 rounded-xl overflow-hidden hover:shadow-md transition-shadow bg-white"
                  >
                    {/* COVER */}

                    <div className="relative h-48 bg-slate-100">
                      {cover ? (
                        <img
                          src={cover}
                          alt={event.title}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-slate-400">
                          <svg
                            className="w-12 h-12 mb-2"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                          >
                            <rect x="3" y="3" width="18" height="18" rx="2" />
                            <circle cx="8.5" cy="8.5" r="1.5" />
                            <path d="m21 15-5-5L5 21" />
                          </svg>
                          <span className="text-xs">No cover photograph</span>
                        </div>
                      )}

                      <div className="absolute top-3 left-3">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            event.status === 'published'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-amber-100 text-amber-700'
                          }`}
                        >
                          {event.status === 'published' ? 'Published' : 'Draft'}
                        </span>
                      </div>

                      {Number(event.is_featured) === 1 && (
                        <div className="absolute top-3 right-3">
                          <span className="px-3 py-1 rounded-full bg-white text-amber-600 text-xs font-semibold shadow-sm">
                            ★ Featured
                          </span>
                        </div>
                      )}
                    </div>

                    {/* EVENT DETAILS */}

                    <div className="p-4">
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="text-xs font-medium text-green-700 bg-green-50 px-2.5 py-1 rounded-md">
                          {event.category_name || 'Uncategorized'}
                        </span>

                        <span className="text-xs text-slate-400">
                          {Number(event.image_count) || 0} photographs
                        </span>
                      </div>

                      <h3 className="font-bold text-slate-800 text-lg line-clamp-1">
                        {event.title}
                      </h3>

                      <p className="text-sm text-slate-500 mt-2 line-clamp-2 min-h-10">
                        {event.description}
                      </p>

                      <div className="space-y-2 mt-4">
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                          <svg
                            className="w-4 h-4 text-green-600 shrink-0"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <rect x="3" y="4" width="18" height="17" rx="2" />
                            <path d="M16 2v4M8 2v4M3 10h18" />
                          </svg>

                          <span>{formatDate(event.event_date)}</span>

                          {event.event_time && (
                            <span>· {formatTime(event.event_time)}</span>
                          )}
                        </div>

                        {event.location && (
                          <div className="flex items-center gap-2 text-sm text-slate-500">
                            <svg
                              className="w-4 h-4 text-green-600 shrink-0"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                            >
                              <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                              <circle cx="12" cy="10" r="2.5" />
                            </svg>

                            <span className="line-clamp-1">
                              {event.location}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* ACTIONS */}

                      <div className="grid grid-cols-2 gap-2 mt-5 pt-4 border-t border-slate-100">
                        <Link
                          to={`/dashboard/activities/edit/${event.id}`}
                          className="flex items-center justify-center gap-2 py-2.5 rounded-lg border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50 transition"
                        >
                          <svg
                            className="w-4 h-4"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path d="m16 4 4 4M4 20l4-.8L19 8a2.8 2.8 0 0 0-4-4L4 15z" />
                          </svg>
                          Edit Event
                        </Link>

                        <Link
                          to={`/dashboard/activities/${event.id}/images`}
                          className="flex items-center justify-center gap-2 py-2.5 rounded-lg text-white text-sm font-semibold hover:opacity-90 transition"
                          style={{ backgroundColor: '#2b9348' }}
                        >
                          <svg
                            className="w-4 h-4"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <rect x="3" y="3" width="18" height="18" rx="2" />
                            <circle cx="8.5" cy="8.5" r="1.5" />
                            <path d="m21 15-5-5L5 21" />
                          </svg>
                          Photographs
                        </Link>

                        <button
                          type="button"
                          onClick={() => setEventToDelete(event)}
                          disabled={deletingId !== null}
                          className="col-span-2 flex items-center justify-center gap-2 py-2.5 rounded-lg border border-red-200 text-red-600 text-sm font-semibold hover:bg-red-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isDeleting ? (
                            <>
                              <span className="w-4 h-4 border-2 border-red-300 border-t-red-600 rounded-full animate-spin" />
                              Deleting Event...
                            </>
                          ) : (
                            <>
                              <svg
                                className="w-4 h-4"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                              >
                                <path d="M3 6h18M8 6V4h8v2m-9 0 1 14h8l1-14M10 11v5m4-5v5" />
                              </svg>
                              Delete Event
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* PAGINATION */}

          {!loading && !pageError && totalPages > 1 && (
            <div className="px-5 py-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-sm text-slate-500">
                Page {page} of {totalPages}
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page === 1}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-600 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50"
                >
                  Previous
                </button>

                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() =>
                    setPage((current) => Math.min(totalPages, current + 1))
                  }
                  className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-600 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ActivitiesPage;
