import { useState } from 'react';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/Toast';
import DashboardLayout from './DashboardLayout';
import { loadTeam, saveTeam, generateId } from '../data/teamData';

export default function TeamManagementPage() {
  const { toasts, success, error } = useToast();
  const [team, setTeam] = useState(() => loadTeam());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    role: '',
    image: '',
    display_order: 0,
  });

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file is an image
    if (!file.type.startsWith('image/')) {
      error('Please select a valid image file');
      return;
    }

    // Convert to base64 data URL
    const reader = new FileReader();
    reader.onload = (event) => {
      setFormData(prev => ({ ...prev, image: event.target?.result }));
      success('Image uploaded successfully');
    };
    reader.onerror = () => {
      error('Failed to read image file');
    };
    reader.readAsDataURL(file);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.name || !formData.role) {
      error('Please fill in all required fields');
      return;
    }

    try {
      let updatedTeam;
      
      if (editingId) {
        // Update existing member
        updatedTeam = team.map(m =>
          m.id === editingId
            ? { ...m, ...formData }
            : m
        );
        success('Team member updated successfully');
      } else {
        // Create new member
        const newMember = {
          id: generateId(team),
          ...formData,
          display_order: team.length,
        };
        updatedTeam = [...team, newMember];
        success('Team member created successfully');
      }
      
      setTeam(updatedTeam);
      saveTeam(updatedTeam);
      resetForm();
      setIsModalOpen(false);
    } catch {
      error('Failed to save team member');
    }
  };

  const handleEdit = (member) => {
    setEditingId(member.id);
    setFormData({
      name: member.name,
      role: member.role,
      image: member.image || '',
      display_order: member.display_order,
    });
    setIsModalOpen(true);
  };

  const handleDelete = (id) => {
    if (!confirm('Are you sure you want to delete this team member?')) return;

    try {
      const updatedTeam = team.filter(m => m.id !== id);
      setTeam(updatedTeam);
      saveTeam(updatedTeam);
      success('Team member deleted successfully');
    } catch {
      error('Failed to delete team member');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      role: '',
      image: '',
      display_order: 0,
    });
    setEditingId(null);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    resetForm();
  };

  return (
    <DashboardLayout>
      <div className="pt-6 sm:pt-12 px-4 sm:px-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-3 sm:gap-4">
        <div>
          <h1 className="font-display font-bold text-xl sm:text-2xl" style={{ color: '#0f172a' }}>Research Leadership</h1>
          <p className="text-xs sm:text-sm" style={{ color: '#64748b' }}>Manage team members and their information</p>
        </div>
        <button
          onClick={() => { resetForm(); setIsModalOpen(true); }}
          className="px-4 sm:px-6 py-2 rounded-lg font-semibold flex items-center gap-2 flex-shrink-0 w-fit text-sm"
          style={{ background: '#4194cb', color: 'white' }}
        >
          + Add Member
        </button>
      </div>

      {/* Team Members Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        {team.map(member => (
          <div key={member.id} className="card p-5 sm:p-6 flex flex-col" style={{ borderColor: '#e2e8f0' }}>
            {/* Header with edit/delete buttons */}
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                {member.image ? (
                  <img
                    src={member.image}
                    alt={member.name}
                    className="w-12 h-12 rounded-full object-cover flex-shrink-0"
                    style={{ border: '2px solid #4194cb' }}
                  />
                ) : (
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center font-display font-bold text-sm flex-shrink-0"
                    style={{ background: '#4194cb18', color: '#4194cb', border: '2px solid #4194cb30' }}
                  >
                    {member.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-sm truncate" style={{ color: '#0f172a' }}>{member.name}</h3>
                  <p className="text-xs truncate" style={{ color: '#64748b' }}>{member.role}</p>
                </div>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                <button
                  onClick={() => handleEdit(member)}
                  className="p-2 rounded-md hover:bg-blue-50 transition-colors text-lg"
                  style={{ color: '#4194cb' }}
                  title="Edit"
                >
                  ✎
                </button>
                <button
                  onClick={() => handleDelete(member.id)}
                  className="p-2 rounded-md hover:bg-red-50 transition-colors text-lg"
                  style={{ color: '#ef4444' }}
                  title="Delete"
                >
                  ✕
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {team.length === 0 && (
        <div className="text-center py-12">
          <p style={{ color: '#94a3b8' }} className="mb-4">No team members yet</p>
          <button
            onClick={() => { resetForm(); setIsModalOpen(true); }}
            className="px-4 py-2 rounded-lg font-semibold"
            style={{ background: '#dce8f5', color: '#4194cb' }}
          >
            Add First Member
          </button>
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(15,23,42,0.5)' }}>
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display font-bold text-xl" style={{ color: '#0f172a' }}>
                {editingId ? 'Edit Member' : 'Add New Member'}
              </h2>
              <button
                onClick={closeModal}
                className="text-2xl"
                style={{ color: '#94a3b8' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Name */}
              <div>
                <label className="block text-sm font-semibold mb-1" style={{ color: '#0f172a' }}>Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Dr. Name"
                  className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2"
                  style={{
                    borderColor: '#e2e8f0',
                    focusRing: '#4194cb',
                    color: '#0f172a',
                  }}
                />
              </div>

              {/* Role */}
              <div>
                <label className="block text-sm font-semibold mb-1" style={{ color: '#0f172a' }}>Role *</label>
                <input
                  type="text"
                  name="role"
                  value={formData.role}
                  onChange={handleInputChange}
                  placeholder="Title/Position"
                  className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2"
                  style={{
                    borderColor: '#e2e8f0',
                    focusRing: '#4194cb',
                    color: '#0f172a',
                  }}
                />
              </div>

              {/* Image Upload */}
              <div>
                <label className="block text-sm font-semibold mb-1" style={{ color: '#0f172a' }}>Profile Image (Optional)</label>
                {formData.image && (
                  <div className="mb-3 flex items-center gap-2">
                    <img 
                      src={formData.image} 
                      alt="Preview" 
                      className="w-12 h-12 rounded-lg object-cover border" 
                      style={{ borderColor: '#e2e8f0' }} 
                    />
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, image: '' }))}
                      className="text-xs px-2 py-1 rounded"
                      style={{ background: '#fee2e2', color: '#ef4444' }}
                    >
                      Remove
                    </button>
                  </div>
                )}
                <label className="block px-4 py-3 rounded-lg border-2 border-dashed cursor-pointer text-center"
                  style={{
                    borderColor: '#cbd5e1',
                    background: '#fafafa',
                  }}>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <p style={{ color: '#64748b' }} className="text-sm font-medium">
                    Click to upload image or drag and drop
                  </p>
                  <p style={{ color: '#94a3b8' }} className="text-xs mt-1">
                    PNG, JPG, GIF up to 5MB
                  </p>
                </label>
              </div>

              {/* Order */}
              <div>
                <label className="block text-sm font-semibold mb-1" style={{ color: '#0f172a' }}>Display Order</label>
                <input
                  type="number"
                  name="display_order"
                  value={formData.display_order}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2"
                  style={{
                    borderColor: '#e2e8f0',
                    color: '#0f172a',
                  }}
                />
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 px-4 py-2 rounded-lg font-semibold border"
                  style={{
                    borderColor: '#e2e8f0',
                    color: '#64748b',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 rounded-lg font-semibold"
                  style={{
                    background: '#4194cb',
                    color: 'white',
                  }}
                >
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
