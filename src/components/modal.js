"use client"

import {Dialog, Modal as AriaModal, ModalOverlay} from "react-aria-components"

import {cn} from "../utils/cn"

export const Modal = ({isOpen, onClose, children, className}) => (
  <ModalOverlay
    isOpen={isOpen}
    onOpenChange={(open) => !open && onClose?.()}
    isDismissable
    className="fixed inset-0 z-2 flex h-screen w-screen"
  >
    <AriaModal className="m-auto w-4/5 max-w-[500px]">
      <Dialog
        className={cn(
          "relative rounded-2 bg-background-light p-2 text-text shadow-box outline-none",
          className
        )}
      >
        {children}
      </Dialog>
    </AriaModal>
  </ModalOverlay>
)

export default Modal
