export const updateProfileSchema = {
  body: {
    type: 'object',
    properties: {
      fullname: { type: 'string', minLength: 2, maxLength: 100 },
      username: { type: 'string', minLength: 3, maxLength: 50, pattern: '^[a-zA-Z0-9_]+$' }
    },
    additionalProperties: false
  }
}

export const changePasswordSchema = {
  body: {
    type: 'object',
    required: ['currentPassword', 'newPassword'],
    properties: {
      currentPassword: { type: 'string', minLength: 1 },
      newPassword:     { type: 'string', minLength: 8, maxLength: 72 }
    },
    additionalProperties: false
  }
}

export const updateHistorySchema = {
  body: {
    type: 'object',
    required: ['current_time'],
    properties: {
      movie_id:     { type: 'string', format: 'uuid' },
      episode_id:   { type: 'string', format: 'uuid' },
      current_time: { type: 'integer', minimum: 0 }
    },
    additionalProperties: false
  }
}

export const toggleFavoriteSchema = {
  body: {
    type: 'object',
    required: ['movie_id'],
    properties: {
      movie_id: { type: 'string', format: 'uuid' }
    },
    additionalProperties: false
  }
}

export const createPlaylistSchema = {
  body: {
    type: 'object',
    required: ['title'],
    properties: {
      title:     { type: 'string', minLength: 1, maxLength: 255 },
      is_public: { type: 'boolean' }
    },
    additionalProperties: false
  }
}

export const addToPlaylistSchema = {
  body: {
    type: 'object',
    required: ['playlist_id', 'movie_id'],
    properties: {
      playlist_id: { type: 'string', format: 'uuid' },
      movie_id:    { type: 'string', format: 'uuid' }
    },
    additionalProperties: false
  }
}

export const paginationSchema = {
  querystring: {
    type: 'object',
    properties: {
      page:  { type: 'integer', minimum: 1, default: 1 },
      limit: { type: 'integer', minimum: 1, maximum: 100, default: 20 }
    }
  }
}
