import React, { useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { 
  FiCalendar, FiMapPin, FiDollarSign, FiImage, 
  FiInfo, FiSettings, FiCheck, FiArrowRight, FiArrowLeft, FiX 
} from 'react-icons/fi';
import ImageUpload from '../UI/ImageUpload';

interface EventCreationWizardProps {
  onSubmit: (data: any) => void;
  initialData?: any;
  isLoading?: boolean;
}

const EventCreationWizard: React.FC<EventCreationWizardProps> = ({
  onSubmit,
  initialData = {},
  isLoading = false
}) => {
  const [step, setStep] = useState(1);
  const [featuredImage, setFeaturedImage] = useState<File | null>(null);
  const [featuredImagePreview, setFeaturedImagePreview] = useState<string | null>(null);
  const [galleryImages, setGalleryImages] = useState<File[]>([]);
  const [galleryPreviews, setGalleryPreviews] = useState<string[]>([]);

  const methods = useForm({
    defaultValues: {
      title: initialData.title || '',
      description: initialData.description || '',
      category: initialData.category || '',
      tags: initialData.tags?.join(', ') || '',
      date: initialData.date || '',
      startTime: initialData.startTime || '',
      endTime: initialData.endTime || '',
      venue: {
        name: initialData.venue?.name || '',
        address: initialData.venue?.address || '',
        city: initialData.venue?.city || '',
        state: initialData.venue?.state || '',
        zipCode: initialData.venue?.zipCode || '',
        country: initialData.venue?.country || 'Uganda'
      },
      ticketTypes: initialData.ticketTypes || [
        { name: 'General Admission', price: 0, quantity: 100, description: '' }
      ],
      organizer: {
        name: initialData.organizer?.name || '',
        description: initialData.organizer?.description || '',
        website: initialData.organizer?.website || '',
        email: initialData.organizer?.email || '',
        phone: initialData.organizer?.phone || ''
      },
      settings: {
        isPublic: initialData.settings?.isPublic ?? true,
        showRemainingTickets: initialData.settings?.showRemainingTickets ?? true,
        allowReviews: initialData.settings?.allowReviews ?? true,
        requireApproval: initialData.settings?.requireApproval ?? false,
        maxTicketsPerOrder: initialData.settings?.maxTicketsPerOrder || 10
      }
    }
  });

  const steps = [
    { id: 1, title: 'Basic Info', icon: <FiInfo /> },
    { id: 2, title: 'Date & Location', icon: <FiCalendar /> },
    { id: 3, title: 'Tickets', icon: <FiDollarSign /> },
    { id: 4, title: 'Images', icon: <FiImage /> },
    { id: 5, title: 'Settings', icon: <FiSettings /> }
  ];

  const nextStep = () => {
    setStep(prev => Math.min(prev + 1, steps.length));
  };

  const prevStep = () => {
    setStep(prev => Math.max(prev - 1, 1));
  };

  const handleSubmit = (data: any) => {
    // Process form data
    const formData = new FormData();
    
    // Add basic fields
    Object.keys(data).forEach(key => {
      if (typeof data[key] === 'object' && data[key] !== null) {
        formData.append(key, JSON.stringify(data[key]));
      } else {
        formData.append(key, data[key]);
      }
    });

    // Add images
    if (featuredImage) {
      formData.append('featuredImage', featuredImage);
    }
    galleryImages.forEach(image => {
      formData.append('images', image);
    });

    onSubmit(formData);
  };

  const renderStepContent = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-900">Event Details</h2>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Event Title <span className="text-red-500">*</span>
              </label>
              <input
                {...methods.register('title', { required: true })}
                type="text"
                placeholder="Give your event a clear, descriptive name"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
              {methods.formState.errors.title && (
                <p className="mt-1 text-sm text-red-600">Title is required</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description <span className="text-red-500">*</span>
              </label>
              <textarea
                {...methods.register('description', { required: true })}
                rows={5}
                placeholder="Describe your event, what attendees can expect, etc."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
              {methods.formState.errors.description && (
                <p className="mt-1 text-sm text-red-600">Description is required</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category <span className="text-red-500">*</span>
                </label>
                <select
                  {...methods.register('category', { required: true })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                >
                  <option value="">Select a category</option>
                  <option value="Music">Music</option>
                  <option value="Sports">Sports</option>
                  <option value="Arts & Culture">Arts & Culture</option>
                  <option value="Business">Business</option>
                  <option value="Food & Drink">Food & Drink</option>
                  <option value="Health & Wellness">Health & Wellness</option>
                  <option value="Technology">Technology</option>
                  <option value="Education">Education</option>
                  <option value="Community">Community</option>
                  <option value="Other">Other</option>
                </select>
                {methods.formState.errors.category && (
                  <p className="mt-1 text-sm text-red-600">Category is required</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tags (comma separated)
                </label>
                <input
                  {...methods.register('tags')}
                  type="text"
                  placeholder="e.g. music, jazz, live"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-900">Date & Location</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date <span className="text-red-500">*</span>
                </label>
                <input
                  {...methods.register('date', { required: true })}
                  type="date"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
                {methods.formState.errors.date && (
                  <p className="mt-1 text-sm text-red-600">Date is required</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Start Time <span className="text-red-500">*</span>
                </label>
                <input
                  {...methods.register('startTime', { required: true })}
                  type="time"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
                {methods.formState.errors.startTime && (
                  <p className="mt-1 text-sm text-red-600">Start time is required</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  End Time <span className="text-red-500">*</span>
                </label>
                <input
                  {...methods.register('endTime', { required: true })}
                  type="time"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
                {methods.formState.errors.endTime && (
                  <p className="mt-1 text-sm text-red-600">End time is required</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Venue Name <span className="text-red-500">*</span>
              </label>
              <input
                {...methods.register('venue.name', { required: true })}
                type="text"
                placeholder="e.g. Kampala Serena Hotel"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
              {methods.formState.errors.venue?.name && (
                <p className="mt-1 text-sm text-red-600">Venue name is required</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Address <span className="text-red-500">*</span>
              </label>
              <input
                {...methods.register('venue.address', { required: true })}
                type="text"
                placeholder="Street address"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
              {methods.formState.errors.venue?.address && (
                <p className="mt-1 text-sm text-red-600">Address is required</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  City <span className="text-red-500">*</span>
                </label>
                <input
                  {...methods.register('venue.city', { required: true })}
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
                {methods.formState.errors.venue?.city && (
                  <p className="mt-1 text-sm text-red-600">City is required</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  State/Province
                </label>
                <input
                  {...methods.register('venue.state')}
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Zip/Postal Code
                </label>
                <input
                  {...methods.register('venue.zipCode')}
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-900">Ticket Information</h2>
            
            <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Ticket Types</h3>
              
              {methods.watch('ticketTypes').map((item: any, index: number) => (
                <div key={index} className="mb-6 p-4 bg-white rounded-lg border border-gray-200">
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="font-medium text-gray-900">Ticket Type {index + 1}</h4>
                    {methods.watch('ticketTypes').length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          const currentTickets = methods.getValues('ticketTypes');
                          methods.setValue('ticketTypes', currentTickets.filter((t: any, i: number) => i !== index));
                        }}
                        className="text-red-600 hover:text-red-800 text-sm"
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Ticket Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        {...methods.register(`ticketTypes.${index}.name`, { required: true })}
                        type="text"
                        placeholder="e.g. General Admission, VIP, etc."
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Price (UGX) <span className="text-red-500">*</span>
                      </label>
                      <input
                        {...methods.register(`ticketTypes.${index}.price`, { 
                          required: true,
                          valueAsNumber: true,
                          min: 0
                        })}
                        type="number"
                        placeholder="0 for free tickets"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Quantity Available <span className="text-red-500">*</span>
                      </label>
                      <input
                        {...methods.register(`ticketTypes.${index}.quantity`, { 
                          required: true,
                          valueAsNumber: true,
                          min: 1
                        })}
                        type="number"
                        placeholder="Number of tickets available"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Description
                      </label>
                      <input
                        {...methods.register(`ticketTypes.${index}.description`)}
                        type="text"
                        placeholder="Optional description of this ticket type"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={() => {
                  const currentTickets = methods.getValues('ticketTypes');
                  methods.setValue('ticketTypes', [
                    ...currentTickets,
                    { name: '', price: 0, quantity: 100, description: '' }
                  ]);
                }}
                className="mt-2 text-orange-600 hover:text-orange-700 font-medium flex items-center"
              >
                + Add Another Ticket Type
              </button>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-900">Event Images</h2>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Featured Image <span className="text-red-500">*</span>
              </label>
              <p className="text-sm text-gray-500 mb-4">
                This is the main image that will be displayed for your event. Choose a high-quality image that represents your event well.
              </p>
              <ImageUpload
                label=""
                value={featuredImagePreview || undefined}
                onChange={(file, preview) => {
                  setFeaturedImage(file);
                  setFeaturedImagePreview(preview);
                }}
                required={true}
                accept="image/*"
                maxSize={5}
              />
            </div>

            <div className="mt-8">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Gallery Images
              </label>
              <p className="text-sm text-gray-500 mb-4">
                Add additional images to showcase more about your event. You can upload up to 5 gallery images.
              </p>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {[...Array(5)].map((_, index) => (
                  <div key={index} className="relative">
                    {index < galleryPreviews.length ? (
                      <div className="relative aspect-square bg-gray-200 rounded-lg overflow-hidden">
                        <img
                          src={galleryPreviews[index]}
                          alt={`Gallery ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setGalleryImages(galleryImages.filter((_, i) => i !== index));
                            setGalleryPreviews(galleryPreviews.filter((_, i) => i !== index));
                          }}
                          className="absolute top-2 right-2 bg-white/80 hover:bg-white text-gray-700 p-1 rounded-full"
                        >
                          <FiX className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <label className="cursor-pointer block aspect-square bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 hover:border-gray-400 transition-colors flex items-center justify-center">
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              setGalleryImages([...galleryImages, file]);
                              const reader = new FileReader();
                              reader.onload = (e) => {
                                const preview = e.target?.result as string;
                                setGalleryPreviews([...galleryPreviews, preview]);
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                        />
                        <FiImage className="w-6 h-6 text-gray-400" />
                      </label>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-900">Event Settings</h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-gray-900">Public Event</h3>
                  <p className="text-sm text-gray-500">
                    Make this event visible to everyone
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    {...methods.register('settings.isPublic')}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600"></div>
                </label>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-gray-900">Show Remaining Tickets</h3>
                  <p className="text-sm text-gray-500">
                    Display how many tickets are left for each ticket type
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    {...methods.register('settings.showRemainingTickets')}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600"></div>
                </label>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-gray-900">Allow Reviews</h3>
                  <p className="text-sm text-gray-500">
                    Let attendees leave reviews after the event
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    {...methods.register('settings.allowReviews')}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600"></div>
                </label>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-gray-900">Require Approval</h3>
                  <p className="text-sm text-gray-500">
                    Manually approve each ticket purchase
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    {...methods.register('settings.requireApproval')}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600"></div>
                </label>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Maximum Tickets Per Order
                </label>
                <input
                  {...methods.register('settings.maxTicketsPerOrder', { 
                    valueAsNumber: true,
                    min: 1,
                    max: 100
                  })}
                  type="number"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mt-6">
              <h3 className="font-medium text-orange-800 mb-2">Ready to publish?</h3>
              <p className="text-sm text-orange-700">
                Your event will be reviewed by our team before it's published. This usually takes less than 24 hours.
              </p>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <FormProvider {...methods}>
      <form onSubmit={methods.handleSubmit(handleSubmit)}>
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="hidden sm:flex items-center justify-center">
            {steps.map((s, i) => (
              <React.Fragment key={s.id}>
                {/* Step */}
                <div 
                  className={`flex items-center ${i < step - 1 ? 'text-orange-600' : i === step - 1 ? 'text-orange-600' : 'text-gray-400'}`}
                  onClick={() => i < step && setStep(s.id)}
                >
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    i < step - 1 
                      ? 'bg-orange-600 text-white' 
                      : i === step - 1 
                        ? 'bg-orange-100 text-orange-600 border-2 border-orange-600' 
                        : 'bg-gray-100 text-gray-400'
                  } ${i < step ? 'cursor-pointer' : ''}`}>
                    {i < step - 1 ? <FiCheck className="w-5 h-5" /> : s.icon}
                  </div>
                  <span className={`ml-2 font-medium ${i < step ? 'cursor-pointer' : ''}`}>{s.title}</span>
                </div>
                {/* Connector */}
                {i < steps.length - 1 && (
                  <div className={`w-12 h-1 mx-2 ${i < step - 1 ? 'bg-orange-600' : 'bg-gray-200'}`} />
                )}
              </React.Fragment>
            ))}
          </div>

          {/* Mobile Steps */}
          <div className="sm:hidden">
            <div className="text-center mb-4">
              <span className="text-sm font-medium text-gray-500">
                Step {step} of {steps.length}: {steps[step - 1].title}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2.5">
              <div 
                className="bg-orange-600 h-2.5 rounded-full transition-all duration-300"
                style={{ width: `${(step / steps.length) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Step Content */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
          {renderStepContent()}
        </div>

        {/* Navigation Buttons */}
        <div className="flex justify-between">
          <button
            type="button"
            onClick={prevStep}
            disabled={step === 1}
            className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
          >
            <FiArrowLeft className="w-4 h-4" />
            Previous
          </button>

          <div>
            {step < steps.length ? (
              <button
                type="button"
                onClick={nextStep}
                className="px-6 py-3 bg-orange-600 hover:bg-orange-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
              >
                Next
                <FiArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={isLoading}
                className="px-6 py-3 bg-orange-600 hover:bg-orange-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2 disabled:bg-orange-400"
              >
                {isLoading ? 'Creating Event...' : 'Create Event'}
                {!isLoading && <FiCheck className="w-4 h-4" />}
              </button>
            )}
          </div>
        </div>
      </form>
    </FormProvider>
  );
};

export default EventCreationWizard;
