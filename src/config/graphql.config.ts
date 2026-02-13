export default {
  autoSchemaFile: true,
  subscriptions: {
    'graphql-ws': true,
  },
  context: ({ req, connection }) =>
    connection ? { req: connection.context } : { req },
};