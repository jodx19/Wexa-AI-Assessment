// 1. Clear existing graph
MATCH (n) DETACH DELETE n;

// 2. Create Dentists
CREATE 
  (d1:Dentist {id: 'D1', name: 'Dr. Ahmed Samir', specialty: 'General', clinic: 'Smile Center'}),
  (d2:Dentist {id: 'D2', name: 'Dr. Sarah Kamal', specialty: 'Orthodontist', clinic: 'Perfect Align'}),
  (d3:Dentist {id: 'D3', name: 'Dr. Mahmoud Hassan', specialty: 'Periodontist', clinic: 'Gums & Co'}),
  (d4:Dentist {id: 'D4', name: 'Dr. Rania Ali', specialty: 'Endodontist', clinic: 'Root Canal Specialists'}),
  (d5:Dentist {id: 'D5', name: 'Dr. Tarek Mostafa', specialty: 'Oral Surgeon', clinic: 'Maxillofacial Clinic'}),
  (d6:Dentist {id: 'D6', name: 'Dr. Nadia Fouad', specialty: 'Pediatric', clinic: 'Kids Dental'}),
  (d7:Dentist {id: 'D7', name: 'Dr. Karim Abdallah', specialty: 'General', clinic: 'City Dental'}),
  (d8:Dentist {id: 'D8', name: 'Dr. Hala Fahmy', specialty: 'Prosthodontist', clinic: 'Restoration Masters'}),
  (d9:Dentist {id: 'D9', name: 'Dr. Omar Farouk', specialty: 'Oral Surgeon', clinic: 'Cairo Surgery'}),
  (d10:Dentist {id: 'D10', name: 'Dr. Yasmine Magdy', specialty: 'Orthodontist', clinic: 'Elite Ortho'});

// 3. Create Referral Relationships (Multi-hop network)
// Hop 1 from D1
MATCH (d1:Dentist {id: 'D1'}), (d3:Dentist {id: 'D3'}) CREATE (d1)-[:REFERRED {reason: 'Severe periodontitis', date: '2023-01-02'}]->(d3);
MATCH (d1:Dentist {id: 'D1'}), (d2:Dentist {id: 'D2'}) CREATE (d1)-[:REFERRED {reason: 'Orthodontic evaluation', date: '2023-01-15'}]->(d2);
MATCH (d1:Dentist {id: 'D1'}), (d4:Dentist {id: 'D4'}) CREATE (d1)-[:REFERRED {reason: 'Complex root canal', date: '2023-02-10'}]->(d4);

// Hop 2
MATCH (d3:Dentist {id: 'D3'}), (d5:Dentist {id: 'D5'}) CREATE (d3)-[:REFERRED {reason: 'Extraction needed', date: '2023-02-05'}]->(d5);
MATCH (d3:Dentist {id: 'D3'}), (d9:Dentist {id: 'D9'}) CREATE (d3)-[:REFERRED {reason: 'Gingival graft', date: '2023-03-20'}]->(d9);
MATCH (d4:Dentist {id: 'D4'}), (d5:Dentist {id: 'D5'}) CREATE (d4)-[:REFERRED {reason: 'Apicoectomy', date: '2023-03-01'}]->(d5);

// Hop 3
MATCH (d5:Dentist {id: 'D5'}), (d8:Dentist {id: 'D8'}) CREATE (d5)-[:REFERRED {reason: 'Implant restoration', date: '2023-04-01'}]->(d8);
MATCH (d9:Dentist {id: 'D9'}), (d8:Dentist {id: 'D8'}) CREATE (d9)-[:REFERRED {reason: 'Full mouth reconstruction', date: '2023-04-15'}]->(d8);

// Separate network components
MATCH (d7:Dentist {id: 'D7'}), (d6:Dentist {id: 'D6'}) CREATE (d7)-[:REFERRED {reason: 'Pediatric behavior management', date: '2023-05-10'}]->(d6);
MATCH (d7:Dentist {id: 'D7'}), (d10:Dentist {id: 'D10'}) CREATE (d7)-[:REFERRED {reason: 'Wisdom tooth extraction', date: '2023-06-01'}]->(d10);
