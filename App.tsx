import React, { useState } from 'react';
import Calendar from './Calendar';
import { Lesson, LessonType } from './types';

// Sample data for demonstration
const sampleLessons: Lesson[] = [
  {
    id: 1,
    type: 'booked',
    start: new Date(2024, 11, 16, 9, 0), // Monday 9:00 AM
    end: new Date(2024, 11, 16, 10, 0), // Monday 10:00 AM (60 min)
    student: 'John Doe'
  },
  {
    id: 2,
    type: 'bookedByOther',
    start: new Date(2024, 11, 16, 14, 0), // Monday 2:00 PM
    end: new Date(2024, 11, 16, 15, 30), // Monday 3:30 PM (90 min)
    student: 'Jane Smith'
  },
  {
    id: 3,
    type: 'schedule',
    start: new Date(2024, 11, 17, 10, 30), // Tuesday 10:30 AM
    end: new Date(2024, 11, 17, 11, 30), // Tuesday 11:30 AM (60 min)
    student: 'Math Tutoring'
  },
  {
    id: 4,
    type: 'booked',
    start: new Date(2024, 11, 18, 8, 0), // Wednesday 8:00 AM
    end: new Date(2024, 11, 18, 9, 0), // Wednesday 9:00 AM (60 min)
    student: 'Alice Johnson'
  },
  {
    id: 5,
    type: 'bookedByOther',
    start: new Date(2024, 11, 19, 15, 0), // Thursday 3:00 PM
    end: new Date(2024, 11, 19, 16, 0), // Thursday 4:00 PM (60 min)
    student: 'Bob Wilson'
  },
  {
    id: 6,
    type: 'schedule',
    start: new Date(2024, 11, 20, 11, 0), // Friday 11:00 AM
    end: new Date(2024, 11, 20, 12, 0), // Friday 12:00 PM (60 min)
    student: 'Science Review'
  }
];

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<"day" | "3days" | "week">("week");
  const [currentDate, setCurrentDate] = useState(new Date(2024, 11, 16)); // December 16, 2024 (Monday)
  const [lessons, setLessons] = useState<Lesson[]>(sampleLessons);

  const handleSlotSelect = (slot: { start: Date; end: Date }) => {
    const newLesson: Lesson = {
      id: Date.now(),
      type: 'booked',
      start: slot.start,
      end: slot.end,
      student: 'New Student'
    };
    
    setLessons(prev => [...prev, newLesson]);
    console.log('Slot selected:', slot);
  };

  const handleViewChange = (view: "day" | "3days" | "week") => {
    setCurrentView(view);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto py-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-8 text-center">
          Dynamic Calendar Component
        </h1>
        
        {/* View Controls */}
        <div className="flex justify-center mb-6">
          <div className="bg-white rounded-lg shadow-md p-2 flex space-x-2">
            <button
              onClick={() => handleViewChange('day')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                currentView === 'day'
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Day
            </button>
            <button
              onClick={() => handleViewChange('3days')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                currentView === '3days'
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              3 Days
            </button>
            <button
              onClick={() => handleViewChange('week')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                currentView === 'week'
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Week
            </button>
          </div>
        </div>

        {/* Calendar Component */}
        <Calendar
          view={currentView}
          startDate={currentDate}
          lessons={lessons}
          slotDuration={30}
          onSlotSelect={handleSlotSelect}
        />

        {/* Instructions */}
        <div className="mt-8 bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">How to Use</h2>
          <div className="space-y-2 text-gray-600">
            <p>• <strong>Green slots:</strong> Available for booking - click to add a lesson</p>
            <p>• <strong>Red slots:</strong> Booked by you - click to view details</p>
            <p>• <strong>Light red slots:</strong> Booked by others - no interaction</p>
            <p>• <strong>Blue slots:</strong> Scheduled lessons</p>
            <p>• <strong>Gray slots:</strong> Outside working hours (8 AM - 8 PM)</p>
            <p>• <strong>Navigation:</strong> Use ← → buttons to move between periods</p>
            <p>• <strong>Responsive:</strong> View automatically adjusts on mobile devices</p>
          </div>
        </div>

        {/* Current Data Display */}
        <div className="mt-6 bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Current Lessons</h2>
          <div className="space-y-2">
            {lessons.map(lesson => (
              <div key={lesson.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                <div>
                  <span className="font-medium">{lesson.student}</span>
                  <span className="ml-2 text-sm text-gray-500">
                    {lesson.start.toLocaleDateString()} {lesson.start.toLocaleTimeString()} - {lesson.end.toLocaleTimeString()}
                  </span>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  lesson.type === 'booked' ? 'bg-red-100 text-red-800' :
                  lesson.type === 'bookedByOther' ? 'bg-orange-100 text-orange-800' :
                  'bg-blue-100 text-blue-800'
                }`}>
                  {lesson.type}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
