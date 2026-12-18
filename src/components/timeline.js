"use client"

import "react-vertical-timeline-component/style.min.css"

import {
  VerticalTimeline,
  VerticalTimelineElement,
} from "react-vertical-timeline-component"

// The library styles are not in a layer, so overrides need the important suffix
export const TimelineItem = ({icon, date, children}) => (
  <VerticalTimelineElement
    className="my-2! mx-0! [&_.vertical-timeline-element-content]:flex! [&_.vertical-timeline-element-content]:flex-col [&_.vertical-timeline-element-content]:rounded-0! [&_.vertical-timeline-element-content]:border [&_.vertical-timeline-element-content]:border-black/10 [&_.vertical-timeline-element-content]:bg-background-light! [&_.vertical-timeline-element-content]:shadow-box!"
    contentArrowStyle={{borderRight: "7px solid var(--background-light)"}}
    iconStyle={{
      boxShadow: "none",
      border: "4px solid transparent",
      background:
        "linear-gradient(var(--background-light), var(--background-light)) padding-box, var(--gradient) border-box",
    }}
    date={date}
    icon={icon}
  >
    {children}
  </VerticalTimelineElement>
)

export const Timeline = ({children}) => (
  <VerticalTimeline
    className="w-full! before:bg-[image:linear-gradient(to_bottom,var(--color-secondary),var(--color-primary))]!"
    lineColor="transparent"
  >
    {children}
  </VerticalTimeline>
)
