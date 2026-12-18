"use client"

import "swiper/css"

import {Children} from "react"
import {Autoplay} from "swiper/modules"
import {Swiper, SwiperSlide} from "swiper/react"

export const Slideshow = ({children, ...props}) => (
  <Swiper
    loop
    autoplay={{delay: 1000, disableOnInteraction: false}}
    modules={[Autoplay]}
    {...props}
  >
    {Children.map(children, (child, i) => (
      <SwiperSlide key={i}>{child}</SwiperSlide>
    ))}
  </Swiper>
)
