import {readdir, readFile} from "node:fs/promises"
import {join} from "node:path"

const DIRECTORY = join(process.cwd(), "src/data/climbs")

export const getClimbs = async (limit = 10) => {
  const files = await readdir(DIRECTORY)
  const climbs = await Promise.all(
    files
      .filter((file) => file.endsWith(".json"))
      .map(async (file) => JSON.parse(await readFile(join(DIRECTORY, file))))
  )

  return climbs.sort((a, b) => b.difficulty - a.difficulty).slice(0, limit)
}
