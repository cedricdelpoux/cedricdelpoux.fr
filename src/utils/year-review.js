const YEAR_REVIEW_SLUG = /^\/sport\/articles\/mon-annee-sportive-(\d{4})\/?$/

export const getYearReview = (slug = "") => slug.match(YEAR_REVIEW_SLUG)?.[1]
