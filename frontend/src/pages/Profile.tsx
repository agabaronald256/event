import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';
import { FiUser, FiMail, FiShield, FiEdit2, FiSave, FiX } from 'react-icons/fi';
import Button from '../components/UI/Button';
import Input from '../components/UI/Input';
import Card from '../components/UI/Card';
import SkipLink from '../components/UI/SkipLink';

const Profile: React.FC = () => {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || ''
  });

  // Focus management - focus first input when entering edit mode
  useEffect(() => {
    if (isEditing) {
      const firstInput = document.getElementById('firstName');
      firstInput?.focus();
    }
  }, [isEditing]);

  const handleSave = async () => {
    try {
      await axios.put('/api/auth/profile', {
        firstName: formData.firstName,
        lastName: formData.lastName
      });
      setIsEditing(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    }
  };

  const handleCancel = () => {
    setFormData({
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || ''
    });
    setIsEditing(false);
  };

  return (
    <div className="min-h-screen bg-neutral-50 py-8">
      <SkipLink />
      
      <main id="main-content" tabIndex={-1} className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-3xl font-semibold text-neutral-900">Profile Settings</h1>
          <p className="mt-2 text-neutral-600">Manage your account information</p>
        </div>

        {saveSuccess && (
          <div role="alert" className="p-4 bg-success/10 border border-success/20 rounded-lg mb-4">
            <p className="text-success font-medium">Profile updated successfully!</p>
          </div>
        )}

        <Card variant="default" padding="lg">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-neutral-900">Personal Information</h2>
            {!isEditing && (
              <Button
                variant="outline"
                size="sm"
                icon={<FiEdit2 className="w-4 h-4" />}
                onClick={() => setIsEditing(true)}
              >
                Edit
              </Button>
            )}
          </div>

          <div className="space-y-6">
            {isEditing ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    type="text"
                    label="First Name"
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    icon={<FiUser className="w-4 h-4" />}
                  />
                  <Input
                    type="text"
                    label="Last Name"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    icon={<FiUser className="w-4 h-4" />}
                  />
                </div>
                <Input
                  type="email"
                  label="Email Address"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  icon={<FiMail className="w-4 h-4" />}
                />
                <div className="flex items-center gap-3 pt-4">
                  <Button
                    variant="primary"
                    size="md"
                    icon={<FiSave className="w-4 h-4" />}
                    onClick={handleSave}
                  >
                    Save Changes
                  </Button>
                  <Button
                    variant="outline"
                    size="md"
                    icon={<FiX className="w-4 h-4" />}
                    onClick={handleCancel}
                  >
                    Cancel
                  </Button>
                </div>
              </>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-2">
                      <FiUser className="w-4 h-4 inline mr-2 text-neutral-500" />
                      First Name
                    </label>
                    <p className="text-base text-neutral-900">{user?.firstName}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-2">
                      <FiUser className="w-4 h-4 inline mr-2 text-neutral-500" />
                      Last Name
                    </label>
                    <p className="text-base text-neutral-900">{user?.lastName}</p>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    <FiMail className="w-4 h-4 inline mr-2 text-neutral-500" />
                    Email Address
                  </label>
                  <p className="text-base text-neutral-900">{user?.email}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    <FiShield className="w-4 h-4 inline mr-2 text-neutral-500" />
                    Account Role
                  </label>
                  <p className="text-base text-neutral-900 capitalize">{user?.role}</p>
                </div>
              </>
            )}
          </div>
        </Card>
      </main>
    </div>
  );
};

export default Profile;