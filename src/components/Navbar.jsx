import { ShoppingCart } from 'lucide-react'
import React from 'react'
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
  const accessToken = localStorage.getItem('accessToken')
  const admin = user?.role === "admin" ? true : false
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const logoutHandler = async () => {
    try {
      const res = await axios.post(`https://beautycorner-1.onrender.com/api/v1/user/logout`, {}, {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      })
      if (res.data.success) {
        dispatch(setUser(null))
        toast.success(res.data.message)
      }
    } catch (error) {
      console.log(error)
    }
  }

  return (
    <header className="bg-gray-800 fixed top-0 left-0 w-full z-20 border-b border-gray-200 dark:border-gray-600">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-10 flex flex-wrap justify-between items-center gap-2 py-2.5 sm:py-3">
        {/* logo section */}
        <Link to="/" className="shrink-0">
          <img
            src={logo}
            alt="Logo"
            className="w-11 sm:w-[60px] md:w-[70px] h-auto object-contain"
          />
        </Link>

        {/* Nav Section */}
        <nav className="flex flex-wrap gap-2.5 sm:gap-5 lg:gap-7 items-center justify-end min-w-0">
          <ul className="flex flex-wrap gap-2.5 sm:gap-5 lg:gap-7 items-center text-xs sm:text-base lg:text-xl font-semibold text-white">
            <Link to={'/'} className="whitespace-nowrap hover:text-gray-300 transition">
              <li>Home</li>
            </Link>
            <Link to={'/products'} className="whitespace-nowrap hover:text-gray-300 transition">
              <li>Products</li>
            </Link>
            {
              user && (
                <Link to={`/profile/${user._id}`} className="whitespace-nowrap hover:text-gray-300 transition">
                  <li>Hello,{user.firstName}</li>
                </Link>
              )
            }
            {
              admin && (
                <Link to={`/dashboard/sales`} className="whitespace-nowrap hover:text-gray-300 transition">
                  <li>Dashboard</li>
                </Link>
              )
            }
          </ul>

          <Link to={'/cart'} className="relative text-white shrink-0 pr-1">
            <ShoppingCart className="w-5 h-5 sm:w-6 sm:h-6" />
            <span className="bg-white rounded-full absolute -top-2 -right-1.5 px-1.5 py-0.2 text-[11px] sm:text-xs font-bold text-black">
              {cart?.items?.length || 0}
            </span>
          </Link>

          {
            user ? (
              <Button
                onClick={logoutHandler}
                className="bg-gray-600 hover:bg-gray-500 px-2.5 sm:px-3 py-1 h-auto text-xs sm:text-sm rounded-md text-white cursor-pointer shrink-0"
              >
                Logout
              </Button>
            ) : (
              <Button
                onClick={() => navigate('/login')}
                className="bg-gradient-to-tl from-gray-500 to-black-500 px-2.5 sm:px-3 py-1 h-auto text-xs sm:text-sm rounded-md text-white cursor-pointer shrink-0"
              >
                Login
              </Button>
            )
          }
        </nav>
      </div>
    </header>
  )
}

export default Navbar
