import React from 'react'

const Verify = () => {
  return (
    <div className='relative w-full h-[760px] overflow-hidden'>
        <div className='min-h-screen flex items-center justify-center bg-gray-100 px-4'>
            <div className='bg-white p-8 rounded-2x1 shadow-lg w-full max-w-md text-center'>
               <h2 className='text-2xl font-semibold text-green-500 mb-4'>✅ Check Your Email</h2>
               <p className='text-sm text-gray-400'>
                   We've sent a verification link to your email address. Please check your inbox or spam folder and click the link to verify your account
               </p>
               </div>
        </div>
    </div>
  )
}

export default Verify