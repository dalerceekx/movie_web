export const createMovieSchema = {
  body: {
    type: 'object',
    required: ['title', 'type'],
    properties: {
      title:        { type: 'string', minLength: 1, maxLength: 500 },
      description:  { type: 'string' },
      poster:       { type: 'string' },
      trailer:      { type: 'string' },
      release_year: { type: 'integer', minimum: 1900, maximum: 2100 },
      duration:     { type: 'integer', minimum: 1 },
      type:         { type: 'string', enum: ['movie', 'series'] },
      country_id:   { type: 'integer' },
      imdb_rating:  { type: 'number', minimum: 0, maximum: 10 },
      is_premium:   { type: 'boolean' },
      categories:   { type: 'array', items: { type: 'integer' } }
    },
    additionalProperties: false
  }
}

export const updateMovieSchema = {
  body: {
    type: 'object',
    properties: {
      title:        { type: 'string', minLength: 1, maxLength: 500 },
      description:  { type: 'string' },
      poster:       { type: 'string' },
      trailer:      { type: 'string' },
      release_year: { type: 'integer', minimum: 1900, maximum: 2100 },
      duration:     { type: 'integer', minimum: 1 },
      is_premium:   { type: 'boolean' },
      is_published: { type: 'boolean' },
      imdb_rating:  { type: 'number', minimum: 0, maximum: 10 }
    },
    additionalProperties: false
  }
}

export const addSourceSchema = {
  body: {
    type: 'object',
    required: ['quality', 'url'],
    properties: {
      quality: { type: 'string', enum: ['480p', '720p', '1080p', '4k'] },
      url:     { type: 'string', minLength: 1 },
      hls_url: { type: 'string' }
    },
    additionalProperties: false
  }
}

export const addSeasonSchema = {
  body: {
    type: 'object',
    required: ['number'],
    properties: {
      number: { type: 'integer', minimum: 1 },
      title:  { type: 'string', maxLength: 255 }
    },
    additionalProperties: false
  }
}

export const addEpisodeSchema = {
  body: {
    type: 'object',
    required: ['number'],
    properties: {
      number:      { type: 'integer', minimum: 1 },
      title:       { type: 'string', maxLength: 255 },
      description: { type: 'string' },
      duration:    { type: 'integer', minimum: 1 }
    },
    additionalProperties: false
  }
}

export const movieQuerySchema = {
  querystring: {
    type: 'object',
    properties: {
      type:     { type: 'string', enum: ['movie', 'series'] },
      category: { type: 'string' },
      country:  { type: 'integer' },
      year:     { type: 'integer' },
      sort:     { type: 'string', enum: ['created_at', 'views', 'year', 'rating'] },
      order:    { type: 'string', enum: ['asc', 'desc'] },
      page:     { type: 'integer', minimum: 1, default: 1 },
      limit:    { type: 'integer', minimum: 1, maximum: 100, default: 20 },
      q:        { type: 'string' }
    }
  }
}

export const searchQuerySchema = {
  querystring: {
    type: 'object',
    properties: {
      q:     { type: 'string', minLength: 2 },
      limit: { type: 'integer', minimum: 1, maximum: 50, default: 10 }
    }
  }
}
