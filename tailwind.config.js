/** @type {import('tailwindcss').Config} */
export default {
    content: [
      "./index.html",
      "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
      extend: {
        colors: {
          primary: '#2563EB', // Professional Blue
          secondary: '#475569', // Slate
          success: '#10B981', // Green for Paid/Present
          danger: '#EF4444', // Red for Pending/Absent
          background: '#F8FAFC', // Light Grey Background
          surface: '#FFFFFF', // Card White
        },
        screens: {
          'xs': '360px', // Base mobile spec
        }
      },
    },
    plugins: [],
  }

  