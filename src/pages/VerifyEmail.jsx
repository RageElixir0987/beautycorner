import axios from 'axios'
import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from "react-router-dom"

const VerifyEmail = () => {
    const {token} = useParams()
    const [status, setStatus] = useState("Verifying...")
    const navigate = useNavigate()

    const verifyEmail = async () => {
        try {
            const res = await axios.post('https://beautycorner-1.onrender.com/api/v1/user/verify', {}, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })
            if(res.data.success) {
                setStatus('✅ Email verified successfully! You can now log in.')
            setTimeout(() => {
                navigate('/login')
            }, 2000);
        }
        } catch (error) {
            console.log(error);
            setStatus("❌ Verification failed. Please try again.")
        }
    }
    useEffect(() => {
        verifyEmail()
    }, [token])
  return (
    <div className='relative w-full h-[760px] bg-gradient-to-b from-[#1e3a8a] to-[#1e40af] overflow-hidden'>
        <div className='min-h-screen flex items-center justify-center'>
            <div className='bg-white p-6 rounded-2x1 shadow-md text-center w-[90%] max-w-md'>
                <h2 className='text-xl font-semibold text-gray-800'>{status}</h2>
            </div>
        </div>
    </div>
  )
}

export default VerifyEmail