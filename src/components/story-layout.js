import {Html} from "./html"
import {View} from "./view"
import {LayoutPage, PageCover, PageMetadata, PageTitle} from "../layouts/page"

// Keep in sync with the step offsets of `src/utils/story-offset.js`
const MAP_CLASS_NAME =
  "sticky top-0 z-2 order-1 h-[35vh] bg-background s:h-[40vh] m:h-screen m:flex-1"

export const StoryLayout = ({title, metadata, cover, body, children}) => (
  <LayoutPage className="max-w-none! px-0! mb-0!">
    <View className="gap-2 m:flex-row m:gap-0">
      <View className="contents m:flex m:flex-1 m:gap-3">
        <View className="order-0 gap-3 px-1 s:px-2 m:px-3">
          {title && <PageTitle title={title} />}
          {metadata && <PageMetadata metadata={metadata} />}
          {cover?.image && <PageCover cover={cover} title={title} />}
        </View>
        <View className="order-2 px-1 s:px-2 m:px-3 [&_h3]:scroll-mt-[calc(35vh+16px)] s:[&_h3]:scroll-mt-[calc(40vh+16px)] m:[&_h3]:scroll-mt-0">
          <Html body={body} />
        </View>
      </View>
      {children && <View className={MAP_CLASS_NAME}>{children}</View>}
    </View>
  </LayoutPage>
)
