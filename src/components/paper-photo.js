import {CloudinaryImage} from "./cloudinary-image"
import {cn} from "../utils/cn"
import {Paper, PaperIcon} from "./paper"

export const PaperPhoto = ({photo, alt, icon, className, ...props}) => (
  <Paper className={cn("relative p-0 shadow-none", className)} {...props}>
    <CloudinaryImage
      photo={photo}
      alt={alt}
      sizes="(min-width: 1024px) 330px, (min-width: 512px) 50vw, 100vw"
      className="h-auto w-full"
    />
    {icon && <PaperIcon icon={icon} className="absolute top-2 right-2" />}
  </Paper>
)
