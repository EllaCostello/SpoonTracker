const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function prettyDate() {
  const d = new Date();
  return DAYS[d.getDay()] + ', ' + MONTHS[d.getMonth()] + ' ' + d.getDate();
}

// "Good morning", "Good afternoon" or "Good evening", depending on the hour
export function greeting() {
  const hour = new Date().getHours();
  
  if (hour < 12) {
    return "Good morning ☀️"
  } else if (hour < 18) {
    return "Good afternoon 🌤️"
  } else {
    return "Good evening 🌙"
  }
  
}