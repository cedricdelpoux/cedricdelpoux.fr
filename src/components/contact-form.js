"use client"

import {faPaperPlane} from "@fortawesome/pro-light-svg-icons"
import {useRouter} from "next/navigation"
import {FormattedMessage} from "react-intl"

import {cn} from "../utils/cn"
import {Button} from "./button"
import {Text} from "./text"
import {View} from "./view"

const fieldClasses =
  "w-full border-2 border-transparent bg-background-light p-1 font-[inherit] text-4 text-text shadow-box outline-none focus:[border-image:var(--gradient)_1]"

const Field = ({label, as: Tag = "input", className, ...props}) => (
  <View as="label" className="items-start gap-1 text-4">
    <Text gradient className="font-bold">
      <FormattedMessage id={label} />
    </Text>
    <Tag className={cn(fieldClasses, className)} {...props} />
  </View>
)

export const ContactForm = ({successPath}) => {
  const router = useRouter()

  const handleSubmit = async (event) => {
    event.preventDefault()

    try {
      // Netlify reads the form declared in public/__forms.html
      await fetch("/__forms.html", {
        method: "POST",
        headers: {"Content-Type": "application/x-www-form-urlencoded"},
        body: new URLSearchParams(new FormData(event.target)).toString(),
      })
      router.push(successPath)
    } catch (error) {
      alert(error)
    }
  }

  return (
    <View
      as="form"
      name="contact"
      method="post"
      action={successPath}
      onSubmit={handleSubmit}
      className="w-full gap-2 self-center s:w-[400px]"
    >
      <input type="hidden" name="form-name" value="contact" />
      <Field label="contact.form.email" type="email" name="email" />
      <Field label="contact.form.name" type="text" name="name" />
      <Field
        label="contact.form.message"
        as="textarea"
        name="message"
        className="h-[200px] resize-none"
      />
      <Button
        type="submit"
        className="self-center"
        icon={faPaperPlane}
        text={<FormattedMessage id="actions.send" />}
      />
    </View>
  )
}
