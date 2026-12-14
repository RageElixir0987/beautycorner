import { ShoppingCart, Menu, X } from 'lucide-react'
import React, { useState } from 'react'
import { Button } from "@/components/ui/button"
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { toast } from './ui/toast'
import { useDispatch, useSelector } from 'react-redux'
import { setUser } from '@/redux/userSlice'
import logo from '../assets/logo.png'

const Navbar = () => {
  const { user } = useSelector(store => store.user)
  const { cart } = useSelector(store => store.product)
  const [menuOpen, setMenuOpen] = useState(false)
  const accessToken = localStorage.getItem('accessToken')
  const admin = user?.role === "admin"
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const logoutHandler = async () => {
    try {
      const res = await axios.post(
        `https://beautycorner-1.onrender.com/api/v1/user/logout`,
        {},
        {
          headers: {
            Authorization: `Bearer ${accessToken}`
          }
        }
      )
      if (res.data.success) {
        dispatch(setUser(null))
        setMenuOpen(false)
        toast.success(res.data.message)
      }
    } catch (error) {
      console.log(error)
    }
  }

  return (
    <header className="bg-gray-800 fixed top-0 left-0 w-full z-20 border-b border-gray-700">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-10 h-16 sm:h-[72px] flex justify-between items-center gap-2">
        {/* Logo */}
        <Link to="/" onClick={() => setMenuOpen(false)} className="shrink-0 flex items-center">
          <img
            src={logo}
            alt="Logo"
            className="w-11 sm:w-[58px] md:w-[66px] h-auto object-contain"
          />
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-6 lg:gap-8">
          <ul className="flex items-center gap-6 lg:gap-8 text-base lg:text-lg font-semibold text-white">
            <li>
              <Link to="/" className="whitespace-nowrap hover:text-gray-300 transition">
                Home
              </Link>
            </li>
            <li>
              <Link to="/products" className="whitespace-nowrap hover:text-gray-300 transition">
                Products
              </Link>
            </li>
            {user && (
              <li>
                <Link to={`/profile/${user._id}`} className="whitespace-nowrap hover:text-gray-300 transition">
                  Hello, {user.firstName}
                </Link>
              </li>
            )}
            {admin && (
              <li>
                <Link to="/dashboard/sales" className="whitespace-nowrap hover:text-gray-300 transition">
                  Dashboard
                </Link>
              </li>
            )}
          </ul>
        </nav>

        {/* Right Actions (Always single-row on mobile & desktop) */}
        <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
          <Link to="/cart" onClick={() => setMenuOpen(false)} className="relative text-white p-1">
            <ShoppingCart className="w-5 h-5 sm:w-6 sm:h-6" />
            <span className="bg-white rounded-full absolute -top-1.5 -right-1.5 px-1.5 py-0.2 text-[11px] font-bold text-black">
              {cart?.items?.length || 0}
            </span>
          </Link>

          {user ? (
            <Button
              onClick={logoutHandler}
              className="hidden md:inline-flex bg-gray-600 hover:bg-gray-500 px-3 py-1.5 h-auto text-sm rounded-md text-white cursor-pointer"
            >
              Logout
            </Button>
          ) : (
            <Button
              onClick={() => navigate('/login')}
              className="hidden md:inline-flex bg-gradient-to-tl from-gray-500 to-black-500 px-3 py-1.5 h-auto text-sm rounded-md text-white cursor-pointer"
            >
              Login
            </Button>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMenuOpen(prev => !prev)}
            aria-label="Toggle navigation menu"
            className="md:hidden text-white p-1.5 rounded-md hover:bg-gray-700 focus:outline-none cursor-pointer"
          >
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {menuOpen && (
        <div className="md:hidden bg-gray-800 border-t border-gray-700 px-4 pt-3 pb-4 space-y-2 text-white shadow-lg">
          <Link
            to="/"
            onClick={() => setMenuOpen(false)}
            className="block py-2 px-2 rounded hover:bg-gray-700 text-sm font-medium"
          >
            Home
          </Link>
          <Link
            to="/products"
            onClick={() => setMenuOpen(false)}
            className="block py-2 px-2 rounded hover:bg-gray-700 text-sm font-medium"
          >
            Products
          </Link>
          {user && (
            <Link
              to={`/profile/${user._id}`}
              onClick={() => setMenuOpen(false)}
              className="block py-2 px-2 rounded hover:bg-gray-700 text-sm font-medium"
            >
              Hello, {user.firstName}
            </Link>
          )}
          {admin && (
            <Link
              to="/dashboard/sales"
              onClick={() => setMenuOpen(false)}
              className="block py-2 px-2 rounded hover:bg-gray-700 text-sm font-medium"
            >
              Dashboard
            </Link>
          )}
          <div className="pt-2 border-t border-gray-700">
            {user ? (
              <Button
                onClick={logoutHandler}
                className="w-full bg-gray-600 hover:bg-gray-500 py-2 h-auto text-sm rounded-md text-white cursor-pointer"
              >
                Logout
              </Button>
            ) : (
              <Button
                onClick={() => {
                  setMenuOpen(false)
                  navigate('/login')
                }}
                className="w-full bg-purple-600 hover:bg-purple-500 py-2 h-auto text-sm rounded-md text-white cursor-pointer"
              >
                Login
              </Button>
            )}
          </div>
        </div>
      )}
    </header>
  )
}

export default Navbar
