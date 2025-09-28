"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export default function SignUpPage() {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    cnic: "",
    password: "",
    phoneNumber: "",
  })
  const router = useRouter()

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    console.log("Sign up data:", formData)
    // Here you would typically send the data to your backend
    // For now, we'll just redirect to the login page
    router.push("/")
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
      <div className="p-8 bg-white rounded-lg shadow-md w-full max-w-md">
        <h1 className="text-2xl font-bold mb-6 text-center">Sign Up</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input name="fullName" placeholder="Full Name" value={formData.fullName} onChange={handleChange} required />
          <Input
            name="email"
            type="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            required
          />
          <Input name="cnic" placeholder="CNIC (National ID)" value={formData.cnic} onChange={handleChange} required />
          <Input
            name="password"
            type="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            required
          />
          <Input
            name="phoneNumber"
            placeholder="Phone Number"
            value={formData.phoneNumber}
            onChange={handleChange}
            required
          />
          <div className="flex justify-between">
            <Button type="button" variant="outline" onClick={() => router.push("/")}>
              Back
            </Button>
            <Button type="submit">Sign Up</Button>
          </div>
        </form>
      </div>
    </div>
  )
}
