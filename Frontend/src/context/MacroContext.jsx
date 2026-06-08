import { createContext, useContext, useState } from "react";
import API from "../api/axios";
import { useEffect } from "react";
import { useAuth } from "./AuthContext";

const MacroContext = createContext();

export const MacroProvider = ({ children }) => {
  const { user } = useAuth();
  useEffect(() => {
    if (!user?.bodyProfileCompleted) return;

    const start = new Date();
    start.setHours(0, 0, 0, 0);

    const end = new Date();
    end.setHours(23, 59, 59, 999);

    getTodayMacros({
      start: start.toISOString(),
      end: end.toISOString(),
    });
  }, [user]);
  const [todayMacros, setTodayMacros] = useState(null);

  const addMeal = async (meal) => {
    try {
      const res = await API.post("/macros/meal", meal);

      setTodayMacros(res.data);

      return {
        success: true,
      };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.error,
      };
    }
  };

  const createTodayMacros = async (targets) => {
    const res = await API.post("/macros/today", targets);

    setTodayMacros(res.data);

    return {
      success: true,
      data: res.data,
    };
  };

  const deleteMeal = async (mealId) => {
    try {
      const res = await API.delete(`/macros/meal/${mealId}`);

      setTodayMacros(res.data.macros);

      return {
        success: true,
      };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.error,
      };
    }
  };

  const getTodayMacros = async (date) => {
    try {
      const res = await API.get("/macros/date", {
        params: {
          start: date.start,
          end: date.end,
        },
      });

      setTodayMacros(res.data);

      return {
        success: true,
        data: res.data,
      };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.error,
      };
    }
  };

  return (
    <MacroContext.Provider
      value={{
        todayMacros,
        getTodayMacros,
        addMeal,
        deleteMeal,
        createTodayMacros,
      }}
    >
      {children}
    </MacroContext.Provider>
  );
};

export const useMacros = () => useContext(MacroContext);
