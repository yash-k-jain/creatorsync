import { useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import LoginPage from "./auth/login";
import SignUpPage from "./auth/signup";
import CreatorSyncLanding from "./page/Home";

function App() {
  const [count, setCount] = useState(0);

  return (
    <>
      <Router>
        <Routes>
          <Route path="/" element={<CreatorSyncLanding />} />
          <Route path="/auth/login" element={<LoginPage />} />
          <Route path="/auth/register" element={<SignUpPage />} />
        </Routes>
      </Router>
    </>
  );
}

export default App;
