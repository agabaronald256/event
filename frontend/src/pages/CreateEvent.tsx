import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import axios from 'axios';
import toast from 'react-hot-toast';
import { FiCalendar, FiMapPin, FiDollarSign, FiPlus, FiTrash2, FiImage, FiUpload, FiX } from 'react-icons/fi';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import ImageUpload from '../components/UI/ImageUpload';

interface EventForm {
  title: string;
  description: string;
  category: string;
  date: string;
  endDate?: string;
  time: string;
  venue: {
    name: string;
    address: string;
    city: string;
    state: string;
  };
  ticketTypes: {
    name: string;
    price: number;
    quantity: number;
    description?: string;
  }[];
  tags: string;
  featured: boolean;
}

const CreateEvent: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [featuredImage, setFeaturedImage] = useState<File | null>(null);
  const [featuredImagePreview, setFeaturedImagePreview] = useState<string | null>(null);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    control,
    formState: { errors }
  } = useForm<EventForm>({
    defaultValues: {
      ticketTypes: [{ name: 'General Admission', price: 0, quantity: 100 }]
    }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'ticketTypes'
  });

  const categories = [
    'Music', 'Sports', 'Arts & Culture', 'Business', 'Food & Drink', 'Health & Wellness',
    'Technology', 'Education', 'Community', 'Nightlife', 'Fashion', 'Film & Media',
    'Charity', 'Religion', 'Family', 'Other'
  ];

  const ugandanRegions = [
    'Central Region', 'Eastern Region', 'Northern Region', 'Western Region'
  ];

  const ugandanDistricts = [
    'Kampala', 'Wakiso', 'Mukono', 'Entebbe', 'Jinja', 'Mbale', 'Gulu', 'Lira', 'Arua', 'Mbarara',
    'Masaka', 'Fort Portal', 'Kabale', 'Soroti', 'Moroto', 'Kasese', 'Hoima', 'Masindi', 'Kitgum',
    'Kotido', 'Bundibugyo', 'Bushenyi', 'Iganga', 'Kamuli', 'Kapchorwa', 'Katakwi', 'Kumi',
    'Mayuge', 'Pallisa', 'Tororo', 'Busia', 'Bugiri', 'Adjumani', 'Apac', 'Dokolo', 'Kaberamaido',
    'Kibaale', 'Kiboga', 'Kiruhura', 'Kyenjojo', 'Lyantonde', 'Mityana', 'Mubende', 'Nakaseke',
    'Nakasongola', 'Rakai', 'Sembabule', 'Buyende', 'Kalangala', 'Kalungu', 'Kyotera', 'Lwengo'
  ];

  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      const newFiles = Array.from(files);
      const totalFiles = selectedImages.length + newFiles.length;
      
      if (totalFiles > 5) {
        toast.error('Maximum 5 images allowed');
        return;
      }

      // Validate file types and sizes
      const validFiles = newFiles.filter(file => {
        if (!file.type.startsWith('image/')) {
          toast.error(`${file.name} is not an image file`);
          return false;
        }
        if (file.size > 5 * 1024 * 1024) { // 5MB
          toast.error(`${file.name} is too large (max 5MB)`);
          return false;
        }
        return true;
      });

      setSelectedImages(prev => [...prev, ...validFiles]);

      // Create previews
      validFiles.forEach(file => {
        const reader = new FileReader();
        reader.onload = (e) => {
          setImagePreviews(prev => [...prev, e.target?.result as string]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeImage = (index: number) => {
    setSelectedImages(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const onSubmit = async (data: EventForm) => {
    setIsLoading(true);
    try {
      // Validate featured image is required
      if (!featuredImage) {
        toast.error('Featured image is required');
        setIsLoading(false);
        return;
      }

      console.log('Form data:', data);
      console.log('Featured image:', featuredImage);
      console.log('Selected images:', selectedImages);
      
      // Process tags
      const tags = data.tags ? data.tags.split(',').map(tag => tag.trim()).filter(tag => tag) : [];
      
      // Always use FormData since featured image is required
      const formData = new FormData();
      
      // Add event data
      formData.append('title', data.title);
      formData.append('description', data.description);
      formData.append('category', data.category);
      formData.append('date', data.date);
      if (data.endDate) formData.append('endDate', data.endDate);
      formData.append('time', data.time);
      formData.append('venue[name]', data.venue.name);
      formData.append('venue[address]', data.venue.address);
      formData.append('venue[city]', data.venue.city);
      formData.append('venue[state]', data.venue.state);
      formData.append('ticketTypes', JSON.stringify(data.ticketTypes));
      formData.append('tags', JSON.stringify(tags));
      formData.append('status', 'draft');
      formData.append('featured', data.featured ? 'true' : 'false');

      // Add featured image (required)
      formData.append('featuredImage', featuredImage);

      // Add additional images (optional)
      selectedImages.forEach((image) => {
        formData.append('images', image);
      });

      console.log('Sending FormData with featured image and additional images');
      const response = await axios.post('/api/events', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      if (response.data.success) {
        toast.success('Event created successfully!');
        navigate('/manage-events');
      }
    } catch (error: any) {
      console.error('Event creation error:', error);
      console.error('Error response:', error.response?.data);
      const message = error.response?.data?.message || error.response?.data?.error || 'Failed to create event';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const addTicketType = () => {
    append({ name: '', price: 0, quantity: 100, description: '' });
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Create New Event</h1>
          <p className="text-gray-600">Fill in the details below to create your event and start selling tickets</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            {/* Basic Information */}
            <div className="space-y-6">
              <h2 className="text-lg font-semibold text-gray-900 border-b pb-2">Basic Information</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Event Title *
                  </label>
                  <input
                    {...register('title', { required: 'Event title is required' })}
                    type="text"
                    className="input-field"
                    placeholder="Enter event title"
                  />
                  {errors.title && (
                    <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category *
                  </label>
                  <select
                    {...register('category', { required: 'Category is required' })}
                    className="input-field"
                  >
                    <option value="">Select category</option>
                    {categories.map(category => (
                      <option key={category} value={category}>
                        {category.charAt(0).toUpperCase() + category.slice(1)}
                      </option>
                    ))}
                  </select>
                  {errors.category && (
                    <p className="mt-1 text-sm text-red-600">{errors.category.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tags (comma separated)
                  </label>
                  <input
                    {...register('tags')}
                    type="text"
                    className="input-field"
                    placeholder="e.g. live music, outdoor, family-friendly"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description *
                </label>
                <textarea
                  {...register('description', { required: 'Description is required' })}
                  rows={4}
                  className="input-field"
                  placeholder="Describe your event..."
                />
                {errors.description && (
                  <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
                )}
              </div>
            </div>

            {/* Event Images */}
            <div className="space-y-6">
              <h2 className="text-lg font-semibold text-gray-900 border-b pb-2 flex items-center">
                <FiImage className="mr-2" />
                Event Images
              </h2>
              
              {/* Featured Image */}
              <ImageUpload
                label="Featured Image"
                value={featuredImagePreview || undefined}
                onChange={(file, preview) => {
                  setFeaturedImage(file);
                  setFeaturedImagePreview(preview);
                }}
                required={true}
                accept="image/*"
                maxSize={5}
                className="mb-6"
              />
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Upload Images (Optional - Max 5 images, 5MB each)
                </label>
                
                {/* Image Upload Area */}
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-primary-400 transition-colors">
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleImageSelect}
                    className="hidden"
                    id="image-upload"
                  />
                  <label
                    htmlFor="image-upload"
                    className="cursor-pointer flex flex-col items-center"
                  >
                    <FiUpload className="w-8 h-8 text-gray-400 mb-2" />
                    <span className="text-sm text-gray-600">
                      Click to upload images or drag and drop
                    </span>
                    <span className="text-xs text-gray-500 mt-1">
                      PNG, JPG, GIF up to 5MB each
                    </span>
                  </label>
                </div>

                {/* Image Previews */}
                {imagePreviews.length > 0 && (
                  <div className="mt-4">
                    <h4 className="text-sm font-medium text-gray-700 mb-2">
                      Selected Images ({imagePreviews.length}/5)
                    </h4>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                      {imagePreviews.map((preview, index) => (
                        <div key={index} className="relative group">
                          <img
                            src={preview}
                            alt={`Preview ${index + 1}`}
                            className="w-full h-24 object-cover rounded-lg border border-gray-200"
                          />
                          <button
                            type="button"
                            onClick={() => removeImage(index)}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <FiX className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Date & Time */}
            <div className="space-y-6">
              <h2 className="text-lg font-semibold text-gray-900 border-b pb-2 flex items-center">
                <FiCalendar className="mr-2" />
                Date & Time
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Start Date *
                  </label>
                  <input
                    {...register('date', { required: 'Start date is required' })}
                    type="date"
                    className="input-field"
                    min={new Date().toISOString().split('T')[0]}
                  />
                  {errors.date && (
                    <p className="mt-1 text-sm text-red-600">{errors.date.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    End Date (optional)
                  </label>
                  <input
                    {...register('endDate')}
                    type="date"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Start Time *
                  </label>
                  <input
                    {...register('time', { required: 'Start time is required' })}
                    type="time"
                    className="input-field"
                  />
                  {errors.time && (
                    <p className="mt-1 text-sm text-red-600">{errors.time.message}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Venue Information */}
            <div className="space-y-6">
              <h2 className="text-lg font-semibold text-gray-900 border-b pb-2 flex items-center">
                <FiMapPin className="mr-2" />
                Venue Information
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Venue Name *
                  </label>
                  <input
                    {...register('venue.name', { required: 'Venue name is required' })}
                    type="text"
                    className="input-field"
                    placeholder="e.g. Kampala Serena Hotel"
                  />
                  {errors.venue?.name && (
                    <p className="mt-1 text-sm text-red-600">{errors.venue.name.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    City *
                  </label>
                  <input
                    {...register('venue.city', { required: 'City is required' })}
                    type="text"
                    className="input-field"
                    placeholder="e.g. Kampala"
                  />
                  {errors.venue?.city && (
                    <p className="mt-1 text-sm text-red-600">{errors.venue.city.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    District *
                  </label>
                  <select
                    {...register('venue.state', { required: 'District is required' })}
                    className="input-field"
                  >
                    <option value="">Select district</option>
                    {ugandanDistricts.map(district => (
                      <option key={district} value={district}>
                        {district}
                      </option>
                    ))}
                  </select>
                  {errors.venue?.state && (
                    <p className="mt-1 text-sm text-red-600">{errors.venue.state.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Address *
                  </label>
                  <input
                    {...register('venue.address', { required: 'Address is required' })}
                    type="text"
                    className="input-field"
                    placeholder="Full venue address"
                  />
                  {errors.venue?.address && (
                    <p className="mt-1 text-sm text-red-600">{errors.venue.address.message}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Ticket Types */}
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900 border-b pb-2 flex items-center">
                  <FiDollarSign className="mr-2" />
                  Ticket Types
                </h2>
                <button
                  type="button"
                  onClick={addTicketType}
                  className="btn-outline flex items-center"
                >
                  <FiPlus className="w-4 h-4 mr-2" />
                  Add Ticket Type
                </button>
              </div>

              <div className="space-y-4">
                {fields.map((field, index) => (
                  <div key={field.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-medium text-gray-900">Ticket Type {index + 1}</h3>
                      {fields.length > 1 && (
                        <button
                          type="button"
                          onClick={() => remove(index)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <FiTrash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Ticket Name *
                        </label>
                        <input
                          {...register(`ticketTypes.${index}.name`, { 
                            required: 'Ticket name is required' 
                          })}
                          type="text"
                          className="input-field"
                          placeholder="e.g. VIP, Regular"
                        />
                        {errors.ticketTypes?.[index]?.name && (
                          <p className="mt-1 text-sm text-red-600">
                            {errors.ticketTypes[index]?.name?.message}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Price (UGX) *
                        </label>
                        <input
                          {...register(`ticketTypes.${index}.price`, { 
                            required: 'Price is required',
                            min: { value: 0, message: 'Price must be 0 or greater' }
                          })}
                          type="number"
                          className="input-field"
                          placeholder="0"
                          min="0"
                          step="0.01"
                        />
                        {errors.ticketTypes?.[index]?.price && (
                          <p className="mt-1 text-sm text-red-600">
                            {errors.ticketTypes[index]?.price?.message}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Quantity *
                        </label>
                        <input
                          {...register(`ticketTypes.${index}.quantity`, { 
                            required: 'Quantity is required',
                            min: { value: 1, message: 'Quantity must be at least 1' }
                          })}
                          type="number"
                          className="input-field"
                          placeholder="100"
                          min="1"
                        />
                        {errors.ticketTypes?.[index]?.quantity && (
                          <p className="mt-1 text-sm text-red-600">
                            {errors.ticketTypes[index]?.quantity?.message}
                          </p>
                        )}
                      </div>

                      <div className="md:col-span-3">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Description (optional)
                        </label>
                        <input
                          {...register(`ticketTypes.${index}.description`)}
                          type="text"
                          className="input-field"
                          placeholder="What's included with this ticket?"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Featured Event Option */}
            <div className="space-y-4 pt-6 border-t">
              <div className="flex items-center">
                <input
                  {...register('featured')}
                  type="checkbox"
                  id="featured"
                  className="w-4 h-4 text-orange-600 bg-gray-100 border-gray-300 rounded focus:ring-orange-500 focus:ring-2"
                />
                <label htmlFor="featured" className="ml-3 text-sm font-medium text-gray-900">
                  Mark as Featured Event
                </label>
              </div>
              <p className="text-sm text-gray-500 ml-7">
                Featured events will be displayed prominently on the home page
              </p>
            </div>

            {/* Submit Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t">
              <button
                type="submit"
                disabled={isLoading}
                className="btn-primary flex items-center justify-center"
              >
                {isLoading ? (
                  <LoadingSpinner size="sm" className="mr-2" />
                ) : (
                  <FiCalendar className="w-4 h-4 mr-2" />
                )}
                Create Event
              </button>
              
              <button
                type="button"
                onClick={() => navigate('/manage-events')}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateEvent;
