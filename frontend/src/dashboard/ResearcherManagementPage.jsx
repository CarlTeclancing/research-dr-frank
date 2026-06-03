import { useState, useEffect } from 'react';
import DashboardLayout from './DashboardLayout';
import api, { getImageUrl } from '../utils/api';

const emptyResearcherForm = {
  name: '',
  title: '',
  specialization: '',
  image: '',
  about: '',
  education: '',
  research_interests: [],
  cv_url: '',
  cv_name: '',
  publications: [],
  projects: [],
  contributions: [],
  display_order: 0,
};

const arrayFields = [
  'contributions',
];

const parseArrayField = (value) => {
  if (Array.isArray(value)) return value;
  if (!value) return [];

  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const parseEducationField = (value) => {
  if (Array.isArray(value)) return value.join('\n');
  if (!value) return '';

  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) return parsed.join('\n');
    return typeof parsed === 'string' ? parsed : '';
  } catch {
    return value;
  }
};

const getCvDisplayName = (formData) => {
  if (formData.cv_name) return formData.cv_name;
  if (!formData.cv_url) return '';

  const savedName = formData.cv_url.split('/').pop();
  const displayName = savedName.replace(/^\d+-\d+-/, '');
  return displayName === savedName ? 'Uploaded CV' : displayName;
};

