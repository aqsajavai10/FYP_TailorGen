"use client"

import { useState } from "react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

type NotificationDialogProps = {
  title: string
  description: string
  isOpen: boolean
  onClose: () => void
  variant?: "default" | "destructive"
}

export function NotificationDialog({
  title,
  description,
  isOpen,
  onClose,
  variant = "default",
}: NotificationDialogProps) {
  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className={variant === "destructive" ? "text-red-600" : ""}>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogAction onClick={onClose}>OK</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export function useNotification() {
  const [isOpen, setIsOpen] = useState(false)
  const [notification, setNotification] = useState<{
    title: string
    description: string
    variant?: "default" | "destructive"
  }>({
    title: "",
    description: "",
    variant: "default",
  })

  const showNotification = ({
    title,
    description,
    variant = "default",
  }: {
    title: string
    description: string
    variant?: "default" | "destructive"
  }) => {
    setNotification({ title, description, variant })
    setIsOpen(true)
  }

  const NotificationComponent = () => (
    <NotificationDialog
      title={notification.title}
      description={notification.description}
      isOpen={isOpen}
      onClose={() => setIsOpen(false)}
      variant={notification.variant}
    />
  )

  return {
    showNotification,
    NotificationComponent,
  }
}
