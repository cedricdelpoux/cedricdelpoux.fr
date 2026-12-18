"use client"

import {IntlProvider} from "react-intl"

import messagesEn from "../translations/en.json"
import messagesFr from "../translations/fr.json"

const messages = {fr: messagesFr, en: messagesEn}

export const Intl = ({locale, children}) => (
  <IntlProvider locale={locale} messages={messages[locale]}>
    {children}
  </IntlProvider>
)
