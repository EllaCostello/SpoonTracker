// The 20 built-in tasks the app offers. defaultSpoons is a preliminary guess:
// The app replaces defaultspoons with the users average once enough data is collected.

export const TASKS = [
    { id: 1, name: 'Brush teeth', emoji: '🪥', defaultSpoons: 1 },
    { id: 2, name: 'Get dressed', emoji: '👕', defaultSpoons: 1 },
    { id: 3, name: 'Shower', emoji: '🚿', defaultSpoons: 2 },
    { id: 4, name: 'Make breakfast', emoji: '🥣', defaultSpoons: 1 },
    { id: 5, name: 'Cook dinner', emoji: '🍳', defaultSpoons: 3 },
    { id: 6, name: 'Wash dishes', emoji: '🍽️', defaultSpoons: 2 },
    { id: 7, name: 'Do laundry', emoji: '🧺', defaultSpoons: 3 },
    { id: 8, name: 'Tidy room', emoji: '🧹', defaultSpoons: 3 },
    { id: 9, name: 'Take out trash', emoji: '🗑️', defaultSpoons: 1 },
    { id: 10, name: 'Grocery shopping', emoji: '🛒', defaultSpoons: 4 },
    { id: 11, name: 'Go to school/work', emoji: '🏫', defaultSpoons: 4 },
    { id: 12, name: 'Do homework', emoji: '📚', defaultSpoons: 3 },
    { id: 13, name: 'Answer messages/emails', emoji: '✉️', defaultSpoons: 2 },
    { id: 14, name: 'Phone call', emoji: '📞', defaultSpoons: 3 },
    { id: 15, name: 'Social event', emoji: '🎉', defaultSpoons: 5 },
    { id: 16, name: 'Commute', emoji: '🚌', defaultSpoons: 2 },
    { id: 17, name: 'Exercise', emoji: '🏃', defaultSpoons: 3 },
    { id: 18, name: 'Appointment', emoji: '📆', defaultSpoons: 3 },
    { id: 19, name: 'Pay bills/admin', emoji: '🧾', defaultSpoons: 3 },
    { id: 20, name: 'Special interest time', emoji: '🎨', defaultSpoons: 1 },
];

export const MOODS = [
    { value: 1, emoji: '😣', label: 'Awful' },
    { value: 2, emoji: '😕', label: 'Low' },
    { value: 3, emoji: '😐', label: 'Okay' },
    { value: 4, emoji: '🙂', label: 'Good' },
    { value: 5, emoji: '😄', label: 'Great' },
]

export const DAILY_SPOONS = 10;