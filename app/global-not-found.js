import {RootLayout} from "../src/layouts/root"
import {NotFound} from "../src/components/not-found"

export const metadata = {title: "404"}

// The two roots have no layout above them, so the 404 brings its own
export default () => (
  <RootLayout locale="fr">
    <NotFound />
  </RootLayout>
)
