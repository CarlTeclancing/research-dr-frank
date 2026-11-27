import { useCallback, useEffect, useState } from 'react';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/Toast';
import DashboardLayout from './DashboardLayout';
import api, { getImageUrl } from '../utils/api';

const emptyForm = {
  name: '',
  role: '',
  initials: '',
  color: '#2b9348',
  image: '',
  display_order: 0,
};

const buildInitials = (name) => name
  .split(' ')
  .filter(Boolean)
  .map((part) => part[0])
  .join('')
  .slice(0, 2)
  .toUpperCase();

export default function TeamManagementPage() {
  const { toasts, success, error } = useToast();
  const [team, setTeam] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [formData, setFormData] = useState(emptyForm);

const fetchTeam = useCallback(async () => {
  setLoading(true);
  try {
    const response = await api.get('/team');
    setTeam(response.data.team || []);
  } catch {
    error('Failed to load team members');
  } finally {
    setLoading(false);
  }
}, [error]);

useEffect(() => {
  fetchTeam();
}, [fetchTeam]);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      error('Please select a valid image file');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      error('Image must be under 10MB');
      return;
    }

    const uploadData = new FormData();
    uploadData.append('image', file);

    setUploadingImage(true);
    try {
      const response = await api.post('/upload', uploadData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setFormData(prev => ({ ...prev, image: response.data.url || '' }));
      success('Image uploaded successfully');
    } catch (err) {
      error(err.response?.data?.message || 'Failed to upload image');
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.role.trim()) {
      error('Please fill in all required fields');
      return;
    }

    const payload = {
      ...formData,
      initials: (formData.initials || buildInitials(formData.name)).trim(),
      display_order: Number(formData.display_order || 0),
    };

    try {
      if (editingId) {
        await api.put(`/team/${editingId}`, payload);
        success('Team member updated successfully');
      } else {
        await api.post('/team', payload);
        success('Team member created successfully');
      }

      await fetchTeam();
      closeModal();
    } catch (err) {
      error(err.response?.data?.message || 'Failed to save team member');
    }
  };

  const handleEdit = (member) => {
    setEditingId(member.id);
    setFormData({
      name: member.name || '',
      role: member.role || '',
      initials: member.initials || '',
      color: member.color || '#2b9348',
      image: member.image || '',
      display_order: member.display_order || 0,
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this team member?')) return;

    try {
      await api.delete(`/team/${id}`);
      success('Team member deleted successfully');
      await fetchTeam();
    } catch (err) {
      error(err.response?.data?.message || 'Failed to delete team member');
    }
  };

  const resetForm = () => {
    setFormData(emptyForm);
    setEditingId(null);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    resetForm();
  };

  return (
    <DashboardLayout>
      <div className="pt-6 sm:pt-12 px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-3 sm:gap-4">
          <div>
            <h1 className="font-display font-bold text-xl sm:text-2xl" style={{ color: '#0f172a' }}>Research Leadership</h1>
            <p className="text-xs sm:text-sm" style={{ color: '#64748b' }}>Manage team members and their information</p>
          </div>
          <button
            onClick={() => { resetForm(); setIsModalOpen(true); }}
            className="px-4 sm:px-6 py-2 rounded-lg font-semibold flex items-center gap-2 flex-shrink-0 w-fit text-sm"
            style={{ background: '#2b9348', color: 'white' }}
          >
            + Add Member
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-10 h-10 rounded-full border-2 animate-spin" style={{ borderColor: '#2b9348', borderTopColor: 'transparent' }} />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {team.map(member => (
              <div key={member.id} className="card p-5 sm:p-6 flex flex-col" style={{ borderColor: '#e2e8f0' }}>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    {member.image ? (
                      <img src={getImageUrl(member.image)} alt={member.name} className="w-12 h-12 rounded-full object-cover flex-shrink-0" style={{ border: `2px solid ${member.color || '#2b9348'}` }} />
                    ) : (
                      <div className="w-12 h-12 rounded-full flex items-center justify-center font-display font-bold text-sm flex-shrink-0" style={{ background: `${member.color || '#2b9348'}18`, color: member.color || '#2b9348', border: `2px solid ${(member.color || '#2b9348')}30` }}>
                        {member.initials || buildInitials(member.name)}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-sm truncate" style={{ color: '#0f172a' }}>{member.name}</h3>
                      <p className="text-xs truncate" style={{ color: '#64748b' }}>{member.role}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <button onClick={() => handleEdit(member)} className="p-2 rounded-md hover:bg-blue-50 transition-colors text-lg" style={{ color: '#2b9348' }} title="Edit">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M12 20h9" />
                        <path d="m16.5 3.5 4 4L7 21l-4 1 1-4L16.5 3.5Z" />
                      </svg>
                    </button>
                    <button onClick={() => handleDelete(member.id)} className="p-2 rounded-md hover:bg-red-50 transition-colors text-lg" style={{ color: '#ef4444' }} title="Delete">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M3 6h18" />
                        <path d="M8 6V4h8v2" />
                        <path d="M19 6l-1 14H6L5 6" />
                        <path d="M10 11v6" />
                        <path d="M14 11v6" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && team.length === 0 && (
          <div className="text-center py-12">
            <p style={{ color: '#94a3b8' }} className="mb-4">No team members yet</p>
            <button onClick={() => { resetForm(); setIsModalOpen(true); }} className="px-4 py-2 rounded-lg font-semibold" style={{ background: '#dcfce7', color: '#2b9348' }}>
              Add First Member
            </button>
          </div>
        )}

        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(15,23,42,0.5)' }}>
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 p-6 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display font-bold text-xl" style={{ color: '#0f172a' }}>
                  {editingId ? 'Edit Member' : 'Add New Member'}
                </h2>
                <button onClick={closeModal} className="text-2xl" style={{ color: '#94a3b8' }}>
                  X
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold mb-1" style={{ color: '#0f172a' }}>Name *</label>
                  <input type="text" name="name" value={formData.name} onChange={handleInputChange} placeholder="Dr. Name" className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2" style={{ borderColor: '#e2e8f0', color: '#0f172a' }} />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-1" style={{ color: '#0f172a' }}>Role *</label>
                  <input type="text" name="role" value={formData.role} onChange={handleInputChange} placeholder="Title/Position" className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2" style={{ borderColor: '#e2e8f0', color: '#0f172a' }} />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold mb-1" style={{ color: '#0f172a' }}>Initials</label>
                    <input type="text" name="initials" value={formData.initials} onChange={handleInputChange} placeholder="DN" className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2" style={{ borderColor: '#e2e8f0', color: '#0f172a' }} />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-1" style={{ color: '#0f172a' }}>Color</label>
                    <input type="color" name="color" value={formData.color} onChange={handleInputChange} className="w-full h-10 rounded-lg border" style={{ borderColor: '#e2e8f0' }} />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-1" style={{ color: '#0f172a' }}>Profile Image (Optional)</label>
                  {formData.image && (
                    <div className="mb-3 flex items-center gap-2">
                      <img src={getImageUrl(formData.image)} alt="Preview" className="w-12 h-12 rounded-lg object-cover border" style={{ borderColor: '#e2e8f0' }} />
                      <button type="button" onClick={() => setFormData(prev => ({ ...prev, image: '' }))} className="text-xs px-2 py-1 rounded" style={{ background: '#fee2e2', color: '#ef4444' }}>
                        Remove
                      </button>
                    </div>
                  )}
                  <label className="block px-4 py-3 rounded-lg border-2 border-dashed cursor-pointer text-center" style={{ borderColor: '#cbd5e1', background: '#fafafa', opacity: uploadingImage ? 0.7 : 1 }}>
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" disabled={uploadingImage} />
                    <p style={{ color: '#64748b' }} className="text-sm font-medium">
                      {uploadingImage ? 'Uploading image...' : 'Click to upload image or drag and drop'}
                    </p>
                    <p style={{ color: '#94a3b8' }} className="text-xs mt-1">PNG, JPG, GIF, WEBP up to 10MB</p>
                  </label>
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-1" style={{ color: '#0f172a' }}>Display Order</label>
                  <input type="number" name="display_order" value={formData.display_order} onChange={handleInputChange} className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2" style={{ borderColor: '#e2e8f0', color: '#0f172a' }} />
                </div>

                <div className="flex gap-2 pt-4">
                  <button type="button" onClick={closeModal} className="flex-1 px-4 py-2 rounded-lg font-semibold border" style={{ borderColor: '#e2e8f0', color: '#64748b' }}>
                    Cancel
                  </button>
                  <button type="submit" disabled={uploadingImage} className="flex-1 px-4 py-2 rounded-lg font-semibold" style={{ background: '#2b9348', color: 'white', opacity: uploadingImage ? 0.7 : 1 }}>
                    {editingId ? 'Update' : 'Create'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <ToastContainer toasts={toasts} />
      </div>
    </DashboardLayout>
  );
}
