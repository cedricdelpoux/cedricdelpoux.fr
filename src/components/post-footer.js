import {PostComments} from "./post-comments"
import {PostShare} from "./post-share"

export const PostFooter = ({title}) => (
  <>
    <PostShare title={title} />
    <PostComments title={title} />
  </>
)
