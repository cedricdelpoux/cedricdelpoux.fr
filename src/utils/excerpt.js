const LENGTH = 140

const isEmbedLine = (line) =>
  /^\[[^\]]*embed[^\]]*\]\([^)]*\)$/i.test(line.trim())

const isComponentLine = (line) => /^<(?:[A-Z]|strava)/.test(line.trim())

export const getExcerpt = (markdown, length = LENGTH) => {
  const text = markdown
    .split("\n")
    .filter((line) => !isEmbedLine(line) && !isComponentLine(line))
    .join("\n")
    .replace(/<[^>]*>/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^#+\s.*$/gm, " ")
    .replace(/[*_`>#|~-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()

  return text.length > length
    ? `${text.slice(0, length).replace(/\s+\S*$/, "")}…`
    : text
}
