"use client"

export default function AdminAccessPage() {
  return (
    <div className="container mx-auto flex items-center justify-center min-h-[calc(100vh-8rem)] py-8">
      <div className="w-full max-w-md p-6 bg-white rounded shadow">
        <h1 className="text-2xl font-bold mb-6">Admin Access</h1>
        <p className="text-lg">
          Admin access is now managed by your Supabase user role. Please sign in with an account that has the{" "}
          <b>admin</b> role.
        </p>
      </div>
    </div>
  )
}
