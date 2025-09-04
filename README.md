# Schedule Calendar

A clean calendar component for booking lessons and appointments. Works on desktop and mobile with different views.

## What it does

**Day/Week Views**
- Switch between day, 3-day, or week views
- Mobile automatically shows day view
- Navigate with arrow buttons

**Time Slots**
- 30-minute slots from 00:00 to 23:30
- Green = available to book
- Red = your bookings
- Light red = booked by others
- Blue = scheduled
- Gray = outside hours (8am-8pm)

**Multi-slot Lessons**
- 60+ minute lessons show as single blocks
- No more broken up time slots
- Clean, continuous appearance

## How to use

**Quick start**
1. Open `index.html` in your browser
2. Click green slots to add lessons
3. Use arrow buttons to navigate

**In your project**
```tsx
import Calendar from './Calendar';

<Calendar
  view="week"
  startDate={new Date()}
  lessons={yourLessons}
  onSlotSelect={handleBooking}
/>
```

**Lesson data**
```tsx
{
  id: 1,
  type: 'booked', // or 'schedule', 'bookedByOther'
  start: new Date(2024, 11, 16, 9, 0),
  end: new Date(2024, 11, 16, 10, 0),
  student: 'John Doe'
}
```

## Files

- `Calendar.tsx` - Main component
- `App.tsx` - Demo app
- `index.html` - Browser version
- `types.ts` - TypeScript types

## Customize

- Change `slotDuration` for different time intervals
- Modify working hours in `isWorkingHours` function
- Update colors with TailwindCSS classes
