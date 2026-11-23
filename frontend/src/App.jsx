import { useEffect, useState } from 'react';
import { RouterProvider, Routes, Route, createBrowserRouter, createRoutesFromElements } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import axios from 'axios';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import ProtectedRoutes from './utils/ProtectedRoutes.jsx';
import RegisterSuccess from './pages/RegisterSuccess.jsx';
import Products from './pages/Products.jsx';
import Orders from './pages/Orders.jsx';
import Preparation from './pages/Preparation.jsx';
import PlaceOrder from './pages/PlaceOrder.jsx';
import { UserContext } from './contexts/authContext.jsx';
import { CartContextProvider } from './contexts/cartContext.jsx';
import ConfirmOrder from './pages/ConfirmOrder.jsx';
import MyDashboard from './pages/MyDashboard.jsx';
import OrderPlaced from './pages/OrderPlaced.jsx';
import MyOrders from './pages/MyOrders.jsx';
import Profile from './pages/Profile.jsx';

axios.defaults.withCredentials = true;

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await axios.get("http://localhost:5000/me");
        setUser(res.data);
      } catch (err) {
        console.log(err);
        setUser(null);
      } finally {
        setLoading(false);
      }
    }
    fetchUser();
  }, []);

  if (loading) {
    return (
      <div>Loading...</div>
    );
  }

  const router = createBrowserRouter(
    createRoutesFromElements(
      <>
        <Route path='/' element={<Home />}/>
        <Route path='/login' element={<Login setUser={setUser}/>}/>
        <Route path='/register' element={<Register/>}/>
        <Route path='/registerSuccess' element={<RegisterSuccess/>}/>
        <Route path='/my-dashboard' element={<MyDashboard />}/>
        <Route path='/place-order' element={<PlaceOrder />}/>
        <Route path='/confirm-order' element={<ConfirmOrder />}/>
        <Route path='/order-placed' element={ <OrderPlaced /> }/>
        <Route path='/my-orders' element={ <MyOrders /> }/>
        <Route path='/profile' element={ <Profile setUser={setUser}/> }/>

        <Route element={<ProtectedRoutes user={user}/>}>
            <Route path='/admin/dashboard' element={ <AdminDashboard/>}/>
            <Route path='/admin/products' element={ <Products/> }/>
            <Route path='/admin/orders' element={<Orders />}/>
            <Route path='/admin/preparation' element={<Preparation />}/>
        </Route>
      </>
    )
  );
  
  return (
    <UserContext.Provider value={user}>
    <CartContextProvider>
        <RouterProvider router={router}/>
        <ToastContainer/>
    </CartContextProvider>
    </UserContext.Provider>
  )
}

export default App
