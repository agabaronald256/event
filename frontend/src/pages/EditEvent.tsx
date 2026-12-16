import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import toast from 'react-hot-toast';
import { FiCalendar, FiMapPin, FiDollarSign, FiPlus, FiTrash2, FiImage, FiUpload, FiX } from 'react-icons/fi';
import LoadingSpinner from '../components/UI/LoadingSpinner';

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
}

const EditEvent: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors }
  } = useForm<EventForm>();

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'ticketTypes'
  });

  // Fetch event data
  const { data: eventData, isLoading: isLoadingEvent } = useQuery({
    queryKey: ['event', id],
    queryFn: () => axios.get(`/api/events/${id}`).then(res => res.data.event),
    enabled: !!id
  });

  // Populate form when event data loads
  useEffect(() => {
    if (eventData) {
      reset({
        title: eventData.title,
        description: eventData.description,
        category: eventData.category,
        date: eventData.date.split('T')[0],
        endDate: eventData.endDate ? eventData.endDate.split('T')[0] : '',
        time: eventData.time,
        venue: eventData.venue,
        ticketTypes: eventData.ticketTypes,
        tags: eventData.tags ? eventData.tags.join(', ') : ''
      });
    }
  }, [eventData, reset]);

  const categories = [
    'Music', 'Sports', 'Arts & Culture', 'Business', 'Food & Drink', 'Health & Wellness',
    'Technology', 'Education', 'Community', 'Nightlife', 'Fashion', 'Film & Media',
    'Charity', 'Religion', 'Family', 'Other'
  ];

  const ugandanDistricts = [
    'Kampala', 'Wakiso', 'Mukono', 'Entebbe', 'Jinja', 'Mbale', 'Gulu', 'Lira', 'Arua', 'Mbarara',
    'Masaka', 'Fort Portal', 'Kabale', 'Soroti', 'Moroto', 'Kasese', 'Hoima', 'Masindi', 'Kitgum',
    'Kotido', 'Bundibugyo', 'Bushenyi', 'Iganga', 'Kamuli', 'Kapchorwa', 'Katakwi', 'Kumi',
    'Mayuge', 'Pallisa', 'Tororo', 'Busia', 'Bugiri', 'Adjumani', 'Apac', 'Dokolo', 'Kaberamaido',
    'Kibaale', 'Kiboga', 'Kiruhura', 'Kyenjojo', 'Lyantonde', 'Mityana', 'Mubende', 'Nakaseke',
    'Nakasongola', 'Rakai', 'Sembabule', 'Buyende', 'Kalangala', 'Kalungu', 'Kyotera', 'Lwengo'
  ];

  const onSubmit = async (data: EventForm) => {
    setIsLoading(true);
    try {
      const tags = data.tags ? data.tags.split(',').map(tag => tag.trim()).filter(tag => tag) : [];
      
      const eventData = {
        ...data,
        tags
      };

      const response = await axios.put(`/api/events/${id}`, eventData);
      
      if (response.data.success) {
        toast.success('Event updated successfully!');
        navigate('/manage-events');
      }
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to update event';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const addTicketType = () => {
    append({ name: '', price: 0, quantity: 100, description: '' });
  };

  if (isLoadingEvent) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!eventData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Event Not Found</h2>
          <button onClick={() => navigate('/manage-events')} className="btn-primary">
            Back to Manage Events
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Edit Event</h1>
            <p className="text-gray-600">Update your event details</p>
          </div>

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
                Update Event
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

export default EditEvent;