export default function ResearcherManagementPage() {
  const [researchers, setResearchers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState(emptyResearcherForm);

  const [uploading, setUploading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    fetchResearchers();
  }, []);

  const fetchResearchers = async () => {
    setLoading(true);
    try {
      const response = await api.get('/researchers');
      setResearchers(response.data.researchers || []);
      setError('');
    } catch {
      setError('Failed to load researchers');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleArrayInputChange = (field, index, value) => {
    const updatedArray = [...parseArrayField(formData[field])];
    updatedArray[index] = value;
    setFormData(prev => ({ ...prev, [field]: updatedArray }));
  };

  const addArrayField = (field) => {
    setFormData(prev => ({ ...prev, [field]: [...parseArrayField(prev[field]), ''] }));
  };

  const removeArrayField = (field, index) => {
    setFormData(prev => ({
      ...prev,
      [field]: parseArrayField(prev[field]).filter((_, i) => i !== index)
    }));
  };

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/gif', 'image/webp'].includes(file.type)) {
      setError('Only JPG, PNG, GIF, and WEBP images are allowed');
      e.target.value = '';
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('Image size must be less than 10MB');
      e.target.value = '';
      return;
    }

    setUploadingImage(true);
    setError('');

    const uploadData = new FormData();
    uploadData.append('image', file);

    try {
      const response = await api.post('/upload', uploadData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setFormData(prev => ({ ...prev, image: response.data.url }));
      setSuccess('Profile image uploaded successfully');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload profile image');
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleCVUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
    if (!allowedTypes.includes(file.type)) {
      setError('Only PDF, DOC, DOCX, and TXT files are allowed');
      return;
    }

    // Validate file size (10MB max)
    if (file.size > 10 * 1024 * 1024) {
      setError('File size must be less than 10MB');
      return;
    }

    setUploading(true);
    const formDataUpload = new FormData();
    formDataUpload.append('cv', file);

    try {
      const response = await api.post('/cv-upload', formDataUpload, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setFormData(prev => ({
        ...prev,
        cv_url: response.data.url,
        cv_name: response.data.originalname || file.name,
      }));
      setSuccess('CV uploaded successfully');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload CV');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.name || !formData.title) {
      setError('Name and title are required');
      return;
    }

    if (!formData.cv_url) {
      setError('CV is required. Please upload a document.');
      return;
    }

    const researcherPayload = {
      ...formData,
      education: formData.education.trim() || null,
      research_interests: [],
      publications: [],
      projects: [],
    };

    try {
      if (editingId) {
        await api.put(`/researchers/${editingId}`, researcherPayload);
        setSuccess('Researcher updated successfully');
      } else {
        await api.post('/researchers', researcherPayload);
        setSuccess('Researcher created successfully');
      }
      
      resetForm();
      fetchResearchers();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save researcher');
    }
  };

  const handleEdit = (researcher) => {
    const normalizedResearcher = arrayFields.reduce(
      (acc, field) => ({ ...acc, [field]: parseArrayField(researcher[field]) }),
      researcher
    );

    setFormData({
      ...emptyResearcherForm,
      ...normalizedResearcher,
      education: parseEducationField(researcher.education),
      research_interests: [],
      publications: [],
      projects: [],
      display_order: researcher.display_order ?? 0,
    });
    setEditingId(researcher.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this researcher?')) {
      try {
        await api.delete(`/researchers/${id}`);
        setSuccess('Researcher deleted successfully');
        fetchResearchers();
      } catch {
        setError('Failed to delete researcher');
      }
    }
  };

  const resetForm = () => {
    setFormData(emptyResearcherForm);
    setEditingId(null);
    setShowForm(false);
  };

  if (loading) {
    return <div className="flex items-center justify-center py-12"><div className="text-center"><div className="spinner" style={{ width: '40px', height: '40px', borderRadius: '50%', border: '4px solid #e2e8f0', borderTopColor: '#2b9348', animation: 'spin 1s linear infinite' }} /></div></div>;
  }

  return (
    <DashboardLayout>
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <h1 className="font-display font-bold text-3xl" style={{ color: '#0f172a' }}>Researchers</h1>
        <button
          onClick={() => { resetForm(); setShowForm(!showForm); }}
          className="w-full sm:w-auto px-4 py-2 rounded-lg text-white font-semibold transition-all"
          style={{ background: showForm ? '#ef4444' : '#2b9348' }}
        >
          {showForm ? 'Cancel' : '+ New Researcher'}
        </button>
      </div>

      {error && <div className="mb-4 p-4 rounded-lg" style={{ background: '#fee2e2', color: '#991b1b', borderLeft: '4px solid #dc2626' }}>{error}</div>}
      {success && <div className="mb-4 p-4 rounded-lg" style={{ background: '#e7f6ec', color: '#2b9348', borderLeft: '4px solid #2b9348' }}>{success}</div>}

      {showForm && (
        <div className="mb-6 p-6 rounded-lg" style={{ background: '#f8fafc', borderLeft: '4px solid #2b9348' }}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <input
                type="text"
                name="name"
                placeholder="Researcher Name"
                value={formData.name}
                onChange={handleInputChange}
                className="px-3 py-2 border rounded-lg"
                style={{ borderColor: '#e2e8f0' }}
              />
              <input
                type="text"
                name="title"
                placeholder="Title/Position"
                value={formData.title}
                onChange={handleInputChange}
                className="px-3 py-2 border rounded-lg"
                style={{ borderColor: '#e2e8f0' }}
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <input
                type="text"
                name="specialization"
                placeholder="Specialization"
                value={formData.specialization}
                onChange={handleInputChange}
                className="px-3 py-2 border rounded-lg"
                style={{ borderColor: '#e2e8f0' }}
              />
            </div>

            <textarea
              name="about"
              placeholder="About Researcher"
              value={formData.about}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border rounded-lg"
              rows="3"
              style={{ borderColor: '#e2e8f0' }}
            />

            <div>
              <label className="block text-sm font-semibold mb-2">Profile Image</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    disabled={uploadingImage}
                    className="w-full px-3 py-2 border rounded-lg"
                    style={{ borderColor: '#e2e8f0' }}
                  />
              {uploadingImage && (
                <p className="mt-2 text-sm" style={{ color: '#64748b' }}>Uploading profile image...</p>
              )}
              {formData.image && <img src={getImageUrl(formData.image)} alt="Preview" className="mt-3 w-24 h-24 rounded-full object-cover border-4 border-white shadow" style={{ boxShadow: '0 0 0 1px #dcfce7' }} />}
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">CV <span style={{ color: '#ef4444' }}>*</span> (Required)</label>
              <div className="space-y-3">
                <div>
                  <label className="text-xs" style={{ color: '#94a3b8' }}>Upload Document (PDF, DOC, DOCX, TXT - Max 10MB)</label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.txt"
                  onChange={handleCVUpload}
                    disabled={uploading}
                    className="w-full px-3 py-2 border rounded-lg"
                    style={{ borderColor: '#e2e8f0' }}
                  />
                </div>
              </div>
              {formData.cv_url && (
                <div className="mt-2 p-3 rounded flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3" style={{ background: '#dcfce7' }}>
                  <p className="text-sm" style={{ color: '#15803d' }}>CV: {getCvDisplayName(formData)}</p>
                  <a
                    href={getImageUrl(formData.cv_url)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center rounded-lg px-3 py-2 text-sm font-semibold"
                    style={{ background: '#2b9348', color: 'white' }}
                  >
                    View CV
                  </a>
                </div>
              )}
            </div>

            {/* Education */}
            <div>
              <label className="block text-sm font-semibold mb-2">Educational Background</label>
              <textarea
                name="education"
                placeholder="Enter educational background"
                value={formData.education}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border rounded-lg"
                rows="5"
                style={{ borderColor: '#e2e8f0' }}
              />
            </div>

            {/* Contributions */}
            <div>
              <label className="block text-sm font-semibold mb-2">Contributions/Work</label>
              <div className="space-y-2 mb-2">
                {formData.contributions.map((contrib, idx) => (
                  <div key={idx} className="flex gap-2">
                    <input
                      type="text"
                      value={contrib}
                      onChange={(e) => handleArrayInputChange('contributions', idx, e.target.value)}
                      placeholder="Contribution or work"
                      className="flex-1 px-3 py-2 border rounded-lg text-sm"
                      style={{ borderColor: '#e2e8f0' }}
                    />
                    <button
                      type="button"
                      onClick={() => removeArrayField('contributions', idx)}
                      className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => addArrayField('contributions')}
                className="text-sm px-3 py-1 rounded border"
                style={{ color: '#2b9348', borderColor: '#2b9348' }}
              >
                + Add Contribution
              </button>
            </div>

            <div>
              <input
                type="number"
                name="display_order"
                placeholder="Display Order"
                value={formData.display_order}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border rounded-lg"
                style={{ borderColor: '#e2e8f0' }}
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                disabled={uploading || uploadingImage}
                className="flex-1 px-4 py-2 rounded-lg text-white font-semibold"
                style={{ background: 'linear-gradient(135deg, #2b9348, #2b9348)', opacity: uploading || uploadingImage ? 0.7 : 1 }}
              >
                {editingId ? 'Update Researcher' : 'Add Researcher'}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="flex-1 px-4 py-2 rounded-lg border"
                style={{ color: '#2b9348', borderColor: '#2b9348' }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid gap-4">
        {researchers.length === 0 ? (
          <div className="text-center py-12" style={{ color: '#94a3b8' }}>
            <p>No researchers found. Create one to get started.</p>
          </div>
        ) : (
          researchers.map(researcher => (
            <div key={researcher.id} className="p-4 rounded-lg border" style={{ borderColor: '#e2e8f0', background: 'white' }}>
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex-1">
                  <h3 className="font-semibold text-lg">{researcher.name}</h3>
                  <p style={{ color: '#2b9348' }}>{researcher.title}</p>
                  {researcher.specialization && <p className="text-sm" style={{ color: '#94a3b8' }}>{researcher.specialization}</p>}
                </div>
                {researcher.image && <img src={getImageUrl(researcher.image)} alt={researcher.name} className="w-16 h-16 rounded-full object-cover border-2 border-white shadow-sm flex-shrink-0" style={{ boxShadow: '0 0 0 1px #dcfce7' }} />}
              </div>
              <div className="flex gap-2 flex-wrap">
                <button
                  onClick={() => handleEdit(researcher)}
                  className="px-3 py-1 text-sm rounded border"
                  style={{ color: '#2b9348', borderColor: '#2b9348' }}
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(researcher.id)}
                  className="px-3 py-1 text-sm rounded border text-red-600"
                  style={{ borderColor: '#fca5a5' }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        .delay-100 { animation-delay: 0.1s; }
        .delay-200 { animation-delay: 0.2s; }
        .delay-300 { animation-delay: 0.3s; }
        .delay-400 { animation-delay: 0.4s; }
      `}</style>
      </div>
    </DashboardLayout>
  );
}
