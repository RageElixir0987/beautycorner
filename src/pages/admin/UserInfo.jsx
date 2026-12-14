import { Button } from '@base-ui/react'
import { ArrowLeft } from 'lucide-react'
import React, { use, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import userLogo from '../../assets/images.png'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Input } from '@/components/ui/input'
import { useDispatch, useSelector } from 'react-redux'
import axios from 'axios'
import { toast } from '@/components/ui/toast'
import { setUser } from '@/redux/userSlice'

const UserInfo = () => {
    const navigate = useNavigate()
    const [updateUser, setUpdateUser] = useState(null)
    const [file, setfile] = useState(null)
    // const { user } = useSelector(store => store.user)
    const dispatch = useDispatch()
    const params = useParams()
    const userId = params.id

    const handleChange = (e) => {
        setUpdateUser({ ...updateUser, [e.target.name]: e.target.value })
    }

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0]
        setFile(selectedFile)
        setUpdateUser({ ...updateUser, profilePic: URL.createObjectURL(selectedFile) }) //preview only

    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        const accessToken = localStorage.getItem("accessToken")
        try {
            // use FormData for text + file
            const formData = new FormData()
            formData.append("firstName", updateUser.firstName)
            formData.append("lastName", updateUser.lastName)
            formData.append("email", updateUser.email)
            formData.append("phoneNo", updateUser.phoneNo)
            formData.append("address", updateUser.address)
            formData.append("city", updateUser.city)
            formData.append("zipCode", updateUser.zipCode)
            formData.append("role", updateUser.role)

            if (file) {
                formData.append("file", file)
            }

            const res = await axios.put(`https://beautycorner.onrender.com/api/v1/user/update/${userId}`, formData, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    "Content-Type": "multipart/form-data"
                }
            })
            if (res.data.success) {
                toast.add({
                    title: "Success",
                    description: "Profile updated successfully",
                    type: "Success"
                    
                });
                alert(res.data.message) // Standard browser alert works 100% of the time
                dispatch(setUser(res.data.user))
            }

        } catch (error) {
            console.log(error);
            toast.add({
                    title: "Error",
                    description: "Failed to update profile",
                    type: "Failed"
                    
                });
            const errorMsg = error.response?.data?.message || "Failed to update profile"
            toast.error ? toast.error(errorMsg) : alert(errorMsg)
        }
    }

    const getUserDetails = async () => {
        try {
            const res = await axios.get(`https://beautycorner-1.onrender.com/api/v1/user/get-user/${userId}`)
            if (res.data.success) {
                setUpdateUser(res.data.user)
            }
        } catch (error) {
            console.log(error);
             

        }
    }

    useEffect(() => {
        getUserDetails()
    }, [])
    return (
        <div className='pt-5 min-h-screen bg-gray-100'>
            <div className='max-w-7xl mx-auto'>
                <div className='flex flex-col justify-center items-center min-h-screen bg-gray-100'>
                    <div className='flex justify-between gap-3'>
                        <Button onClick={() => navigate(-1)}><ArrowLeft /></Button>
                        <h1 className='font-bold mb-2 text-2xl text-gray-800'>Update Profile</h1>
                    </div>
                    <div className="w-full flex gap-10 justify-between items-start px-7 max-w-2xl">
                        {/* profile picture */}
                        <div className="flex flex-col item-center">
                            <img src={updateUser?.profilePic || userLogo} alt="Profile" className="w-32 h-32 rounded-full object-cover border-4 border-gray-800" />
                            {/* <Label className="mt-4 cursor-pointer bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700">Change Picture
                                    <input type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={handleFileChange}
                                    />

                                </Label>*/}
                        </div>
                        {/* profile form */}
                        <form onSubmit={handleSubmit} className="space-y-4 shadow-lg p-5 rounded-lg bg-white">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label className="block text-sm font-medium">First Name</Label>
                                    <Input
                                        type="text"
                                        name="firstName"
                                        placeholder="John"
                                        value={updateUser?.firstName}
                                        onChange={handleChange}
                                        className="w-full border rounded-lg px-3 py-2 mt-1" />
                                </div>
                                <div>
                                    <Label className="block text-sm font-medium">Last Name</Label>
                                    <Input
                                        type="text"
                                        name="lastName"
                                        placeholder="Doe"
                                        value={updateUser?.lastName}
                                        onChange={handleChange}
                                        className="w-full border rounded-lg px-3 py-2 mt-1" />
                                </div>
                            </div>
                            <div>
                                <Label className="block text-sm font-medium">Email</Label>
                                <Input
                                    type="email"
                                    name="email"
                                    disabled
                                    value={updateUser?.email}
                                    onChange={handleChange}
                                    className="w-full border rounded-lg px-3 py-2 mt-1 bg-gray-100 cursor-not-allowed" />
                            </div>
                            <div>
                                <Label className="block text-sm font-medium">Phone Number</Label>
                                <Input
                                    type="text"
                                    name="phoneNo"
                                    value={updateUser?.phoneNo}
                                    onChange={handleChange}
                                    placeholder="Enter Your Contact Number"
                                    className="w-full border rounded-lg px-3 py-2 mt-1" />
                            </div>
                            <div>
                                <Label className="block text-sm font-medium">Address</Label>
                                <Input
                                    type="text"
                                    name="address"
                                    value={updateUser?.address}
                                    onChange={handleChange}
                                    placeholder="Enter Your Address"
                                    className="w-full border rounded-lg px-3 py-2 mt-1" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>

                                    <Label className="block text-sm font-medium">City</Label>
                                    <Input
                                        type="text"
                                        name="city"
                                        value={updateUser?.city}
                                        onChange={handleChange}
                                        placeholder="Enter Your City"
                                        className="w-full border rounded-lg px-3 py-2 mt-1" />
                                </div>
                                <div>
                                    <Label className="block text-sm font-medium">ZipCode</Label>
                                    <Input
                                        type="text"
                                        name="zipCode"
                                        value={updateUser?.zipCode}
                                        onChange={handleChange}
                                        placeholder="Enter Your ZipCode"
                                        className="w-full border rounded-lg px-3 py-2 mt-1" />
                                </div>
                            </div>
                            <div className='flex gap-4 items-center'>
                                <Label className="block text-sm font-medium">Role:</Label>
                                <RadioGroup 
                                value={updateUser?.role} 
                                onValueChange={(value)=>setUpdateUser({...updateUser, role:value})}
                                className="flex items-center">
                                    <div className='flex items-center space-x-2'>
                                        <RadioGroupItem value="user" id="user"/>
                                        <Label htmlFor="user">User</Label>
                                    </div>
                                    <div className='flex items-center space-x-2'>
                                        <RadioGroupItem value="admin" id="admin"/>
                                        <Label htmlFor="admin">Admin</Label>
                                    </div>
                                </RadioGroup>
                            </div>
                            <Button type="submit" className="w-full mt-4 bg-gray-600 hover:bg-gray-700 text-white font-semibold py-2 rounded-lg">
                                Update Profile
                            </Button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default UserInfo