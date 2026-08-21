import neo4j from 'neo4j-driver';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const URI = process.env.COGNODB_URI;
const USER = process.env.COGNODB_USER;
const PASSWORD = process.env.COGNODB_PASSWORD;

if (!URI || !USER || !PASSWORD) {
    console.error("Missing required environment variables: COGNODB_URI, COGNODB_USER, COGNODB_PASSWORD");
    process.exit(1);
}

const driver = neo4j.driver(URI, neo4j.auth.basic(USER, PASSWORD));

const isReset = process.argv.includes('--reset');

async function seedData() {
    const session = driver.session();
    try {
        if (isReset) {
            console.log("Resetting database (deleting all nodes and relationships)...");
            await session.run(`MATCH (n) DETACH DELETE n`);
            console.log("Database reset complete.");
        }

        console.log("Starting seed process...");

        // Seed Clinics
        const clinics = [
            { id: 'C1', name: 'Downtown Dental', city: 'Metropolis' },
            { id: 'C2', name: 'Uptown Smiles', city: 'Metropolis' },
            { id: 'C3', name: 'Suburban Periodontics', city: 'Smallville' },
            { id: 'C4', name: 'City Orthodontics', city: 'Metropolis' },
            { id: 'C5', name: 'Oral Surgery Center', city: 'Gotham' }
        ];
        
        await session.run(`
            UNWIND $clinics AS c
            MERGE (clinic:Clinic {id: c.id})
            SET clinic.name = c.name, clinic.city = c.city
        `, { clinics });

        // Seed Dentists
        const dentists = [
            { id: 'D1', name: 'Dr. Smith', specialty: 'General', clinicId: 'C1' },
            { id: 'D2', name: 'Dr. Jones', specialty: 'General', clinicId: 'C1' },
            { id: 'D3', name: 'Dr. Brown', specialty: 'Periodontist', clinicId: 'C3' },
            { id: 'D4', name: 'Dr. White', specialty: 'Orthodontist', clinicId: 'C4' },
            { id: 'D5', name: 'Dr. Green', specialty: 'Oral Surgeon', clinicId: 'C5' },
            { id: 'D6', name: 'Dr. Black', specialty: 'Endodontist', clinicId: 'C2' },
            { id: 'D7', name: 'Dr. Gray', specialty: 'General', clinicId: 'C2' },
            { id: 'D8', name: 'Dr. Taylor', specialty: 'Prosthodontist', clinicId: 'C1' },
            { id: 'D9', name: 'Dr. Lee', specialty: 'Periodontist', clinicId: 'C3' },
            { id: 'D10', name: 'Dr. Adams', specialty: 'Orthodontist', clinicId: 'C4' },
            { id: 'D11', name: 'Dr. Scott', specialty: 'Oral Surgeon', clinicId: 'C5' },
            { id: 'D12', name: 'Dr. Harris', specialty: 'Endodontist', clinicId: 'C2' },
            { id: 'D13', name: 'Dr. Clark', specialty: 'General', clinicId: 'C1' },
            { id: 'D14', name: 'Dr. Lewis', specialty: 'General', clinicId: 'C3' },
            { id: 'D15', name: 'Dr. Walker', specialty: 'Prosthodontist', clinicId: 'C2' }
        ];

        await session.run(`
            UNWIND $dentists AS d
            MERGE (dentist:Dentist {id: d.id})
            SET dentist.name = d.name, dentist.specialty = d.specialty
            WITH dentist, d
            MATCH (clinic:Clinic {id: d.clinicId})
            MERGE (dentist)-[:WORKS_AT]->(clinic)
        `, { dentists });

        // Seed Insurance Plans
        const insurancePlans = [
            { id: 'INS1', provider: 'Delta Dental', coverageType: 'Comprehensive' },
            { id: 'INS2', provider: 'Cigna', coverageType: 'Basic' },
            { id: 'INS3', provider: 'Aetna', coverageType: 'Premium' },
            { id: 'INS4', provider: 'MetLife', coverageType: 'Standard' }
        ];

        await session.run(`
            UNWIND $plans AS p
            MERGE (plan:InsurancePlan {id: p.id})
            SET plan.provider = p.provider, plan.coverageType = p.coverageType
        `, { plans: insurancePlans });

        // Seed Diagnoses
        const diagnoses = [
            { id: 'DIAG1', code: 'K05.3', name: 'Chronic periodontitis' },
            { id: 'DIAG2', code: 'K04.1', name: 'Necrosis of pulp' },
            { id: 'DIAG3', code: 'K07.3', name: 'Anomalies of tooth position' },
            { id: 'DIAG4', code: 'K08.1', name: 'Loss of teeth due to accident' },
            { id: 'DIAG5', code: 'K02.1', name: 'Caries of dentine' }
        ];

        await session.run(`
            UNWIND $diagnoses AS dg
            MERGE (diag:Diagnosis {id: dg.id})
            SET diag.code = dg.code, diag.name = dg.name
        `, { diagnoses });

        // Seed Treatments
        const treatments = [
            { id: 'TRT1', name: 'Scaling and Root Planing', category: 'Periodontics', avgCostEGP: 1500 },
            { id: 'TRT2', name: 'Root Canal Therapy', category: 'Endodontics', avgCostEGP: 3000 },
            { id: 'TRT3', name: 'Braces Installation', category: 'Orthodontics', avgCostEGP: 25000 },
            { id: 'TRT4', name: 'Tooth Extraction', category: 'Oral Surgery', avgCostEGP: 800 },
            { id: 'TRT5', name: 'Dental Implant', category: 'Prosthodontics', avgCostEGP: 12000 },
            { id: 'TRT6', name: 'Composite Filling', category: 'Restorative', avgCostEGP: 600 }
        ];

        await session.run(`
            UNWIND $treatments AS t
            MERGE (trt:Treatment {id: t.id})
            SET trt.name = t.name, trt.category = t.category, trt.avgCostEGP = t.avgCostEGP
        `, { treatments });

        // Treatment -> Diagnosis Relationship
        const treatDiagRels = [
            { t: 'TRT1', d: 'DIAG1' },
            { t: 'TRT2', d: 'DIAG2' },
            { t: 'TRT3', d: 'DIAG3' },
            { t: 'TRT4', d: 'DIAG4' },
            { t: 'TRT5', d: 'DIAG4' },
            { t: 'TRT6', d: 'DIAG5' }
        ];

        await session.run(`
            UNWIND $rels AS r
            MATCH (t:Treatment {id: r.t}), (d:Diagnosis {id: r.d})
            MERGE (t)-[:TREATS]->(d)
        `, { rels: treatDiagRels });

        // Insurance Coverage (let's say Basic INS2 doesn't cover Implants TRT5, but others do)
        const coverage = [
            { i: 'INS1', t: 'TRT1' }, { i: 'INS1', t: 'TRT2' }, { i: 'INS1', t: 'TRT3' }, { i: 'INS1', t: 'TRT4' }, { i: 'INS1', t: 'TRT5' }, { i: 'INS1', t: 'TRT6' },
            { i: 'INS2', t: 'TRT1' }, { i: 'INS2', t: 'TRT2' }, { i: 'INS2', t: 'TRT4' }, { i: 'INS2', t: 'TRT6' }, // No TRT3, TRT5
            { i: 'INS3', t: 'TRT1' }, { i: 'INS3', t: 'TRT2' }, { i: 'INS3', t: 'TRT3' }, { i: 'INS3', t: 'TRT4' }, { i: 'INS3', t: 'TRT5' }, { i: 'INS3', t: 'TRT6' },
            { i: 'INS4', t: 'TRT1' }, { i: 'INS4', t: 'TRT2' }, { i: 'INS4', t: 'TRT4' }, { i: 'INS4', t: 'TRT6' }
        ];

        await session.run(`
            UNWIND $cov AS c
            MATCH (i:InsurancePlan {id: c.i}), (t:Treatment {id: c.t})
            MERGE (i)-[:COVERS]->(t)
        `, { cov: coverage });

        // Seed Patients
        const patients = Array.from({ length: 40 }, (_, i) => ({
            id: `P${i + 1}`,
            name: `Patient ${i + 1}`,
            dob: `19${60 + (i % 40)}-01-01`,
            insuranceProvider: `INS${(i % 4) + 1}`
        }));

        await session.run(`
            UNWIND $patients AS p
            MERGE (patient:Patient {id: p.id})
            SET patient.name = p.name, patient.dob = p.dob, patient.insuranceProvider = p.insuranceProvider
            WITH patient, p
            MATCH (ins:InsurancePlan {id: p.insuranceProvider})
            MERGE (patient)-[:COVERED_BY]->(ins)
        `, { patients });

        // Create Visit, Diagnosis, Treatment, and Referral chains
        // Chain 1: P1 visits D1 (Gen) -> referred to D3 (Perio) -> referred to D5 (Surgeon) -> referred to D8 (Prosth) (4 hops)
        await session.run(`
            MATCH (p1:Patient {id: 'P1'}), (d1:Dentist {id: 'D1'}), (d3:Dentist {id: 'D3'}), (d5:Dentist {id: 'D5'}), (d8:Dentist {id: 'D8'}), (diag:Diagnosis {id: 'DIAG1'}), (trt:Treatment {id: 'TRT5'})
            MERGE (p1)-[:VISITED {date: '2023-01-01'}]->(d1)
            MERGE (p1)-[:DIAGNOSED_WITH {date: '2023-01-01', byDentistId: 'D1'}]->(diag)
            MERGE (d1)-[:REFERRED {date: '2023-01-02', reason: 'Severe periodontitis'}]->(d3)
            MERGE (p1)-[:REFERRED_TO {date: '2023-01-02', reason: 'Severe periodontitis'}]->(d3)
            
            MERGE (p1)-[:VISITED {date: '2023-02-01'}]->(d3)
            MERGE (d3)-[:REFERRED {date: '2023-02-05', reason: 'Extraction needed'}]->(d5)
            MERGE (p1)-[:REFERRED_TO {date: '2023-02-05', reason: 'Extraction needed'}]->(d5)

            MERGE (p1)-[:VISITED {date: '2023-03-01'}]->(d5)
            MERGE (p1)-[:RECEIVED {date: '2023-03-01', outcome: 'Success'}]->(trt)
            MERGE (d5)-[:REFERRED {date: '2023-04-01', reason: 'Implant restoration'}]->(d8)
            MERGE (p1)-[:REFERRED_TO {date: '2023-04-01', reason: 'Implant restoration'}]->(d8)
        `);

        // Chain 2: P2 visits D2 (Gen) -> referred to D6 (Endo) -> referred to D5 (Surgeon) (3 hops)
        await session.run(`
            MATCH (p2:Patient {id: 'P2'}), (d2:Dentist {id: 'D2'}), (d6:Dentist {id: 'D6'}), (d5:Dentist {id: 'D5'}), (diag:Diagnosis {id: 'DIAG2'})
            MERGE (p2)-[:VISITED {date: '2023-05-01'}]->(d2)
            MERGE (p2)-[:DIAGNOSED_WITH {date: '2023-05-01', byDentistId: 'D2'}]->(diag)
            MERGE (d2)-[:REFERRED {date: '2023-05-02', reason: 'Root canal'}]->(d6)
            MERGE (d6)-[:REFERRED {date: '2023-06-01', reason: 'Surgical intervention'}]->(d5)
        `);

        // Chain 3: P3 visits D7 (Gen) -> D10 (Ortho) -> D5 (Surgeon) (3 hops)
        await session.run(`
            MATCH (p3:Patient {id: 'P3'}), (d7:Dentist {id: 'D7'}), (d10:Dentist {id: 'D10'}), (d5:Dentist {id: 'D5'})
            MERGE (d7)-[:REFERRED {date: '2023-07-01', reason: 'Braces'}]->(d10)
            MERGE (d10)-[:REFERRED {date: '2023-08-01', reason: 'Impacted tooth'}]->(d5)
        `);

        // Chain 4: P4 visits D13 (Gen) -> D9 (Perio) -> D8 (Prosth) (3 hops)
        await session.run(`
            MATCH (p4:Patient {id: 'P4'}), (d13:Dentist {id: 'D13'}), (d9:Dentist {id: 'D9'}), (d8:Dentist {id: 'D8'})
            MERGE (d13)-[:REFERRED {date: '2023-09-01', reason: 'Gum disease'}]->(d9)
            MERGE (d9)-[:REFERRED {date: '2023-10-01', reason: 'Crown needed'}]->(d8)
        `);

        // Chain 5: P5 visits D14 (Gen) -> D12 (Endo) -> D15 (Prosth) (3 hops)
        await session.run(`
            MATCH (p5:Patient {id: 'P5'}), (d14:Dentist {id: 'D14'}), (d12:Dentist {id: 'D12'}), (d15:Dentist {id: 'D15'})
            MERGE (d14)-[:REFERRED {date: '2023-11-01', reason: 'Failed root canal'}]->(d12)
            MERGE (d12)-[:REFERRED {date: '2023-12-01', reason: 'Restore tooth'}]->(d15)
        `);
        
        // Add some random patient visits and diagnoses
        for (let i = 6; i <= 40; i++) {
            const pId = `P${i}`;
            const dId = `D${(i % 15) + 1}`;
            const diagId = `DIAG${(i % 5) + 1}`;
            const trtId = `TRT${(i % 6) + 1}`;
            
            await session.run(`
                MATCH (p:Patient {id: $pId}), (d:Dentist {id: $dId}), (diag:Diagnosis {id: $diagId}), (trt:Treatment {id: $trtId})
                MERGE (p)-[:VISITED {date: '2023-06-01'}]->(d)
                MERGE (p)-[:DIAGNOSED_WITH {date: '2023-06-01', byDentistId: $dId}]->(diag)
                MERGE (p)-[:RECEIVED {date: '2023-06-15', outcome: 'Pending'}]->(trt)
            `, { pId, dId, diagId, trtId });
        }

        const stats = await session.run(`
            MATCH (n)
            RETURN count(n) AS nodeCount
        `);
        const relStats = await session.run(`
            MATCH ()-[r]->()
            RETURN count(r) AS relCount
        `);

        console.log(`Successfully seeded ${stats.records[0].get('nodeCount').toInt()} nodes and ${relStats.records[0].get('relCount').toInt()} relationships.`);

    } catch (error) {
        console.error("Error seeding data:", error);
    } finally {
        await session.close();
        await driver.close();
    }
}

seedData();
