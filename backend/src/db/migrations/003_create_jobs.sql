CREATE TABLE jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
    posted_by UUID REFERENCES users(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    location TEXT NOT NULL,
    job_type TEXT NOT NULL CHECK (job_type IN ('full-time','part-time','contract','internship','remote')),
    salary_min INTEGER,
    salary_max INTEGER,
    experience_level TEXT CHECK (experience_level IN ('entry','mid','senior','lead')),
    skills_required TEXT[],
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','closed','draft')),
    deadline DATE,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX ON jobs(status);
CREATE INDEX ON jobs(company_id);
CREATE INDEX ON jobs USING GIN(skills_required);