import {AnimationSport} from "./animation-sport"
import {Button} from "./button"
import {Link} from "./link"
import {View} from "./view"
import {LayoutPage} from "../layouts/page"

export const NotFound = () => (
  <LayoutPage title="404" className="items-center">
    <View className="h-[200px]">
      <AnimationSport />
    </View>
    <View className="flex-row gap-2">
      <Button as={Link} to="/" flag="france" />
      <Button as={Link} to="/en" flag="united-kingdom" />
    </View>
  </LayoutPage>
)
