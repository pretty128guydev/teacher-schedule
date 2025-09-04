import React, { useState, useEffect, useMemo } from 'react';
import { CalendarProps, Lesson, TimeSlot, LessonType } from './types';

const Calendar: React.FC<CalendarProps> = ({
  view,
  startDate,
  lessons,
  slotDuration = 30,
  onSlotSelect
}) => {
  const [currentStartDate, setCurrentStartDate] = useState(startDate);
  const [isMobile, setIsMobile] = useState(false);

  // Detect screen size and adjust view accordingly
  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  // Determine effective view based on screen size
  const effectiveView = isMobile ? (view === 'week' ? 'day' : view) : view;

  // Calculate days to show based on view
  const daysToShow = useMemo(() => {
    switch (effectiveView) {
      case 'day': return 1;
      case '3days': return 3;
      case 'week': return 7;
      default: return 7;
    }
  }, [effectiveView]);

  // Generate time slots (00:00 to 23:30 in 30-minute intervals)
  const timeSlots = useMemo(() => {
    const slots: { start: Date; end: Date }[] = [];
    for (let hour = 0; hour < 24; hour++) {
      for (let minute = 0; minute < 60; minute += slotDuration) {
        // Stop at 23:30 to avoid unnecessary gray slots
        if (hour === 23 && minute > 30) break;
        
        const start = new Date();
        start.setHours(hour, minute, 0, 0);
        const end = new Date(start.getTime() + slotDuration * 60000);
        slots.push({ start, end });
      }
    }
    return slots;
  }, [slotDuration]);

  // Generate days for current view
  const viewDays = useMemo(() => {
    const days: Date[] = [];
    for (let i = 0; i < daysToShow; i++) {
      const day = new Date(currentStartDate);
      day.setDate(currentStartDate.getDate() + i);
      days.push(day);
    }
    return days;
  }, [currentStartDate, daysToShow]);

  // Get all lessons for a specific day
  const getLessonsForDay = (day: Date): Lesson[] => {
    return lessons.filter(lesson => {
      const lessonDate = new Date(lesson.start);
      return lessonDate.toDateString() === day.toDateString();
    });
  };

  // Check if a time slot is booked
  const isSlotBooked = (day: Date, timeSlot: { start: Date; end: Date }): Lesson | null => {
    const slotStart = new Date(day);
    slotStart.setHours(timeSlot.start.getHours(), timeSlot.start.getMinutes(), 0, 0);
    
    const slotEnd = new Date(day);
    slotEnd.setHours(timeSlot.end.getHours(), timeSlot.end.getMinutes(), 0, 0);

    return lessons.find(lesson => {
      const lessonStart = new Date(lesson.start);
      lessonStart.setHours(lessonStart.getHours(), lessonStart.getMinutes(), 0, 0);
      
      const lessonEnd = new Date(lesson.end);
      lessonEnd.setHours(lessonEnd.getHours(), lessonEnd.getMinutes(), 0, 0);
      
      // Check if lesson overlaps with this time slot
      return lessonStart < slotEnd && lessonEnd > slotStart;
    }) || null;
  };

  // Check if this is the first slot of a multi-slot lesson
  const isFirstSlotOfLesson = (day: Date, timeSlot: { start: Date; end: Date }, lesson: Lesson): boolean => {
    const slotStart = new Date(day);
    slotStart.setHours(timeSlot.start.getHours(), timeSlot.start.getMinutes(), 0, 0);
    
    const lessonStart = new Date(lesson.start);
    lessonStart.setHours(lessonStart.getHours(), lessonStart.getMinutes(), 0, 0);
    
    return slotStart.getTime() === lessonStart.getTime();
  };

  // Calculate how many slots this lesson spans
  const getLessonSpan = (lesson: Lesson): number => {
    const duration = lesson.end.getTime() - lesson.start.getTime();
    return Math.round(duration / (slotDuration * 60000));
  };

  // Check if a slot should be completely hidden (part of a multi-slot lesson but not the first slot)
  const shouldHideSlot = (day: Date, timeSlot: { start: Date; end: Date }): boolean => {
    const lesson = isSlotBooked(day, timeSlot);
    if (!lesson) return false;
    
    const slotStart = new Date(day);
    slotStart.setHours(timeSlot.start.getHours(), timeSlot.start.getMinutes(), 0, 0);
    
    const lessonStart = new Date(lesson.start);
    lessonStart.setHours(lessonStart.getHours(), lessonStart.getMinutes(), 0, 0);
    
    // Hide this slot if it's not the first slot of the lesson
    return slotStart.getTime() !== lessonStart.getTime();
  };

  // Check if an entire time slot should be hidden (covered by any multi-slot lesson)
  const shouldHideTimeSlot = (timeSlot: { start: Date; end: Date }): boolean => {
    return viewDays.some(day => {
      const lesson = isSlotBooked(day, timeSlot);
      if (!lesson) return false;
      
      const slotStart = new Date(day);
      slotStart.setHours(timeSlot.start.getHours(), timeSlot.start.getMinutes(), 0, 0);
      
      const lessonStart = new Date(lesson.start);
      lessonStart.setHours(lessonStart.getHours(), lessonStart.getMinutes(), 0, 0);
      
      // Hide this time slot if it's covered by a lesson but not the first slot
      return slotStart.getTime() !== lessonStart.getTime();
    });
  };

  // Check if time slot is in working hours (8 AM to 8 PM)
  const isWorkingHours = (timeSlot: { start: Date; end: Date }): boolean => {
    const hour = timeSlot.start.getHours();
    return hour >= 8 && hour < 20;
  };

  // Navigation functions
  const navigateBack = () => {
    const newDate = new Date(currentStartDate);
    switch (effectiveView) {
      case 'day':
        newDate.setDate(currentStartDate.getDate() - 1);
        break;
      case '3days':
        newDate.setDate(currentStartDate.getDate() - 3);
        break;
      case 'week':
        newDate.setDate(currentStartDate.getDate() - 7);
        break;
    }
    setCurrentStartDate(newDate);
  };

  const navigateForward = () => {
    const newDate = new Date(currentStartDate);
    switch (effectiveView) {
      case 'day':
        newDate.setDate(currentStartDate.getDate() + 1);
        break;
      case '3days':
        newDate.setDate(currentStartDate.getDate() + 3);
        break;
      case 'week':
        newDate.setDate(currentStartDate.getDate() + 7);
        break;
    }
    setCurrentStartDate(newDate);
  };

  // Handle slot click
  const handleSlotClick = (day: Date, timeSlot: { start: Date; end: Date }) => {
    const lesson = isSlotBooked(day, timeSlot);
    
    if (lesson?.type === 'bookedByOther') {
      return; // No interaction for slots booked by others
    }
    
    if (lesson?.type === 'booked') {
      // Show context menu or tooltip for booked slots
      console.log('Booked slot clicked:', lesson);
      return;
    }
    
    if (onSlotSelect && isWorkingHours(timeSlot)) {
      const slotStart = new Date(day);
      slotStart.setHours(timeSlot.start.getHours(), timeSlot.start.getMinutes(), 0, 0);
      
      const slotEnd = new Date(day);
      slotEnd.setHours(timeSlot.end.getHours(), timeSlot.end.getMinutes(), 0, 0);
      
      onSlotSelect({ start: slotStart, end: slotEnd });
    }
  };

  // Get slot styling based on state
  const getSlotClasses = (day: Date, timeSlot: { start: Date; end: Date }) => {
    const lesson = isSlotBooked(day, timeSlot);
    const isWorking = isWorkingHours(timeSlot);
    
    let baseClasses = "border border-gray-200 cursor-pointer transition-colors duration-150 hover:bg-gray-50";
    
    if (!isWorking) {
      return `${baseClasses} bg-gray-100 cursor-not-allowed`;
    }
    
    if (lesson) {
      switch (lesson.type) {
        case 'booked':
          return `${baseClasses} bg-red-300 hover:bg-red-400 cursor-pointer`;
        case 'bookedByOther':
          return `${baseClasses} bg-red-200 cursor-not-allowed`;
        case 'schedule':
          return `${baseClasses} bg-blue-200 hover:bg-blue-300`;
        default:
          return `${baseClasses} bg-green-200 hover:bg-green-300`;
      }
    }
    
    return `${baseClasses} bg-green-200 hover:bg-green-300`;
  };

  // Format date for display
  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  // Format time for display
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false 
    });
  };

  return (
    <div className="w-full max-w-7xl mx-auto p-4">
      {/* Header with navigation */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <button
            onClick={navigateBack}
            className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors"
            aria-label="Previous period"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          
          <h2 className="text-xl font-semibold text-gray-800">
            {effectiveView === 'day' && formatDate(viewDays[0])}
            {effectiveView === '3days' && `${formatDate(viewDays[0])} - ${formatDate(viewDays[2])}`}
            {effectiveView === 'week' && `Week of ${formatDate(viewDays[0])}`}
          </h2>
          
          <button
            onClick={navigateForward}
            className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors"
            aria-label="Next period"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
        
        <div className="text-sm text-gray-500">
          {isMobile ? 'Mobile' : 'Desktop'} - {effectiveView} view
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="bg-white rounded-lg shadow-lg overflow-hidden relative">
        <div 
          className="grid gap-px bg-gray-200"
          style={{
            gridTemplateColumns: `80px repeat(${daysToShow}, 1fr)`,
            gridTemplateRows: `40px repeat(${timeSlots.length}, 50px)`,
            height: 'fit-content'
          }}
        >
          {/* Time header */}
          <div className="bg-gray-700 text-white flex items-center justify-center text-sm font-medium">
            Time
          </div>
          
          {/* Day headers */}
          {viewDays.map((day, index) => (
            <div key={index} className="bg-gray-600 text-white flex items-center justify-center text-sm font-medium">
              {formatDate(day)}
            </div>
          ))}

          {/* Time slots and calendar cells */}
          {timeSlots.map((timeSlot, timeIndex) => {
            // Check if this entire time slot should be hidden
            const hideTimeSlot = shouldHideTimeSlot(timeSlot);
            
            // Skip rendering this time slot entirely if it should be hidden
            if (hideTimeSlot) {
              return null;
            }
            
            return (
              <React.Fragment key={timeIndex}>
                {/* Time label */}
                <div className="bg-gray-100 flex items-center justify-center text-xs text-gray-600 border-r border-gray-300">
                  {formatTime(timeSlot.start)}
                </div>
                
                {/* Day cells for this time slot */}
                {viewDays.map((day, dayIndex) => {
                  const lesson = isSlotBooked(day, timeSlot);
                  const isFirstSlot = lesson ? isFirstSlotOfLesson(day, timeSlot, lesson) : false;
                  
                  return (
                    <div
                      key={`${timeIndex}-${dayIndex}`}
                      className={getSlotClasses(day, timeSlot)}
                      onClick={() => handleSlotClick(day, timeSlot)}
                      title={lesson ? `${lesson.student || 'Booked'} - ${lesson.type}` : 'Available'}
                      style={lesson && isFirstSlot ? {
                        height: `${getLessonSpan(lesson) * 50 - 1}px`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        position: 'relative',
                        zIndex: 10,
                        borderBottom: 'none'
                      } : {}}
                    >
                      {lesson && isFirstSlot && (
                        <div className="p-1 text-xs text-center w-full">
                          <div className="font-medium truncate">
                            {lesson.student || 'Booked'}
                          </div>
                          <div className="text-xs opacity-75">
                            {formatTime(lesson.start)} - {formatTime(lesson.end)}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="mt-6 flex flex-wrap items-center gap-4 text-sm">
        <span className="font-medium text-gray-700">Legend:</span>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-green-200 rounded"></div>
          <span>Available</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-red-300 rounded"></div>
          <span>Booked by You</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-red-200 rounded"></div>
          <span>Booked by Others</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-blue-200 rounded"></div>
          <span>Scheduled</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-gray-100 rounded"></div>
          <span>Outside Hours</span>
        </div>
      </div>
    </div>
  );
};

export default Calendar;
