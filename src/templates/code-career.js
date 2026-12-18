import {faLink, faSchool} from "@fortawesome/pro-light-svg-icons"
import Image from "next/image"
import {FormattedMessage} from "react-intl"

import {Button} from "../components/button"
import {Icon} from "../components/icon"
import {Link} from "../components/link"
import {Mdx} from "../components/mdx"
import {Text} from "../components/text"
import {Timeline, TimelineItem} from "../components/timeline"
import {Title} from "../components/title"
import {View} from "../components/view"
import {LayoutPage} from "../layouts/page"
import {getResume} from "../sources/github"
import {diffDates} from "../utils/date"
import {getWorkCompanyLogo} from "../utils/work"

const IconCed = () => (
  <svg viewBox="0 0 400 450" fill="none" stroke="url(#svg-gradient)">
    <path
      strokeMiterlimit="16"
      strokeWidth="50"
      d="M225 425a200 200 0 110-400"
    />
    <path
      strokeWidth="50"
      d="M375 225c0 74.3-54 136-125 148V77a150 150 0 01125 148zM200.5 170v1h-1v-1zM200 279v1h-1v-1z"
    />
  </svg>
)

const Highlights = ({items}) =>
  items && (
    <ul>
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  )

export const CodeCareer = async ({metadata, markdown}) => {
  const locale = metadata.locale || "fr"
  const {files} = await getResume()
  const resume = JSON.parse(files[locale === "en" ? 1 : 0].text)
  const month = new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "long",
  })
  const day = new Intl.DateTimeFormat(locale)

  return (
    <LayoutPage title={metadata.name} body={<Mdx source={markdown} />}>
      <Timeline>
        {resume.work.map((work) => {
          const logo = getWorkCompanyLogo(work.company)

          return (
            <TimelineItem
              key={`${work.company}-${work.startDate}`}
              icon={
                logo ? (
                  <Image
                    src={logo}
                    alt=""
                    width={20}
                    height={20}
                    className="relative top-1/2 left-1/2 block -translate-x-1/2 -translate-y-1/2"
                  />
                ) : (
                  <IconCed />
                )
              }
              date={
                <View>
                  <Text className="capitalize">
                    {month.format(new Date(work.startDate))}
                    {" - "}
                    {work.endDate
                      ? month.format(new Date(work.endDate))
                      : "present"}
                  </Text>
                  <Text>
                    (
                    {diffDates(
                      work.endDate ? new Date(work.endDate) : new Date(),
                      new Date(work.startDate),
                      {locale}
                    )}
                    )
                  </Text>
                </View>
              }
            >
              <Title as="h3" className="mt-0 mb-2">
                {work.position} {work.company && `@ ${work.company}`}
              </Title>
              <View>{work.summary}</View>
              <Highlights items={work.highlights} />
              {work.website && (
                <Button
                  as={Link}
                  to={work.website}
                  icon={faLink}
                  text={<FormattedMessage id="actions.see-more" />}
                  className="self-center"
                />
              )}
            </TimelineItem>
          )
        })}
      </Timeline>
      <Title as="h2" className="mt-3 mb-0">
        <FormattedMessage id="code.career.education" />
      </Title>
      <Timeline>
        {resume.education.map((study) => (
          <TimelineItem
            key={`${study.institution}-${study.startDate}`}
            icon={<Icon icon={faSchool} gradient />}
            date={`${day.format(new Date(study.startDate))} - ${
              study.endDate ? day.format(new Date(study.endDate)) : "present"
            }`}
          >
            <Title as="h3" className="mt-0 mb-2">
              {study.studyType} @ {study.institution}
            </Title>
            <Highlights items={study.courses} />
          </TimelineItem>
        ))}
      </Timeline>
    </LayoutPage>
  )
}
