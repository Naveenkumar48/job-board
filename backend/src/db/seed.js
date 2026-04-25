const bcrypt = require('bcryptjs');
const { query } = require('../config/db');

const SALT_ROUNDS = 12;const DEMO_PASSWORD = 'Password123!';

async function seed() {
  try {
    console.log('Starting seed...');

    // Hash password
    const passwordHash = await bcrypt.hash(DEMO_PASSWORD, SALT_ROUNDS);

    // 1. Create demo users
    console.log('Creating demo users...');
    const { rows: users } = await query(`
      INSERT INTO users (email, password, full_name, role)
      VALUES
        ('admin@demo.com', $1, 'Admin User', 'admin'),
        ('recruiter@demo.com', $1, 'Recruiter User', 'recruiter'),
        ('candidate@demo.com', $1, 'Candidate User', 'candidate')
      RETURNING id, email, role
    `, [passwordHash]);

    const admin = users.find(u => u.role === 'admin');
    const recruiter = users.find(u => u.role === 'recruiter');
    const candidate = users.find(u => u.role === 'candidate');

    // 2. Create demo company (owned by recruiter)
    console.log('Creating demo company...');
    const { rows: companies } = await query(`
      INSERT INTO companies (name, website, description, owner_id)
      VALUES ('TechCorp', 'https://techcorp.example.com', 'A leading tech company', $1)
      RETURNING id
    `, [recruiter.id]);

    const company = companies[0];

    // 3. Create 6 demo jobs
    console.log('Creating demo jobs...');
    const jobs = [
      {
        title: 'Senior Frontend Engineer',
        description: 'We are looking for a senior frontend engineer with React experience.',
        location: 'Remote',
        job_type: 'full-time',
        salary_min: 120000,
        salary_max: 180000,
        experience_level: 'senior',
        skills_required: ['React', 'TypeScript', 'Tailwind CSS'],
        status: 'open',
        posted_by: recruiter.id,
        company_id: company.id
      },
      {
        title: 'Backend Developer (Node.js)',
        description: 'Join our backend team to build scalable APIs.',
        location: 'New York, NY',
        job_type: 'full-time',
        salary_min: 100000,
        salary_max: 150000,
        experience_level: 'mid',
        skills_required: ['Node.js', 'PostgreSQL', 'Express'],
        status: 'open',
        posted_by: recruiter.id,
        company_id: company.id
      },
      {
        title: 'UX Designer (Contract)',
        description: '3-month contract for a UX designer to redesign our mobile app.',
        location: 'San Francisco, CA',
        job_type: 'contract',
        salary_min: 80000,
        salary_max: 120000,
        experience_level: 'mid',
        skills_required: ['Figma', 'UX Research', 'Prototyping'],
        status: 'open',
        posted_by: recruiter.id,
        company_id: company.id
      },
      {
        title: 'DevOps Intern',
        description: 'Summer internship for DevOps enthusiasts.',
        location: 'Austin, TX',
        job_type: 'internship',
        salary_min: 40000,
        salary_max: 60000,
        experience_level: 'entry',
        skills_required: ['Docker', 'Kubernetes', 'AWS'],
        status: 'open',
        posted_by: recruiter.id,
        company_id: company.id
      },
      {
        title: 'Part-Time Data Analyst',
        description: 'Part-time role for data analysis and reporting.',
        location: 'Chicago, IL',
        job_type: 'part-time',
        salary_min: 50000,
        salary_max: 70000,
        experience_level: 'entry',
        skills_required: ['SQL', 'Python', 'Tableau'],
        status: 'draft',
        posted_by: recruiter.id,
        company_id: company.id
      },
      {
        title: 'Lead Software Architect',
        description: 'Lead our architecture team to design next-gen systems.',
        location: 'Seattle, WA',
        job_type: 'full-time',
        salary_min: 180000,
        salary_max: 250000,
        experience_level: 'lead',
        skills_required: ['System Design', 'AWS', 'Microservices'],
        status: 'closed',
        posted_by: recruiter.id,
        company_id: company.id
      }
    ];

    const jobIds = [];
    for (const job of jobs) {
      const { rows } = await query(`
        INSERT INTO jobs (
          company_id, posted_by, title, description, location, job_type,
          salary_min, salary_max, experience_level, skills_required, status
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        RETURNING id
      `, [
        job.company_id, job.posted_by, job.title, job.description, job.location,
        job.job_type, job.salary_min, job.salary_max, job.experience_level,
        job.skills_required, job.status
      ]);
      jobIds.push(rows[0].id);
    }

    // 4. Create 3 demo applications (candidate applying to first 3 jobs)
    console.log('Creating demo applications...');
    const applications = [
      { job_id: jobIds[0], stage: 'interview' },
      { job_id: jobIds[1], stage: 'screening' },
      { job_id: jobIds[2], stage: 'applied' }
    ];

    for (const app of applications) {
      await query(`
        INSERT INTO applications (job_id, candidate_id, resume_url, cover_letter, stage)
        VALUES ($1, $2, $3, $4, $5)
      `, [
        app.job_id,
        candidate.id,
        `https://${process.env.AWS_S3_BUCKET || 'demo-bucket'}.s3.${process.env.AWS_REGION || 'ap-south-1'}.amazonaws.com/resumes/${candidate.id}/demo_resume.pdf`,
        'Looking forward to this opportunity.',
        app.stage
      ]);
    }

    console.log('Seed completed successfully!');
    console.log('Demo accounts (password: Password123!):');
    console.log('  Admin: admin@demo.com');
    console.log('  Recruiter: recruiter@demo.com');
    console.log('  Candidate: candidate@demo.com');
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err);
    process.exit(1);
  }
}

seed();
