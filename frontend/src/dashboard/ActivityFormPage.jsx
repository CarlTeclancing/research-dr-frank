import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import DashboardLayout from './DashboardLayout';
import Toast from '../components/Toast';
import { useToast } from '../hooks/useToast';
import api, { getImageUrl } from '../utils/api';

const INITIAL_FORM = {
  title: '',
  description: '',
  category_id: '',
  event_date: '',
  event_time: '',
  location: '',
  status: 'draft',
  is_featured: false,
  external_url: '',
};

export default function ActivityFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);

  const navigate = useNavigate();
  const { toasts, success, error } = useToast();

  const fileRef = useRef(null);

  const [form, setForm] = useState(INITIAL_FORM);
  const [categories, setCategories] = useState([]);

  const [loadingEvent, setLoadingEvent] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [coverFile, setCoverFile] = useState(null);
  const [preview, setPreview] = useState(null);

  const [errors, setErrors] = useState({});

  // ============================================
  // CLEAN UP IMAGE PREVIEW
  // ============================================

  useEffect(() => {
    return () => {
      if (preview?.startsWith('blob:')) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  // ============================================
  // FETCH CATEGORIES
  // ============================================

  useEffect(() => {
    api.get('/activities/categories')
      .then((response) => {
        if (response.data.success) {
          setCategories(response.data.categories || []);
        }
      })
      .catch(() => {
        error('Failed to load activity categories.');
      });
  }, [error]);

  // ============================================
  // FETCH EVENT FOR EDITING
  // ============================================

  useEffect(() => {
    if (!isEdit) return;

    api.get('/activities/admin/events', {
      params: {
        limit: 100,
        offset: 0,
      },
    })
      .then((response) => {
        const event = (response.data.events || []).find(
          (item) => String(item.id) === String(id)
        );

        if (!event) {
          throw new Error('Event not found.');
        }

        setForm({
          title: event.title || '',
          description: event.description || '',
          category_id: event.category_id || '',
          event_date: String(event.event_date || '').slice(0, 10),
          event_time: event.event_time
            ? String(event.event_time).slice(0, 5)
            : '',
          location: event.location || '',
          status: event.status || 'draft',
          is_featured: Boolean(Number(event.is_featured)),
          external_url: event.external_url || '',
        });

        if (event.cover_image_url) {
          setPreview(getImageUrl(event.cover_image_url));
        }
      })
      .catch((err) => {
        error(err.message || 'Failed to load event.');
        navigate('/dashboard/activities');
      })
      .finally(() => {
        setLoadingEvent(false);
      });
  }, [error, id, isEdit, navigate]);

  // ============================================
  // FORM HANDLERS
  // ============================================

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
    }));

    if (errors[name]) {
      setErrors((previous) => ({
        ...previous,
        [name]: '',
      }));
    }
  };

  // ============================================
  // VALIDATION
  // ============================================

  const validate = () => {
    const validationErrors = {};

    if (!form.title.trim()) {
      validationErrors.title = 'Event title is required.';
    }

    if (!form.description.trim()) {
      validationErrors.description = 'Event description is required.';
    }

    if (!form.event_date) {
      validationErrors.event_date = 'Event date is required.';
    } else if (!/^\d{4}-\d{2}-\d{2}$/.test(form.event_date)) {
      validationErrors.event_date = 'Enter a valid event date.';
    }

    if (form.external_url) {
      try {
        const url = new URL(form.external_url);

        if (!['http:', 'https:'].includes(url.protocol)) {
          validationErrors.external_url = 'Enter a valid HTTP or HTTPS URL.';
        }
      } catch {
        validationErrors.external_url = 'Enter a valid URL.';
      }
    }

    return validationErrors;
  };

  // ============================================
  // COVER IMAGE SELECTION
  // ============================================

  const handleCoverSelection = (file) => {
    if (!file) return;

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
    ];

    if (!allowedTypes.includes(file.type)) {
      error('Only JPG, PNG, GIF and WebP images are allowed.');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      error('Cover photograph must be under 10MB.');
      return;
    }

    setCoverFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const removeCoverSelection = () => {
    setCoverFile(null);
    setPreview(null);

    if (fileRef.current) {
      fileRef.current.value = '';
    }
  };

  // ============================================
  // UPLOAD EVENT COVER
  // ============================================

  const uploadCover = async (eventId) => {
    if (!coverFile) return;

    const formData = new FormData();
    formData.append('image', coverFile);

    setUploading(true);

    try {
      await api.put(
        `/activities/admin/events/${eventId}/cover`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      success('Cover photograph uploaded successfully.');
    } finally {
      setUploading(false);
    }
  };

  // ============================================
  // SUBMIT FORM
  // ============================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validate();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSaving(true);

    const payload = {
      ...form,
      category_id: form.category_id || null,
      event_time: form.event_time || null,
      location: form.location.trim() || null,
      external_url: form.external_url.trim() || null,
      is_featured: form.is_featured ? 1 : 0,
    };

    try {
      let response;

      if (isEdit) {
        response = await api.put(
          `/activities/admin/events/${id}`,
          payload
        );
      } else {
        response = await api.post(
          '/activities/admin/events',
          payload
        );
      }

      const savedEventId = response.data.event.id;

      if (coverFile) {
        try {
          await uploadCover(savedEventId);
        } catch (uploadError) {
          error(
            uploadError.response?.data?.message ||
            'Event saved, but cover upload failed. You can retry from the edit page.'
          );

          setTimeout(() => {
            navigate(`/dashboard/activities/edit/${savedEventId}`);
          }, 2000);

          return;
        }
      }

      success(
        isEdit
          ? 'Event updated successfully.'
          : 'Event created successfully.'
      );

      setTimeout(() => {
        navigate('/dashboard/activities');
      }, 1200);

    } catch (err) {
      error(
        err.response?.data?.message ||
        'Failed to save event.'
      );
    } finally {
      setSaving(false);
    }
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (loadingEvent) {
    return (
      <DashboardLayout>
        <div className="flex justify-center py-20">
          <div
            className="w-10 h-10 rounded-full border-2 animate-spin"
            style={{
              borderColor: '#45b85f',
              borderTopColor: 'transparent',
            }}
          />
        </div>
      </DashboardLayout>
    );
  }

  // ============================================
  // RENDER
  // ============================================

  return (
    <DashboardLayout>
      <Toast toasts={toasts} />

      <div className="max-w-5xl">

        {/* PAGE HEADER */}

        <div className="flex items-center justify-between mb-8 gap-4">
          <div>
            <h1
              className="font-display font-bold text-2xl"
              style={{ color: '#0f172a' }}
            >
              {isEdit ? 'Edit Event' : 'Create Event'}
            </h1>

            <p
              className="text-sm mt-1"
              style={{ color: '#94a3b8' }}
            >
              {isEdit
                ? `Editing: ${form.title}`
                : 'Add a new CoReCe event or activity.'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate('/dashboard/activities')}
            className="btn-outline text-sm"
          >
            Back
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">

            {/* MAIN FORM */}

            <div className="lg:col-span-2 space-y-4 sm:space-y-5">

              {/* EVENT TITLE */}

              <div className="card-flat p-6">
                <label className="label-light">
                  Event Title *
                </label>

                <input
                  name="title"
                  className="input-light"
                  style={{
                    fontSize: '1.05rem',
                    fontWeight: 500,
                  }}
                  placeholder="Enter event title..."
                  value={form.title}
                  onChange={handleChange}
                />

                {errors.title && (
                  <p className="text-xs mt-1 text-red-600">
                    {errors.title}
                  </p>
                )}
              </div>

              {/* DESCRIPTION */}

              <div className="card-flat p-6">
                <label className="label-light">
                  Event Description *
                </label>

                <textarea
                  name="description"
                  className="textarea-light"
                  rows={12}
                  style={{
                    minHeight: '260px',
                    lineHeight: 1.7,
                  }}
                  placeholder="Describe the event, its purpose, activities and outcomes..."
                  value={form.description}
                  onChange={handleChange}
                />

                {errors.description && (
                  <p className="text-xs mt-1 text-red-600">
                    {errors.description}
                  </p>
                )}
              </div>

              {/* EVENT DETAILS */}

              <div className="card-flat p-6">
                <h3 className="label-light mb-5">
                  Event Information
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                  <div>
                    <label className="label-light">
                      Event Date *
                    </label>

                    <input
                      type="date"
                      name="event_date"
                      className="input-light"
                      value={form.event_date}
                      onChange={handleChange}
                    />

                    {errors.event_date && (
                      <p className="text-xs mt-1 text-red-600">
                        {errors.event_date}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="label-light">
                      Event Time
                    </label>

                    <input
                      type="time"
                      name="event_time"
                      className="input-light"
                      value={form.event_time}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="label-light">
                      Location
                    </label>

                    <input
                      name="location"
                      className="input-light"
                      placeholder="Enter event location..."
                      value={form.location}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="label-light">
                      External URL (optional)
                    </label>

                    <input
                      type="url"
                      name="external_url"
                      className="input-light"
                      placeholder="https://..."
                      value={form.external_url}
                      onChange={handleChange}
                    />

                    {errors.external_url && (
                      <p className="text-xs mt-1 text-red-600">
                        {errors.external_url}
                      </p>
                    )}
                  </div>

                </div>
              </div>

            </div>

            {/* SIDEBAR */}

            <div className="space-y-5">

              {/* PUBLISH SETTINGS */}

              <div className="card-flat p-5">
                <h3 className="label-light mb-4">
                  Publish Settings
                </h3>

                <div className="space-y-4">

                  <div>
                    <label className="label-light">
                      Status
                    </label>

                    <select
                      name="status"
                      className="select-light"
                      value={form.status}
                      onChange={handleChange}
                    >
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                    </select>

                    <p className="text-xs mt-1 text-slate-400">
                      Draft events are not visible on the public page.
                    </p>
                  </div>

                  <div>
                    <label className="label-light">
                      Category
                    </label>

                    <select
                      name="category_id"
                      className="select-light"
                      value={form.category_id}
                      onChange={handleChange}
                    >
                      <option value="">Uncategorized</option>

                      {categories.map((category) => (
                        <option
                          key={category.id}
                          value={category.id}
                        >
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      name="is_featured"
                      checked={form.is_featured}
                      onChange={handleChange}
                      className="w-4 h-4 accent-green-600"
                    />

                    <span className="text-sm font-medium text-slate-600">
                      Feature this event
                    </span>
                  </label>

                </div>

                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="btn-primary w-full justify-center mt-6 text-sm"
                  style={{
                    opacity: saving || uploading ? 0.7 : 1,
                  }}
                >
                  {saving
                    ? 'Saving...'
                    : isEdit
                      ? 'Update Event'
                      : 'Create Event'}
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/dashboard/activities')}
                  className="btn-outline w-full justify-center mt-3 text-sm"
                >
                  Cancel
                </button>
              </div>

              {/* COVER IMAGE */}

              <div className="card-flat p-5">
                <h3 className="label-light mb-3">
                  Event Cover Photograph
                </h3>

                {preview ? (
                  <div className="relative">
                    <img
                      src={preview}
                      alt="Event cover preview"
                      className="w-full h-44 object-cover rounded-lg mb-2"
                    />

                    <button
                      type="button"
                      onClick={removeCoverSelection}
                      className="absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold"
                      style={{
                        background: '#ef4444',
                        color: 'white',
                        border: 'none',
                        cursor: 'pointer',
                      }}
                      aria-label="Remove selected cover"
                    >
                      ×
                    </button>
                  </div>
                ) : (
                  <div
                    className="rounded-xl border-2 border-dashed p-6 text-center cursor-pointer transition-all"
                    style={{
                      borderColor: '#45b85f',
                      background: '#f0fdf4',
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      handleCoverSelection(e.dataTransfer.files?.[0]);
                    }}
                    onDragOver={(e) => e.preventDefault()}
                    onClick={() => fileRef.current?.click()}
                  >
                    <div
                      className="text-3xl mb-2"
                      style={{ color: '#45b85f' }}
                    >
                      +
                    </div>

                    <p className="text-sm font-medium text-slate-600">
                      Drop photograph or click to upload
                    </p>

                    <p className="text-xs mt-1 text-slate-400">
                      JPG, PNG, GIF, WebP - maximum 10MB
                    </p>
                  </div>
                )}

                <input
                  ref={fileRef}
                  type="file"
                  accept="image/jpeg,image/png,image/gif,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    handleCoverSelection(e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />

                {uploading && (
                  <p className="text-xs text-green-700 mt-3">
                    Uploading cover photograph...
                  </p>
                )}

                <p className="text-xs text-slate-400 mt-3">
                  The cover photograph is displayed as the main image
                  for this event. You can manage additional photographs
                  separately after saving the event.
                </p>
              </div>

            </div>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
