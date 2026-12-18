import {createDocumentPage} from "../../../src/utils/document-page"

const {generateStaticParams, generateMetadata, Page} = createDocumentPage("fr")

export const dynamicParams = false
export {generateStaticParams, generateMetadata}
export default Page
