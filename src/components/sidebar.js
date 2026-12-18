"use client"

import {faTimesCircle} from "@fortawesome/pro-light-svg-icons"
import {usePathname} from "next/navigation"
import {useEffect} from "react"
import {Dialog, Modal, ModalOverlay} from "react-aria-components"

import {cn} from "../utils/cn"
import {Icon} from "./icon"
import {View} from "./view"

export const Sidebar = ({isOpen, onClose, children, className, ...props}) => {
  const pathname = usePathname()

  useEffect(() => {
    onClose?.()
  }, [pathname])

  return (
    <ModalOverlay
      isOpen={isOpen}
      onOpenChange={(open) => !open && onClose?.()}
      isDismissable
      className="fixed inset-0 z-2 bg-black/40"
    >
      <Modal className="fixed top-0 right-0 h-full bg-background text-text transition-transform duration-300 data-[entering]:translate-x-full data-[exiting]:translate-x-full">
        <Dialog aria-label="Menu" className="h-full outline-none">
          <View className="items-end p-2 m:p-3">
            <Icon
              icon={faTimesCircle}
              className="cursor-pointer text-[32px]"
              onClick={onClose}
            />
          </View>
          <View className={cn("gap-2 p-2 m:p-3", className)} {...props}>
            {children}
          </View>
        </Dialog>
      </Modal>
    </ModalOverlay>
  )
}
