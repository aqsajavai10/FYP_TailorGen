"use client"

import { useEffect, useState } from "react"
import { adminSupabase } from "@/lib/supabase"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useToast } from "@/components/ui/use-toast"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Search, UserCog } from "lucide-react"

interface User {
  id: string
  email: string
  display_name: string | null
  photo_url: string | null
  role: string
  created_at: string
  updated_at: string
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isAdmin, setIsAdmin] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  const { toast } = useToast()

  const fetchUsers = async () => {
    try {
      setLoading(true)
      console.log("Fetching users from Supabase...")

      // Check if Supabase is configured
      if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
        console.log("Supabase not configured, using placeholder data")
        // Use placeholder data if Supabase is not configured
        const placeholders = [
          {
            id: "1",
            email: "admin@example.com",
            display_name: "Admin User",
            photo_url: null,
            role: "admin",
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
          {
            id: "2",
            email: "customer@example.com",
            display_name: "Customer User",
            photo_url: null,
            role: "customer",
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
        ]
        setUsers(placeholders)
        setLoading(false)
        return
      }

      // Use the service role key to bypass RLS policies
      const { data, error } = await adminSupabase.from("profiles").select("*").order("created_at", { ascending: false })

      if (error) {
        console.error("Error fetching users:", error)
        throw error
      }

      console.log(`Fetched ${data?.length || 0} users from profiles table:`, data)
      setUsers(data || [])
    } catch (error) {
      console.error("Error fetching users:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to fetch users. Please check console for details.",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  const handleEditRole = (user: User) => {
    setSelectedUser(user)
    setIsAdmin(user.role === "admin")
    setIsDialogOpen(true)
  }

  const handleUpdateRole = async () => {
    if (!selectedUser) return

    try {
      setIsUpdating(true)

      // Check if Supabase is configured
      if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
        // Simulate update for demo
        setUsers(
          users.map((user) => (user.id === selectedUser.id ? { ...user, role: isAdmin ? "admin" : "customer" } : user)),
        )

        toast({
          title: "Role updated",
          description: `User role updated to ${isAdmin ? "admin" : "customer"}`,
        })

        setIsDialogOpen(false)
        setIsUpdating(false)
        return
      }

      console.log(`Updating user ${selectedUser.id} role to ${isAdmin ? "admin" : "customer"}`)

      // Use the service role key to bypass RLS policies
      const { error } = await adminSupabase
        .from("profiles")
        .update({
          role: isAdmin ? "admin" : "customer",
          updated_at: new Date().toISOString(),
        })
        .eq("id", selectedUser.id)

      if (error) {
        console.error("Error updating user role:", error)
        throw error
      }

      // Update local state
      setUsers(
        users.map((user) => (user.id === selectedUser.id ? { ...user, role: isAdmin ? "admin" : "customer" } : user)),
      )

      toast({
        title: "Role updated",
        description: `User role updated to ${isAdmin ? "admin" : "customer"}`,
      })
    } catch (error) {
      console.error("Error updating user role:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update user role. Please check console for details.",
      })
    } finally {
      setIsDialogOpen(false)
      setIsUpdating(false)
    }
  }

  const filteredUsers = users.filter(
    (user) =>
      user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (user.display_name && user.display_name.toLowerCase().includes(searchQuery.toLowerCase())),
  )

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString)
      return date.toLocaleDateString() + " " + date.toLocaleTimeString()
    } catch (e) {
      return "Invalid date"
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Users ({users.length})</h1>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search users..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8"
          />
        </div>
        <Button variant="outline" onClick={fetchUsers}>
          Refresh
        </Button>
      </div>

      <div className="rounded-lg border shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Email</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Created At</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8">
                  Loading users...
                </TableCell>
              </TableRow>
            ) : filteredUsers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8">
                  No users found
                </TableCell>
              </TableRow>
            ) : (
              filteredUsers.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">{user.email}</TableCell>
                  <TableCell>{user.display_name || "N/A"}</TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        user.role === "admin"
                          ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300"
                          : "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                      }`}
                    >
                      {user.role}
                    </span>
                  </TableCell>
                  <TableCell>{formatDate(user.created_at)}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEditRole(user)}
                      className="flex items-center gap-1"
                    >
                      <UserCog className="h-4 w-4" />
                      <span className="sr-only md:not-sr-only md:ml-1">Edit Role</span>
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit User Role</DialogTitle>
            <DialogDescription>Change the role for {selectedUser?.email}</DialogDescription>
          </DialogHeader>

          <div className="flex items-center space-x-2 py-4">
            <Switch id="admin-role" checked={isAdmin} onCheckedChange={setIsAdmin} />
            <Label htmlFor="admin-role">Admin Access</Label>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdateRole} disabled={isUpdating}>
              {isUpdating ? "Updating..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
