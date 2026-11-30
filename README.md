# Dental Referral Network Explorer

A full-stack application backed by a graph database (CognoDB) to visualize and analyze patient referral networks among dentists. Built for the WEXA AI Take-Home Assignment.

## Tech stack

| Part | Technology |
|---|---|
| Backend | ASP.NET Core Web API on .NET 8, layered as Api / Application / Domain / Infrastructure, Swagger |
| Graph access | Neo4j .NET driver (`Neo4j.Driver`) against a CognoDB instance, queried with Cypher |
| Frontend | Angular 17, `vis-network` for graph rendering |
| Seeding | `seed.cypher` and a Node script in `seed/` |
| Deployment files | `backend/Dockerfile`, `railway.json` in `backend/` and `frontend/` |

## Project structure

```text
backend/
├── DentalNetwork.Api/             Controllers: Dentists, Patients, Analytics, Insurance, Health
├── DentalNetwork.Application/     DTOs and repository interfaces
├── DentalNetwork.Domain/          Entities
└── DentalNetwork.Infrastructure/  Neo4j data access and repositories
frontend/src/app/components/       network-explorer, patient-list, patient-detail, analytics-dashboard
seed.cypher, seed/                 Sample data
docs/data-model.mmd                Graph data model
```

## Why a Graph Database?
In a relational database (SQL), mapping a multi-hop referral network requires complex, expensive `JOIN` operations or recursive CTEs that scale poorly and are incredibly awkward to write and maintain. 

A graph database like **CognoDB** treats relationships as first-class citizens. Queries asking "Who did Dr. Smith's patients eventually get referred to 3 hops away?" become trivial and highly performant using Cypher's variable-length path traversal (`-[:REFERRED*0..3]->`). This allows us to naturally model and explore the organic web of professional trust and patient hand-offs in the healthcare sector.

## Data Model

```mermaid
graph LR
    D1(("Dentist
    id: 'D1'
    name: 'Dr. Ahmed Samir'
    specialty: 'General'")) 
    
    D2(("Dentist
    id: 'D3'
    name: 'Dr. Mahmoud Hassan'
    specialty: 'Periodontist'"))
    
    D1 -- "REFERRED\nreason: 'Severe periodontitis'\ndate: '2023-01-02'" --> D2
```

## Setup & Run Instructions

### 1. CognoDB Instance
1. Sign up at [console.cognodb.com](https://console.cognodb.com) and create a free (c0) instance.
2. Save your connection URI and password.

### 2. Environment Variables
To keep secrets out of version control, configure your environment variables. You can copy the `.env.example` file:

```bash
# Windows (PowerShell)
$env:COGNODB_URI="bolt+s://<instance-id>.databases.cognodb.cloud"
$env:COGNODB_USER="cognodb"
$env:COGNODB_PASSWORD="<your-password>"
```

### 3. Seed the Database
A script is provided in `seed.cypher`. You can execute this directly in your CognoDB Cloud Console browser, or using Neo4j Desktop/Cypher-Shell to populate the 10-node realistic dataset.

### 4. Run the Backend (.NET 8 Web API)
```bash
cd backend
dotnet restore
dotnet run --project DentalNetwork.Api/DentalNetwork.Api.csproj
```
The API will run on `http://localhost:5148`.

### 5. Run the Frontend (Angular 17)
```bash
cd frontend
npm install
npm start
```
Open `http://localhost:4200` in your browser.

## Main Queries Explained

The core of the application is powered by this Cypher query, executed via the official `.NET Neo4j Driver`:

```cypher
MATCH path = (d:Dentist {id: $id})-[:REFERRED*0..3]->(connected:Dentist)
WITH collect(nodes(path)) AS nestedNodes, collect(relationships(path)) AS nestedRels
// ... unwinding and projection logic to format nodes and links ...
```
**Why this is powerful:**
- `$id` is properly parameterized to prevent Cypher injection.
- `*0..3` performs a variable-length path expansion. It finds the source dentist (`0` hops) and traverses up to `3` levels deep through the `REFERRED` relationship. Doing this in SQL would require recursive CTEs that are notoriously difficult to read and optimize.

## Features & UX
- **Hierarchical Layout**: Visually branches referrals from left to right using a DAG layout, making multi-hop chains instantly readable.
- **Client-Side BFS**: Computes the exact "Hop Distance" from the source node and displays it dynamically.
- **Color-Coded Specialties**: Nodes are styled using a cohesive token palette mapping to dental specialties (e.g., Teal for General, Coral for Oral Surgeon), with an automatic legend.
- **Graceful Error Handling**: If the graph database goes offline, the backend gracefully catches the exception and returns a `503 Service Unavailable`, which the frontend renders safely without breaking the app.

## Notes

- Never commit real database credentials. Set `COGNODB_URI`, `COGNODB_USER` and `COGNODB_PASSWORD` in your environment or an untracked `.env` file (see `.env.example`).
- No license file is included in this repository.
