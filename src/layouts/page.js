import Image from "next/image"

import {Html} from "../components/html"
import {Icon} from "../components/icon"
import {Link} from "../components/link"
import {Text} from "../components/text"
import {Title} from "../components/title"
import {View} from "../components/view"
import {cn} from "../utils/cn"
import {getImageSize} from "../utils/image-size"

export const PageTitle = ({title}) => (
  <Title as="h1" className="mt-0 text-4 s:text-6 m:text-7">
    {title}
  </Title>
)

export const PageMetadata = ({metadata}) => (
  <View className="flex-row items-center justify-center gap-2 text-3">
    {metadata.map((item, i) => (
      <View key={i} className="flex-row items-center gap-1">
        <Icon icon={item.icon} className="text-5" gradient />
        {item.to ? (
          <Link to={item.to}>{item.label}</Link>
        ) : (
          <Text>{item.label}</Text>
        )}
      </View>
    ))}
  </View>
)

export const PageCover = async ({cover, title}) => {
  const coverSize = cover?.image && (await getImageSize(cover.image))

  if (!coverSize) return null

  return (
    <View className="relative mb-2 p-[2px]">
      <View className="absolute inset-0 rounded-3 bg-[image:var(--gradient)]" />
      <Image
        src={cover.image}
        alt={title}
        width={coverSize.width}
        height={coverSize.height}
        sizes="(min-width: 1024px) 1000px, 100vw"
        className="relative h-auto w-full rounded-3 bg-background-light"
        priority
      />
    </View>
  )
}

export const LayoutPage = ({
  className,
  title,
  metadata,
  cover,
  body,
  children,
}) => (
  <View
    as="main"
    className={cn(
      "mx-auto my-3 w-full max-w-[1024px] flex-1 gap-2 px-2 s:gap-3",
      className
    )}
  >
    {title && <PageTitle title={title} />}
    {metadata && <PageMetadata metadata={metadata} />}
    <PageCover cover={cover} title={title} />
    {body && <Html body={body} />}
    {children}
  </View>
)
