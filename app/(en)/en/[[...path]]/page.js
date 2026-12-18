import {createDocumentPage} from "../../../../src/utils/document-page"

const {generateStaticParams, generateMetadata, Page} = createDocumentPage("en")

export const dynamicParams = false
export {generateStaticParams, generateMetadata}
export default Page
