import React from "react";
import Background from "./Components/Background";
import { Route, Routes } from "react-router-dom";
import Signup from "./pages/Signup";
import Signin from "./pages/Signin";
import Dashboard from "./pages/Dashboard";

const App = () => {
  return (
    
    <div>
      <Routes>
        <Route path='/signup' element={<Signup/>}/>
        <Route path='/signin' element={<Signin/>}/>
        <Route path= '/dashboard'element={<Dashboard/>}/>

      </Routes>
    </div>
  );
};

export default App;
