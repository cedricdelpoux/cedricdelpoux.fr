"use client"

import {DiscussionEmbed} from "disqus-react"
import {usePathname} from "next/navigation"
import {FormattedMessage, useIntl} from "react-intl"

import {siteConfig} from "../config/site"
import {Title} from "./title"

export const PostComments = ({title}) => {
  const pathname = usePathname()
  const {locale} = useIntl()

  return (
    <>
      <Title as="h2" className="text-4 s:text-6">
        <FormattedMessage id="post.comments" />
      </Title>
      <DiscussionEmbed
        shortname="cedricdelpoux"
        config={{
          url: siteConfig.url + pathname,
          identifier: pathname,
          title,
          language: locale,
        }}
      />
    </>
  )
}
