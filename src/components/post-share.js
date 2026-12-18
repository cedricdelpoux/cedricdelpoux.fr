"use client"

import {useEffect, useState} from "react"
import {FormattedMessage} from "react-intl"
import {Title} from "./title"
import {View} from "./view"
import {
  EmailIcon,
  EmailShareButton,
  FacebookIcon,
  FacebookShareButton,
  WhatsappIcon,
  WhatsappShareButton,
  XIcon,
  XShareButton,
} from "react-share"

export const PostShare = ({title}) => {
  const [url, setUrl] = useState("")

  useEffect(() => setUrl(window.location.href), [])

  return (
    <>
      <Title as="h2" className="text-4 s:text-6">
        <FormattedMessage id="post.shares" />
      </Title>
      <View className="flex-row justify-center gap-1 [&>*]:cursor-pointer">
        <EmailShareButton url={url}>
          <EmailIcon size={48} round />
        </EmailShareButton>
        <WhatsappShareButton url={url}>
          <WhatsappIcon size={48} round />
        </WhatsappShareButton>
        <FacebookShareButton url={url}>
          <FacebookIcon size={48} round />
        </FacebookShareButton>
        <XShareButton url={url} title={title}>
          <XIcon size={48} round />
        </XShareButton>
      </View>
    </>
  )
}
