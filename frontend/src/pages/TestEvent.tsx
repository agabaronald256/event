import React, { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const TestEvent: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);

  const createSimpleEvent = async () => {
    setIsLoading(true);
    try {
      const simpleEventData = {
        title: 'Test Event Simple',
        description: 'This is a simple test event',
        category: 'music',
        date: '2024-12-25',
        time: '18:00',
        venue: {
          name: 'Test Venue',
          address: 'Test Address',
          city: 'Kampala',
          state: 'Kampala'
        },
        ticketTypes: [{
          name: 'General',
          price: 50000,
          quantity: 100
        }],
        tags: ['test', 'music'],
        status: 'draft'
      };

      console.log('Sending simple event data:', simpleEventData);
      
      const response = await axios.post('/api/events', simpleEventData);
      
      console.log('Response:', response.data);
      
      if (response.data.success) {
        toast.success('Simple event created successfully!');
      }
    } catch (error: any) {
      console.error('Simple event creation error:', error);
      console.error('Error response:', error.response?.data);
      toast.error(error.response?.data?.message || 'Failed to create simple event');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Test Event Creation</h1>
          
          <div className="space-y-4">
            <p className="text-gray-600">
              This is a simple test to check if event creation works with minimal data.
            </p>
            
            <button
              onClick={createSimpleEvent}
              disabled={isLoading}
              className="btn-primary"
            >
              {isLoading ? 'Creating...' : 'Create Simple Test Event'}
            </button>
            
            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <h3 className="font-medium mb-2">Debug URLs:</h3>
              <div className="space-y-2 text-sm">
                <div>
                  <a 
                    href="http://localhost:5000/api/debug/events" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    Check Events in Database
                  </a>
                </div>
                <div>
                  <a 
                    href="http://localhost:5000/api/test-event" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    Test Backend Event Creation
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestEvent;