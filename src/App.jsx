import React from 'react'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import SignUp from './pages/Signup'
import Login from './pages/Login'
import ForgotPassword from './pages/ForgotPassword'
import Verify from './pages/Verify'
import VerifyEmail from './pages/VerifyEmail'
import Footer from './components/Footer'
import Profile from './pages/Profile'
import Products from './pages/Products'
import Cart from './pages/Cart'
import Dashboard from './pages/Dashboard'
import AdminSales from './pages/admin/AdminSales'
import AddProduct from './pages/admin/AddProduct'
import AdminProduct from './pages/admin/AdminProduct'
import UpdateProduct from './pages/admin/UpdateProduct'
import AdminDeals from './pages/admin/AdminDeals'
import ShowUserOrders from './pages/admin/ShowUserOrders'
import AdminUsers from './pages/admin/adminUsers'
import UserInfo from './pages/admin/UserInfo'
import ProtectedRoute from './components/ProtectedRoute'
import AdminOrders from './pages/admin/AdminOrders'
import SinglePoduct from './pages/SingleProduct'
import AddressForm from './pages/AddressForm'
import OrderSuccess from './pages/OrderSuccess'
import AdminOrderNotifier from './components/AdminOrderNotifier'

const router = createBrowserRouter([
  {
    path: '/',
    element: <><Navbar /><Home /><Footer /></>
  },
  {
    path: '/login',
    element: <><Login /></>
  },
  {
    path: '/forgot-password',
    element: <><ForgotPassword /></>
  },
  {
    path: '/signup',
    element: <><SignUp /></>
  },
  {
    path: '/verify',
    element: <><Verify /></>
  },
  {
    path: '/verify/:token',
    element: <><VerifyEmail /></>
  },
  {
    path: '/profile/:userId',
    element: <ProtectedRoute><Navbar /><Profile /></ProtectedRoute>
  },
  {
    path: '/cart',
    element: <ProtectedRoute><Navbar /><Cart /></ProtectedRoute>
  },
  {
    path: '/address',
    element: <ProtectedRoute><AddressForm /></ProtectedRoute>
  },
  {
    path: '/order-success',
    element: <ProtectedRoute><OrderSuccess /></ProtectedRoute>
  },
  {
    path: '/products',
    element: <><Navbar /><Products /></>
  },
  {
    path: '/products/:id',
    element: <><Navbar /><SinglePoduct /></>
  },
  {
    path: "/dashboard",
    element: <ProtectedRoute adminOnly={true}><Navbar /><Dashboard /></ProtectedRoute>,
    children: [
      {
        path: "sales",
        element: <AdminSales />
      },
      {
        path: "add-product",
        element: <AddProduct />
      },
      {
        path: "products",
        element: <AdminProduct />
      },
      {
        path: "edit-product/:id",
        element: <UpdateProduct />
      },
      {
        path: "deals",
        element: <AdminDeals />
      },
      {
        path: "orders",
        element: <AdminOrders />
      },
      {
        path: "users/orders/:userId",
        element: <ShowUserOrders />
      },
      {
        path: "users",
        element: <AdminUsers />
      },
      {
        path: "users/:id",
        element: <UserInfo />
      },
    ]
  }
])

const App = () => {
  return (
    <>
      <AdminOrderNotifier />
      <RouterProvider router={router} />
    </>
  )
}

export default App