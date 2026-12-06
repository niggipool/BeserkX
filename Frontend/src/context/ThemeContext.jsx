import { createContext, useContext, useEffect, useMemo, useState } from "react";

const ThemeContext = createContext(null);

export const themeLabels = {
  dashboard: { default: "Dashboard", berserkX: "Battlefield" },
  workouts: { default: "Workouts", berserkX: "Training Grounds" },
  progress: { default: "Progress", berserkX: "War Records" },
  macros: { default: "Macros", berserkX: "Fuel of War" },
  builder: { default: "Exercise Library", berserkX: "Training Techniques" },
  profile: { default: "Profile", berserkX: "The Warrior" },
  settings: { default: "Settings", berserkX: "Forge Settings" },
  logout: { default: "Log out", berserkX: "Abandon the Struggle" },
  bodyStats: { default: "Body Stats", berserkX: "Warrior Stats" },
  foodLog: { default: "Food Log", berserkX: "Fuel Log" },
  stats: { default: "Stats", berserkX: "War Stats" },
  latestWorkout: { default: "Latest Workout", berserkX: "Latest Battle" },
  activity: { default: "Activity", berserkX: "Battles" },
  routines: { default: "Routines", berserkX: "Battle Plans" },
  startWorkout: { default: "Start Workout", berserkX: "Enter Battle" },
  set: { default: "Set", berserkX: "Strike" },
  reps: { default: "Reps", berserkX: "Hits" },
  weight: { default: "Weight", berserkX: "Burden" },
  completed: { default: "Done", berserkX: "Mark" },
  totalVolume: { default: "Total Volume", berserkX: "Total Burden" },
  workoutLog: { default: "Workout Log", berserkX: "Battle Log" },
  workoutIntro: { default: "Track your next workout.", berserkX: "Every ritual begins with suffering." },
  addExercise: { default: "Add Exercise", berserkX: "Forge Technique" },
  addSet: { default: "+ Add Set", berserkX: "+ Strike" },
  finishWorkout: { default: "Finish Workout", berserkX: "Seal Fate" },
  nameWorkout: { default: "Name your workout", berserkX: "Name your battle" },
  searchExercise: { default: "Search exercises...", berserkX: "Forge Technique..." },
  email: { default: "Email", berserkX: "Mark of Identity" },
  password: { default: "Password", berserkX: "Hidden Oath" },
  signInTitle: { default: "Welcome back", berserkX: "Enter the Brand" },
  signUpTitle: { default: "Create your account", berserkX: "Bear the Brand" },
  signInAction: { default: "Sign in", berserkX: "Break Through" },
  signUpAction: { default: "Create account", berserkX: "Sacrifice" },
  name: { default: "Name", berserkX: "Your Name, Warrior" },
  createPassword: { default: "Password", berserkX: "Create Your Oath" },
  signUpEmail: { default: "Email", berserkX: "Messenger Raven" },
};

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem("app_theme") || "dark");

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("app_theme", theme);
  }, [theme]);

  const label = (key) => themeLabels[key]?.[theme === "berserkX" ? "berserkX" : "default"] || key;
  const value = useMemo(() => ({ theme, setTheme, label, isBerserkX: theme === "berserkX" }), [theme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used inside ThemeProvider");
  return context;
}
