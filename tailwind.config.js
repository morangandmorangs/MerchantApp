/** @type {import('tailwindcss').Config} */
module.exports = {
  // 'class', not the default 'media': NativeWind's web runtime throws when it sets the scheme under 'media'.
  darkMode: "class",
  // Every file that may use NativeWind classes: all of the app's code is under src/.
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {},
  },
  plugins: [],
};
