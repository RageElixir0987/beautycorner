import { LayoutDashboard, PackagePlus, PackageSearch, Tag, Users } from 'lucide-react'
import React from 'react'
import { FaRegEdit } from 'react-icons/fa'
import { NavLink } from 'react-router-dom'

const Sidebar = () => {
    return (
        <div className='fixed border-r bg-gray-50 border-gray-200 px-10 w-[300px] p-10 space-y-2 h-screen'>
            <div className='text-center pt-10 px-3 space-y-2'>
                <NavLink to="/dashboard/sales" className={({ isActive }) => `text-xl ${isActive ? "bg-gray-600 text-gray-200" : "bg-transparent"} flex items-center gap-2 font-bold cursor-pointer p-3 rounded-2xl w-full `}>
                    <LayoutDashboard /><span>Dashboard</span>
                </NavLink>

                <NavLink to="/dashboard/add-product" className={({ isActive }) => `text-xl ${isActive ? "bg-gray-600 text-gray-200" : "bg-transparent"} flex items-center gap-2 font-bold cursor-pointer p-3 rounded-2xl w-full `}>
                    <PackagePlus /><span>Add Product</span>
                </NavLink>

                <NavLink to="/dashboard/products" className={({ isActive }) => `text-xl ${isActive ? "bg-gray-600 text-gray-200" : "bg-transparent"} flex items-center gap-2 font-bold cursor-pointer p-3 rounded-2xl w-full `}>
                    <PackageSearch /><span>Products</span>
                </NavLink>

                <NavLink to="/dashboard/deals" className={({ isActive }) => `text-xl ${isActive ? "bg-gray-600 text-gray-200" : "bg-transparent"} flex items-center gap-2 font-bold cursor-pointer p-3 rounded-2xl w-full `}>
                    <Tag /><span>Deals</span>
                </NavLink>

                <NavLink to="/dashboard/users" className={({ isActive }) => `text-xl ${isActive ? "bg-gray-600 text-gray-200" : "bg-transparent"} flex items-center gap-2 font-bold cursor-pointer p-3 rounded-2xl w-full `}>
                    <Users /><span>Users</span>
                </NavLink>

                <NavLink to="/dashboard/orders" className={({ isActive }) => `text-xl ${isActive ? "bg-gray-600 text-gray-200" : "bg-transparent"} flex items-center gap-2 font-bold cursor-pointer p-3 rounded-2xl w-full `}>
                    <FaRegEdit /><span>Orders</span>
                </NavLink>
            </div>
        </div>
    )
}

export default Sidebar