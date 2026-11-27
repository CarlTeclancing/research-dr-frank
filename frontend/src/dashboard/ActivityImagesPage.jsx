import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import DashboardLayout from './DashboardLayout';
import Toast from '../components/Toast';
import { useToast } from '../hooks/useToast';
import api, { getImageUrl } from '../utils/api';

const MAX_FILES = 20;

export default function ActivityImagesPage() {
  const { id } = useParams();
  const fileInputRef = useRef(null);
  const coverInputRef = useRef(null);

  const { toasts, success, error: showError } = useToast();

  const [event, setEvent] = useState(null);
  const [images, setImages] = useState([]);

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [savingImage, setSavingImage] = useState(null);
  const [deletingImage, setDeletingImage] = useState(null);
  const [savingOrder, setSavingOrder] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);

  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [coverFile, setCoverFile] = useState(null);

  const [editingImage, setEditingImage] = useState(null);

  // ============================================
  // LOAD EVENT AND PHOTOGRAPHS
  // ============================================

  const loadImages = async (showLoader = true) => {
    if (showLoader) setLoading(true);

    try {
      const [imagesResponse, eventsResponse] = await Promise.all([
        api.get(`/activities/admin/events/${id}/images`),
        api.get('/activities/admin/events', {
          params: {
            limit: 100,
            offset: 0,
          },
        }),
      ]);

      const loadedImages = imagesResponse.data.images || [];

      setImages(
        [...loadedImages].sort(
          (a, b) => Number(a.display_order) - Number(b.display_order),
        ),
      );

      const foundEvent = (eventsResponse.data.events || []).find(
        (item) => String(item.id) === String(id),
      );

      setEvent(foundEvent || null);
    } catch (err) {
      console.error('Unable to load event photographs:', err);

      showError(
        err.response?.data?.message || 'Unable to load event photographs.',
      );
    } finally {
      if (showLoader) setLoading(false);
    }
  };

  useEffect(() => {
    loadImages();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // ============================================
  // SELECT PHOTOGRAPHS
  // ============================================

  const handleFileSelection = (e) => {
    const files = Array.from(e.target.files || []);

    if (!files.length) return;

    const validFiles = files.filter((file) => file.type.startsWith('image/'));

    if (validFiles.length !== files.length) {
      showError('Only image files are allowed.');
    }

    if (!validFiles.length) return;

    if (validFiles.length > MAX_FILES) {
      showError(
        `You can upload a maximum of ${MAX_FILES} photographs at once.`,
      );
      return;
    }

    setSelectedFiles(validFiles);

    setPreviews(
      validFiles.map((file) => ({
        name: file.name,
        url: URL.createObjectURL(file),
      })),
    );
  };

  const clearSelectedFiles = () => {
    previews.forEach((preview) => URL.revokeObjectURL(preview.url));

    setSelectedFiles([]);
    setPreviews([]);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Clean up preview URLs when the component is unmounted.
  useEffect(() => {
    return () => {
      previews.forEach((preview) => URL.revokeObjectURL(preview.url));
    };
  }, [previews]);

  // ============================================
  // UPLOAD PHOTOGRAPHS
  // ============================================

  const handleUpload = async (e) => {
    e.preventDefault();

    if (!selectedFiles.length) {
      showError('Please select at least one photograph.');
      return;
    }

    if (selectedFiles.length > MAX_FILES) {
      showError(
        `A maximum of ${MAX_FILES} photographs can be uploaded at once.`,
      );
      return;
    }

    const formData = new FormData();

    selectedFiles.forEach((file) => {
      formData.append('images', file);
    });

    setUploading(true);
    setUploadProgress(0);

    try {
      await api.post(`/activities/admin/events/${id}/images`, formData, {
        onUploadProgress: (progressEvent) => {
          if (!progressEvent.total) return;

          const percentage = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total,
          );

          setUploadProgress(percentage);
        },
      });

      clearSelectedFiles();

      await loadImages(false);

      success('Photographs uploaded successfully.');
    } catch (err) {
      console.error('Photograph upload failed:', err);

      showError(
        err.response?.data?.message ||
          'Unable to upload photographs. Please try again.',
      );
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  // ============================================
  // EDIT PHOTOGRAPH
  // ============================================

  const openEditModal = (image) => {
    setEditingImage({
      id: image.id,
      caption: image.caption || '',
      alt_text: image.alt_text || '',
    });
  };

  const handleSaveImage = async (e) => {
    e.preventDefault();

    if (!editingImage) return;

    setSavingImage(editingImage.id);

    try {
      await api.put(`/activities/admin/images/${editingImage.id}`, {
        caption: editingImage.caption,
        alt_text: editingImage.alt_text,
      });

      setEditingImage(null);

      await loadImages(false);

      success('Photograph details updated successfully.');
    } catch (err) {
      showError(
        err.response?.data?.message || 'Unable to update photograph details.',
      );
    } finally {
      setSavingImage(null);
    }
  };

  // ============================================
  // DELETE PHOTOGRAPH
  // ============================================

  const handleDeleteImage = async (image) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this photograph? This action cannot be undone.',
    );

    if (!confirmed) return;

    setDeletingImage(image.id);

    try {
      await api.delete(`/activities/admin/images/${image.id}`);

      setImages((current) => current.filter((item) => item.id !== image.id));

      success('Photograph deleted successfully.');
    } catch (err) {
      showError(err.response?.data?.message || 'Unable to delete photograph.');
    } finally {
      setDeletingImage(null);
    }
  };

  // ============================================
  // REORDER PHOTOGRAPHS
  // ============================================

  const handleReorder = async (index, direction) => {
    const newIndex = index + direction;

    if (newIndex < 0 || newIndex >= images.length) return;

    const reorderedImages = [...images];

    [reorderedImages[index], reorderedImages[newIndex]] = [
      reorderedImages[newIndex],
      reorderedImages[index],
    ];

    const previousImages = images;

    const updatedImages = reorderedImages.map((image, position) => ({
      ...image,
      display_order: position + 1,
    }));

    setImages(updatedImages);
    setSavingOrder(true);

    try {
      await api.put(`/activities/admin/events/${id}/images/reorder`, {
        images: updatedImages.map((image) => ({
          id: image.id,
          display_order: image.display_order,
        })),
      });

      success('Photograph order updated.');
    } catch (err) {
      setImages(previousImages);

      showError(
        err.response?.data?.message || 'Unable to reorder photographs.',
      );
    } finally {
      setSavingOrder(false);
    }
  };

  // ============================================
  // UPLOAD COVER PHOTOGRAPH
  // ============================================

  const handleCoverSelection = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showError('Please select a valid image file.');
      e.target.value = '';
      return;
    }

    setCoverFile(file);
  };

  const handleCoverUpload = async () => {
    if (!coverFile) {
      showError('Please select a cover photograph.');
      return;
    }

    const formData = new FormData();

    formData.append('image', coverFile);

    setUploadingCover(true);

    try {
      await api.put(`/activities/admin/events/${id}/cover`, formData);

      setCoverFile(null);

      if (coverInputRef.current) {
        coverInputRef.current.value = '';
      }

      await loadImages(false);

      success('Event cover photograph updated successfully.');
    } catch (err) {
      showError(
        err.response?.data?.message ||
          'Unable to update event cover photograph.',
      );
    } finally {
      setUploadingCover(false);
    }
  };

  // ============================================
  // RENDER
  // ============================================

  return (
    <DashboardLayout>
      <div className="p-6 max-w-7xl mx-auto">
        {/* HEADER */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <Link
              to="/dashboard/activities"
              className="inline-flex items-center gap-2 text-sm mb-4"
              style={{ color: '#2b9348' }}
            >
              ← Back to Events
            </Link>

            <h1 className="font-display font-bold text-2xl md:text-3xl">
              Manage Photographs
            </h1>

            <p className="text-sm mt-2" style={{ color: '#64748b' }}>
              {event?.title || `Event #${id}`}
            </p>
          </div>

          <div className="flex gap-3">
            <Link
              to={`/dashboard/activities/edit/${id}`}
              className="btn-outline inline-flex items-center justify-center"
            >
              Edit Event
            </Link>
          </div>
        </div>

        {/* EVENT COVER */}
        <section className="card-flat p-6 mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5 mb-5">
            <div>
              <h2 className="font-display font-bold text-lg">
                Event Cover Photograph
              </h2>

              <p className="text-sm mt-1" style={{ color: '#64748b' }}>
                This photograph represents the event on the public Activities
                page.
              </p>
            </div>
          </div>

          {event?.cover_image_url ? (
            <div className="mb-5">
              <img
                src={getImageUrl(event.cover_image_url)}
                alt={event.title || 'Event cover'}
                className="w-full max-h-72 object-cover rounded-xl"
              />
            </div>
          ) : (
            <div
              className="flex items-center justify-center rounded-xl h-48 mb-5"
              style={{ background: '#dcfce7', color: '#2b9348' }}
            >
              <p className="font-semibold">No cover photograph selected.</p>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              ref={coverInputRef}
              type="file"
              accept="image/*"
              onChange={handleCoverSelection}
              className="hidden"
              id="event-cover-input"
            />

            <label
              htmlFor="event-cover-input"
              className="btn-outline cursor-pointer inline-flex items-center justify-center"
            >
              Choose Cover Photograph
            </label>

            {coverFile && (
              <span
                className="text-sm self-center"
                style={{ color: '#64748b' }}
              >
                {coverFile.name}
              </span>
            )}

            <button
              type="button"
              onClick={handleCoverUpload}
              disabled={!coverFile || uploadingCover}
              className="btn-primary disabled:opacity-50"
            >
              {uploadingCover ? 'Uploading...' : 'Upload Cover'}
            </button>
          </div>
        </section>

        {/* UPLOAD PHOTOGRAPHS */}
        <section className="card-flat p-6 mb-8">
          <div className="mb-5">
            <h2 className="font-display font-bold text-lg">
              Upload Photographs
            </h2>

            <p className="text-sm mt-1" style={{ color: '#64748b' }}>
              Select up to 20 photographs to add to this event.
            </p>
          </div>

          <form onSubmit={handleUpload}>
            <div
              className="border-2 border-dashed rounded-xl p-8 text-center"
              style={{
                borderColor: '#86efac',
                background: '#f0fdf4',
              }}
            >
              <div className="text-3xl mb-3" style={{ color: '#2b9348' }}>
                ↑
              </div>

              <p className="font-semibold mb-2">
                Select photographs from your device
              </p>

              <p className="text-sm mb-5" style={{ color: '#64748b' }}>
                PNG, JPG, JPEG, WEBP and other supported image formats.
              </p>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileSelection}
                className="hidden"
                id="activity-images-input"
              />

              <label
                htmlFor="activity-images-input"
                className="btn-outline cursor-pointer inline-flex"
              >
                Browse Photographs
              </label>
            </div>

            {/* SELECTED FILE PREVIEWS */}
            {previews.length > 0 && (
              <div className="mt-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold">
                    Selected Photographs ({selectedFiles.length})
                  </h3>

                  <button
                    type="button"
                    onClick={clearSelectedFiles}
                    disabled={uploading}
                    className="text-sm font-semibold"
                    style={{ color: '#dc2626' }}
                  >
                    Clear Selection
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {previews.map((preview, index) => (
                    <div key={`${preview.name}-${index}`}>
                      <img
                        src={preview.url}
                        alt={`Preview ${index + 1}`}
                        className="w-full h-32 object-cover rounded-lg"
                      />

                      <p
                        className="text-xs mt-2 truncate"
                        style={{ color: '#64748b' }}
                      >
                        {preview.name}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* UPLOAD PROGRESS */}
            {uploading && (
              <div className="mt-6">
                <div className="flex justify-between text-sm mb-2">
                  <span>Uploading photographs...</span>
                  <span>{uploadProgress}%</span>
                </div>

                <div
                  className="w-full h-2 rounded-full overflow-hidden"
                  style={{ background: '#dcfce7' }}
                >
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${uploadProgress}%`,
                      background: '#2b9348',
                    }}
                  />
                </div>
              </div>
            )}

            <div className="flex justify-end mt-6">
              <button
                type="submit"
                disabled={!selectedFiles.length || uploading}
                className="btn-primary disabled:opacity-50"
              >
                {uploading ? 'Uploading...' : 'Upload Photographs'}
              </button>
            </div>
          </form>
        </section>

        {/* EXISTING PHOTOGRAPHS */}
        <section>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
            <div>
              <h2 className="font-display font-bold text-xl">
                Event Photographs
              </h2>

              <p className="text-sm mt-1" style={{ color: '#64748b' }}>
                {images.length} photograph{images.length !== 1 ? 's' : ''}{' '}
                uploaded.
              </p>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-16">
              <div
                className="w-10 h-10 rounded-full border-2 animate-spin"
                style={{
                  borderColor: '#45b85f',
                  borderTopColor: 'transparent',
                }}
              />
            </div>
          ) : images.length === 0 ? (
            <div className="card-flat text-center py-16">
              <h3 className="font-semibold text-lg mb-2">No photographs yet</h3>

              <p className="text-sm" style={{ color: '#64748b' }}>
                Upload photographs to start building this event's gallery.
              </p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {images.map((image, index) => (
                <div key={image.id} className="card overflow-hidden">
                  <div className="relative">
                    <img
                      src={getImageUrl(image.image_url)}
                      alt={
                        image.alt_text || image.caption || 'Event photograph'
                      }
                      className="w-full h-56 object-cover"
                    />

                    <span
                      className="absolute top-3 left-3 text-xs font-bold px-3 py-1 rounded-full"
                      style={{
                        background: '#dcfce7',
                        color: '#166534',
                      }}
                    >
                      #{index + 1}
                    </span>
                  </div>

                  <div className="p-5">
                    <p className="font-semibold text-sm mb-2">
                      {image.caption || 'No caption'}
                    </p>

                    <p className="text-xs mb-4" style={{ color: '#64748b' }}>
                      {image.alt_text || 'No alternative text'}
                    </p>

                    {/* REORDER */}
                    <div className="flex items-center gap-2 mb-4">
                      <button
                        type="button"
                        disabled={index === 0 || savingOrder}
                        onClick={() => handleReorder(index, -1)}
                        className="btn-outline text-sm px-3 py-2 disabled:opacity-40"
                        title="Move photograph left"
                      >
                        ←
                      </button>

                      <button
                        type="button"
                        disabled={index === images.length - 1 || savingOrder}
                        onClick={() => handleReorder(index, 1)}
                        className="btn-outline text-sm px-3 py-2 disabled:opacity-40"
                        title="Move photograph right"
                      >
                        →
                      </button>

                      <span
                        className="text-xs ml-auto"
                        style={{ color: '#64748b' }}
                      >
                        {savingOrder
                          ? 'Saving order...'
                          : `Position ${index + 1}`}
                      </span>
                    </div>

                    {/* ACTIONS */}
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(image)}
                        className="btn-outline flex-1 text-sm"
                      >
                        Edit Details
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteImage(image)}
                        disabled={deletingImage === image.id}
                        className="px-3 py-2 rounded-lg text-sm font-semibold disabled:opacity-50"
                        style={{
                          background: '#fff1f2',
                          color: '#be123c',
                        }}
                      >
                        {deletingImage === image.id ? 'Deleting...' : 'Delete'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* EDIT PHOTOGRAPH MODAL */}
        {editingImage && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(15,23,42,0.6)' }}
          >
            <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-xl">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display font-bold text-xl">
                  Edit Photograph
                </h2>

                <button
                  type="button"
                  onClick={() => setEditingImage(null)}
                  className="text-2xl"
                  style={{ color: '#64748b' }}
                  aria-label="Close"
                >
                  &times;
                </button>
              </div>

              <form onSubmit={handleSaveImage}>
                <div className="mb-5">
                  <label className="label-light block mb-2">
                    Photograph Caption
                  </label>

                  <textarea
                    value={editingImage.caption}
                    onChange={(e) =>
                      setEditingImage((current) => ({
                        ...current,
                        caption: e.target.value,
                      }))
                    }
                    className="textarea-light w-full"
                    rows={3}
                    placeholder="Describe this photograph..."
                  />
                </div>

                <div className="mb-6">
                  <label className="label-light block mb-2">
                    Alternative Text (Alt Text)
                  </label>

                  <textarea
                    value={editingImage.alt_text}
                    onChange={(e) =>
                      setEditingImage((current) => ({
                        ...current,
                        alt_text: e.target.value,
                      }))
                    }
                    className="textarea-light w-full"
                    rows={3}
                    placeholder="Describe the image for screen readers..."
                  />

                  <p className="text-xs mt-2" style={{ color: '#64748b' }}>
                    Alternative text helps visitors using screen readers
                    understand the photograph.
                  </p>
                </div>

                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setEditingImage(null)}
                    className="btn-outline"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={savingImage === editingImage.id}
                    className="btn-primary disabled:opacity-50"
                  >
                    {savingImage === editingImage.id
                      ? 'Saving...'
                      : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      <Toast toasts={toasts} />
    </DashboardLayout>
  );
}
