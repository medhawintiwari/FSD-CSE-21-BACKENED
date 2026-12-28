const express = require("express");
const { graphqlHTTP } = require("express-graphql");
const { buildSchema } = require("graphql");

const app = express();
const PORT = Number(process.env.PORT) || 3004;

const schema = buildSchema(`
  type Student {
    id: ID!
    name: String!
    section: String!
    branch: String!
    semester: Int!
  }

  type Query {
    greeting: String!
    allStudents: [Student!]!
    findStudent(id: ID!): Student
  }

  type Mutation {
    createStudent(name: String!, section: String!, branch: String!, semester: Int!): Student!
    editStudent(id: ID!, name: String, section: String, branch: String, semester: Int): Student
    removeStudent(id: ID!): Boolean!
  }
`);

let autoId = 4;
const records = [
  { id: "1", name: "Medha", section: "CSE-21", branch: "CSE", semester: 3 },
  { id: "2", name: "Ananya Iyer", section: "CSE-21", branch: "CSE", semester: 3 },
  { id: "3", name: "Rohan Das", section: "IT-02", branch: "IT", semester: 3 }
];

const rootValue = {
  greeting: () => "Welcome to Experiment 4 - GraphQL Student API",
  allStudents: () => records,
  findStudent: ({ id }) => records.find((item) => item.id === String(id)) || null,
  createStudent: ({ name, section, branch, semester }) => {
    const entry = { id: String(autoId++), name, section, branch, semester };
    records.push(entry);
    return entry;
  },
  editStudent: ({ id, name, section, branch, semester }) => {
    const entry = records.find((item) => item.id === String(id));
    if (!entry) return null;
    if (name !== undefined) entry.name = name;
    if (section !== undefined) entry.section = section;
    if (branch !== undefined) entry.branch = branch;
    if (semester !== undefined) entry.semester = semester;
    return entry;
  },
  removeStudent: ({ id }) => {
    const idx = records.findIndex((item) => item.id === String(id));
    if (idx === -1) return false;
    records.splice(idx, 1);
    return true;
  }
};

app.get("/", (req, res) => {
  res.json({
    message: "Experiment 4 GraphQL Server is live",
    endpoint: "/graphql",
    graphiql: `http://localhost:${PORT}/graphql`
  });
});

app.use(
  "/graphql",
  graphqlHTTP({
    schema,
    rootValue,
    graphiql: true
  })
);

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Experiment 4 GraphQL API running at http://localhost:${PORT}/graphql`);
  });
}

module.exports = app;
