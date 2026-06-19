export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        seat: {
          available: '#22c55e',
          selected: '#3b82f6',
          reserved: '#fbbf24',
          booked: '#ef4444',
          disabled: '#d1d5db'
        }
      }
    },
  },
  plugins: [],
}
