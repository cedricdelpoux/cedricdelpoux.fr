import {siteConfig} from "../src/config/site"

// They download the original images and exhaust the bandwidth quota
const aiCrawlers = [
  "Amazonbot",
  "anthropic-ai",
  "Applebot-Extended",
  "Bytespider",
  "CCBot",
  "ChatGPT-User",
  "Claude-SearchBot",
  "Claude-User",
  "Claude-Web",
  "ClaudeBot",
  "cohere-ai",
  "cohere-training-data-crawler",
  "DeepSeekBot",
  "Diffbot",
  "Google-Extended",
  "GPTBot",
  "ImagesiftBot",
  "img2dataset",
  "meta-externalagent",
  "Meta-ExternalFetcher",
  "MistralAI-User",
  "OAI-SearchBot",
  "Omgilibot",
  "Perplexity-User",
  "PerplexityBot",
  "TikTokSpider",
  "Timpibot",
  "Webzio-Extended",
]

export default () => ({
  rules: [
    {userAgent: "*", allow: "/"},
    {userAgent: aiCrawlers, disallow: "/"},
  ],
  sitemap: `${siteConfig.url}/sitemap.xml`,
})
