import {faAt, faBrowser, faPhone} from "@fortawesome/pro-light-svg-icons"
import Image from "next/image"

import portrait from "../../../src/assets/cedric-delpoux.png"
import {Icon} from "../../../src/components/icon"
import {Link} from "../../../src/components/link"
import {Text} from "../../../src/components/text"
import {Title} from "../../../src/components/title"
import {View} from "../../../src/components/view"
import {getResume} from "../../../src/sources/github"
import {cn} from "../../../src/utils/cn"

export const metadata = {title: "Resume"}

const A4_GRADIENT =
  "bg-[linear-gradient(110deg,var(--color-secondary)_0%,var(--color-secondary)_30%,var(--color-primary)_100%)]"

const yearLabel =
  "relative after:absolute after:top-0 after:left-0 after:w-4 after:-translate-x-full after:rounded-full after:bg-white after:px-1 after:text-center after:content-[attr(data-year)]"

const Card = ({className, ...props}) => (
  <View className={cn("rounded-0 bg-white p-2", className)} {...props} />
)

const CardTitle = ({children}) => (
  <Text as="h2" gradient className="m-0 self-start text-[1.5em] font-bold">
    {children}
  </Text>
)

const Tag = (props) => (
  <View
    className="mr-[4px] mb-[4px] border-2 border-solid px-[4px] py-[2px] text-0 leading-[1em] [border-image:var(--gradient)_2]"
    {...props}
  />
)

const Keywords = ({name, keywords}) => (
  <View>
    <View as="h3" className="m-0 text-1 font-bold">
      {name}
    </View>
    <View className="flex-row flex-wrap">
      {keywords.map((keyword) => (
        <Tag key={keyword}>{keyword}</Tag>
      ))}
    </View>
  </View>
)

const Contact = ({icon, children}) => (
  <View className="flex-row items-center gap-1">
    <Icon icon={icon} gradient />
    {children}
  </View>
)

const Personal = ({basics: {name, email, phone, summary}}) => (
  <View className="my-2 flex-1 gap-2">
    <View className="flex-row items-center gap-1">
      <View className="flex-1 items-start">
        <Title
          as="h1"
          center={false}
          className="mt-0 self-start leading-[1.2em]"
        >
          {name}
        </Title>
      </View>
      <View>
        <Contact icon={faAt}>
          <Link to="/contact">{email}</Link>
        </Contact>
        <Contact icon={faPhone}>
          <Text>{phone}</Text>
        </Contact>
        <Contact icon={faBrowser}>
          <Text>cedricdelpoux.fr</Text>
        </Contact>
      </View>
    </View>
    <View>{summary}</View>
  </View>
)

export default async () => {
  const {files} = await getResume()
  const resume = JSON.parse(files[0].text)

  return (
    <View
      className={cn(
        "relative mx-auto my-[20px] h-[297mm] w-[210mm] overflow-hidden rounded-1 border border-[#d3d3d3] p-3 shadow-[0_0_5px_rgba(0,0,0,0.1)] [&_ul]:list-[square]",
        A4_GRADIENT
      )}
    >
      <View className="flex-row gap-3 rounded-0 bg-white px-3">
        <View className="relative mx-[24px] w-[160px] self-end before:absolute before:-bottom-[12%] before:left-1/2 before:w-[130%] before:-translate-x-1/2 before:rounded-full before:bg-[linear-gradient(to_right,var(--color-secondary)_0%,var(--color-secondary)_15%,var(--color-primary)_100%)] before:pb-[130%] before:[clip-path:polygon(0_0,100%_0,100%_85%,0_85%)] before:content-[''] after:absolute after:bottom-0 after:left-1/2 after:h-[3px] after:w-[130%] after:-translate-x-1/2 after:bg-white after:content-['']">
          <Image
            src={portrait}
            alt="Cédric Delpoux"
            unoptimized
            className="relative h-auto w-full"
          />
        </View>
        <Personal basics={resume.basics} />
      </View>
      <View
        as="h1"
        className="my-2 items-center justify-center p-0 text-[2em] font-bold text-white"
      >
        {resume.basics.label}
      </View>
      <View className="flex-1 flex-row">
        <View className="flex-1 gap-2">
          <Card className="gap-2 px-3 py-2">
            <CardTitle>Experience</CardTitle>
            {resume.work.map((work) => (
              <View
                key={`${work.company}-${work.startDate}`}
                data-year={new Date(work.startDate).getFullYear()}
                className={yearLabel}
              >
                <View as="h3" className="m-0 text-[1.17em] font-bold">
                  {work.position}
                </View>
                <View>{work.summary}</View>
              </View>
            ))}
          </Card>
          <Card className="flex-1 gap-2 px-3 py-2">
            <CardTitle>Education</CardTitle>
            {resume.education.map(({studyType, institution, startDate}) => (
              <View
                key={`${institution}-${startDate}`}
                data-year={new Date(startDate).getFullYear()}
                className={yearLabel}
              >
                <View as="h3" className="m-0 text-[1.17em] font-bold">
                  {studyType}
                </View>
              </View>
            ))}
          </Card>
        </View>
        <View className="ml-2 basis-[40%] gap-2">
          <Card>
            <CardTitle>Skills</CardTitle>
            {resume.skills.map((skill) => (
              <Keywords key={skill.name} {...skill} />
            ))}
          </Card>
          <Card>
            <CardTitle>Interest</CardTitle>
            {resume.interests.map((interest) => (
              <Keywords key={interest.name} {...interest} />
            ))}
          </Card>
          <Card className="gap-2">
            <CardTitle>Languages</CardTitle>
            <View className="flex-row flex-wrap">
              {resume.languages.map(({language, fluency}) => (
                <Tag key={language}>
                  {language} ({fluency})
                </Tag>
              ))}
            </View>
          </Card>
        </View>
      </View>
    </View>
  )
}
