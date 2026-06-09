export const registerSchema = {
  body: {
    type: 'object',
    required: ['fullname', 'username', 'email', 'password'],
    properties: {
      fullname: { type: 'string', minLength: 2, maxLength: 100 },
      username: { type: 'string', minLength: 3, maxLength: 50, pattern: '^[a-zA-Z0-9_]+$' },
      email:    { type: 'string', format: 'email' },
      password: { type: 'string', minLength: 8, maxLength: 72 }
    },
    additionalProperties: false
  }
}

export const loginSchema = {
  body: {
    type: 'object',
    required: ['email', 'password'],
    properties: {
      email:    { type: 'string', format: 'email' },
      password: { type: 'string', minLength: 1 }
    },
    additionalProperties: false
  }
}

export const refreshSchema = {
  body: {
    type: 'object',
    required: ['refreshToken'],
    properties: {
      refreshToken: { type: 'string', minLength: 1 }
    },
    additionalProperties: false
  }
}
