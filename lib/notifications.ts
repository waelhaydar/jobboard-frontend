"use client"

import { toast, type ExternalToast } from 'sonner'

type ToastOptions = ExternalToast | undefined

export const notifySuccess = (message: string, options?: ToastOptions) => {
  toast.success(message, options)
}

export const notifyError = (message: string, options?: ToastOptions) => {
  toast.error(message, options)
}

export const notifyInfo = (message: string, options?: ToastOptions) => {
  toast(message, options)
}
