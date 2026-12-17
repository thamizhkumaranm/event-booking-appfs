import { Route, Routes } from "react-router-dom";
import EventList from "./pages/EventList";
import "./App.css";
import EventDetails from "./pages/EventDetails";
import Login from "./pages/Login";
import MyBookings from "./pages/MyBookings";
import Navbar from "./components/Navbar";
import Signup from "./pages/Signup";


function App() {
  return (
    <div>
      <Navbar />
      <Routes>
        <Route path="/" element={<EventList />} />
        <Route path="/events/:id" element={<EventDetails />} />
        <Route path="/login" element={<Login />} />
        <Route path="/my-bookings" element={<MyBookings />} />
        <Route path="/signup" element={<Signup />} />
      </Routes>
    </div>
  );
}

export default App;
